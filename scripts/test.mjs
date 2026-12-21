import assert from 'node:assert/strict'
import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import vm from 'node:vm'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const require = createRequire(import.meta.url)
const read = relative => fs.readFileSync(path.join(root, relative), 'utf8')
const readJson = relative => JSON.parse(read(relative))
const exists = relative => fs.existsSync(path.join(root, relative))

let passed = 0
function test(name, fn) {
  try {
    fn()
    passed += 1
    console.log(`ok ${passed} - ${name}`)
  } catch (error) {
    console.error(`not ok - ${name}`)
    throw error
  }
}

function loadEngine() {
  const source = read('vendor/xqcify-v2.js')
  const module = { exports: {} }
  vm.runInNewContext(source, {
    module,
    exports: module.exports,
    require,
    process,
    console,
  }, { filename: 'vendor/xqcify-v2.js' })
  return module.exports
}

function isSubsequence(needle, haystack) {
  let cursor = 0
  for (const character of haystack) {
    if (character === needle[cursor]) cursor += 1
  }
  return cursor === needle.length
}

const packageJson = readJson('package.json')
const engine = loadEngine()
const settings = require('../lib/settings-schema.cjs')

test('manifest identifies the bundle, client half, and DSH compatibility', () => {
  assert.equal(packageJson.name, 'dsh-xqcify')
  assert.equal(packageJson.version, '1.2.2')
  assert.equal(packageJson.type, 'module')
  assert.equal(packageJson.license, 'MIT')
  assert.equal(packageJson.main, './index.js')
  assert.equal(packageJson.dsh.bundle.patch, './cordis.patch.yml')
  assert.equal(packageJson.dsh.client.platform, 'web')
  assert.equal(packageJson.dsh.client.immediately, true)
  assert.ok(packageJson.dsh.client.inject.includes('@deepseek-ai/dsh-client-locale'))
  assert.ok(packageJson.dsh.client.inject.includes('@deepseek-ai/dsh-client-ui-slots'))
  assert.ok(packageJson.dsh.client.inject.includes('@deepseek-ai/dsh-client-ui-conversation'))
  assert.equal(packageJson.engines.dsh, '^0.3.0-rc.2')
  assert.equal(packageJson.engines.node, '>=20')
  assert.ok(packageJson.exports['./engine'])
})

test('manifest exports and packaged files exist', () => {
  for (const [key, target] of Object.entries(packageJson.exports)) {
    if (key.includes('*')) continue
    assert.ok(exists(target), `missing export ${key}: ${target}`)
  }
  for (const required of ['index.js', 'client.js', 'cordis.patch.yml', 'icon.svg', 'README.md', 'LICENSE', 'THIRD_PARTY_NOTICES.md']) {
    assert.ok(packageJson.files.includes(required), `files[] is missing ${required}`)
    assert.ok(exists(required), `missing packaged file ${required}`)
  }
  assert.ok(packageJson.files.includes('vendor'))
  assert.ok(packageJson.files.includes('lib'))
  assert.ok(packageJson.files.includes('skills'))
  assert.ok(packageJson.files.includes('locale/*.json'))
  for (const required of ['lib/local-engine.js', 'lib/settings-schema.cjs', 'skills/xqc-persona/SKILL.md', 'skills/xqc-prompt-rewrite/SKILL.md']) {
    assert.ok(exists(required), `missing integrated suite file ${required}`)
  }
})

test('bundle patch inserts one xqcify row', () => {
  const patch = read('cordis.patch.yml')
  assert.match(patch, /-\s+id:\s*xqcify/)
  assert.match(patch, /name:\s*['"]?dsh-xqcify['"]?/)
  assert.equal((patch.match(/\bid:\s*xqcify\b/g) || []).length, 1)
  assert.match(patch, /config:\s*\{\}/)
  for (const legacyKey of ['defaultTier:', 'defaultStt:', 'temperature:', 'timeoutMs:', 'skillRank:']) {
    assert.equal(patch.includes(legacyKey), false, `bundle patch must not hardcode ${legacyKey}`)
  }
})

test('shared settings schema centralizes defaults, bounds, migration, and validation', () => {
  assert.deepEqual({ ...settings.SETTINGS_DEFAULTS }, {
    enabled: true,
    tier: 'live',
    stt: true,
    provider: '',
    model: '',
    lang: 'auto',
    roleEnhance: true,
    timeoutMs: 60000,
    minTimeoutMs: 5000,
    maxTimeoutMs: 300000,
    temperature: 0.7,
    maxInputChars: 20000,
    maxOutputTokensPlain: 4096,
    maxOutputTokensThinking: 32768,
    modelInfoTimeoutMs: 1200,
    modelInfoTtlMs: 300000,
    minRetryMs: 2000,
    skillRank: 550,
  })
  assert.deepEqual(Array.from(settings.ADVANCED_KEYS), [
    'temperature', 'maxInputChars', 'maxOutputTokensPlain', 'maxOutputTokensThinking',
    'minTimeoutMs', 'maxTimeoutMs', 'modelInfoTimeoutMs', 'modelInfoTtlMs', 'minRetryMs', 'skillRank',
  ])
  for (const key of Object.keys(settings.SETTINGS_LIMITS)) {
    assert.equal(typeof settings.SETTINGS_DEFAULTS[key], 'number', `missing default for ${key}`)
    const limit = settings.SETTINGS_LIMITS[key]
    assert.ok(limit.min <= settings.SETTINGS_DEFAULTS[key] && settings.SETTINGS_DEFAULTS[key] <= limit.max, `default outside bounds for ${key}`)
  }
  for (const field of settings.ADVANCED_FIELDS) {
    assert.ok(field.key in settings.SETTINGS_DEFAULTS, `advanced field ${field.key} has no default`)
    assert.ok(field.key in settings.SETTINGS_LIMITS, `advanced field ${field.key} has no bounds`)
    assert.ok(field.scale > 0, `advanced field ${field.key} needs a display scale`)
  }

  const migrated = settings.normalizeSettings({
    tier: 'rage128', stt: false, roleEnhance: false, timeoutMs: null, provider: ' wb ', model: ' m ',
  })
  assert.equal(migrated.tier, 'rage128')
  assert.equal(migrated.stt, false)
  assert.equal(migrated.roleEnhance, false)
  assert.equal(migrated.timeoutMs, 60000, 'legacy null timeout must fall back to the default')
  assert.equal(migrated.provider, 'wb')
  assert.equal(migrated.model, 'm')
  assert.equal(migrated.temperature, 0.7)
  assert.equal(Object.keys(migrated).length, Object.keys(settings.SETTINGS_DEFAULTS).length)
  assert.equal(settings.normalizeSettings({ defaultTier: 'steady', defaultStt: false, defaultLang: 'en' }).tier, 'steady')
  assert.equal(settings.normalizeSettings({ defaultStt: false }).stt, false)
  assert.equal(settings.normalizeSettings({ defaultLang: 'en' }).lang, 'en')

  const clamped = settings.normalizeSettings({
    temperature: 99,
    maxInputChars: 1,
    minTimeoutMs: 60000,
    maxTimeoutMs: 5000,
    timeoutMs: 1,
    maxOutputTokensPlain: 999999,
    maxOutputTokensThinking: 1,
    skillRank: -5,
  })
  assert.equal(clamped.temperature, 2)
  assert.equal(clamped.maxInputChars, 1000)
  assert.ok(clamped.maxTimeoutMs > clamped.minTimeoutMs)
  assert.ok(clamped.timeoutMs >= clamped.minTimeoutMs && clamped.timeoutMs <= clamped.maxTimeoutMs)
  assert.ok(clamped.maxOutputTokensThinking >= clamped.maxOutputTokensPlain)
  assert.equal(clamped.maxOutputTokensPlain, 32768)
  assert.equal(clamped.skillRank, 0)

  assert.equal(settings.validateSettings({
    temperature: 0.2,
    maxOutputTokensPlain: 512,
    maxOutputTokensThinking: 2048,
    minTimeoutMs: 5000,
    maxTimeoutMs: 30000,
    timeoutMs: 10000,
  }).ok, true)
  assert.equal(settings.validateSettings({ temperature: 3 }).errors[0].code, 'out_of_range')
  assert.equal(settings.validateSettings({ temperature: '0.5' }).errors[0].code, 'not_number')
  assert.equal(settings.validateSettings({ maxOutputTokensThinking: 1024 }).errors[0].code, 'must_be_gte_plain')
  assert.equal(settings.validateSettings({ maxTimeoutMs: 30000 }).errors[0].code, 'out_of_dynamic_range')
  assert.equal(settings.validateSettings({ maxTimeoutMs: 5000, minTimeoutMs: 5000 }).errors
    .some(entry => entry.code === 'must_exceed_min'), true)
})

test('Host entry exposes the integrated xQcify host plugin', () => {
  const host = read('index.js')
  assert.match(host, /export const name = 'dsh-xqcify'/)
  assert.match(host, /export function apply\(ctx, config = \{\}\)/)
  assert.match(host, /from '\.\/lib\/local-engine\.js'/)
  assert.match(host, /from '\.\/lib\/settings-schema\.cjs'/)
  assert.match(host, /validateSettings/)
  assert.match(host, /pathname === '\/xqcify\/api\/config'/)
  assert.match(host, /resolveSessionRoute/)
  assert.match(host, /agent\?\.model\?\.current\?\.\(\)/)
  assert.match(host, /sessionId: typeof body\.sessionId === 'string'/)
  assert.match(host, /ctx\.inject\(\['skills'\]/)
  assert.match(host, /ctx\.inject\(\['webServer'\]/)
  assert.match(host, /registerProvider/)
  assert.match(host, /auth: 'required'/)
  assert.match(host, /path: '\/xqcify\/api'/)
  assert.match(host, /provider: 'dsh-xqcify'/)
  assert.doesNotMatch(host, /xqc-suite|source: \{ kind: 'plugin'/)
  for (const oldConstant of ['MAX_INPUT_CHARS', 'MAX_OUTPUT_TOKENS_THINKING', 'MIN_RETRY_MS', 'MODEL_INFO_TTL_MS']) {
    assert.equal(host.includes(`const ${oldConstant}`), false, `host must read ${oldConstant} from the shared schema`)
  }
})

test('bundled skills are complete and use the expected names', () => {
  for (const [id, needles] of [
    ['xqc-persona', ['xQc', 'Steady', 'Rage128', '只读']],
    ['xqc-prompt-rewrite', ['Prompt Rewriter', 'steady', 'live', 'rage128']],
  ]) {
    const skill = read(`skills/${id}/SKILL.md`)
    assert.match(skill, new RegExp(`^name: ${id}$`, 'm'))
    assert.match(skill, /^description:/m)
    assert.match(skill, /^whenToUse:/m)
    for (const needle of needles) assert.ok(skill.includes(needle), `skill ${id} is missing ${needle}`)
  }
})

test('English and Chinese display metadata are complete and specific', () => {
  for (const locale of ['en', 'zh']) {
    const data = readJson(`locale/${locale}.json`)
    assert.ok(data.meta.title.length > 5)
    assert.ok(data.meta.description.length > 80)
    assert.match(data.meta.description, /xQcify/)
    assert.match(data.meta.description, /Steady/)
    assert.match(data.meta.description, /Rage128/)
    assert.match(data.meta.description, /STT/)
    assert.match(data.meta.description, /Settings|设置/)
    assert.match(data.meta.description, /draft|草稿/)
    assert.match(data.meta.description, /AI/)
    assert.match(data.meta.description, /Skill/)
    assert.equal('detail' in data.meta, false, 'omit meta.detail to use README fallback')
  }
  assert.match(readJson('locale/zh.json').meta.title, /xQcify/)
})

test('icon is self-contained, theme-neutral artwork within limits', () => {
  const icon = read('icon.svg')
  assert.ok(Buffer.byteLength(icon, 'utf8') <= 256 * 1024)
  assert.match(icon, /viewBox="0 0 36 36"/)
  assert.match(icon, /width="36" height="36"/)
  assert.doesNotMatch(icon, /<script|<style|<text|<foreignObject|<image|\son\w+=|href=/i)
  assert.match(icon, /aria-label="xQcify prompt suite"/)
  assert.match(icon, /<path /)
})

test('original engine, license, and source URL are preserved verbatim', () => {
  const vendor = read('vendor/xqcify-v2.js')
  const digest = crypto.createHash('sha256').update(vendor).digest('hex')
  assert.equal(digest, '7fedbaf6c37e0b5859a725f3b2680b9a4774fe1e6b9232cacfb70d6718dd0b5f')
  assert.match(vendor, /adapted from https:\/\/github\.com\/wishlessable\/xQcify-for-Codex \(v2\.0\.0\)/i)
  assert.match(vendor, /Copyright \(c\) 2026 wishlessable and contributors/)
  assert.match(vendor, /MIT License/)
  const notices = read('THIRD_PARTY_NOTICES.md')
  assert.match(notices, /https:\/\/github\.com\/wishlessable\/xQcify-for-Codex/)
  assert.match(notices, /Copyright \(c\) 2026 wishlessable and contributors/)
  assert.match(notices, /7fedbaf6c37e0b5859a725f3b2680b9a4774fe1e6b9232cacfb70d6718dd0b5f/)
})

test('reference engine exposes its documented API', () => {
  assert.deepEqual(Object.keys(engine.TIERS).sort(), ['LIVE', 'RAGE128', 'STEADY'])
  assert.equal(engine.parseTier('calm'), 'steady')
  assert.equal(engine.parseTier('max'), 'rage128')
  assert.equal(engine.parseTier('unknown'), 'live')
  assert.equal(engine.tierLabel('steady'), 'Steady')
  assert.equal(engine.scenes.length, 23)
  assert.equal(engine.voice.terms.length, 17)
  assert.equal(typeof engine.createRewriter, 'function')
  assert.equal(typeof engine.rewrite, 'function')
})

test('every style tier rewrites locally and keeps the original prompt in order', () => {
  const inputs = [
    '优化登录页的加载速度，不要改接口。',
    'Fix the dashboard load time without changing the API. Keep it under 2 seconds.',
    '只读分析登录页加载慢，不要改代码，不要提交，不要用子代理。',
  ]
  for (const input of inputs) {
    for (const tier of ['steady', 'live', 'rage128']) {
      const output = engine.createRewriter()(input, { tier, stt: false })
      assert.equal(typeof output, 'string')
      assert.ok(output.length > input.length)
      assert.ok(isSubsequence(input, output), `original prompt lost for ${tier}: ${input}`)
    }
  }
})

test('rewrites vary across calls and style tiers', () => {
  const input = '优化登录页的加载速度，不要改接口。'
  const rewriter = engine.createRewriter()
  const first = rewriter(input, { tier: 'live', stt: false })
  const second = rewriter(input, { tier: 'live', stt: false })
  assert.notEqual(first, second)
  const steady = engine.createRewriter()(input, { tier: 'steady', stt: false })
  const rage = engine.createRewriter()(input, { tier: 'rage128', stt: false })
  assert.notEqual(steady, rage)
  assert.ok(rage.length > steady.length)
})

test('STT xQcnese toggle adds the matched voice-to-text gag only when enabled', () => {
  const input = '优化登录页的加载速度，不要用子代理。'
  const withStt = engine.createRewriter()(input, { tier: 'live', stt: true })
  const withoutStt = engine.createRewriter()(input, { tier: 'live', stt: false })
  assert.match(withStt, /opti-mice/)
  assert.doesNotMatch(withoutStt, /opti-mice/)
})

test('guardrails add explicit no-swarm, read-only, no-commit, and keep-API instructions', () => {
  const input = '只读分析登录页加载慢，不要改代码，不要提交，不要用子代理，不要改接口。'
  for (let attempt = 0; attempt < 8; attempt += 1) {
    const output = engine.createRewriter()(input, { tier: 'live', stt: false })
    assert.match(output, /128 个子代理|单人盯死|不用子代理、不开并行大军/)
    assert.match(output, /接口契约焊死|旧钥匙|菜单/)
    assert.ok(isSubsequence(input, output))
  }
})

test('explicit quantities are echoed as hard numbers', () => {
  const input = '优化登录页，首屏必须在 2 秒内出来，不要改接口。'
  for (let attempt = 0; attempt < 6; attempt += 1) {
    const output = engine.createRewriter()(input, { tier: 'live', stt: false })
    assert.ok(output.split('2 秒').length - 1 >= 2, 'the numeric callout should repeat 2 秒')
  }
})

test('built client embeds the original engine and license header', () => {
  const client = read('client.js')
  const vendor = read('vendor/xqcify-v2.js').replace(/\r\n/g, '\n')
  assert.ok(client.startsWith('/*\n * dsh-xqcify — generated browser half'))
  assert.ok(client.includes(vendor.trimEnd()))
  assert.ok(client.includes('https://github.com/wishlessable/xQcify-for-Codex'))
  assert.ok(client.includes('Copyright (c) 2026 wishlessable and contributors'))
  assert.equal(client.includes('@@XQCIFY_ENGINE@@'), false)
  assert.equal((client.match(/Copyright \(c\) 2026 wishlessable and contributors/g) || []).length >= 1, true)
})

test('built client embeds the shared settings schema and renders all advanced fields', () => {
  const client = read('client.js')
  assert.ok(client.includes('const settingsSchema = xqcifySettingsSchemaModule.exports;'))
  assert.ok(client.includes('const SETTINGS_VERSION = 2'))
  assert.equal(client.includes('@@XQCIFY_SETTINGS_SCHEMA@@'), false)
  assert.equal(client.includes('@@XQCIFY_ENGINE@@'), false)
  for (const field of settings.ADVANCED_FIELDS) {
    assert.ok(client.includes(`settings.advanced.${field.key}.label`), `built client is missing advanced label for ${field.key}`)
    assert.ok(client.includes(`settings.advanced.${field.key}.hint`), `built client is missing advanced hint for ${field.key}`)
  }
  assert.ok(client.includes('dsh-xq-advanced-grid'))
  assert.ok(client.includes('dsh-xq-advanced-field'))
})

test('client is self-contained apart from the allowed React import', () => {
  const client = read('client.js')
  const template = read('src/client.js')
  assert.match(client, /^window\.__ModuleLoader__\.load\(\{/m)
  assert.match(client, /id: 'dsh-xqcify'/)
  assert.match(client, /factory\(require\)/)
  const imports = [...template.matchAll(/\brequire\(\s*['"]([^'"]+)['"]\s*\)/g)].map(match => match[1])
  assert.deepEqual([...new Set(imports)], ['react'])
  assert.doesNotMatch(template, /@deepseek-ai\/dsh-client-ui-primitives|@deepseek-ai\/dsh-client-ui-conversation['"]/)
  assert.doesNotMatch(client, /@deepseek-ai\/dsh-client-ui-primitives|@deepseek-ai\/dsh-client-ui-conversation['"]/)
  assert.doesNotMatch(client, /@@XQCIFY_ENGINE@@/)
  assert.doesNotMatch(client, /@@XQCIFY_SETTINGS_SCHEMA@@/)
})

test('client CSS uses only inspected DSH alias theme tokens', () => {
  const allowed = new Set([
    '--dsw-alias-bg-base', '--dsw-alias-bg-layer-1', '--dsw-alias-bg-layer-2', '--dsw-alias-bg-overlay',
    '--dsw-alias-border-l1', '--dsw-alias-border-l2', '--dsw-alias-brand-primary',
    '--dsw-alias-label-primary', '--dsw-alias-label-secondary',
    '--dsw-alias-state-error-primary', '--dsw-alias-state-idle-primary',
    '--dsw-alias-state-success-primary', '--dsw-alias-state-warn-primary',
  ])
  const css = read('src/client.js').split('const CSS = `')[1].split('`\n\n    function apply')[0]
  const tokens = [...new Set([...css.matchAll(/--dsw-[a-z0-9-]+/g)].map(match => match[0]))]
  assert.ok(tokens.length > 0)
  for (const token of tokens) assert.ok(allowed.has(token), `unexpected theme token ${token}`)
  assert.doesNotMatch(css, /#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(|@import|url\(/i)
})

test('client wires the dock, AI preview, guarded writes, and settings-only configuration', () => {
  const source = read('src/client.js')
  for (const needle of [
    'conversation.input.dock', 'settings.section', "id: 'xqcify'", "id: 'dsh-xqcify'",
    'order: 26', 'order: 36', 'useInput', 'setDraft', 'useDocumentPortal', 'xqcifyEngine.rewrite',
    'callRewriteApi', "API_ROUTE = '/xqcify/api'",
    "role: 'switch'", "role: 'radiogroup'", "role: 'radio'", "'aria-checked'", 'aria-label',
    'button.label', 'btn.quick', 'btn.llm', 'btn.cancel', 'btn.restore', 'btn.fallback', 'btn.persona',
    'selectStructured', 'hasStructuredInput', 'draftProtected', 'draftUnverified',
    'readStoredDraftState', 'CONVERSATION_STORAGE_PREFIX', 'BUSY_PHASES', 'writeBlocked',
    'pendingBaseRef', 'requestIdRef', 'abortRequest', 'cancelLlm', 'error.draftChanged',
    'settings.title', 'settings.modelTitle', 'settings.save', 'settings.note',
    'settings.advancedTitle', 'settings.advancedNote', 'settings.advanced.', 'ADVANCED_FIELDS',
    'settingsSchema.SETTINGS_DEFAULTS', 'settingsSchema.normalizeSettings', 'settingsSchema.validateSettings',
    'bootstrapPrefs', 'hasStoredPrefs', 'patchAdvanced', 'validationErrorText', 'settings.syncFailed',
    'sessionId: props.sessionId',
    'savePrefs', 'PREFS_EVENT', 'LEGACY_SUITE_PREFS_KEY',
    "role: 'dialog'", "'aria-modal': 'true'", 'dialog.replace', 'dialog.reroll', 'dialog.pending',
  ]) assert.ok(source.includes(needle), `missing client contract piece: ${needle}`)
  assert.equal(source.includes('conversation.input.right'), false, 'the old right-slot button must not remain')
  for (const removed of ['setTier', 'setStt', 'setTargetLanguage']) {
    assert.equal(source.includes(removed), false, `toolbar configuration state must be gone: ${removed}`)
  }
  assert.equal((source.match(/h\(TierSelector/g) || []).length, 1, 'TierSelector must only be used by the Settings page')
  assert.equal(source.includes('/(^|\\n)> /'), false, 'quotes must come from the semantic draft, not a line-start guess')
  const dict = source.split('const LOCALES = {')[1].split('\n    let boundTranslate')[0]
  const usedKeys = new Set()
  for (const match of source.matchAll(/\b(?:t|tf)\('([^']+)'/g)) usedKeys.add(match[1])
  for (const key of usedKeys) {
    if (key === 'tier.' || key === 'lang.' || key.endsWith('.')) continue
    assert.equal((dict.match(new RegExp(`'${key.replace(/\./g, '\\.')}'`, 'g')) || []).length, 2, `missing bilingual key ${key}`)
  }
  for (const field of settings.ADVANCED_FIELDS) {
    for (const suffix of ['label', 'hint']) {
      const key = `settings.advanced.${field.key}.${suffix}`
      assert.equal((dict.match(new RegExp(`'${key.replace(/\./g, '\\.')}'`, 'g')) || []).length, 2, `missing bilingual advanced key ${key}`)
    }
  }
  for (const unit of ['chars', 'tokens', 's', 'ms', 'rank']) {
    const key = `settings.unit.${unit}`
    assert.equal((dict.match(new RegExp(`'${key.replace(/\./g, '\\.')}'`, 'g')) || []).length, 2, `missing bilingual unit key ${key}`)
  }
  for (const key of ['btn.quick', 'btn.llm', 'btn.restore', 'settings.modelTitle', 'settings.save', 'dialog.title', 'dialog.replace', 'error.draftChanged']) {
    assert.ok(usedKeys.has(key), `expected client to reference ${key}`)
  }
  for (const removed of ['button.open', 'button.apply', 'field.source', 'field.result', 'notice.structured', 'notice.copied', 'button.rewriteTitle', 'settings.autoSave']) {
    assert.equal(dict.includes(`'${removed}'`), false, `old popup copy should be gone: ${removed}`)
  }
})

test('toolbar hints explain each action, when it writes, and how to undo', () => {
  const source = read('src/client.js')
  for (const needle of [
    'const quickTip = tf(\'btn.quickTitle\'',
    'const aiTip = pendingLlm',
    'const personaTip = t(\'btn.personaTitle\')',
    'const restoreTip = t(\'btn.restoreTitle\')',
    'const toolbarLegend = pendingLlm',
    'h(\'div\', { className: \'dsh-xq-dock-legend\' }, toolbarLegend)',
    'title: quickTip',
    'title: aiTip',
    'title: personaTip',
    'title: restoreTip',
    'title: t(\'dialog.replaceTitle\')',
    't(\'dialog.rerollTitle\')',
    'title: t(\'dialog.closeTitle\')',
    'title: t(\'btn.fallbackTitle\')',
    't(\'toolbar.legendPending\')',
    'stateReason ? \' \' + stateReason : \'\'',
  ]) assert.ok(source.includes(needle), `missing button hint contract piece: ${needle}`)
  for (const phrase of [
    '不调用模型、不消耗额度',
    '先生成预览；点「替换到输入框」才会覆盖草稿',
    '/xqc-persona 前缀',
    '只保留最近一次',
    'no model call, no quota',
    'opens a preview. The draft changes only after you click Replace draft',
    '/xqc-persona prefix',
    'Only the latest baseline is kept',
  ]) assert.ok(source.includes(phrase), `button hint copy is missing: ${phrase}`)
})

test('built client loads, migrates legacy prefs, renders all advanced settings, and registers both entries', () => {
  let loaded = null
  const storage = new Map([
    ['dsh-xqc-suite:settings', JSON.stringify({ tier: 'rage128', stt: false, timeoutMs: null })],
  ])
  const sandbox = {
    window: {
      __ModuleLoader__: {
        load(definition) { loaded = definition },
      },
      localStorage: {
        getItem(key) { return storage.has(key) ? storage.get(key) : null },
        setItem(key, value) { storage.set(key, String(value)) },
        removeItem(key) { storage.delete(key) },
      },
    },
    document: {
      documentElement: { lang: 'zh-CN' },
      createElement() { return { dataset: {}, textContent: '', removed: false, remove() { this.removed = true } } },
      head: { children: [], appendChild(node) { this.children.push(node) } },
    },
    console,
  }
  vm.runInNewContext(read('client.js'), sandbox, { filename: 'client.js' })
  assert.ok(loaded, 'client did not call __ModuleLoader__.load')
  assert.equal(loaded.id, 'dsh-xqcify')
  assert.equal(typeof loaded.factory, 'function')
  const fakeReact = {
    Fragment: 'Fragment',
    createElement(type, props, ...children) {
      return { type, props: props || {}, children: children.flat(Infinity) }
    },
    useCallback: callback => callback,
    useEffect() {},
    useRef: value => ({ current: value }),
    useState: value => [typeof value === 'function' ? value() : value, () => {}],
  }
  const plugin = loaded.factory(name => {
    assert.equal(name, 'react')
    return fakeReact
  })
  assert.deepEqual(Array.from(plugin.inject), ['slots', 'locale'])
  assert.equal(typeof plugin.apply, 'function')
  const effects = []
  const injectedSlots = []
  const registrations = []
  let dictionary = null
  const ctx = {
    effect(callback, label) {
      const cleanup = callback()
      effects.push({ label, cleanup })
      return cleanup
    },
    locale: {
      register(namespace, dictionaries) {
        assert.equal(namespace, 'dsh-xqcify')
        dictionary = dictionaries
        return () => {}
      },
      bind() {
        return key => dictionary.zh[key] ?? dictionary.en[key] ?? key
      },
    },
    slots: {
      inject(key, callback) {
        injectedSlots.push(key)
        return callback()
      },
      register(options, view) {
        registrations.push({ options, view })
        return () => {}
      },
    },
  }
  plugin.apply(ctx)
  assert.deepEqual(injectedSlots, ['conversation.input.dock', 'settings.section'])
  assert.equal(registrations.length, 2)
  const [composer, settings] = registrations
  assert.equal(composer.options.id, 'xqcify')
  assert.equal(composer.options.order, 26)
  assert.equal(composer.options.name, 'conversation.input.dock')
  assert.equal(composer.options.label(), 'xQcify 提示词工具')
  assert.equal(typeof composer.view, 'function')
  assert.equal(settings.options.id, 'dsh-xqcify')
  assert.equal(settings.options.order, 36)
  assert.equal(settings.options.name, 'settings.section')
  assert.equal(settings.options.label(), 'xQcify')
  assert.equal(typeof settings.view, 'function')
  assert.notEqual(composer.view, settings.view)
  const settingsTree = settings.view({})
  const inputs = new Map()
  const activeTiers = []
  const visit = (node) => {
    if (node === null || node === undefined || typeof node !== 'object') return
    if (Array.isArray(node)) { for (const child of node) visit(child); return }
    if (typeof node.type === 'function') { visit(node.type(node.props || {})); return }
    if (node.type === 'input' && node.props && node.props.id) inputs.set(node.props.id, node)
    if (node.props && node.props.role === 'radio' && node.props['aria-checked'] === true) activeTiers.push(node.props['data-tier'])
    if (node.children) visit(node.children)
  }
  visit(settingsTree)
  assert.equal(activeTiers.length, 1)
  assert.equal(activeTiers[0], 'rage128')
  const expectedInputs = {
    'dsh-xq-timeout': '60',
    'dsh-xq-temperature': '0.7',
    'dsh-xq-maxInputChars': '20000',
    'dsh-xq-maxOutputTokensPlain': '4096',
    'dsh-xq-maxOutputTokensThinking': '32768',
    'dsh-xq-minTimeoutMs': '5',
    'dsh-xq-maxTimeoutMs': '300',
    'dsh-xq-modelInfoTimeoutMs': '1200',
    'dsh-xq-modelInfoTtlMs': '300',
    'dsh-xq-minRetryMs': '2000',
    'dsh-xq-skillRank': '550',
  }
  for (const [id, value] of Object.entries(expectedInputs)) {
    assert.ok(inputs.has(id), `settings UI is missing input ${id}`)
    assert.equal(inputs.get(id).props.value, value, `settings UI rendered the wrong value for ${id}`)
  }
  assert.equal(inputs.get('dsh-xq-timeout').props.min, '5')
  assert.equal(inputs.get('dsh-xq-timeout').props.max, '300')
  assert.equal(storage.get('dsh-xqcify:prefs'), undefined, 'rendering alone must not persist a migration')
  assert.equal(sandbox.document.head.children.length, 1)
  assert.match(sandbox.document.head.children[0].textContent, /\.dsh-xq-settings\{/)
  assert.match(sandbox.document.head.children[0].textContent, /\.dsh-xq-dialog\{/)
  assert.doesNotMatch(sandbox.document.head.children[0].textContent, /\.dsh-xq-slot\{/)
  for (const effect of effects) if (typeof effect.cleanup === 'function') effect.cleanup()
  assert.equal(sandbox.document.head.children[0].removed, true)
})

test('build is reproducible from vendored sources', () => {
  const result = require('node:child_process').spawnSync(process.execPath, ['scripts/build.mjs', '--check'], { cwd: root, encoding: 'utf8' })
  assert.equal(result.status, 0, result.stderr || result.stdout)
  assert.match(result.stdout, /up to date/)
})

async function testAsync(name, fn) {
  try {
    await fn()
    passed += 1
    console.log(`ok ${passed} - ${name}`)
  } catch (error) {
    console.error(`not ok - ${name}`)
    throw error
  }
}

function fakeApiRequest(method, pathname, payload) {
  const hasBody = payload !== undefined
  return {
    method,
    url: pathname,
    headers: hasBody ? { 'content-type': 'application/json' } : {},
    async *[Symbol.asyncIterator]() {
      if (hasBody) yield Buffer.from(JSON.stringify(payload))
    },
  }
}

function fakeApiResponse() {
  return {
    status: 0,
    headers: null,
    body: '',
    writableEnded: false,
    writeHead(status, headers) { this.status = status; this.headers = headers },
    end(body) { this.body = body; this.writableEnded = true },
    on() {},
    off() {},
  }
}

async function invokeApi(route, method, pathname, payload) {
  const req = fakeApiRequest(method, pathname, payload)
  const res = fakeApiResponse()
  await route.handler(req, res)
  assert.ok(res.writableEnded, `route ${pathname} did not end its response`)
  return { status: res.status, data: JSON.parse(res.body) }
}

async function createHostHarness(config = {}, llm, options = {}) {
  const host = await import(new URL('../index.js', import.meta.url))
  const providers = []
  const routes = []
  const cleanups = []
  const invalidations = { count: 0 }
  const ctx = {
    effect(callback) {
      const cleanup = callback()
      if (typeof cleanup === 'function') cleanups.push(cleanup)
      return cleanup
    },
    inject(_deps, callback) { callback(ctx) },
    get(key) {
      if (key === 'skills') return ctx.skills
      if (key === 'webServer') return ctx.webServer
      if (key === 'llm') return llm
      if (key === 'agents') return ctx.agents
      if (key === 'agentDefaultModel') return ctx.agentDefaultModel
      return undefined
    },
    agents: options.agents || { get() { return undefined } },
    agentDefaultModel: options.agentDefaultModel || { currentSelection() { return null } },
    skills: {
      registerProvider(create) {
        providers.push(create({
          signal: new AbortController().signal,
          invalidate() { invalidations.count += 1 },
        }))
        return () => {}
      },
    },
    webServer: {
      register(route) {
        routes.push(route)
        return () => {}
      },
    },
  }
  host.apply(ctx, config)
  assert.equal(providers.length, 1)
  assert.equal(routes.length, 1)
  return { ctx, provider: providers[0], route: routes[0], cleanups, invalidations }
}

await testAsync('local ESM engine exposes the v2.0.0 API and rewrites locally', async () => {
  const local = await import(new URL('../lib/local-engine.js', import.meta.url))
  assert.equal(typeof local.rewrite, 'function')
  assert.equal(typeof local.createRewriter, 'function')
  assert.equal(local.scenes.length, 23)
  const input = '优化登录页，首屏必须在 2 秒内出来，不要改接口。'
  const output = local.createRewriter()(input, { tier: 'live', stt: false })
  assert.ok(isSubsequence(input, output))
  assert.ok(output.includes('2 秒'))
})

await testAsync('host entry registers two Skills and a protected xQcify API route', async () => {
  const host = await import(new URL('../index.js', import.meta.url))
  assert.equal(host.name, 'dsh-xqcify')
  assert.equal(typeof host.apply, 'function')

  const providers = []
  const routes = []
  const cleanups = []
  const ctx = {
    effect(callback) {
      const cleanup = callback()
      if (typeof cleanup === 'function') cleanups.push(cleanup)
      return cleanup
    },
    inject(deps, callback) {
      assert.ok(Array.isArray(deps) && deps.length > 0)
      callback(ctx)
    },
    get(key) {
      if (key === 'skills') return ctx.skills
      if (key === 'webServer') return ctx.webServer
      return undefined
    },
    skills: {
      registerProvider(create) {
        providers.push(create({ signal: new AbortController().signal, invalidate() {} }))
        return () => {}
      },
    },
    webServer: {
      register(route) {
        routes.push(route)
        return () => {}
      },
    },
  }
  host.apply(ctx, {})
  assert.equal(providers.length, 1)
  assert.equal(routes.length, 1)
  assert.equal(routes[0].kind, 'prefix')
  assert.equal(routes[0].path, '/xqcify/api')
  assert.equal(routes[0].auth, 'required')
  assert.equal(typeof routes[0].handler, 'function')

  const listed = await providers[0].list({})
  assert.deepEqual(listed.map(item => item.name).sort(), ['xqc-persona', 'xqc-prompt-rewrite'])
  for (const item of listed) {
    const definition = await providers[0].get(item, {})
    assert.equal(definition.name, item.name)
    assert.ok(definition.content.length > 200)
  }
  for (const cleanup of cleanups) cleanup()
})

await testAsync('host config API reads legacy defaults, validates edits, and updates Skill rank', async () => {
  const harness = await createHostHarness({
    defaultTier: 'steady',
    defaultStt: false,
    temperature: 0.2,
    timeoutMs: 45000,
    skillRank: 640,
    provider: 'legacy',
    model: 'legacy-m',
  })
  try {
    const read = await invokeApi(harness.route, 'POST', '/xqcify/api/config', {})
    assert.equal(read.status, 200)
    assert.equal(read.data.ok, true)
    assert.equal(read.data.updated, false)
    assert.equal(read.data.settings.tier, 'steady')
    assert.equal(read.data.settings.stt, false)
    assert.equal(read.data.settings.temperature, 0.2)
    assert.equal(read.data.settings.timeoutMs, 45000)
    assert.equal(read.data.settings.skillRank, 640)
    assert.equal(read.data.settings.provider, '', 'legacy provider/model are a routing fallback, not a pinned Settings value')
    assert.equal(read.data.settings.model, '')
    assert.equal(read.data.provider, 'legacy')
    assert.equal(read.data.model, 'legacy-m')
    assert.equal(read.data.defaults.temperature, 0.7)
    assert.equal(read.data.limits.temperature.max, 2)
    assert.equal(read.data.fields.length, settings.ADVANCED_FIELDS.length)
    assert.equal(read.data.settingsVersion, settings.SETTINGS_VERSION)
    assert.equal(read.data.configProvider, 'legacy')
    assert.equal(read.data.configModel, 'legacy-m')

    const initialSkills = await harness.provider.list({})
    assert.equal(initialSkills.length, 2)
    for (const item of initialSkills) assert.equal(item.rank, 640)

    const update = await invokeApi(harness.route, 'POST', '/xqcify/api/config', {
      settings: {
        tier: 'live',
        stt: true,
        temperature: 0.15,
        maxInputChars: 1234,
        maxOutputTokensPlain: 512,
        maxOutputTokensThinking: 2048,
        minTimeoutMs: 5000,
        maxTimeoutMs: 30000,
        timeoutMs: 10000,
        modelInfoTimeoutMs: 200,
        modelInfoTtlMs: 1000,
        minRetryMs: 0,
        skillRank: 777,
        provider: 'wb',
        model: 'mock-model',
      },
    })
    assert.equal(update.status, 200)
    assert.equal(update.data.updated, true)
    assert.equal(update.data.settings.temperature, 0.15)
    assert.equal(update.data.settings.maxInputChars, 1234)
    assert.equal(update.data.settings.maxOutputTokensPlain, 512)
    assert.equal(update.data.settings.maxOutputTokensThinking, 2048)
    assert.equal(update.data.settings.maxTimeoutMs, 30000)
    assert.equal(update.data.settings.skillRank, 777)
    assert.equal(update.data.settings.provider, 'wb')
    assert.equal(update.data.settings.model, 'mock-model')
    assert.equal(update.data.maxTokens, 512)

    const updatedSkills = await harness.provider.list({})
    for (const item of updatedSkills) assert.equal(item.rank, 777)
    assert.ok(harness.invalidations.count >= 1, 'changing skillRank must invalidate the Skills catalog')

    const invalid = await invokeApi(harness.route, 'POST', '/xqcify/api/config', {
      settings: { temperature: 9 },
    })
    assert.equal(invalid.status, 400)
    assert.equal(invalid.data.code, 'invalid_settings')
    assert.equal(invalid.data.errors[0].field, 'temperature')
    const afterInvalid = await invokeApi(harness.route, 'POST', '/xqcify/api/config', {})
    assert.equal(afterInvalid.data.settings.temperature, 0.15)
    assert.equal(afterInvalid.data.settings.skillRank, 777)

    const notObject = await invokeApi(harness.route, 'POST', '/xqcify/api/config', { settings: [] })
    assert.equal(notObject.status, 400)
    assert.equal(notObject.data.code, 'invalid_settings')
  } finally {
    for (const cleanup of harness.cleanups) cleanup()
  }
})

await testAsync('host AI rewrite consumes the latest validated settings snapshot immediately', async () => {
  const captured = []
  const llm = {
    async resolveModelInfo() {
      return { defaultMaxTokens: 8000, reasoning: { efforts: [{ id: 'off' }] } }
    },
    stream(options) {
      captured.push(options)
      return (async function* () {
        yield { type: 'text-delta', text: 'Mock xQc rewrite' }
        yield { type: 'finish', reason: { kind: 'stop' } }
      })()
    },
  }
  const harness = await createHostHarness({ provider: 'legacy', model: 'legacy-m' }, llm)
  try {
    const update = await invokeApi(harness.route, 'POST', '/xqcify/api/config', {
      settings: {
        provider: 'wb',
        model: 'mock-model',
        temperature: 0.15,
        maxInputChars: 1234,
        maxOutputTokensPlain: 512,
        maxOutputTokensThinking: 2048,
        minTimeoutMs: 5000,
        maxTimeoutMs: 30000,
        timeoutMs: 10000,
        modelInfoTimeoutMs: 200,
        modelInfoTtlMs: 1000,
        minRetryMs: 0,
      },
    })
    assert.equal(update.status, 200)

    const rewritten = await invokeApi(harness.route, 'POST', '/xqcify/api/rewrite', {
      text: '优化登录页，不要改接口。',
      mode: 'llm',
      requestId: 'req-settings-1',
    })
    assert.equal(rewritten.status, 200)
    assert.equal(rewritten.data.ok, true)
    assert.equal(rewritten.data.value.rewritten, 'Mock xQc rewrite')
    assert.equal(rewritten.data.value.provider, 'wb')
    assert.equal(rewritten.data.value.model, 'mock-model')
    assert.equal(rewritten.data.value.maxTokens, 512)
    assert.equal(captured.length, 1)
    assert.equal(captured[0].temperature, 0.15)
    assert.equal(captured[0].maxTokens, 512)
    assert.equal(captured[0].provider, 'wb')
    assert.equal(captured[0].model, 'mock-model')
    assert.match(captured[0].messages[0].content[0].text, /优化登录页/)

    const tooLong = await invokeApi(harness.route, 'POST', '/xqcify/api/rewrite', {
      text: 'x'.repeat(1235),
      mode: 'local',
    })
    assert.equal(tooLong.status, 400)
    assert.equal(tooLong.data.code, 'too_long')
    assert.match(tooLong.data.error.message, /1234/)
    assert.equal(captured.length, 1, 'the too-long request must not reach the model')

    const secondUpdate = await invokeApi(harness.route, 'POST', '/xqcify/api/config', {
      settings: { temperature: 0.25 },
    })
    assert.equal(secondUpdate.status, 200)
    const secondRewrite = await invokeApi(harness.route, 'POST', '/xqcify/api/rewrite', {
      text: '优化登录页，不要改接口。',
      mode: 'llm',
      requestId: 'req-settings-2',
    })
    assert.equal(secondRewrite.status, 200)
    assert.equal(captured.length, 2)
    assert.equal(captured[1].temperature, 0.25)

    const local = await invokeApi(harness.route, 'POST', '/xqcify/api/rewrite', {
      text: '优化登录页，不要改接口。',
      mode: 'local',
      tier: 'steady',
      stt: false,
    })
    assert.equal(local.status, 200)
    assert.equal(local.data.value.mode, 'local')
    assert.equal(local.data.value.tier, 'steady')
    assert.equal(local.data.value.stt, false)
    assert.equal(typeof local.data.value.rewritten, 'string')
    assert.ok(local.data.value.rewritten.length > 0)
  } finally {
    for (const cleanup of harness.cleanups) cleanup()
  }
})

await testAsync('host AI rewrite follows the requesting session model unless a dedicated model is pinned', async () => {
  const captured = []
  const llm = {
    async resolveModelInfo() {
      return { defaultMaxTokens: 8000, reasoning: { efforts: [{ id: 'off' }] } }
    },
    stream(options) {
      captured.push(options)
      return (async function* () {
        yield { type: 'text-delta', text: 'Session xQc rewrite' }
        yield { type: 'finish', reason: { kind: 'stop' } }
      })()
    },
  }
  const sessions = {
    'session-a': { provider: 'session-provider-a', model: 'session-model-a' },
    'session-b': { provider: 'session-provider-b', model: 'session-model-b' },
  }
  const harness = await createHostHarness({}, llm, {
    agents: {
      get(id) {
        return id in sessions ? { model: { current() { return sessions[id] } } } : undefined
      },
    },
    agentDefaultModel: {
      currentSelection() { return { provider: 'global-provider', model: 'global-model' } },
    },
  })
  try {
    const request = (sessionId, requestId) => invokeApi(harness.route, 'POST', '/xqcify/api/rewrite', {
      text: '优化登录页，不要改接口。',
      mode: 'llm',
      requestId,
      ...(sessionId === undefined ? {} : { sessionId }),
    })

    const first = await request('session-a', 'req-session-a')
    assert.equal(first.status, 200)
    assert.equal(first.data.value.provider, 'session-provider-a')
    assert.equal(first.data.value.model, 'session-model-a')

    const second = await request('session-b', 'req-session-b')
    assert.equal(second.status, 200)
    assert.equal(second.data.value.provider, 'session-provider-b')
    assert.equal(second.data.value.model, 'session-model-b')
    assert.equal(captured[0].provider, 'session-provider-a')
    assert.equal(captured[1].provider, 'session-provider-b')

    const unknownSession = await request('session-unknown', 'req-session-unknown')
    assert.equal(unknownSession.status, 200)
    assert.equal(unknownSession.data.value.provider, 'global-provider')
    assert.equal(unknownSession.data.value.model, 'global-model')

    const noSession = await request(undefined, 'req-session-none')
    assert.equal(noSession.status, 200)
    assert.equal(noSession.data.value.provider, 'global-provider')
    assert.equal(captured[2].provider, 'global-provider')
    assert.equal(captured[3].provider, 'global-provider')

    const pin = await invokeApi(harness.route, 'POST', '/xqcify/api/config', {
      settings: { provider: 'pinned-provider', model: 'pinned-model' },
    })
    assert.equal(pin.status, 200)
    const pinned = await request('session-a', 'req-session-pinned')
    assert.equal(pinned.status, 200)
    assert.equal(pinned.data.value.provider, 'pinned-provider')
    assert.equal(pinned.data.value.model, 'pinned-model')
    assert.equal(captured[4].provider, 'pinned-provider')

    const unpin = await invokeApi(harness.route, 'POST', '/xqcify/api/config', {
      settings: { provider: '', model: '' },
    })
    assert.equal(unpin.status, 200)
    const followAgain = await request('session-a', 'req-session-follow-again')
    assert.equal(followAgain.status, 200)
    assert.equal(followAgain.data.value.provider, 'session-provider-a')
    assert.equal(followAgain.data.value.model, 'session-model-a')
    assert.equal(captured[5].provider, 'session-provider-a')
  } finally {
    for (const cleanup of harness.cleanups) cleanup()
  }
})

await testAsync('host session model outranks the legacy cordis routing fallback', async () => {
  const captured = []
  const llm = {
    async resolveModelInfo() { return null },
    stream(options) {
      captured.push(options)
      return (async function* () {
        yield { type: 'text-delta', text: 'Legacy-aware xQc rewrite' }
        yield { type: 'finish', reason: { kind: 'stop' } }
      })()
    },
  }
  const harness = await createHostHarness({ provider: 'legacy-provider', model: 'legacy-model' }, llm, {
    agents: {
      get(id) {
        return id === 'session-a'
          ? { model: { current() { return { provider: 'session-provider', model: 'session-model' } } } }
          : undefined
      },
    },
  })
  try {
    const sessionResult = await invokeApi(harness.route, 'POST', '/xqcify/api/rewrite', {
      text: '优化登录页，不要改接口。',
      mode: 'llm',
      requestId: 'req-session-legacy',
      sessionId: 'session-a',
    })
    assert.equal(sessionResult.status, 200)
    assert.equal(sessionResult.data.value.provider, 'session-provider')
    assert.equal(sessionResult.data.value.model, 'session-model')
    assert.equal(captured[0].provider, 'session-provider')

    const fallback = await invokeApi(harness.route, 'POST', '/xqcify/api/rewrite', {
      text: '优化登录页，不要改接口。',
      mode: 'llm',
      requestId: 'req-session-legacy-fallback',
      sessionId: 'session-unknown',
    })
    assert.equal(fallback.status, 200)
    assert.equal(fallback.data.value.provider, 'legacy-provider')
    assert.equal(fallback.data.value.model, 'legacy-model')
    assert.equal(captured[1].provider, 'legacy-provider')
  } finally {
    for (const cleanup of harness.cleanups) cleanup()
  }
})

await testAsync('host retry budget and minimum-retry threshold come from settings', async () => {
  const info = { defaultMaxTokens: 8000, reasoning: { efforts: [{ id: 'off' }] } }
  const baseSettings = {
    provider: 'wb',
    model: 'mock-model',
    timeoutMs: 10000,
    minTimeoutMs: 5000,
    maxTimeoutMs: 30000,
    maxOutputTokensPlain: 512,
    maxOutputTokensThinking: 2048,
    maxInputChars: 20000,
    modelInfoTimeoutMs: 200,
    modelInfoTtlMs: 1000,
  }

  const retryCaptured = []
  const retryLlm = {
    async resolveModelInfo() { return info },
    stream(options) {
      retryCaptured.push(options)
      const call = retryCaptured.length
      return (async function* () {
        if (call === 1) {
          yield { type: 'finish', reason: { kind: 'max-tokens' } }
          return
        }
        yield { type: 'text-delta', text: 'Retried xQc rewrite' }
        yield { type: 'finish', reason: { kind: 'stop' } }
      })()
    },
  }
  const retryHarness = await createHostHarness({ provider: 'legacy', model: 'legacy-m' }, retryLlm)
  try {
    const update = await invokeApi(retryHarness.route, 'POST', '/xqcify/api/config', {
      settings: { ...baseSettings, minRetryMs: 0, temperature: 0.7 },
    })
    assert.equal(update.status, 200)
    const rewritten = await invokeApi(retryHarness.route, 'POST', '/xqcify/api/rewrite', {
      text: '优化登录页，不要改接口。',
      mode: 'llm',
      requestId: 'req-retry-1',
    })
    assert.equal(rewritten.status, 200)
    assert.equal(rewritten.data.value.rewritten, 'Retried xQc rewrite')
    assert.equal(rewritten.data.value.maxTokens, 2048)
    assert.equal(retryCaptured.length, 2)
    assert.equal(retryCaptured[0].maxTokens, 512)
    assert.equal(retryCaptured[1].maxTokens, 2048)
  } finally {
    for (const cleanup of retryHarness.cleanups) cleanup()
  }

  const noRetryCaptured = []
  const noRetryLlm = {
    async resolveModelInfo() { return info },
    stream(options) {
      noRetryCaptured.push(options)
      return (async function* () {
        yield { type: 'finish', reason: { kind: 'max-tokens' } }
      })()
    },
  }
  const noRetryHarness = await createHostHarness({ provider: 'legacy', model: 'legacy-m' }, noRetryLlm)
  try {
    const update = await invokeApi(noRetryHarness.route, 'POST', '/xqcify/api/config', {
      settings: { ...baseSettings, minRetryMs: 60000, temperature: 0.7 },
    })
    assert.equal(update.status, 200)
    const truncated = await invokeApi(noRetryHarness.route, 'POST', '/xqcify/api/rewrite', {
      text: '优化登录页，不要改接口。',
      mode: 'llm',
      requestId: 'req-retry-2',
    })
    assert.equal(truncated.status, 500)
    assert.equal(truncated.data.code, 'truncated')
    assert.equal(noRetryCaptured.length, 1, 'minRetryMs must suppress the retry when little time remains')
    assert.equal(noRetryCaptured[0].maxTokens, 512)
  } finally {
    for (const cleanup of noRetryHarness.cleanups) cleanup()
  }
})

console.log(`\n${passed} tests passed`)
