'use strict'

/**
 * Single source of truth for every user-tunable xQcify setting.
 *
 * This module is intentionally dependency-free CommonJS so the Host entry can
 * import it directly and `scripts/build.mjs` can embed the exact same code into
 * the browser bundle. Defaults, bounds, normalization, validation and the
 * advanced-field metadata therefore cannot drift between Host and client.
 */

const SETTINGS_VERSION = 2
const TIER_VALUES = Object.freeze(['steady', 'live', 'rage128'])
const LANG_VALUES = Object.freeze(['auto', 'zh', 'en'])

const SETTINGS_DEFAULTS = Object.freeze({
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

const SETTINGS_LIMITS = Object.freeze({
  timeoutMs: Object.freeze({ min: 1000, max: 600000, step: 1000, integer: true }),
  minTimeoutMs: Object.freeze({ min: 1000, max: 60000, step: 1000, integer: true }),
  maxTimeoutMs: Object.freeze({ min: 5000, max: 600000, step: 1000, integer: true }),
  temperature: Object.freeze({ min: 0, max: 2, step: 0.1, integer: false }),
  maxInputChars: Object.freeze({ min: 1000, max: 200000, step: 1000, integer: true }),
  maxOutputTokensPlain: Object.freeze({ min: 256, max: 32768, step: 256, integer: true }),
  maxOutputTokensThinking: Object.freeze({ min: 1024, max: 131072, step: 1024, integer: true }),
  modelInfoTimeoutMs: Object.freeze({ min: 100, max: 10000, step: 100, integer: true }),
  modelInfoTtlMs: Object.freeze({ min: 0, max: 86400000, step: 1000, integer: true }),
  minRetryMs: Object.freeze({ min: 0, max: 60000, step: 100, integer: true }),
  skillRank: Object.freeze({ min: 0, max: 10000, step: 1, integer: true }),
})

/**
 * Host-only numeric settings exposed by the Settings page. `scale` converts
 * the stored unit (ms where applicable) to the friendlier display unit.
 */
const ADVANCED_FIELDS = Object.freeze([
  Object.freeze({ key: 'temperature', unit: '', scale: 1 }),
  Object.freeze({ key: 'maxInputChars', unit: 'chars', scale: 1 }),
  Object.freeze({ key: 'maxOutputTokensPlain', unit: 'tokens', scale: 1 }),
  Object.freeze({ key: 'maxOutputTokensThinking', unit: 'tokens', scale: 1 }),
  Object.freeze({ key: 'minTimeoutMs', unit: 's', scale: 0.001 }),
  Object.freeze({ key: 'maxTimeoutMs', unit: 's', scale: 0.001 }),
  Object.freeze({ key: 'modelInfoTimeoutMs', unit: 'ms', scale: 1 }),
  Object.freeze({ key: 'modelInfoTtlMs', unit: 's', scale: 0.001 }),
  Object.freeze({ key: 'minRetryMs', unit: 'ms', scale: 1 }),
  Object.freeze({ key: 'skillRank', unit: 'rank', scale: 1 }),
])
const ADVANCED_KEYS = Object.freeze(ADVANCED_FIELDS.map(field => field.key))

const BOOLEAN_KEYS = Object.freeze(['enabled', 'stt', 'roleEnhance'])
const STRING_KEYS = Object.freeze(['provider', 'model'])

function isRecord(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function toBoolean(value, fallback) {
  if (typeof value === 'boolean') return value
  if (value === 1 || value === 0) return value === 1
  if (typeof value === 'string') {
    const normalized = value.trim().toLowerCase()
    if (normalized === 'true' || normalized === '1' || normalized === 'yes' || normalized === 'on') return true
    if (normalized === 'false' || normalized === '0' || normalized === 'no' || normalized === 'off') return false
  }
  return fallback
}

function toText(value, fallback) {
  return typeof value === 'string' ? value.trim() : fallback
}

function toNumber(value, fallback, limit) {
  let number = typeof value === 'number' ? value : (typeof value === 'string' && value.trim() !== '' ? Number(value) : NaN)
  if (!Number.isFinite(number)) return fallback
  if (limit.integer) number = Math.round(number)
  else number = Math.round(number * 10000) / 10000
  return Math.min(limit.max, Math.max(limit.min, number))
}

function baseValue(base, key) {
  return base[key] === undefined ? SETTINGS_DEFAULTS[key] : base[key]
}

function normalizedNumber(source, base, key) {
  const limit = SETTINGS_LIMITS[key]
  const fallback = toNumber(baseValue(base, key), SETTINGS_DEFAULTS[key], limit)
  return toNumber(source[key] === undefined ? baseValue(base, key) : source[key], fallback, limit)
}

/**
 * Produce a complete, always-valid settings object. Missing or malformed fields
 * fall back to `fallback` (then the schema defaults); numbers are clamped and
 * cross-field invariants are repaired. Use `validateSettings` when a user edit
 * must be rejected instead of silently repaired.
 */
function normalizeSettings(input, fallback = SETTINGS_DEFAULTS) {
  const source = isRecord(input) ? input : {}
  const base = isRecord(fallback) ? fallback : SETTINGS_DEFAULTS

  const tierFallback = TIER_VALUES.includes(baseValue(base, 'tier')) ? baseValue(base, 'tier') : SETTINGS_DEFAULTS.tier
  const rawTier = source.tier ?? source.defaultTier ?? tierFallback
  const langFallback = LANG_VALUES.includes(baseValue(base, 'lang')) ? baseValue(base, 'lang') : SETTINGS_DEFAULTS.lang
  const rawLang = source.lang ?? source.defaultLang ?? langFallback
  const rawStt = source.stt ?? source.defaultStt ?? baseValue(base, 'stt')
  const rawEnabled = source.enabled ?? source.toolbarEnabled ?? baseValue(base, 'enabled')

  const settings = {
    enabled: toBoolean(rawEnabled, toBoolean(baseValue(base, 'enabled'), SETTINGS_DEFAULTS.enabled)),
    tier: TIER_VALUES.includes(rawTier) ? rawTier : tierFallback,
    stt: toBoolean(rawStt, toBoolean(baseValue(base, 'stt'), SETTINGS_DEFAULTS.stt)),
    provider: toText(source.provider === undefined ? baseValue(base, 'provider') : source.provider, toText(baseValue(base, 'provider'), '')),
    model: toText(source.model === undefined ? baseValue(base, 'model') : source.model, toText(baseValue(base, 'model'), '')),
    lang: LANG_VALUES.includes(rawLang) ? rawLang : langFallback,
    roleEnhance: toBoolean(source.roleEnhance === undefined ? baseValue(base, 'roleEnhance') : source.roleEnhance,
      toBoolean(baseValue(base, 'roleEnhance'), SETTINGS_DEFAULTS.roleEnhance)),
  }

  for (const key of Object.keys(SETTINGS_LIMITS)) settings[key] = normalizedNumber(source, base, key)

  // Cross-field invariants: keep the thinking budget at least as large as the
  // plain budget, keep both timeout bounds ordered, then fit the main timeout.
  if (settings.maxOutputTokensThinking < settings.maxOutputTokensPlain) {
    settings.maxOutputTokensThinking = settings.maxOutputTokensPlain
  }
  if (settings.maxTimeoutMs <= settings.minTimeoutMs) {
    settings.maxTimeoutMs = Math.min(SETTINGS_LIMITS.maxTimeoutMs.max, settings.minTimeoutMs + 1000)
    if (settings.maxTimeoutMs <= settings.minTimeoutMs) {
      settings.minTimeoutMs = Math.max(SETTINGS_LIMITS.minTimeoutMs.min, settings.maxTimeoutMs - 1000)
    }
  }
  settings.timeoutMs = Math.min(settings.maxTimeoutMs, Math.max(settings.minTimeoutMs, settings.timeoutMs))
  return settings
}

function rangeText(limit) {
  return `${limit.min}–${limit.max}`
}

/**
 * Validate a partial or complete settings edit against the same schema used by
 * `normalizeSettings`. Missing fields inherit `base`; relationships are checked
 * against the merged values. Returns machine-readable errors for the UI.
 */
function validateSettings(input, base = SETTINGS_DEFAULTS) {
  if (!isRecord(input)) {
    return { ok: false, errors: [{ field: 'settings', code: 'not_object', message: 'Settings must be an object.' }] }
  }
  const safeBase = normalizeSettings(base)
  const values = { ...safeBase, ...input }
  const errors = []

  for (const [key, limit] of Object.entries(SETTINGS_LIMITS)) {
    if (!(key in input)) continue
    const raw = input[key]
    if (typeof raw !== 'number' || !Number.isFinite(raw)) {
      errors.push({ field: key, code: 'not_number', message: `${key} must be a finite number.` })
      continue
    }
    if (limit.integer && !Number.isInteger(raw)) {
      errors.push({ field: key, code: 'not_integer', message: `${key} must be an integer.` })
    }
    if (raw < limit.min || raw > limit.max) {
      errors.push({ field: key, code: 'out_of_range', min: limit.min, max: limit.max, message: `${key} must be between ${rangeText(limit)}.` })
    }
  }

  for (const key of BOOLEAN_KEYS) {
    if (key in input && typeof input[key] !== 'boolean') {
      errors.push({ field: key, code: 'invalid_boolean', message: `${key} must be true or false.` })
    }
  }
  for (const key of STRING_KEYS) {
    if (key in input && typeof input[key] !== 'string') {
      errors.push({ field: key, code: 'invalid_string', message: `${key} must be a string.` })
    }
  }
  if ('tier' in input && !TIER_VALUES.includes(input.tier)) {
    errors.push({ field: 'tier', code: 'invalid_enum', message: `tier must be one of ${TIER_VALUES.join(', ')}.` })
  }
  if ('lang' in input && !LANG_VALUES.includes(input.lang)) {
    errors.push({ field: 'lang', code: 'invalid_enum', message: `lang must be one of ${LANG_VALUES.join(', ')}.` })
  }

  if (typeof values.maxOutputTokensThinking === 'number' && typeof values.maxOutputTokensPlain === 'number'
    && values.maxOutputTokensThinking < values.maxOutputTokensPlain) {
    errors.push({
      field: 'maxOutputTokensThinking',
      code: 'must_be_gte_plain',
      message: 'maxOutputTokensThinking must be at least maxOutputTokensPlain.',
    })
  }
  if (typeof values.maxTimeoutMs === 'number' && typeof values.minTimeoutMs === 'number'
    && values.maxTimeoutMs <= values.minTimeoutMs) {
    errors.push({ field: 'maxTimeoutMs', code: 'must_exceed_min', message: 'maxTimeoutMs must be greater than minTimeoutMs.' })
  }
  if (typeof values.timeoutMs === 'number' && typeof values.minTimeoutMs === 'number' && typeof values.maxTimeoutMs === 'number'
    && (values.timeoutMs < values.minTimeoutMs || values.timeoutMs > values.maxTimeoutMs)) {
    errors.push({
      field: 'timeoutMs',
      code: 'out_of_dynamic_range',
      min: values.minTimeoutMs,
      max: values.maxTimeoutMs,
      message: `timeoutMs must be between ${values.minTimeoutMs} and ${values.maxTimeoutMs}.`,
    })
  }

  return { ok: errors.length === 0, errors }
}

module.exports = {
  SETTINGS_VERSION,
  SETTINGS_DEFAULTS,
  SETTINGS_LIMITS,
  ADVANCED_FIELDS,
  ADVANCED_KEYS,
  TIER_VALUES,
  LANG_VALUES,
  isRecord,
  normalizeSettings,
  validateSettings,
}
