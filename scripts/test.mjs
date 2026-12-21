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
  assert.equal(packageJson.type, 'module')
  assert.equal(packageJson.license, 'MIT')
  assert.equal(packageJson.dsh.bundle.patch, './cordis.patch.yml')
  assert.equal(packageJson.dsh.client.platform, 'web')
  assert.equal(packageJson.dsh.client.immediately, true)
  assert.ok(packageJson.dsh.client.inject.includes('@deepseek-ai/dsh-client-locale'))
  assert.ok(packageJson.dsh.client.inject.includes('@deepseek-ai/dsh-client-ui-conversation'))
  assert.equal(packageJson.engines.dsh, '^0.3.0-rc.2')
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
  assert.ok(packageJson.files.includes('locale/*.json'))
})

test('bundle patch inserts one xqcify row', () => {
  const patch = read('cordis.patch.yml')
  assert.match(patch, /-\s+id:\s*xqcify/)
  assert.match(patch, /name:\s*['"]?dsh-xqcify['"]?/)
  assert.equal((patch.match(/\bid:\s*xqcify\b/g) || []).length, 1)
})

test('Host entry is a valid no-op module', () => {
  assert.match(read('index.js'), /export function apply\(\) \{\}/)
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
  assert.match(icon, /aria-label="xQcify prompt rewriter"/)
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

test('client wires direct composer rewriting, undo, and localized settings copy', () => {
  const source = read('src/client.js')
  for (const needle of [
    'conversation.input.right', 'settings.section', "id: 'xqcify'", "id: 'dsh-xqcify'",
    'order: 21', 'order: 36', 'useInput', 'setDraft', 'useDocumentPortal', 'xqcifyEngine.rewrite',
    "role: 'switch'", "role: 'radiogroup'", "role: 'radio'", "'aria-checked'", 'aria-label',
    'button.label', 'button.rewriteTitle', 'button.undo', 'button.protected', 'button.empty',
    'selectStructured', 'hasStructuredInput', 'draftProtected', 'draftUnverified',
    'readStoredDraftState', 'CONVERSATION_STORAGE_PREFIX', 'settings.title', 'settings.note',
    'savePrefs', 'PREFS_EVENT',
  ]) assert.ok(source.includes(needle), `missing client contract piece: ${needle}`)
  assert.equal(source.includes('/(^|\\n)> /'), false, 'quotes must come from the semantic draft, not a line-start guess')
  for (const removed of ["role: 'dialog'", "'aria-modal'", 'useId', 'dsh-xq-dialog', 'dsh-xq-backdrop']) {
    assert.equal(source.includes(removed), false, `old popup contract should be gone: ${removed}`)
  }
  const dict = source.split('const LOCALES = {')[1].split('\n    let boundTranslate')[0]
  for (const key of [
    'button.label', 'button.rewriteTitle', 'button.undo', 'button.busy', 'button.protected',
    'button.empty', 'button.dismiss', 'field.style', 'field.styleHint', 'field.stt', 'field.sttHint',
    'tier.steady.label', 'tier.live.label', 'tier.rage128.label', 'badge.sttOn', 'badge.sttOff',
    'settings.nav', 'settings.title', 'settings.desc', 'settings.note', 'settings.autoSave',
    'error.rewrite', 'error.undo', 'footer.local', 'footer.version',
  ]) {
    assert.equal((dict.match(new RegExp(`'${key.replace(/\./g, '\\.')}'`, 'g')) || []).length, 2, `missing bilingual key ${key}`)
  }
  for (const removed of ['button.open', 'button.apply', 'field.source', 'field.result', 'notice.structured', 'notice.copied']) {
    assert.equal(dict.includes(`'${removed}'`), false, `old popup copy should be gone: ${removed}`)
  }
})

test('built client module loads and registers its composer and settings entries without side effects', () => {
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
  assert.deepEqual(injectedSlots, ['conversation.input.right', 'settings.section'])
  assert.equal(registrations.length, 2)
  const [composer, settings] = registrations
  assert.equal(composer.options.id, 'xqcify')
  assert.equal(composer.options.order, 21)
  assert.equal(composer.options.name, 'conversation.input.right')
  assert.equal(composer.options.label(), 'xQcify 改写提示词')
  assert.equal(typeof composer.view, 'function')
  assert.equal(settings.options.id, 'dsh-xqcify')
  assert.equal(settings.options.order, 36)
  assert.equal(settings.options.name, 'settings.section')
  assert.equal(settings.options.label(), 'xQcify')
  assert.equal(typeof settings.view, 'function')
  assert.notEqual(composer.view, settings.view)
  assert.equal(sandbox.document.head.children.length, 1)
  assert.match(sandbox.document.head.children[0].textContent, /\.dsh-xq-settings\{/)
  assert.doesNotMatch(sandbox.document.head.children[0].textContent, /\.dsh-xq-dialog\{/)
  for (const effect of effects) if (typeof effect.cleanup === 'function') effect.cleanup()
  assert.equal(sandbox.document.head.children[0].removed, true)
})

test('build is reproducible from vendored sources', () => {
  const result = require('node:child_process').spawnSync(process.execPath, ['scripts/build.mjs', '--check'], { cwd: root, encoding: 'utf8' })
  assert.equal(result.status, 0, result.stderr || result.stdout)
  assert.match(result.stdout, /up to date/)
})

console.log(`\n${passed} tests passed`)
