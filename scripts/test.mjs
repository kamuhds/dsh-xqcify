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

test('manifest identifies the bundle, client half, and DSH compatibility', () => {
  assert.equal(packageJson.name, 'dsh-xqcify')
  assert.equal(packageJson.version, '1.1.0')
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
  for (const required of ['lib/local-engine.js', 'skills/xqc-persona/SKILL.md', 'skills/xqc-prompt-rewrite/SKILL.md']) {
    assert.ok(exists(required), `missing integrated suite file ${required}`)
  }
})

test('bundle patch inserts one xqcify row', () => {
  const patch = read('cordis.patch.yml')
  assert.match(patch, /-\s+id:\s*xqcify/)
  assert.match(patch, /name:\s*['"]?dsh-xqcify['"]?/)
  assert.equal((patch.match(/\bid:\s*xqcify\b/g) || []).length, 1)
})

test('Host entry exposes the integrated xQcify host plugin', () => {
  const host = read('index.js')
  assert.match(host, /export const name = 'dsh-xqcify'/)
  assert.match(host, /export function apply\(ctx, config = \{\}\)/)
  assert.match(host, /from '\.\/lib\/local-engine\.js'/)
  assert.match(host, /ctx\.inject\(\['skills'\]/)
  assert.match(host, /ctx\.inject\(\['webServer'\]/)
  assert.match(host, /registerProvider/)
  assert.match(host, /auth: 'required'/)
  assert.match(host, /path: '\/xqcify\/api'/)
  assert.match(host, /provider: 'dsh-xqcify'/)
  assert.doesNotMatch(host, /xqc-suite|source: \{ kind: 'plugin'/)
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
    if (key === 'tier.' || key === 'lang.') continue
    assert.equal((dict.match(new RegExp(`'${key.replace(/\./g, '\\.')}'`, 'g')) || []).length, 2, `missing bilingual key ${key}`)
  }
  for (const key of ['btn.quick', 'btn.llm', 'btn.restore', 'settings.modelTitle', 'settings.save', 'dialog.title', 'dialog.replace', 'error.draftChanged']) {
    assert.ok(usedKeys.has(key), `expected client to reference ${key}`)
  }
  for (const removed of ['button.open', 'button.apply', 'field.source', 'field.result', 'notice.structured', 'notice.copied', 'button.rewriteTitle', 'settings.autoSave']) {
    assert.equal(dict.includes(`'${removed}'`), false, `old popup copy should be gone: ${removed}`)
  }
})

test('built client module loads and registers its dock and settings entries without side effects', () => {
  let loaded = null
  const sandbox = {
    window: {
      __ModuleLoader__: {
        load(definition) { loaded = definition },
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
    createElement() { throw new Error('render is not part of this smoke test') },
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

console.log(`\n${passed} tests passed`)
