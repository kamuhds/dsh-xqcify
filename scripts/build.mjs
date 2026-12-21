import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const enginePath = path.join(root, 'vendor', 'xqcify-v2.js')
const settingsSchemaPath = path.join(root, 'lib', 'settings-schema.cjs')
const templatePath = path.join(root, 'src', 'client.js')
const outputPath = path.join(root, 'client.js')
const marker = '/* @@XQCIFY_ENGINE@@ */'
const settingsMarker = '/* @@XQCIFY_SETTINGS_SCHEMA@@ */'

const engine = fs.readFileSync(enginePath, 'utf8').replace(/^\uFEFF/, '').replace(/\r\n/g, '\n')
const settingsSchema = fs.readFileSync(settingsSchemaPath, 'utf8').replace(/^\uFEFF/, '').replace(/\r\n/g, '\n')
const template = fs.readFileSync(templatePath, 'utf8').replace(/\r\n/g, '\n')

if (!template.includes(marker)) {
  throw new Error(`src/client.js is missing the engine marker: ${marker}`)
}
if (!template.includes(settingsMarker)) {
  throw new Error(`src/client.js is missing the settings schema marker: ${settingsMarker}`)
}

const wrappedEngine = [
  '// --- vendored xQcify v2.0.0 engine (original source inside an isolated module wrapper) ---',
  'const xqcifyEngineModule = { exports: {} };',
  '((globalThis, module) => {',
  engine.trimEnd(),
  '})({}, xqcifyEngineModule);',
  'const xqcifyEngine = xqcifyEngineModule.exports;',
  '// --- end vendored engine ---',
].join('\n')

const wrappedSettingsSchema = [
  '// --- shared settings schema (single source of truth for defaults, limits, validation) ---',
  'const xqcifySettingsSchemaModule = { exports: {} };',
  '((module, exports) => {',
  settingsSchema.trimEnd(),
  '})(xqcifySettingsSchemaModule, xqcifySettingsSchemaModule.exports);',
  'const settingsSchema = xqcifySettingsSchemaModule.exports;',
  '// --- end shared settings schema ---',
].join('\n')

const banner = [
  '/*',
  ' * dsh-xqcify — generated browser half',
  ' * (src/client.js + vendor/xqcify-v2.js + lib/settings-schema.cjs).',
  ' * xQcify engine adapted from https://github.com/wishlessable/xQcify-for-Codex (v2.0.0).',
  ' * Original engine Copyright (c) 2026 wishlessable and contributors, MIT License.',
  ' * See vendor/xqcify-v2.js and THIRD_PARTY_NOTICES.md for the full notice.',
  ' */',
  '',
].join('\n')

// Use a replacer function: the engine contains "$" tokens that String.replace
// would otherwise interpret as replacement patterns.
const output = (banner + template
  .replace(settingsMarker, () => wrappedSettingsSchema)
  .replace(marker, () => wrappedEngine))
  .replace(/\r\n/g, '\n')
  .replace(/\n+$/, '\n')
const digest = crypto.createHash('sha256').update(engine).digest('hex')

if (process.argv.includes('--check')) {
  const existing = fs.existsSync(outputPath) ? fs.readFileSync(outputPath, 'utf8').replace(/\r\n/g, '\n') : ''
  if (existing !== output) {
    console.error('client.js is stale; run `node scripts/build.mjs`')
    process.exitCode = 1
  } else {
    console.log('client.js is up to date')
  }
} else {
  fs.writeFileSync(outputPath, output, 'utf8')
  console.log(`built client.js: ${output.length} chars, engine ${engine.length} chars, sha256 ${digest.slice(0, 16)}…`)
}
