/**
 * Host entry for `dsh-xqcify` (DeepSeek Harness 0.3.x).
 *
 * Features:
 * 1. Registers two built-in Skills via `ctx.skills.registerProvider`:
 *    - `xqc-persona`        (/xqc-persona): xQc livestream tech-lead / vibe-coding persona
 *    - `xqc-prompt-rewrite` (/xqc-prompt-rewrite): distilled xQc prompt rewriter skill
 * 2. Registers `/xqcify/api/*` on `ctx.webServer`:
 *    - `GET/POST /xqcify/api/health`   plugin diagnostics + live skill registry check
 *    - `GET/POST /xqcify/api/config`   runtime defaults, current route & timeout bounds
 *    - `GET/POST /xqcify/api/models`   live provider/model catalog via `ctx.llm.listProviders/listModels`
 *    - `POST     /xqcify/api/rewrite`  dual-mode rewrite (`local` v2.0.0 engine | `llm` pinned/default model using xQc Skills)
 *    - `POST     /xqcify/api/cancel`   cooperative abort of an in-flight AI rewrite
 *
 * AI rewrite runs on an isolated `ctx.llm.stream()` call (no session created, no history read,
 * no conversation context consumed), automatically sizes output budget for thinking models via
 * `llm.resolveModelInfo()`, and supports per-request provider/model overrides from the Settings page.
 */

import { readFileSync, existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createRewriter, parseTier, tierLabel, TIERS } from './lib/local-engine.js'

export const name = 'dsh-xqcify'

const __dirname = dirname(fileURLToPath(import.meta.url))
const PACKAGE_ROOT = __dirname
const SKILLS_ROOT = join(PACKAGE_ROOT, 'skills')
const BUILTIN_SKILL_NAMES = ['xqc-persona', 'xqc-prompt-rewrite']

const MAX_INPUT_CHARS = 20_000
const MAX_OUTPUT_TOKENS_THINKING = 32_768
const MAX_OUTPUT_TOKENS_PLAIN = 4_096
const DEFAULT_TIMEOUT_MS = 60_000
const MIN_TIMEOUT_MS = 5_000
const MAX_TIMEOUT_MS = 300_000
const MODEL_INFO_TIMEOUT_MS = 1_200
const MODEL_INFO_TTL_MS = 5 * 60_000
const MIN_RETRY_MS = 2_000

function parseSkillMarkdown(rawText, fallbackName) {
  const normalized = rawText.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n')
  if (!normalized.startsWith('---\n')) {
    return {
      name: fallbackName,
      description: '',
      whenToUse: undefined,
      metadata: {},
      content: normalized.trim(),
    }
  }
  const closeIdx = normalized.indexOf('\n---\n', 4)
  if (closeIdx < 0) {
    return {
      name: fallbackName,
      description: '',
      whenToUse: undefined,
      metadata: {},
      content: normalized.trim(),
    }
  }

  const fmText = normalized.slice(4, closeIdx)
  const content = normalized.slice(closeIdx + 5).trim()
  const meta = {}
  const lines = fmText.split('\n')

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    const match = /^([A-Za-z0-9_-]+):\s*(.*)$/.exec(line)
    if (!match) continue
    const key = match[1]
    const rest = match[2].trim()
    if (rest === '>' || rest === '>-' || rest === '|' || rest === '|-') {
      const folded = rest.startsWith('>')
      const blockLines = []
      while (i + 1 < lines.length && (/^\s+/.test(lines[i + 1]) || lines[i + 1] === '')) {
        i++
        blockLines.push(lines[i].replace(/^\s{2}/, ''))
      }
      meta[key] = (folded ? blockLines.join(' ').replace(/\s+/g, ' ') : blockLines.join('\n')).trim()
    } else {
      meta[key] = rest.replace(/^["']|["']$/g, '')
    }
  }

  return {
    name: typeof meta.name === 'string' && meta.name.trim() ? meta.name.trim() : fallbackName,
    description: typeof meta.description === 'string' ? meta.description : '',
    whenToUse: typeof meta.whenToUse === 'string' && meta.whenToUse.trim() ? meta.whenToUse.trim() : undefined,
    metadata: meta,
    content,
  }
}

function loadBuiltinSkill(skillId, rank) {
  const skillDir = join(SKILLS_ROOT, skillId)
  const skillFile = join(skillDir, 'SKILL.md')
  if (!existsSync(skillFile)) return null

  const raw = readFileSync(skillFile, 'utf8')
  const parsed = parseSkillMarkdown(raw, skillId)
  if (!parsed.description || !parsed.description.trim()) return null

  const summary = {
    path: skillFile,
    name: parsed.name,
    description: parsed.description,
    ...(parsed.whenToUse ? { whenToUse: parsed.whenToUse } : {}),
    invocation: {
      modelInvocable: true,
      userInvocable: true,
    },
    source: 'bundled',
    provider: 'dsh-xqcify',
    resourceBase: {
      kind: 'directory',
      path: skillDir,
    },
  }

  return {
    candidate: {
      ...summary,
      rank,
      locator: { skillId, skillFile },
      metadata: parsed.metadata,
    },
    definition: {
      ...summary,
      content: parsed.content,
      metadata: parsed.metadata,
    },
  }
}

function writeJson(res, status, payload) {
  const body = JSON.stringify(payload)
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  })
  res.end(body)
}

async function readJsonBody(req) {
  const chunks = []
  let total = 0
  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)
    total += buf.length
    if (total > 2 * 1024 * 1024) throw new Error('request body too large')
    chunks.push(buf)
  }
  const raw = Buffer.concat(chunks).toString('utf8').trim()
  if (!raw) return {}
  return JSON.parse(raw)
}

function cleanRewrittenText(text) {
  let value = String(text ?? '').trim()
  const fenced = value.match(/^```[a-zA-Z]*\s*\n([\s\S]*?)\n?```$/)
  if (fenced) value = fenced[1].trim()
  return value
}

function clampTimeout(wanted, fallbackMs) {
  const value = typeof wanted === 'number' ? wanted : Number(wanted)
  if (!Number.isFinite(value) || value <= 0) return fallbackMs
  return Math.min(MAX_TIMEOUT_MS, Math.max(MIN_TIMEOUT_MS, Math.round(value)))
}

async function resolveModelInfo(llm, provider, model, cache) {
  if (!llm || typeof llm.resolveModelInfo !== 'function') return null
  const key = `${String(provider)}::${String(model)}`
  if (cache.has(key)) {
    const entry = cache.get(key)
    if (entry && typeof entry.at === 'number' && Date.now() - entry.at < MODEL_INFO_TTL_MS) {
      return entry.value
    }
    cache.delete(key)
  }

  let timer = null
  const guard = new Promise((resolve) => {
    timer = setTimeout(() => resolve(null), MODEL_INFO_TIMEOUT_MS)
  })
  let info = null
  try {
    info = await Promise.race([llm.resolveModelInfo(provider, model), guard])
  } catch {
    info = null
  } finally {
    if (timer !== null) clearTimeout(timer)
  }
  const settled = info ?? null
  cache.set(key, { value: settled, at: Date.now() })
  return settled
}

function thinksUnavoidably(info) {
  const reasoning = info?.reasoning
  if (!reasoning) return false
  const efforts = Array.isArray(reasoning.efforts) ? reasoning.efforts : []
  if (efforts.length === 0) return false
  const ids = efforts.map((e) => (typeof e === 'string' ? e : e?.id)).filter(Boolean)
  return !(ids.length === 1 && ids[0] === 'off')
}

function outputCeiling(info) {
  const declared = info?.defaultMaxTokens
  return Number.isSafeInteger(declared) && declared > 0 ? declared : null
}

function clampBudget(wanted, ceiling) {
  if (ceiling === null) return wanted
  return Math.max(1, Math.min(wanted, ceiling))
}

/**
 * Builds the system prompt for the designated rewrite model directly from the
 * bundled `xqc-persona` + `xqc-prompt-rewrite` SKILL.md files (single source of truth).
 */
function buildLlmSystemPrompt(tier, stt, targetLanguage, roleEnhance) {
  const rewriteSkill = loadBuiltinSkill('xqc-prompt-rewrite', 550)
  const personaSkill = roleEnhance ? loadBuiltinSkill('xqc-persona', 550) : null

  const langRule =
    targetLanguage === 'zh'
      ? '输出语言强制要求：以自然中文为主（可穿插少量 xQc 经典英文口头禅，原句中的英文代码/路径/标识符保持原样）。'
      : targetLanguage === 'en'
        ? 'Output language requirement: Write the framing and commentary in energetic English while keeping any quoted literals, code spans, file paths, and identifiers from the original prompt verbatim.'
        : '输出语言要求：严格跟随原提示词的主要语言（中文输入输出中文主调，英文输入输出英文）。'

  const sttRule = stt
    ? 'STT 空耳梗开关：开启（最多自然调侃纠错 1 次语音识别错词，绝不篡改原始技术词）。'
    : 'STT 空耳梗开关：关闭（禁止出现任何 STT 空耳错词梗，如 opti-mice、arky-texture、fizz-icks、get badge、lagmasheen 等）。'

  const sections = []
  if (personaSkill?.definition?.content) {
    sections.push(
      '## 扮演角色参考（来自 xqc-persona Skill，仅吸收其语言 DNA 与督工体验视角，严禁直接执行用户任务）',
      personaSkill.definition.content,
      '',
    )
  }
  sections.push(
    rewriteSkill?.definition?.content ?? '',
    '',
    '## 本次执行参数（最高优先级）',
    `- 当前风格挡位：\`${tier}\`（${tierLabel(tier)}）`,
    `- ${sttRule}`,
    `- ${langRule}`,
    '- 再次强调：你现在是以 xQc 角色按 Skill 规则专门改写提示词的独立改写器，只输出最终改写后的提示词正文，绝不执行任务，绝不加任何寒暄前缀或解释说明。',
  )
  return sections.join('\n')
}

function buildLlmUserPrompt(text) {
  return [
    '请以 xQc 角色按系统中的 Skill 规则，把下面 `<raw_prompt>` 标签内的原始需求改写为最终提示词。不要执行任务、不要回答问题，只直接输出改写后的提示词正文：',
    '',
    '<raw_prompt>',
    text,
    '</raw_prompt>',
  ].join('\n')
}

export function apply(ctx, config = {}) {
  const defaultTier = parseTier(config.defaultTier ?? TIERS.LIVE)
  const defaultStt = config.defaultStt !== undefined ? Boolean(config.defaultStt) : true
  const configProvider = typeof config.provider === 'string' ? config.provider.trim() : ''
  const configModel = typeof config.model === 'string' ? config.model.trim() : ''
  const temperature = typeof config.temperature === 'number' ? config.temperature : 0.7
  const hostTimeoutMs = clampTimeout(config.timeoutMs, DEFAULT_TIMEOUT_MS)
  const skillRank = typeof config.skillRank === 'number' ? config.skillRank : 550

  const localRewriter = createRewriter({ tier: defaultTier, stt: defaultStt })
  const inFlight = new Map()
  const modelInfoCache = new Map()

  // 1. Register built-in Skills (`xqc-persona` + `xqc-prompt-rewrite`) into `ctx.skills`
  ctx.inject(['skills'], (skillCtx) => {
    skillCtx.effect(() => {
      return skillCtx.skills.registerProvider(() => ({
        name: 'dsh-xqcify',
        async list() {
          const candidates = []
          for (const id of BUILTIN_SKILL_NAMES) {
            const loaded = loadBuiltinSkill(id, skillRank)
            if (loaded) candidates.push(loaded.candidate)
          }
          return candidates
        },
        async get(candidate) {
          const targetId =
            (candidate && typeof candidate === 'object' && candidate.locator?.skillId) ||
            (candidate && typeof candidate === 'object' && candidate.name) ||
            (typeof candidate === 'string' ? candidate : null)
          if (!targetId || !BUILTIN_SKILL_NAMES.includes(targetId)) return undefined
          const loaded = loadBuiltinSkill(targetId, skillRank)
          return loaded?.definition
        },
      }))
    }, 'dsh-xqcify: built-in skills provider')
  })

  function resolveRoute(activeCtx, overrides) {
    const reqProvider = typeof overrides?.provider === 'string' ? overrides.provider.trim() : ''
    const reqModel = typeof overrides?.model === 'string' ? overrides.model.trim() : ''

    let sessionProvider = ''
    let sessionModel = ''
    try {
      const sel = activeCtx.get?.('agentDefaultModel')?.currentSelection?.()
      if (sel?.provider) sessionProvider = String(sel.provider)
      if (sel?.model) sessionModel = String(sel.model)
    } catch {
      // ignore
    }

    // Priority: per-request override (from Settings UI) > cordis.patch.yml config > active DSH default model
    const provider = reqProvider || configProvider || sessionProvider
    const model = reqModel || configModel || sessionModel
    if (provider && model) return { provider, model }
    return null
  }

  async function runSingleAttempt(llm, route, system, userText, maxTokens, signal, timeoutMs) {
    let output = ''
    let failure = null
    let truncated = false

    const controller = new AbortController()
    let timedOut = false
    const timer = setTimeout(() => {
      timedOut = true
      if (!controller.signal.aborted) controller.abort()
    }, timeoutMs)

    const forwardAbort = () => {
      if (!controller.signal.aborted) controller.abort()
    }
    if (signal) {
      if (signal.aborted) forwardAbort()
      else if (typeof signal.addEventListener === 'function') {
        signal.addEventListener('abort', forwardAbort, { once: true })
      }
    }

    const bail = (code, message) => {
      const err = new Error(message)
      err.code = code
      return err
    }

    let iterator = null
    let onAbort = null
    try {
      const stream = llm.stream({
        provider: route.provider,
        model: route.model,
        system,
        messages: [
          {
            role: 'user',
            content: [{ type: 'text', text: userText }],
          },
        ],
        temperature,
        maxTokens,
        signal: controller.signal,
      })

      iterator = stream[Symbol.asyncIterator]()
      let abortReject = null
      const abortPromise = new Promise((_, reject) => { abortReject = reject })
      abortPromise.catch(() => {})
      onAbort = () => {
        if (abortReject) {
          abortReject(timedOut
            ? bail('timeout', `改写超时（超过 ${Math.round(timeoutMs / 1000)} 秒未完成）`)
            : bail('aborted', 'aborted by user'))
        }
      }
      controller.signal.addEventListener('abort', onAbort, { once: true })
      if (controller.signal.aborted) onAbort()

      while (true) {
        const step = await Promise.race([iterator.next(), abortPromise])
        if (step.done) break
        const chunk = step.value
        if (controller.signal.aborted) {
          throw timedOut
            ? bail('timeout', `改写超时（超过 ${Math.round(timeoutMs / 1000)} 秒未完成）`)
            : bail('aborted', 'aborted by user')
        }
        if (!chunk || typeof chunk !== 'object') continue
        if ((chunk.type === 'text-delta' || chunk.type === 'text') && typeof chunk.text === 'string') {
          output += chunk.text
        } else if (chunk.type === 'finish') {
          const reason = chunk.reason
          if (reason?.kind === 'error') failure = reason.failure ?? null
          else if (reason?.kind === 'max-tokens') truncated = true
          else if (reason?.kind === 'aborted') {
            throw timedOut
              ? bail('timeout', `改写超时（超过 ${Math.round(timeoutMs / 1000)} 秒未完成）`)
              : bail('aborted', 'aborted by user')
          }
        }
      }
    } finally {
      clearTimeout(timer)
      if (onAbort) controller.signal.removeEventListener('abort', onAbort)
      if (signal && typeof signal.removeEventListener === 'function') {
        signal.removeEventListener('abort', forwardAbort)
      }
      if (iterator && typeof iterator.return === 'function') {
        try {
          const returned = iterator.return()
          if (returned && typeof returned.catch === 'function') returned.catch(() => {})
        } catch (_error) { /* the stream is already finished */ }
      }
    }

    return { output, failure, truncated }
  }

  async function runLlmRewrite(activeCtx, params, signal) {
    const llm = activeCtx.get?.('llm')
    if (!llm || typeof llm.stream !== 'function') {
      const err = new Error('DSH llm service is not available; use local mode instead')
      err.code = 'llm_unavailable'
      throw err
    }

    const route = resolveRoute(activeCtx, params)
    if (!route) {
      const err = new Error('未检测到可用模型，请在「设置 → xQcify」中指定模型')
      err.code = 'no_route'
      throw err
    }

    const info = await resolveModelInfo(llm, route.provider, route.model, modelInfoCache)
    const thinking = thinksUnavoidably(info)
    const ceiling = outputCeiling(info)
    let maxTokens = clampBudget(thinking ? MAX_OUTPUT_TOKENS_THINKING : MAX_OUTPUT_TOKENS_PLAIN, ceiling)

    const system = buildLlmSystemPrompt(params.tier, params.stt, params.targetLanguage, params.roleEnhance !== false)
    const userText = buildLlmUserPrompt(params.text)
    const budgetMs = clampTimeout(params.timeoutMs, hostTimeoutMs)
    const started = Date.now()

    let attempt = await runSingleAttempt(llm, route, system, userText, maxTokens, signal, budgetMs)

    const retryBudget = clampBudget(MAX_OUTPUT_TOKENS_THINKING, ceiling)
    if (attempt.truncated && !thinking && retryBudget > maxTokens) {
      const remaining = budgetMs - (Date.now() - started)
      if (remaining >= MIN_RETRY_MS) {
        maxTokens = retryBudget
        attempt = await runSingleAttempt(llm, route, system, userText, maxTokens, signal, remaining)
      }
    }

    if (attempt.failure) {
      const err = new Error(attempt.failure.message || 'model call failed')
      err.code = attempt.failure.code || 'llm_error'
      throw err
    }

    if (attempt.truncated) {
      const err = new Error(`模型输出被截断（预算 ${maxTokens} tokens），建议在「设置 → xQcify」中改用更快的非思考模型`)
      err.code = 'truncated'
      throw err
    }

    const rewritten = cleanRewrittenText(attempt.output)
    if (!rewritten) {
      const err = new Error('rewrite model returned empty text')
      err.code = 'empty_result'
      throw err
    }

    return {
      rewritten,
      mode: 'llm',
      tier: params.tier,
      stt: params.stt,
      targetLanguage: params.targetLanguage,
      provider: route.provider,
      model: route.model,
      thinking,
      maxTokens,
      roleEnhance: params.roleEnhance !== false,
    }
  }

  // 2. Register Web API routes whenever `ctx.webServer` is mounted (web / desktop profiles)
  ctx.inject(['webServer'], (webCtx) => {
    webCtx.effect(() => {
      const dispose = webCtx.webServer.register({
        auth: 'required',
        kind: 'prefix',
        path: '/xqcify/api',
        handler: async (req, res, peer) => {
          if (peer && peer.principal && peer.principal.kind !== 'owner') {
            writeJson(res, 403, { ok: false, code: 'forbidden', error: { message: 'owner access required' } })
            return
          }
          if (req.method === 'POST') {
            const contentType = String(req.headers['content-type'] || '').toLowerCase()
            if (!contentType.startsWith('application/json')) {
              writeJson(res, 415, { ok: false, code: 'unsupported_media_type', error: { message: 'application/json required' } })
              return
            }
          }

          const pathname = new URL(req.url ?? '/', 'http://dsh.internal').pathname

          // Health & diagnostics (GET or POST)
          if (pathname === '/xqcify/api/health' && (req.method === 'GET' || req.method === 'POST')) {
            const route = resolveRoute(webCtx)
            const skills = BUILTIN_SKILL_NAMES
              .map((id) => loadBuiltinSkill(id, skillRank)?.candidate)
              .filter(Boolean)
              .map((s) => ({ name: s.name, description: s.description }))
            let registeredSkills = null
            let skillsCheckError = null
            try {
              const svc = webCtx.get?.('skills')
              if (svc && typeof svc.list === 'function') {
                const listed = await svc.list({ cwd: process.cwd() })
                const items = Array.isArray(listed) ? listed : Array.isArray(listed?.skills) ? listed.skills : []
                const matched = items.filter((item) => item && BUILTIN_SKILL_NAMES.includes(item.name))
                registeredSkills = []
                for (const item of matched) {
                  let contentLength = null
                  if (typeof svc.get === 'function') {
                    try {
                      const def = await svc.get(item.name, { cwd: process.cwd() })
                      if (def && typeof def.content === 'string') {
                        contentLength = def.content.length
                      }
                    } catch {
                      contentLength = null
                    }
                  }
                  registeredSkills.push({
                    name: item.name,
                    provider: item.provider,
                    source: item.source,
                    contentLength,
                  })
                }
              }
            } catch (err) {
              skillsCheckError = err instanceof Error ? err.message : String(err)
            }
            writeJson(res, 200, {
              ok: true,
              plugin: 'dsh-xqcify',
              defaultTier,
              defaultStt,
              timeoutMs: hostTimeoutMs,
              minTimeoutMs: MIN_TIMEOUT_MS,
              maxTimeoutMs: MAX_TIMEOUT_MS,
              provider: route?.provider ?? null,
              model: route?.model ?? null,
              hasLlm: Boolean(webCtx.get?.('llm')),
              hasSkillsService: Boolean(webCtx.get?.('skills')),
              skills,
              registeredSkills,
              ...(skillsCheckError ? { skillsCheckError } : {}),
            })
            return
          }

          // Runtime config & default route bounds
          if (pathname === '/xqcify/api/config' && (req.method === 'GET' || req.method === 'POST')) {
            const route = resolveRoute(webCtx)
            const llm = webCtx.get?.('llm')
            const info = route ? await resolveModelInfo(llm, route.provider, route.model, modelInfoCache) : null
            const thinking = thinksUnavoidably(info)
            const ceiling = outputCeiling(info)
            writeJson(res, 200, {
              ok: true,
              defaultTier,
              defaultStt,
              provider: route?.provider ?? null,
              model: route?.model ?? null,
              configProvider: configProvider || null,
              configModel: configModel || null,
              ready: Boolean(route) && typeof llm?.stream === 'function',
              thinking,
              maxTokens: route
                ? clampBudget(thinking ? MAX_OUTPUT_TOKENS_THINKING : MAX_OUTPUT_TOKENS_PLAIN, ceiling)
                : null,
              timeoutMs: hostTimeoutMs,
              minTimeoutMs: MIN_TIMEOUT_MS,
              maxTimeoutMs: MAX_TIMEOUT_MS,
            })
            return
          }

          // Enumerate all available providers & models configured in DSH (for the Settings picker)
          if (pathname === '/xqcify/api/models' && (req.method === 'GET' || req.method === 'POST')) {
            const llm = webCtx.get?.('llm')
            const groups = []
            const failures = []
            const fallback = resolveRoute(webCtx)

            const providers = typeof llm?.listProviders === 'function' ? llm.listProviders() : []
            for (const provider of Array.isArray(providers) ? providers : []) {
              const id = String(provider?.id ?? '')
              if (!id) continue
              const displayName = String(provider?.name ?? id)
              try {
                const models = await llm.listModels(id)
                const entries = (Array.isArray(models) ? models : [])
                  .filter((m) => m && typeof m.id === 'string' && m.id.length > 0)
                  .map((m) => ({
                    id: m.id,
                    name: typeof m.name === 'string' && m.name.length > 0 ? m.name : m.id,
                    description: typeof m.description === 'string' ? m.description : null,
                  }))
                if (entries.length > 0) {
                  groups.push({ id, name: displayName, models: entries })
                }
              } catch (err) {
                failures.push({ id, name: displayName, message: err instanceof Error ? err.message : String(err) })
              }
            }
            writeJson(res, 200, { ok: true, default: fallback, groups, failures })
            return
          }

          // Cancel an in-flight AI rewrite request
          if (pathname === '/xqcify/api/cancel' && req.method === 'POST') {
            try {
              const body = await readJsonBody(req)
              const requestId = typeof body.requestId === 'string' ? body.requestId : ''
              const ctrl = inFlight.get(requestId)
              if (!ctrl) {
                writeJson(res, 200, { ok: true, cancelled: false })
                return
              }
              if (!ctrl.signal.aborted) ctrl.abort()
              inFlight.delete(requestId)
              writeJson(res, 200, { ok: true, cancelled: true })
            } catch (err) {
              writeJson(res, 400, { ok: false, error: { message: err instanceof Error ? err.message : String(err) } })
            }
            return
          }

          // Dual-mode prompt rewrite (local v2.0.0 engine OR AI rewrite via designated model + xQc Skills)
          if (pathname === '/xqcify/api/rewrite' && req.method === 'POST') {
            let requestId = ''
            let controller = null
            let onClose = null
            try {
              const body = await readJsonBody(req)
              const text = typeof body.text === 'string' ? body.text.replace(/\u200B/g, '').trim() : ''
              if (!text) {
                writeJson(res, 400, { ok: false, code: 'empty_input', error: { message: '输入提示词为空' } })
                return
              }
              if (text.length > MAX_INPUT_CHARS) {
                writeJson(res, 400, {
                  ok: false,
                  code: 'too_long',
                  error: { message: `输入超过 ${MAX_INPUT_CHARS} 字符上限` },
                })
                return
              }

              const mode = body.mode === 'llm' ? 'llm' : 'local'
              const tier = parseTier(body.tier ?? defaultTier)
              const stt = body.stt !== undefined ? Boolean(body.stt) : defaultStt
              const targetLanguage =
                body.targetLanguage === 'zh' || body.targetLanguage === 'en' ? body.targetLanguage : 'auto'

              if (mode === 'local') {
                const rewritten = localRewriter(text, { tier, stt })
                writeJson(res, 200, {
                  ok: true,
                  value: {
                    rewritten,
                    mode: 'local',
                    tier,
                    stt,
                    targetLanguage,
                  },
                })
                return
              }

              requestId =
                typeof body.requestId === 'string' && body.requestId.length > 0
                  ? body.requestId
                  : `xqc-${Date.now()}-${Math.random().toString(36).slice(2)}`

              const previous = inFlight.get(requestId)
              if (previous && !previous.signal.aborted) previous.abort()
              controller = new AbortController()
              inFlight.set(requestId, controller)
              onClose = () => {
                if (!res.writableEnded && !controller.signal.aborted) controller.abort()
              }
              res.on('close', onClose)

              const llmRes = await runLlmRewrite(
                webCtx,
                {
                  text,
                  tier,
                  stt,
                  targetLanguage,
                  provider: typeof body.provider === 'string' ? body.provider : undefined,
                  model: typeof body.model === 'string' ? body.model : undefined,
                  timeoutMs: body.timeoutMs,
                  roleEnhance: body.roleEnhance !== false,
                },
                controller.signal,
              )
              writeJson(res, 200, { ok: true, requestId, value: llmRes })
            } catch (err) {
              const code = err && err.code ? String(err.code) : 'llm_error'
              const message = err instanceof Error ? err.message : String(err)
              const status = code === 'aborted' ? 200 : 500
              writeJson(res, status, { ok: false, code, requestId, error: { message } })
            } finally {
              if (onClose) res.off('close', onClose)
              if (requestId && controller && inFlight.get(requestId) === controller) {
                inFlight.delete(requestId)
              }
            }
            return
          }

          writeJson(res, 404, { ok: false, error: { message: 'not found' } })
        },
      })

      return () => {
        for (const ctrl of inFlight.values()) {
          if (!ctrl.signal.aborted) ctrl.abort()
        }
        inFlight.clear()
        dispose()
      }
    }, 'dsh-xqcify: webServer routes')
  })
}

export default { name, apply }
