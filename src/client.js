window.__ModuleLoader__.load({
  id: 'dsh-xqcify',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const { useCallback, useEffect, useRef, useState } = React

    /* @@XQCIFY_ENGINE@@ */
    /* @@XQCIFY_SETTINGS_SCHEMA@@ */

    const NS = 'dsh-xqcify'
    const PREFS_KEY = 'dsh-xqcify:prefs'
    const LEGACY_SUITE_PREFS_KEY = 'dsh-xqc-suite:settings'
    const PREFS_EVENT = 'dsh-xqcify:prefs-changed'
    const API_ROUTE = '/xqcify/api'
    const CONVERSATION_STORAGE_PREFIX = 'dsh.conversation.'
    const TIER_ORDER = settingsSchema.TIER_VALUES
    const LANG_ORDER = settingsSchema.LANG_VALUES
    const BUSY_PHASES = ['submitting', 'adjudicating', 'sending']
    const ZERO_WIDTH_RE = /\u200B/g
    const PERSONA_PREFIX_RE = /^\s*\/xqc-persona(?:\s+|$)/
    const DEFAULT_PREFS = settingsSchema.SETTINGS_DEFAULTS
    const ADVANCED_FIELDS = settingsSchema.ADVANCED_FIELDS

    const LOCALES = {
      zh: {
        'button.label': 'xQcify 提示词工具',
        'btn.quick': '⚡ 快捷改写',
        'btn.quickTitle': '⚡ 快捷改写：用本地规则直接改写当前草稿，不调用模型、不消耗额度；会直接覆盖草稿，可用「还原原文」撤回（{tier} · {stt}）。',
        'btn.llm': '✨ AI 改写',
        'btn.cancel': '⏳ 取消改写',
        'btn.restore': '↩ 还原原文',
        'btn.fallback': '改用快捷改写',
        'btn.persona': '🎭 xQc 角色',
        'btn.personaActive': '🎭 角色已启用',
        'btn.personaTitle': '🎭 xQc 角色：在草稿前切换 /xqc-persona 前缀；发送后会切换成高能量直播间技术督工的角色回答。',
        'btn.llmTitle': '✨ AI 改写：把当前草稿发给 {model}，先生成预览；点「替换到输入框」才会覆盖草稿，会消耗模型额度。',
        'btn.llmTitleDefault': '✨ AI 改写：把当前草稿发给当前会话所选模型，先生成预览；点「替换到输入框」才会覆盖草稿，会消耗模型额度。',
        'btn.cancelTitle': '⏳ 取消改写：取消正在进行的 AI 改写请求，不替换草稿。',
        'btn.restoreTitle': '↩ 还原原文：把草稿恢复为上一次改写前的原文；只保留最近一次，手动编辑或新增引用后失效。',
        'btn.fallbackTitle': '改用快捷改写：AI 改写失败时改用本地规则直接改写当前草稿，不调用模型。',
        'btn.pendingReason': 'AI 改写进行中，完成或取消后再用这个按钮。',
        'btn.busy': '输入框正忙，等当前提交完成后再试。',
        'btn.protected': '当前草稿含引用块、@ 引用、附件或命令，或无法核对结构；xQcify 不会直接改写。',
        'btn.empty': '先输入提示词，再点这里改写。',
        'notice.empty': '请先在输入框输入提示词',
        'notice.cancelled': '已取消本次 AI 改写',
        'dialog.title': 'AI xQcify 改写预览',
        'dialog.subtitle': '模型：{model} · 基于 {skills}',
        'dialog.original': '原文',
        'dialog.rewritten': '改写后',
        'dialog.replace': '替换到输入框',
        'dialog.replaceTitle': '替换到输入框：把预览中的改写结果写入当前草稿；替换后可用「还原原文」撤回。',
        'dialog.reroll': '重新生成',
        'dialog.rerollTitle': '重新生成：让模型再生成一版预览，不会改动当前草稿。',
        'dialog.close': '关闭',
        'dialog.closeTitle': '关闭预览：不修改当前草稿。',
        'dialog.pending': '正在生成…',
        'dialog.error': '改写失败：{message}',
        'toolbar.legend': '⚡ 本地直接改写 · ✨ AI 改写（先预览） · 🎭 切换角色前缀',
        'toolbar.legendRestore': ' · ↩ 撤回上次改写',
        'toolbar.legendTip': ' · 悬停按钮看说明',
        'toolbar.legendPending': '✨ AI 正在生成，点「取消改写」可中止本次请求',
        'tier.steady.label': 'Steady',
        'tier.steady.desc': '克制、直接，少整活。',
        'tier.live.label': 'Live',
        'tier.live.desc': '默认档，有梗但收得住。',
        'tier.rage128.label': 'Rage128',
        'tier.rage128.desc': '火力全开，128% 的戏。',
        'lang.auto': '自动',
        'lang.zh': '中文',
        'lang.en': 'EN',
        'badge.sttOn': 'STT 开',
        'badge.sttOff': 'STT 关',
        'field.style': '语气档位',
        'field.styleHint': '快捷改写和 AI 改写都使用这个档位。',
        'field.stt': 'STT 语音误识别梗',
        'field.sttHint': '遇到匹配词时，补一段故意听错的语音识别梗。',
        'settings.nav': 'xQcify',
        'settings.title': 'xQcify 提示词套件',
        'settings.desc': '统一管理快捷改写、AI 改写、内置 Skills 与宿主调用参数。保存后立即生效；工具栏只保留动作按钮。',
        'settings.toolbarTitle': '输入框工具栏',
        'settings.enabled': '启用 xQcify 工具栏',
        'settings.enabledHint': '关闭后仅隐藏工具栏；两个内置 Skill 仍可在任意会话中通过斜杠命令使用。',
        'settings.quickTitle': '快捷改写',
        'settings.quickHint': '完全本地运行，不调用模型。',
        'settings.aiTitle': 'AI 改写',
        'settings.aiDesc': '默认使用当前会话所选模型和内置 xQc 规则改写当前草稿；也可在下方指定专用模型。AI 改写会把当前草稿发送给该模型。',
        'settings.modelTitle': 'AI 改写专用模型',
        'settings.modelCustom': '指定专用模型（不勾选则跟随当前会话模型）',
        'settings.modelPick': '请选择模型（留空则跟随当前会话模型）',
        'settings.modelManual': '手动填写 provider 与模型 ID',
        'settings.modelCurrent': '当前已保存：{provider} / {model}（不在可用列表中）',
        'settings.modelsLoading': '正在读取可用模型列表…',
        'settings.modelsFailed': '未能读取模型列表，请手动填写 provider 与模型 ID',
        'settings.modelsEmpty': '当前没有可枚举的模型，请手动填写 provider 与模型 ID',
        'settings.modelsRetry': '重试读取',
        'settings.modelsPartial': '以下提供方暂时无法枚举：{names}',
        'settings.providerPlaceholder': '提供方 provider（如 wb、deepseek-official）',
        'settings.modelPlaceholder': '模型 ID（如 deepseek-v4.1-flash、hy4flash-free）',
        'settings.modelRequired': '勾选指定模型后，请同时填写 provider 与模型 ID',
        'settings.modelHint': '推荐指定响应快、低延迟的模型专职做 xQc 改写；不指定时每次跟随当前会话所选模型，不改变主会话模型。',
        'settings.roleTitle': 'Skill 融合与默认参数',
        'settings.roleEnhance': 'AI 改写融合 xQc 角色 Skill（xqc-persona）',
        'settings.roleEnhanceHint': '开启后会同时参考 xqc-persona 的督工视角与语言 DNA，再叠加 xqc-prompt-rewrite 的保真改写规则。',
        'settings.defaultTier': '默认语气档',
        'settings.defaultLang': 'AI 改写输出语言',
        'settings.defaultLangHint': '自动：跟随原提示词；中文/EN：强制主要语言。',
        'settings.timeoutTitle': 'AI 改写超时时间（秒）',
        'settings.timeoutPlaceholder': '60',
        'settings.timeoutHint': '当前允许范围 {min}–{max} 秒，由下方「超时下限 / 超时上限」决定。',
        'settings.timeoutInvalid': '超时时间必须是大于 0 的数字。',
        'settings.advancedTitle': '高级参数',
        'settings.advancedDesc': '控制输入与输出预算、超时边界、模型信息缓存、截断重试和内置 Skill 排序；默认值适合大多数场景。',
        'settings.advancedNote': '这些参数直接作用于宿主侧 AI 改写与内置 Skills，保存后立即生效，并与其他设置一起持久化。',
        'settings.advanced.temperature.label': '温度',
        'settings.advanced.temperature.hint': '0–2。越高越发散、越有戏；0 更克制。',
        'settings.advanced.maxInputChars.label': '最大输入字符数',
        'settings.advanced.maxInputChars.hint': '单次改写的输入上限；超出会直接拒绝请求。',
        'settings.advanced.maxOutputTokensPlain.label': '普通模型输出预算',
        'settings.advanced.maxOutputTokensPlain.hint': '普通模型输出预算；输出被截断时，会在剩余时间内升到思考预算重试一次。',
        'settings.advanced.maxOutputTokensThinking.label': '思考模型输出预算',
        'settings.advanced.maxOutputTokensThinking.hint': '思考模型输出预算；也是普通模型截断重试的上限。',
        'settings.advanced.minTimeoutMs.label': '超时下限',
        'settings.advanced.minTimeoutMs.hint': '主超时低于此值会被拒绝。',
        'settings.advanced.maxTimeoutMs.label': '超时上限',
        'settings.advanced.maxTimeoutMs.hint': '主超时高于此值会被拒绝。',
        'settings.advanced.modelInfoTimeoutMs.label': '模型信息读取超时',
        'settings.advanced.modelInfoTimeoutMs.hint': '读取不到模型信息就按普通模型处理。',
        'settings.advanced.modelInfoTtlMs.label': '模型信息缓存 TTL',
        'settings.advanced.modelInfoTtlMs.hint': '设为 0 表示每次都重新读取。',
        'settings.advanced.minRetryMs.label': '截断重试最小剩余时间',
        'settings.advanced.minRetryMs.hint': '剩余时间不足就不自动重试。',
        'settings.advanced.skillRank.label': '内置 Skill 排序优先级',
        'settings.advanced.skillRank.hint': '数值越大越靠前。',
        'settings.defaultValue': '默认 {value}{unit}',
        'settings.unit.chars': '字符',
        'settings.unit.tokens': 'tokens',
        'settings.unit.s': '秒',
        'settings.unit.ms': '毫秒',
        'settings.unit.rank': '优先级',
        'settings.error.notNumber': '“{field}”必须是数字。',
        'settings.error.notInteger': '“{field}”必须是整数。',
        'settings.error.outOfRange': '“{field}”超出允许范围 {min}–{max}{unit}。',
        'settings.error.invalid': '“{field}”的值无效。',
        'settings.invalidSettings': '设置无效，请检查输入。',
        'settings.tokenBudgetInvalid': '思考模型输出预算必须不小于普通模型输出预算。',
        'settings.timeoutRangeInvalid': '超时上限必须大于超时下限。',
        'settings.timeoutOutOfRange': '主超时必须位于当前超时下限与上限之间（{min}–{max} 秒）。',
        'settings.skillsTitle': '内置 Skills',
        'settings.skillsDesc': '插件通过 ctx.skills 自动注册以下 Skill，在任意会话中可通过斜杠命令唤起：',
        'settings.skillPersona': '/xqc-persona — 切换为 xQc 直播间技术督工角色对话 / Code Review / 评审',
        'settings.skillRewrite': '/xqc-prompt-rewrite — 蒸馏版 xQc 提示词改写（适合主会话或轻量只读子代理）',
        'settings.save': '保存设置',
        'settings.saveTitle': '保存并应用所有 xQcify 设置；AI 改写与内置 Skills 会立即使用新配置。',
        'settings.saving': '保存中…',
        'settings.saved': '已保存并生效',
        'settings.saveFailed': '保存失败：浏览器本地存储不可用。',
        'settings.syncFailed': '已保存到本地，但同步到宿主失败：{message}',
        'settings.storageHint': '设置保存在当前浏览器/桌面端本地存储的单一 settings 键中，加载时自动同步到宿主运行时；旧 dsh-xqc-suite 偏好会自动迁移。',
        'settings.close': '关闭',
        'settings.closeTitle': '关闭设置页；未点击「保存设置」的修改不会生效。',
        'settings.note': '所有可调参数（模型、语气、STT、语言、超时、生成预算、缓存与 Skill 优先级）都在本页修改；输入框工具栏只保留动作按钮。快捷改写完全本地运行；AI 改写优先用专用模型，未指定时跟随当前会话模型，并把当前草稿发送给它。',
        'error.rewrite': '改写失败：{message}',
        'error.undo': '还原失败：{message}',
        'error.persona': '切换角色失败：{message}',
        'error.draftChanged': '当前草稿已变化，无法应用这份预览。',
        'footer.local': '快捷改写：本地运行，不调用模型。AI 改写：使用你配置的模型。',
        'footer.version': 'xQcify v2.0.0 规则引擎',
      },
      en: {
        'button.label': 'xQcify prompt tools',
        'btn.quick': '⚡ Quick xQcify',
        'btn.quickTitle': '⚡ Quick xQcify: rewrites the current draft locally with built-in rules — no model call, no quota. It replaces the draft immediately; use Restore to undo ({tier} · {stt}).',
        'btn.llm': '✨ AI rewrite',
        'btn.cancel': '⏳ Cancel',
        'btn.restore': '↩ Restore',
        'btn.fallback': 'Use Quick xQcify',
        'btn.persona': '🎭 xQc persona',
        'btn.personaActive': '🎭 Persona on',
        'btn.personaTitle': '🎭 xQc persona: toggles the /xqc-persona prefix. When sent, the reply switches to the high-energy livestream tech-lead persona.',
        'btn.llmTitle': '✨ AI rewrite: sends the current draft to {model} and opens a preview. The draft changes only after you click Replace draft; this uses model quota.',
        'btn.llmTitleDefault': '✨ AI rewrite: sends the current draft to the active session model and opens a preview. The draft changes only after you click Replace draft; this uses model quota.',
        'btn.cancelTitle': '⏳ Cancel: cancels the AI rewrite request in progress without changing the draft.',
        'btn.restoreTitle': '↩ Restore: returns the draft to the text before the last rewrite. Only the latest baseline is kept; manual edits or new references invalidate it.',
        'btn.fallbackTitle': 'Use Quick xQcify: when AI rewrite fails, falls back to the local rule engine without a model call.',
        'btn.pendingReason': 'An AI rewrite is in progress; wait for it to finish or cancel it before using this button.',
        'btn.busy': 'The composer is busy. Wait for the current submission to finish.',
        'btn.protected': 'This draft contains a quote, reference chip, attachment, or command, or its plain-text state could not be verified; xQcify will not rewrite it in place.',
        'btn.empty': 'Write a prompt first, then click here to rewrite it.',
        'notice.empty': 'Enter a prompt draft first',
        'notice.cancelled': 'AI rewrite cancelled',
        'dialog.title': 'AI xQcify rewrite preview',
        'dialog.subtitle': 'Model: {model} · Skills: {skills}',
        'dialog.original': 'Original',
        'dialog.rewritten': 'Rewritten',
        'dialog.replace': 'Replace draft',
        'dialog.replaceTitle': 'Replace draft: writes the previewed rewrite into the current draft. You can undo it with Restore.',
        'dialog.reroll': 'Regenerate',
        'dialog.rerollTitle': 'Regenerate: asks the model for another preview without changing the draft.',
        'dialog.close': 'Close',
        'dialog.closeTitle': 'Close preview without changing the draft.',
        'dialog.pending': 'Generating…',
        'dialog.error': 'Rewrite failed: {message}',
        'toolbar.legend': '⚡ Local rewrite · ✨ AI rewrite (preview first) · 🎭 Toggle persona prefix',
        'toolbar.legendRestore': ' · ↩ Undo last rewrite',
        'toolbar.legendTip': ' · Hover a button for details',
        'toolbar.legendPending': '✨ AI is generating — click Cancel to stop this request',
        'tier.steady.label': 'Steady',
        'tier.steady.desc': 'Calm, direct, minimal chaos.',
        'tier.live.label': 'Live',
        'tier.live.desc': 'Default energy: specific and playful.',
        'tier.rage128.label': 'Rage128',
        'tier.rage128.desc': 'Maximum volume. Full throttle.',
        'lang.auto': 'Auto',
        'lang.zh': '中文',
        'lang.en': 'EN',
        'badge.sttOn': 'STT on',
        'badge.sttOff': 'STT off',
        'field.style': 'Energy',
        'field.styleHint': 'Both Quick xQcify and AI rewrite use this energy.',
        'field.stt': 'STT xQcnese',
        'field.sttHint': 'When a matching term appears, add a misheard voice-to-text gag.',
        'settings.nav': 'xQcify',
        'settings.title': 'xQcify prompt suite',
        'settings.desc': 'One place for quick rewriting, AI rewriting, built-in Skills, and host-side call parameters. Changes apply on save; the toolbar keeps actions only.',
        'settings.toolbarTitle': 'Composer toolbar',
        'settings.enabled': 'Enable the xQcify toolbar',
        'settings.enabledHint': 'When disabled, only the toolbar is hidden; both built-in Skills remain available through slash commands in any session.',
        'settings.quickTitle': 'Quick rewrite',
        'settings.quickHint': 'Runs entirely in your browser. No model call.',
        'settings.aiTitle': 'AI rewrite',
        'settings.aiDesc': 'By default, uses the active session model and the built-in xQc rules to rewrite the current draft; pin a dedicated model below if needed. AI rewrite sends the current draft to that model.',
        'settings.modelTitle': 'Dedicated AI rewrite model',
        'settings.modelCustom': 'Pin a specific model (unchecked follows the active session model)',
        'settings.modelPick': 'Select a model (leave blank for the session model)',
        'settings.modelManual': 'Enter provider and model ID manually',
        'settings.modelCurrent': 'Currently saved: {provider} / {model} (not in the available list)',
        'settings.modelsLoading': 'Loading available models…',
        'settings.modelsFailed': 'Failed to load the model catalog — enter provider and model ID manually',
        'settings.modelsEmpty': 'No models are currently enumerable — enter provider and model ID manually',
        'settings.modelsRetry': 'Retry',
        'settings.modelsPartial': 'Providers unavailable: {names}',
        'settings.providerPlaceholder': 'Provider (e.g. wb, deepseek-official)',
        'settings.modelPlaceholder': 'Model ID (e.g. deepseek-v4.1-flash, hy4flash-free)',
        'settings.modelRequired': 'Enter both provider and model ID when pinning a model',
        'settings.modelHint': 'Pin a fast, low-latency model for xQc rewriting; when unset, each rewrite follows the model selected in the current session without changing it.',
        'settings.roleTitle': 'Skill blending & defaults',
        'settings.roleEnhance': 'Blend the xQc persona Skill (xqc-persona) during AI rewrite',
        'settings.roleEnhanceHint': 'Adds xqc-persona voice DNA and QA mindset alongside xqc-prompt-rewrite guardrails.',
        'settings.defaultTier': 'Default energy',
        'settings.defaultLang': 'AI rewrite output language',
        'settings.defaultLangHint': 'Auto follows the original prompt; Chinese/EN forces the main language.',
        'settings.timeoutTitle': 'AI rewrite timeout (seconds)',
        'settings.timeoutPlaceholder': '60',
        'settings.timeoutHint': 'Current allowed range: {min}–{max}s, controlled by the lower and upper timeout bounds below.',
        'settings.timeoutInvalid': 'Timeout must be a number greater than 0.',
        'settings.advancedTitle': 'Advanced parameters',
        'settings.advancedDesc': 'Input and output budgets, timeout bounds, model-info caching, retry timing, and built-in Skill ordering. The defaults work for most setups.',
        'settings.advancedNote': 'These values drive host-side AI rewriting and built-in Skills. They apply on save and persist together with the other settings.',
        'settings.advanced.temperature.label': 'Temperature',
        'settings.advanced.temperature.hint': '0–2. Higher is looser and more theatrical; 0 is restrained.',
        'settings.advanced.maxInputChars.label': 'Maximum input characters',
        'settings.advanced.maxInputChars.hint': 'Per-rewrite input limit; longer input is rejected.',
        'settings.advanced.maxOutputTokensPlain.label': 'Plain-model output budget',
        'settings.advanced.maxOutputTokensPlain.hint': 'Plain-model output budget. A truncated answer may retry once with the thinking budget while time remains.',
        'settings.advanced.maxOutputTokensThinking.label': 'Thinking-model output budget',
        'settings.advanced.maxOutputTokensThinking.hint': 'Thinking-model output budget; also the ceiling for a plain-model truncation retry.',
        'settings.advanced.minTimeoutMs.label': 'Lower timeout bound',
        'settings.advanced.minTimeoutMs.hint': 'A main timeout below this value is rejected.',
        'settings.advanced.maxTimeoutMs.label': 'Upper timeout bound',
        'settings.advanced.maxTimeoutMs.hint': 'A main timeout above this value is rejected.',
        'settings.advanced.modelInfoTimeoutMs.label': 'Model-info lookup timeout',
        'settings.advanced.modelInfoTimeoutMs.hint': 'If lookup misses this, the model is treated as plain.',
        'settings.advanced.modelInfoTtlMs.label': 'Model-info cache TTL',
        'settings.advanced.modelInfoTtlMs.hint': 'Set 0 to look up the model again every time.',
        'settings.advanced.minRetryMs.label': 'Minimum remaining time for retry',
        'settings.advanced.minRetryMs.hint': 'No automatic retry when less time remains.',
        'settings.advanced.skillRank.label': 'Built-in Skill rank',
        'settings.advanced.skillRank.hint': 'A higher value ranks earlier.',
        'settings.defaultValue': 'Default {value}{unit}',
        'settings.unit.chars': 'chars',
        'settings.unit.tokens': 'tokens',
        'settings.unit.s': 's',
        'settings.unit.ms': 'ms',
        'settings.unit.rank': 'rank',
        'settings.error.notNumber': '“{field}” must be a number.',
        'settings.error.notInteger': '“{field}” must be a whole number.',
        'settings.error.outOfRange': '“{field}” must be between {min} and {max}{unit}.',
        'settings.error.invalid': '“{field}” has an invalid value.',
        'settings.invalidSettings': 'Some settings are invalid. Check the inputs.',
        'settings.tokenBudgetInvalid': 'The thinking-model output budget must be at least the plain-model budget.',
        'settings.timeoutRangeInvalid': 'The upper timeout bound must be greater than the lower bound.',
        'settings.timeoutOutOfRange': 'The main timeout must fit the current bounds ({min}–{max}s).',
        'settings.skillsTitle': 'Built-in Skills',
        'settings.skillsDesc': 'Registered automatically via ctx.skills and invocable through slash commands in any session:',
        'settings.skillPersona': '/xqc-persona — Switch to the xQc livestream tech-lead persona for coding, Code Review, or QA',
        'settings.skillRewrite': '/xqc-prompt-rewrite — Distilled xQc prompt rewriter (for the main session or a lightweight read-only subagent)',
        'settings.save': 'Save settings',
        'settings.saveTitle': 'Save and apply all xQcify settings; AI rewrite and the built-in Skills use them immediately.',
        'settings.saving': 'Saving…',
        'settings.saved': 'Saved and applied',
        'settings.saveFailed': 'Could not save: browser local storage is unavailable.',
        'settings.syncFailed': 'Saved locally, but syncing to the host failed: {message}',
        'settings.storageHint': 'Stored under one settings key in browser/desktop local storage and synced to the host runtime on load; the legacy dsh-xqc-suite preferences migrate automatically.',
        'settings.close': 'Close',
        'settings.closeTitle': 'Close Settings without saving changes.',
        'settings.note': 'Every tunable (model, energy, STT, language, timeout, generation budgets, caches, and Skill rank) is edited here; the toolbar keeps actions only. Quick rewrite runs entirely locally; AI rewrite uses the pinned model, or the active session model when no model is pinned, and sends the current draft to it.',
        'error.rewrite': 'Could not rewrite the prompt: {message}',
        'error.undo': 'Could not restore: {message}',
        'error.persona': 'Could not toggle the persona: {message}',
        'error.draftChanged': 'The current draft changed, so this preview can no longer be applied.',
        'footer.local': 'Quick rewrite: local, no model call. AI rewrite: uses the model you configure.',
        'footer.version': 'xQcify v2.0.0 rule engine',
      },
    }

    let boundTranslate = null

    function guessLanguage() {
      try {
        const lang = String((document.documentElement && document.documentElement.lang) || '')
        if (/^zh/i.test(lang)) return 'zh'
        if (lang) return 'en'
      } catch (_error) { /* ignore */ }
      try {
        if (/^zh/i.test(String(navigator.language || ''))) return 'zh'
      } catch (_error) { /* ignore */ }
      return 'en'
    }

    function t(key) {
      if (boundTranslate) {
        try {
          const value = boundTranslate(key)
          if (typeof value === 'string' && value.length > 0 && value !== key) return value
        } catch (_error) { /* fall through */ }
      }
      const table = LOCALES[guessLanguage()] || LOCALES.en
      return table[key] ?? LOCALES.en[key] ?? key
    }

    function tf(key, vars) {
      let text = t(key)
      if (vars) {
        for (const name of Object.keys(vars)) text = text.split('{' + name + '}').join(String(vars[name]))
      }
      return text
    }

    function readRawStoredPrefs() {
      try {
        const raw = window.localStorage.getItem(PREFS_KEY) || window.localStorage.getItem(LEGACY_SUITE_PREFS_KEY)
        if (!raw) return null
        const parsed = JSON.parse(raw)
        return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : null
      } catch (_error) {
        return null
      }
    }

    function hasStoredPrefs() {
      try {
        return Boolean(window.localStorage.getItem(PREFS_KEY) || window.localStorage.getItem(LEGACY_SUITE_PREFS_KEY))
      } catch (_error) {
        return false
      }
    }

    function normalizePrefs(parsed, base) {
      return settingsSchema.normalizeSettings(parsed, base || DEFAULT_PREFS)
    }

    function loadPrefs(base) {
      const raw = readRawStoredPrefs()
      return raw ? normalizePrefs(raw, base || DEFAULT_PREFS) : normalizePrefs(base || DEFAULT_PREFS)
    }

    function savePrefs(prefs) {
      const next = normalizePrefs(prefs)
      try {
        window.localStorage.setItem(PREFS_KEY, JSON.stringify(next))
      } catch (_error) {
        return false
      }
      try {
        window.dispatchEvent(new Event(PREFS_EVENT))
      } catch (_error) { /* the value is saved even if no listener is available */ }
      return true
    }

    // Resolve the effective settings once per mounted surface: old local
    // preferences win where present, while missing fields inherit the live host
    // defaults (including legacy cordis.patch.yml values). The merged result is
    // pushed back to the host so Skills, temperature, budgets and timeouts all
    // use the same snapshot. Local-only preferences still work offline.
    async function bootstrapPrefs() {
      let hostSettings = null
      try {
        const { res, data } = await postApi('/config', {})
        if (res.ok && data && data.ok === true && data.settings && typeof data.settings === 'object') {
          hostSettings = normalizePrefs(data.settings)
        }
      } catch (_error) { /* host unavailable: local preferences still drive the toolbar */ }

      const hadStored = hasStoredPrefs()
      const merged = loadPrefs(hostSettings || DEFAULT_PREFS)
      if (hostSettings && hadStored) {
        try {
          await postApi('/config', { settings: merged })
          if (!window.localStorage.getItem(PREFS_KEY)) {
            window.localStorage.setItem(PREFS_KEY, JSON.stringify(merged))
          }
        } catch (_error) { /* keep local prefs; save or next mount retries the host sync */ }
      }
      return merged
    }

    function cleanText(value) {
      return typeof value === 'string' ? value.replace(ZERO_WIDTH_RE, '') : ''
    }

    // DSH publishes the plain projection in InputState, while the matching
    // semantic DraftSnapshot (including inline quotes and the command chip) is
    // persisted by the host Conversation store. Read that snapshot only to
    // verify that setDraft(string) is safe; never use it to rewrite the draft.
    function readStoredDraftState(sessionId, currentText) {
      try {
        if (sessionId === undefined || sessionId === null) return { known: false, structured: false }
        const raw = window.localStorage.getItem(CONVERSATION_STORAGE_PREFIX + String(sessionId))
        if (!raw) return { known: false, structured: false }
        const stored = JSON.parse(raw)
        const draft = stored && stored.draft
        if (typeof draft === 'string') return { known: draft === currentText, structured: false }
        if (!draft || typeof draft !== 'object') return { known: false, structured: false }
        const structured = Boolean(
          (Array.isArray(draft.references) && draft.references.length > 0)
          || (Array.isArray(draft.quotes) && draft.quotes.length > 0)
          || (draft.command && typeof draft.command.token === 'string' && draft.command.token),
        )
        return { known: typeof draft.text === 'string' && draft.text === currentText, structured }
      } catch (_error) {
        return { known: false, structured: false }
      }
    }

    function errorMessage(error) {
      return error && typeof error.message === 'string' && error.message
        ? error.message
        : String(error || 'Unknown error')
    }

    function stripPersonaPrefix(text) {
      return text.replace(PERSONA_PREFIX_RE, '')
    }

    function randomRequestId() {
      try {
        if (window.crypto && typeof window.crypto.randomUUID === 'function') return window.crypto.randomUUID()
      } catch (_error) { /* ignore */ }
      return 'xqcify-' + Date.now() + '-' + Math.random().toString(36).slice(2)
    }

    function postApi(subPath, payload) {
      return fetch(API_ROUTE + subPath, {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload || {}),
      }).then(res => res.json().then(data => ({ res, data })))
    }

    function callRewriteApi(payload) {
      return postApi('/rewrite', payload)
        .then(({ res, data }) => {
          if (res.ok && data && data.ok && data.value) {
            return { ok: true, value: data.value, requestId: data.requestId || payload.requestId }
          }
          const msg = (data && data.error && data.error.message) || ('HTTP ' + res.status)
          return {
            ok: false,
            code: (data && data.code) || 'unknown',
            error: { message: msg },
          }
        })
        .catch(error => ({
          ok: false,
          code: 'network_error',
          error: { message: errorMessage(error) },
        }))
    }

    function Glyph({ size = 18 }) {
      return h('svg', {
        width: size, height: size, viewBox: '0 0 24 24', fill: 'none', 'aria-hidden': true,
      },
      h('path', {
        d: 'M5 4.5h14A2.5 2.5 0 0 1 21.5 7v9A2.5 2.5 0 0 1 19 18.5h-6.4L7.5 22v-3.5H5A2.5 2.5 0 0 1 2.5 16V7A2.5 2.5 0 0 1 5 4.5Z',
        stroke: 'currentColor', strokeWidth: 1.7, strokeLinejoin: 'round',
      }),
      h('path', {
        d: 'M13.4 7.2 9.4 12.2h3l-1.1 4.5 4.2-5.4h-3.1l1-4.1Z',
        fill: 'currentColor',
      }))
    }

    function CloseGlyph({ size = 14 }) {
      return h('svg', {
        width: size, height: size, viewBox: '0 0 16 16', fill: 'none', 'aria-hidden': true,
      },
      h('path', {
        d: 'm4 4 8 8M12 4l-8 8',
        stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round',
      }))
    }

    const selectDraft = state => state.draft
    const selectPhase = state => state.phase
    const selectStructured = state => Boolean(
      (state.occurrences && state.occurrences.length)
      || (state.attachmentIds && state.attachmentIds.length)
      || state.claim,
    )

    function ToggleSwitch({ checked, onChange, label, disabled }) {
      return h('button', {
        type: 'button',
        role: 'switch',
        'aria-checked': checked,
        'aria-label': label,
        className: 'dsh-xq-switch' + (checked ? ' is-on' : ''),
        disabled: Boolean(disabled),
        onClick: () => onChange(!checked),
      }, h('span', { className: 'dsh-xq-knob' }))
    }

    function TierSelector({ value, onChange }) {
      const onKeyDown = useCallback((event) => {
        const key = event.key
        if (key !== 'ArrowRight' && key !== 'ArrowDown' && key !== 'ArrowLeft' && key !== 'ArrowUp') return
        event.preventDefault()
        const current = TIER_ORDER.indexOf(value)
        const step = key === 'ArrowRight' || key === 'ArrowDown' ? 1 : -1
        const next = TIER_ORDER[(current + step + TIER_ORDER.length) % TIER_ORDER.length]
        onChange(next)
        const group = event.currentTarget
        const nextButton = Array.from(group.querySelectorAll('[role="radio"]')).find(node => node.getAttribute('data-tier') === next)
        if (nextButton) nextButton.focus()
      }, [value, onChange])

      return h('div', {
        className: 'dsh-xq-segment',
        role: 'radiogroup',
        'aria-label': t('field.style'),
        onKeyDown,
      }, TIER_ORDER.map(id => h('button', {
        key: id,
        type: 'button',
        role: 'radio',
        'aria-checked': value === id,
        tabIndex: value === id ? 0 : -1,
        className: 'dsh-xq-tier',
        'data-tier': id,
        onClick: () => onChange(id),
      },
      h('span', { className: 'dsh-xq-tier-name' }, t('tier.' + id + '.label')),
      h('span', { className: 'dsh-xq-tier-desc' }, t('tier.' + id + '.desc')),
      )))
    }

    function formatDisplayNumber(value) {
      const number = Number(value)
      if (!Number.isFinite(number)) return ''
      return String(Math.round(number * 10000) / 10000)
    }

    function toSettingsForm(prefs) {
      const advanced = {}
      for (const field of ADVANCED_FIELDS) {
        advanced[field.key] = formatDisplayNumber(Number(prefs[field.key]) * field.scale)
      }
      return {
        enabled: prefs.enabled,
        custom: Boolean(prefs.model || prefs.provider),
        manual: false,
        provider: prefs.provider,
        model: prefs.model,
        tier: prefs.tier,
        stt: prefs.stt,
        lang: prefs.lang,
        roleEnhance: prefs.roleEnhance,
        timeoutSeconds: formatDisplayNumber(prefs.timeoutMs / 1000),
        advanced,
      }
    }

    function validationErrorText(error) {
      const key = error && error.field
      const field = ADVANCED_FIELDS.find(item => item.key === key)
      const label = field
        ? t('settings.advanced.' + key + '.label')
        : key === 'timeoutMs'
          ? t('settings.timeoutTitle')
          : String(key || 'settings')
      if (!error || !error.code) return tf('settings.error.invalid', { field: label })
      if (error.code === 'not_number') return tf('settings.error.notNumber', { field: label })
      if (error.code === 'not_integer') return tf('settings.error.notInteger', { field: label })
      if (error.code === 'out_of_range') {
        const scale = key === 'timeoutMs' ? 0.001 : (field ? field.scale : 1)
        const unit = key === 'timeoutMs' ? t('settings.unit.s') : (field && field.unit ? t('settings.unit.' + field.unit) : '')
        return tf('settings.error.outOfRange', {
          field: label,
          min: formatDisplayNumber(error.min * scale),
          max: formatDisplayNumber(error.max * scale),
          unit: unit ? ' ' + unit : '',
        })
      }
      if (error.code === 'must_be_gte_plain') return t('settings.tokenBudgetInvalid')
      if (error.code === 'must_exceed_min') return t('settings.timeoutRangeInvalid')
      if (error.code === 'out_of_dynamic_range') {
        return tf('settings.timeoutOutOfRange', {
          min: formatDisplayNumber(error.min / 1000),
          max: formatDisplayNumber(error.max / 1000),
        })
      }
      return tf('settings.error.invalid', { field: label })
    }

    function XQcifySettings(props) {
      const [form, setForm] = useState(() => toSettingsForm(loadPrefs()))
      const [saved, setSaved] = useState(false)
      const [saving, setSaving] = useState(false)
      const [saveError, setSaveError] = useState(null)
      const [catalog, setCatalog] = useState({ state: 'loading', groups: [], failures: [] })
      const savedTimerRef = useRef(null)

      const patch = useCallback((next) => {
        setForm(prev => ({ ...prev, ...next }))
        setSaved(false)
        setSaveError(null)
      }, [])

      const patchAdvanced = useCallback((key, value) => {
        setForm(prev => ({ ...prev, advanced: { ...prev.advanced, [key]: value } }))
        setSaved(false)
        setSaveError(null)
      }, [])

      const loadCatalog = useCallback(() => {
        setCatalog({ state: 'loading', groups: [], failures: [] })
        postApi('/models', {})
          .then(({ res, data }) => {
            if (!res.ok || !data || data.ok !== true) throw new Error('model catalog unavailable')
            const groups = Array.isArray(data.groups) ? data.groups : []
            setCatalog({
              state: groups.length > 0 ? 'ready' : 'empty',
              groups,
              failures: Array.isArray(data.failures) ? data.failures : [],
            })
          })
          .catch(() => setCatalog({ state: 'failed', groups: [], failures: [] }))
      }, [])

      useEffect(() => {
        let alive = true
        postApi('/models', {})
          .then(({ res, data }) => {
            if (!alive) return
            if (!res.ok || !data || data.ok !== true) throw new Error('model catalog unavailable')
            const groups = Array.isArray(data.groups) ? data.groups : []
            setCatalog({
              state: groups.length > 0 ? 'ready' : 'empty',
              groups,
              failures: Array.isArray(data.failures) ? data.failures : [],
            })
          })
          .catch(() => {
            if (alive) setCatalog({ state: 'failed', groups: [], failures: [] })
          })

        bootstrapPrefs()
          .then(prefs => { if (alive) setForm(toSettingsForm(prefs)) })
          .catch(() => { /* keep local defaults if the host cannot be reached */ })

        return () => { alive = false }
      }, [])

      useEffect(() => {
        const refresh = () => setForm(toSettingsForm(loadPrefs()))
        window.addEventListener('storage', refresh)
        window.addEventListener(PREFS_EVENT, refresh)
        return () => {
          window.removeEventListener('storage', refresh)
          window.removeEventListener(PREFS_EVENT, refresh)
        }
      }, [])

      useEffect(() => () => {
        if (savedTimerRef.current) window.clearTimeout(savedTimerRef.current)
      }, [])

      const modelMissing = form.custom
        && (!String(form.provider || '').trim() || !String(form.model || '').trim())

      const flatModels = []
      for (const group of catalog.groups) {
        for (const entry of (group.models || [])) {
          if (entry && typeof entry.id === 'string') flatModels.push({ provider: group.id, model: entry.id })
        }
      }
      const currentInCatalog = flatModels.some(entry => entry.provider === form.provider && entry.model === form.model)
      const pickValue = form.manual
        ? '__manual__'
        : (form.model ? JSON.stringify([form.provider || '', form.model]) : '')
      const showManual = form.manual || catalog.state !== 'ready'

      const onPick = useCallback((raw) => {
        if (raw === '__manual__') {
          patch({ manual: true })
          return
        }
        if (raw === '') {
          patch({ manual: false, provider: '', model: '' })
          return
        }
        try {
          const arr = JSON.parse(raw)
          patch({ manual: false, provider: String(arr[0] || ''), model: String(arr[1] || '') })
        } catch (_error) {
          patch({ manual: true })
        }
      }, [patch])

      const submit = useCallback(async () => {
        if (modelMissing) {
          setSaveError(t('settings.modelRequired'))
          return
        }

        const candidate = {
          enabled: form.enabled !== false,
          tier: form.tier,
          stt: form.stt !== false,
          provider: form.custom ? String(form.provider || '').trim() : '',
          model: form.custom ? String(form.model || '').trim() : '',
          lang: form.lang,
          roleEnhance: form.roleEnhance !== false,
        }
        const seconds = Number(form.timeoutSeconds)
        if (form.timeoutSeconds === '' || form.timeoutSeconds === null || !Number.isFinite(seconds) || seconds <= 0) {
          setSaveError(t('settings.timeoutInvalid'))
          return
        }
        candidate.timeoutMs = Math.round(seconds * 1000)

        for (const field of ADVANCED_FIELDS) {
          const raw = form.advanced ? form.advanced[field.key] : undefined
          const label = t('settings.advanced.' + field.key + '.label')
          if (raw === '' || raw === null || raw === undefined || !Number.isFinite(Number(raw))) {
            setSaveError(tf('settings.error.notNumber', { field: label }))
            return
          }
          const limit = settingsSchema.SETTINGS_LIMITS[field.key]
          const actual = Number(raw) / field.scale
          candidate[field.key] = limit.integer ? Math.round(actual) : Math.round(actual * 10000) / 10000
        }

        const validation = settingsSchema.validateSettings(candidate)
        if (!validation.ok) {
          setSaveError(validationErrorText(validation.errors[0]))
          return
        }
        const next = normalizePrefs(candidate)

        if (!savePrefs(next)) {
          setSaveError(t('settings.saveFailed'))
          return
        }
        setForm(toSettingsForm(next))
        setSaved(false)
        setSaveError(null)
        setSaving(true)
        try {
          const { res, data } = await postApi('/config', { settings: next })
          if (!res.ok || !data || data.ok !== true) {
            throw new Error((data && data.error && data.error.message) || ('HTTP ' + res.status))
          }
          setSaved(true)
          if (savedTimerRef.current) window.clearTimeout(savedTimerRef.current)
          savedTimerRef.current = window.setTimeout(() => setSaved(false), 1800)
        } catch (error) {
          setSaveError(tf('settings.syncFailed', { message: errorMessage(error) }))
        } finally {
          setSaving(false)
        }
      }, [modelMissing, form])

      const modelControls = []
      if (form.custom) {
        if (catalog.state === 'ready') {
          const options = [h('option', { key: '__none__', value: '' }, t('settings.modelPick'))]
          if (form.model && !currentInCatalog) {
            options.push(h('option', { key: '__current__', value: pickValue }, tf('settings.modelCurrent', {
              provider: form.provider || '?',
              model: form.model,
            })))
          }
          for (const group of catalog.groups) {
            const items = (group.models || [])
              .filter(entry => entry && typeof entry.id === 'string' && entry.id.length > 0)
              .map(entry => {
                const label = entry.name && entry.name !== entry.id ? entry.name + ' (' + entry.id + ')' : entry.id
                return h('option', {
                  key: group.id + '/' + entry.id,
                  value: JSON.stringify([group.id, entry.id]),
                }, label)
              })
            if (items.length > 0) options.push(h('optgroup', { key: group.id, label: group.name || group.id }, items))
          }
          options.push(h('option', { key: '__manual__', value: '__manual__' }, t('settings.modelManual')))
          modelControls.push(h('select', {
            key: 'pick',
            className: 'dsh-xq-select',
            'aria-label': t('settings.modelTitle'),
            value: pickValue,
            onChange: event => onPick(event.target.value),
          }, options))
          if (catalog.failures.length > 0) {
            modelControls.push(h('p', { key: 'partial', className: 'dsh-xq-hint' }, tf('settings.modelsPartial', {
              names: catalog.failures.map(item => item.name || item.id || '?').join('、'),
            })))
          }
        } else if (catalog.state === 'loading') {
          modelControls.push(h('p', { key: 'loading', className: 'dsh-xq-hint' }, t('settings.modelsLoading')))
        } else {
          modelControls.push(h('p', { key: 'catalog-status', className: 'dsh-xq-hint' }, t(catalog.state === 'empty' ? 'settings.modelsEmpty' : 'settings.modelsFailed')))
          modelControls.push(h('button', {
            key: 'retry',
            type: 'button',
            className: 'dsh-xq-link-button',
            onClick: loadCatalog,
          }, t('settings.modelsRetry')))
        }

        if (showManual) {
          modelControls.push(h('div', { key: 'manual', className: 'dsh-xq-input-row' },
            h('input', {
              className: 'dsh-xq-input',
              type: 'text',
              'aria-label': t('settings.providerPlaceholder'),
              placeholder: t('settings.providerPlaceholder'),
              value: form.provider || '',
              onChange: event => patch({ provider: event.target.value }),
            }),
            h('input', {
              className: 'dsh-xq-input',
              type: 'text',
              'aria-label': t('settings.modelPlaceholder'),
              placeholder: t('settings.modelPlaceholder'),
              value: form.model || '',
              onChange: event => patch({ model: event.target.value }),
            }),
          ))
        }
      }

      const minTimeoutSeconds = Number(form.advanced && form.advanced.minTimeoutMs)
      const maxTimeoutSeconds = Number(form.advanced && form.advanced.maxTimeoutMs)
      const timeoutMin = Number.isFinite(minTimeoutSeconds) && minTimeoutSeconds > 0
        ? minTimeoutSeconds
        : DEFAULT_PREFS.minTimeoutMs / 1000
      const timeoutMax = Number.isFinite(maxTimeoutSeconds) && maxTimeoutSeconds > 0
        ? maxTimeoutSeconds
        : DEFAULT_PREFS.maxTimeoutMs / 1000
      const timeoutHint = tf('settings.timeoutHint', {
        min: formatDisplayNumber(timeoutMin),
        max: formatDisplayNumber(timeoutMax),
      })
      const advancedControls = ADVANCED_FIELDS.map(field => {
        const limit = settingsSchema.SETTINGS_LIMITS[field.key]
        const unit = field.unit ? t('settings.unit.' + field.unit) : ''
        return h('div', { key: field.key, className: 'dsh-xq-advanced-field' },
          h('label', {
            className: 'dsh-xq-label',
            htmlFor: 'dsh-xq-' + field.key,
          }, t('settings.advanced.' + field.key + '.label')),
          h('div', { className: 'dsh-xq-advanced-input-row' },
            h('input', {
              id: 'dsh-xq-' + field.key,
              className: 'dsh-xq-input dsh-xq-advanced-input',
              type: 'number',
              min: formatDisplayNumber(limit.min * field.scale),
              max: formatDisplayNumber(limit.max * field.scale),
              step: formatDisplayNumber(limit.step * field.scale),
              value: form.advanced[field.key],
              onChange: event => patchAdvanced(field.key, event.target.value),
            }),
            unit ? h('span', { className: 'dsh-xq-unit' }, unit) : null,
          ),
          h('p', { className: 'dsh-xq-hint' },
            t('settings.advanced.' + field.key + '.hint'),
            ' · ',
            tf('settings.defaultValue', {
              value: formatDisplayNumber(DEFAULT_PREFS[field.key] * field.scale),
              unit: unit ? ' ' + unit : '',
            }),
          ),
        )
      })

      return h('div', { className: 'dsh-xq-settings', 'data-dsh-xqcify': 'settings' },
        h('div', { className: 'dsh-xq-settings-head' },
          h('span', { className: 'dsh-xq-mark', 'aria-hidden': true }, h(Glyph, { size: 22 })),
          h('div', null,
            h('h2', { className: 'dsh-xq-settings-title' }, t('settings.title')),
            h('p', { className: 'dsh-xq-settings-desc' }, t('settings.desc')),
          ),
        ),

        h('section', { className: 'dsh-xq-section' },
          h('div', { className: 'dsh-xq-section-head' },
            h('div', { className: 'dsh-xq-label' }, t('settings.toolbarTitle')),
          ),
          h('div', { className: 'dsh-xq-toggle-row' },
            h('div', { className: 'dsh-xq-toggle-copy' },
              h('div', { className: 'dsh-xq-label' }, t('settings.enabled')),
              h('div', { className: 'dsh-xq-hint' }, t('settings.enabledHint')),
            ),
            h(ToggleSwitch, {
              checked: form.enabled !== false,
              label: t('settings.enabled'),
              onChange: checked => patch({ enabled: checked }),
            }),
          ),
        ),

        h('section', { className: 'dsh-xq-section' },
          h('div', { className: 'dsh-xq-section-head' },
            h('div', { className: 'dsh-xq-label' }, t('settings.quickTitle')),
            h('div', { className: 'dsh-xq-hint' }, t('settings.quickHint')),
          ),
          h(TierSelector, { value: form.tier, onChange: tier => patch({ tier }) }),
          h('div', { className: 'dsh-xq-toggle-row' },
            h('div', { className: 'dsh-xq-toggle-copy' },
              h('div', { className: 'dsh-xq-label' }, t('field.stt')),
              h('div', { className: 'dsh-xq-hint' }, t('field.sttHint')),
            ),
            h(ToggleSwitch, {
              checked: form.stt !== false,
              label: t('field.stt'),
              onChange: checked => patch({ stt: checked }),
            }),
          ),
        ),

        h('section', { className: 'dsh-xq-section' },
          h('div', { className: 'dsh-xq-section-head' },
            h('div', { className: 'dsh-xq-label' }, t('settings.aiTitle')),
            h('div', { className: 'dsh-xq-hint' }, t('settings.aiDesc')),
          ),
          h('div', { className: 'dsh-xq-field' },
            h('div', { className: 'dsh-xq-toggle-row' },
              h('div', { className: 'dsh-xq-toggle-copy' },
                h('div', { className: 'dsh-xq-label' }, t('settings.modelTitle')),
                h('div', { className: 'dsh-xq-hint' }, t('settings.modelCustom')),
              ),
              h(ToggleSwitch, {
                checked: Boolean(form.custom),
                label: t('settings.modelCustom'),
                onChange: checked => patch({ custom: checked }),
              }),
            ),
            modelControls,
            modelMissing ? h('p', { className: 'dsh-xq-error-text', role: 'alert' }, t('settings.modelRequired')) : null,
            h('p', { className: 'dsh-xq-hint' }, t('settings.modelHint')),
          ),

          h('div', { className: 'dsh-xq-toggle-row' },
            h('div', { className: 'dsh-xq-toggle-copy' },
              h('div', { className: 'dsh-xq-label' }, t('settings.roleEnhance')),
              h('div', { className: 'dsh-xq-hint' }, t('settings.roleEnhanceHint')),
            ),
            h(ToggleSwitch, {
              checked: form.roleEnhance !== false,
              label: t('settings.roleEnhance'),
              onChange: checked => patch({ roleEnhance: checked }),
            }),
          ),

          h('div', { className: 'dsh-xq-field-row' },
            h('label', { className: 'dsh-xq-label', htmlFor: 'dsh-xq-default-lang' }, t('settings.defaultLang')),
            h('select', {
              id: 'dsh-xq-default-lang',
              className: 'dsh-xq-select',
              value: form.lang,
              onChange: event => patch({ lang: event.target.value }),
            }, LANG_ORDER.map(lang => h('option', { key: lang, value: lang }, t('lang.' + lang)))),
            h('p', { className: 'dsh-xq-hint' }, t('settings.defaultLangHint')),
          ),

          h('div', { className: 'dsh-xq-field-row' },
            h('label', { className: 'dsh-xq-label', htmlFor: 'dsh-xq-timeout' }, t('settings.timeoutTitle')),
            h('input', {
              id: 'dsh-xq-timeout',
              className: 'dsh-xq-input dsh-xq-timeout',
              type: 'number',
              min: formatDisplayNumber(timeoutMin),
              max: formatDisplayNumber(timeoutMax),
              step: 0.5,
              placeholder: t('settings.timeoutPlaceholder'),
              value: form.timeoutSeconds,
              onChange: event => patch({ timeoutSeconds: event.target.value }),
            }),
            h('p', { className: 'dsh-xq-hint' }, timeoutHint),
          ),
        ),

        h('section', { className: 'dsh-xq-section', 'data-dsh-xqcify': 'advanced-settings' },
          h('div', { className: 'dsh-xq-section-head' },
            h('div', { className: 'dsh-xq-label' }, t('settings.advancedTitle')),
            h('div', { className: 'dsh-xq-hint' }, t('settings.advancedDesc')),
          ),
          h('div', { className: 'dsh-xq-advanced-grid' }, advancedControls),
          h('p', { className: 'dsh-xq-hint' }, t('settings.advancedNote')),
        ),

        h('section', { className: 'dsh-xq-section' },
          h('div', { className: 'dsh-xq-section-head' },
            h('div', { className: 'dsh-xq-label' }, t('settings.skillsTitle')),
            h('div', { className: 'dsh-xq-hint' }, t('settings.skillsDesc')),
          ),
          h('ul', { className: 'dsh-xq-skill-list' },
            h('li', null, t('settings.skillPersona')),
            h('li', null, t('settings.skillRewrite')),
          ),
        ),

        h('p', { className: 'dsh-xq-settings-note' }, t('settings.note')),

        h('div', { className: 'dsh-xq-settings-actions' },
          h('button', {
            type: 'button',
            className: 'dsh-xq-save',
            disabled: modelMissing || saving,
            onClick: submit,
            title: t('settings.saveTitle'),
          }, saving ? t('settings.saving') : t('settings.save')),
          saved ? h('span', { className: 'dsh-xq-saved', role: 'status' }, t('settings.saved')) : null,
          saveError ? h('span', { className: 'dsh-xq-error-text', role: 'alert' }, saveError) : null,
          props && typeof props.close === 'function'
            ? h('button', {
              type: 'button',
              className: 'dsh-xq-link-button',
              onClick: props.close,
              title: t('settings.closeTitle'),
            }, t('settings.close'))
            : null,
        ),

        h('div', { className: 'dsh-xq-settings-footer' },
          h('span', null, t('settings.storageHint')),
          h('span', null, t('footer.local')),
          h('span', null, t('footer.version')),
        ),
      )
    }

    function XQcifyDock(props) {
      const useInput = props.useInput
      const inputActions = props.inputActions
      const draft = useInput ? useInput(selectDraft) : undefined
      const inputPhase = useInput ? useInput(selectPhase) : undefined
      const hasStructuredInput = useInput ? useInput(selectStructured) : false
      const text = typeof draft === 'string' ? draft : ''
      const canWrite = Boolean(inputActions) && typeof inputActions.setDraft === 'function'
      const inputBusy = typeof inputPhase === 'string' && BUSY_PHASES.indexOf(inputPhase) !== -1
      const storedDraftState = readStoredDraftState(props.sessionId, text)
      const draftUnverified = text !== '' && !storedDraftState.known
      const draftProtected = Boolean(hasStructuredInput)
        || (storedDraftState.known && storedDraftState.structured)
        || draftUnverified
      const usableText = cleanText(text).trim()
      const Portal = typeof props.useDocumentPortal === 'function' ? props.useDocumentPortal() : null

      const [prefs, setPrefs] = useState(loadPrefs)
      const [undo, setUndo] = useState(null)
      const [notice, setNotice] = useState(null)
      const [error, setError] = useState(null)
      const [pendingLlm, setPendingLlm] = useState(false)
      const [llmFailed, setLlmFailed] = useState(false)
      const [preview, setPreview] = useState(null)
      const [previewError, setPreviewError] = useState(null)

      const requestIdRef = useRef(null)
      const pendingBaseRef = useRef(null)
      const mountedRef = useRef(true)
      const dialogRef = useRef(null)
      const replaceRef = useRef(null)

      const abortRequest = useCallback(() => {
        const rid = requestIdRef.current
        requestIdRef.current = null
        pendingBaseRef.current = null
        if (rid) postApi('/cancel', { requestId: rid }).catch(() => {})
        setPendingLlm(false)
      }, [])

      const cancelLlm = useCallback(() => {
        abortRequest()
        setNotice(t('notice.cancelled'))
        setError(null)
        setLlmFailed(false)
      }, [abortRequest])

      const closePreview = useCallback(() => {
        if (pendingLlm) cancelLlm()
        setPreview(null)
        setPreviewError(null)
        setError(null)
        setLlmFailed(false)
      }, [pendingLlm, cancelLlm])

      useEffect(() => {
        mountedRef.current = true
        return () => {
          mountedRef.current = false
          const rid = requestIdRef.current
          requestIdRef.current = null
          pendingBaseRef.current = null
          if (rid) postApi('/cancel', { requestId: rid }).catch(() => {})
        }
      }, [])

      useEffect(() => {
        const rid = requestIdRef.current
        if (rid) postApi('/cancel', { requestId: rid }).catch(() => {})
        requestIdRef.current = null
        pendingBaseRef.current = null
        setUndo(null)
        setNotice(null)
        setError(null)
        setPendingLlm(false)
        setLlmFailed(false)
        setPreview(null)
        setPreviewError(null)
      }, [props.sessionId])

      useEffect(() => {
        if (!undo) return
        if (undo.sessionId !== props.sessionId || hasStructuredInput) {
          setUndo(null)
          return
        }
        if (text !== undo.applied) setUndo(null)
      }, [text, props.sessionId, undo, hasStructuredInput])

      useEffect(() => {
        const refresh = () => setPrefs(loadPrefs())
        window.addEventListener(PREFS_EVENT, refresh)
        window.addEventListener('storage', refresh)
        return () => {
          window.removeEventListener(PREFS_EVENT, refresh)
          window.removeEventListener('storage', refresh)
        }
      }, [])

      useEffect(() => {
        let alive = true
        bootstrapPrefs()
          .then(next => { if (alive) setPrefs(next) })
          .catch(() => { /* local preferences remain usable */ })
        return () => { alive = false }
      }, [])

      useEffect(() => {
        if (!pendingLlm) return
        if (pendingBaseRef.current !== null && text !== pendingBaseRef.current) cancelLlm()
      }, [text, pendingLlm, cancelLlm])

      useEffect(() => {
        if (!preview) return
        if (preview.sessionId !== props.sessionId || text !== preview.baseRaw || draftProtected) {
          setPreview(null)
          setPreviewError(t('error.draftChanged'))
          setError(t('error.draftChanged'))
          setLlmFailed(false)
        }
      }, [text, props.sessionId, preview, draftProtected])

      useEffect(() => {
        if (!preview) return undefined
        const previousFocus = document.activeElement
        if (replaceRef.current) replaceRef.current.focus()
        return () => {
          if (previousFocus && typeof previousFocus.focus === 'function') previousFocus.focus()
        }
      }, [preview])

      useEffect(() => {
        if (!notice) return undefined
        const timer = window.setTimeout(() => setNotice(null), 4500)
        return () => { window.clearTimeout(timer) }
      }, [notice])

      const writeBlocked = !canWrite || inputBusy || draftProtected
      const hasText = usableText !== ''
      const quickDisabled = writeBlocked || !hasText
      const aiDisabled = !pendingLlm && (writeBlocked || !hasText)
      const personaActive = PERSONA_PREFIX_RE.test(text)
      const undoActive = Boolean(undo) && undo.sessionId === props.sessionId && text === undo.applied
      const restoreDisabled = writeBlocked || !undoActive

      const stateReason = inputBusy || !canWrite
        ? t('btn.busy')
        : draftProtected
          ? t('btn.protected')
          : !hasText
            ? t('btn.empty')
            : ''

      const quickTip = tf('btn.quickTitle', {
        tier: t('tier.' + prefs.tier + '.label'),
        stt: prefs.stt ? t('badge.sttOn') : t('badge.sttOff'),
      }) + (pendingLlm ? ' ' + t('btn.pendingReason') : stateReason ? ' ' + stateReason : '')
      const llmModelTip = prefs.model
        ? tf('btn.llmTitle', { model: (prefs.provider ? prefs.provider + ' / ' : '') + prefs.model })
        : t('btn.llmTitleDefault')
      const aiTip = pendingLlm
        ? t('btn.cancelTitle')
        : llmModelTip + (stateReason ? ' ' + stateReason : '')
      const personaTip = t('btn.personaTitle') + (writeBlocked && stateReason ? ' ' + stateReason : '')
      const restoreTip = t('btn.restoreTitle') + (writeBlocked && stateReason ? ' ' + stateReason : '')
      const toolbarLegend = pendingLlm
        ? t('toolbar.legendPending')
        : t('toolbar.legend') + (undoActive ? t('toolbar.legendRestore') : '') + t('toolbar.legendTip')

      const runLocal = useCallback(() => {
        if (writeBlocked) return
        const source = text
        const hasPersona = PERSONA_PREFIX_RE.test(source)
        const core = hasPersona ? stripPersonaPrefix(source) : source
        const input = cleanText(core).trim()
        if (!input) {
          setError(null)
          setLlmFailed(false)
          setNotice(t('notice.empty'))
          return
        }
        try {
          const output = xqcifyEngine.rewrite(input, { tier: prefs.tier, stt: prefs.stt })
          if (typeof output !== 'string' || output.trim() === '') throw new Error('The rule engine returned an empty result.')
          const finalText = hasPersona ? '/xqc-persona ' + output : output
          inputActions.setDraft(finalText)
          setUndo({ previous: source, applied: finalText, sessionId: props.sessionId })
          setNotice(null)
          setError(null)
          setLlmFailed(false)
          setPreview(null)
          setPreviewError(null)
        } catch (err) {
          setError(tf('error.rewrite', { message: errorMessage(err) }))
          console.error('[dsh-xqcify] rewrite failed:', err)
        }
      }, [writeBlocked, text, prefs.tier, prefs.stt, inputActions, props.sessionId])

      const requestLlm = useCallback((source, keepPreview) => {
        if (writeBlocked) return
        const hasPersona = PERSONA_PREFIX_RE.test(source)
        const core = hasPersona ? stripPersonaPrefix(source) : source
        const input = cleanText(core).trim()
        if (!input) {
          setError(null)
          setLlmFailed(false)
          setNotice(t('notice.empty'))
          return
        }

        const rid = randomRequestId()
        const previous = requestIdRef.current
        if (previous) postApi('/cancel', { requestId: previous }).catch(() => {})
        requestIdRef.current = rid
        pendingBaseRef.current = source
        setPendingLlm(true)
        if (!keepPreview) {
          setPreview(null)
          setPreviewError(null)
        }
        setNotice(null)
        setError(null)
        setLlmFailed(false)

        const payload = {
          text: input,
          mode: 'llm',
          tier: prefs.tier,
          stt: prefs.stt,
          targetLanguage: prefs.lang,
          roleEnhance: prefs.roleEnhance !== false,
          sessionId: props.sessionId,
          requestId: rid,
        }
        if (prefs.model && prefs.provider) {
          payload.model = prefs.model
          payload.provider = prefs.provider
        }
        if (prefs.timeoutMs) payload.timeoutMs = prefs.timeoutMs

        callRewriteApi(payload).then(outcome => {
          if (!mountedRef.current || requestIdRef.current !== rid) return
          requestIdRef.current = null
          pendingBaseRef.current = null
          setPendingLlm(false)
          if (!outcome.ok) {
            if (outcome.code === 'aborted') {
              setNotice(t('notice.cancelled'))
              return
            }
            setError(tf('dialog.error', { message: outcome.error.message }))
            setLlmFailed(true)
            return
          }
          const finalText = hasPersona ? '/xqc-persona ' + outcome.value.rewritten : outcome.value.rewritten
          const modelDesc = (outcome.value.provider ? outcome.value.provider + ' / ' : '') + (outcome.value.model || 'default')
          const skillsDesc = outcome.value.roleEnhance !== false
            ? 'xqc-persona + xqc-prompt-rewrite'
            : 'xqc-prompt-rewrite'
          setPreview({
            sessionId: props.sessionId,
            baseRaw: source,
            original: source,
            rewritten: finalText,
            modelDesc,
            skillsDesc,
          })
          setPreviewError(null)
          setError(null)
          setLlmFailed(false)
        })
      }, [writeBlocked, prefs, props.sessionId])

      const runLlm = useCallback(() => {
        if (pendingLlm) {
          cancelLlm()
          return
        }
        requestLlm(text, false)
      }, [pendingLlm, cancelLlm, requestLlm, text])

      const reroll = useCallback(() => {
        if (!preview) return
        if (pendingLlm) {
          cancelLlm()
          return
        }
        requestLlm(preview.baseRaw, true)
      }, [preview, pendingLlm, cancelLlm, requestLlm])

      const handleReplace = useCallback(() => {
        if (!preview || pendingLlm || writeBlocked) return
        if (preview.sessionId !== props.sessionId || text !== preview.baseRaw) {
          setPreviewError(t('error.draftChanged'))
          return
        }
        try {
          inputActions.setDraft(preview.rewritten)
          setUndo({ previous: preview.baseRaw, applied: preview.rewritten, sessionId: props.sessionId })
          setPreview(null)
          setPreviewError(null)
          setNotice(null)
          setError(null)
          setLlmFailed(false)
        } catch (err) {
          setPreviewError(tf('error.rewrite', { message: errorMessage(err) }))
        }
      }, [preview, pendingLlm, writeBlocked, props.sessionId, text, inputActions])

      const handleRestore = useCallback(() => {
        if (!undo || writeBlocked) return
        if (undo.sessionId !== props.sessionId || text !== undo.applied) return
        try {
          inputActions.setDraft(undo.previous)
          setUndo(null)
          setPreview(null)
          setPreviewError(null)
          setNotice(null)
          setError(null)
          setLlmFailed(false)
        } catch (err) {
          setError(tf('error.undo', { message: errorMessage(err) }))
        }
      }, [undo, writeBlocked, props.sessionId, text, inputActions])

      const togglePersona = useCallback(() => {
        if (writeBlocked) return
        const next = personaActive
          ? text.replace(PERSONA_PREFIX_RE, '')
          : (text.trim() ? '/xqc-persona ' + text : '/xqc-persona ')
        try {
          inputActions.setDraft(next)
          setUndo(null)
          setPreview(null)
          setPreviewError(null)
          setNotice(null)
          setError(null)
          setLlmFailed(false)
        } catch (err) {
          setError(tf('error.persona', { message: errorMessage(err) }))
        }
      }, [writeBlocked, personaActive, text, inputActions])

      const onDialogKeyDown = useCallback((event) => {
        if (event.key === 'Escape') {
          event.preventDefault()
          closePreview()
          return
        }
        if (event.key !== 'Tab' || !dialogRef.current) return
        const focusable = Array.from(dialogRef.current.querySelectorAll(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ))
        if (focusable.length === 0) return
        const first = focusable[0]
        const last = focusable[focusable.length - 1]
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault()
          last.focus()
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault()
          first.focus()
        }
      }, [closePreview])

      if (!prefs.enabled && !undoActive && !preview && !pendingLlm) return null

      const dialogNode = preview ? h('div', {
        className: 'dsh-xq-overlay',
        onClick: event => {
          if (event.target === event.currentTarget && !pendingLlm) closePreview()
        },
      },
      h('div', {
        ref: dialogRef,
        className: 'dsh-xq-dialog',
        role: 'dialog',
        'aria-modal': 'true',
        'aria-labelledby': 'dsh-xq-dialog-title',
        'aria-describedby': 'dsh-xq-dialog-subtitle',
        onKeyDown: onDialogKeyDown,
      },
      h('div', { className: 'dsh-xq-dialog-head' },
        h('div', { className: 'dsh-xq-dialog-title-wrap' },
          h('h3', { id: 'dsh-xq-dialog-title', className: 'dsh-xq-dialog-title' }, t('dialog.title')),
          h('p', { id: 'dsh-xq-dialog-subtitle', className: 'dsh-xq-dialog-subtitle' }, tf('dialog.subtitle', {
            model: preview.modelDesc,
            skills: preview.skillsDesc,
          })),
        ),
        h('button', {
          type: 'button',
          className: 'dsh-xq-dialog-close',
          onClick: closePreview,
          'aria-label': t('dialog.close'),
          title: t('dialog.closeTitle'),
        }, h(CloseGlyph, { size: 14 })),
      ),
      h('div', { className: 'dsh-xq-dialog-columns' },
        h('section', { className: 'dsh-xq-dialog-col' },
          h('h4', { className: 'dsh-xq-dialog-col-title' }, t('dialog.original')),
          h('pre', { className: 'dsh-xq-pre' }, preview.original),
        ),
        h('section', { className: 'dsh-xq-dialog-col' },
          h('h4', { className: 'dsh-xq-dialog-col-title' }, t('dialog.rewritten')),
          h('pre', { className: 'dsh-xq-pre' }, preview.rewritten),
        ),
      ),
      pendingLlm ? h('div', { className: 'dsh-xq-dialog-status', role: 'status' }, t('dialog.pending')) : null,
      (previewError || error) ? h('div', { className: 'dsh-xq-dialog-error', role: 'alert' },
        previewError || error,
        llmFailed ? h('button', {
          type: 'button',
          className: 'dsh-xq-fallback',
          disabled: quickDisabled,
          onClick: runLocal,
          title: t('btn.fallbackTitle'),
          'aria-label': t('btn.fallbackTitle'),
        }, t('btn.fallback')) : null,
      ) : null,
      h('div', { className: 'dsh-xq-dialog-footer' },
        h('button', {
          type: 'button',
          className: 'dsh-xq-dialog-cancel',
          disabled: !pendingLlm && writeBlocked,
          onClick: reroll,
          title: pendingLlm ? t('btn.cancelTitle') : t('dialog.rerollTitle'),
          'aria-label': pendingLlm ? t('btn.cancel') : t('dialog.reroll'),
        }, pendingLlm ? t('btn.cancel') : t('dialog.reroll')),
        h('button', {
          ref: replaceRef,
          type: 'button',
          className: 'dsh-xq-dialog-replace',
          disabled: pendingLlm || writeBlocked || preview.sessionId !== props.sessionId || text !== preview.baseRaw,
          onClick: handleReplace,
          title: t('dialog.replaceTitle'),
        }, t('dialog.replace')),
        h('button', {
          type: 'button',
          className: 'dsh-xq-dialog-cancel',
          onClick: closePreview,
          title: t('dialog.closeTitle'),
        }, t('dialog.close')),
      ))) : null

      return h(React.Fragment, null,
        h('div', { className: 'dsh-xq-dock-wrap', 'data-dsh-xqcify': 'dock' },
          h('div', { className: 'dsh-xq-dock', role: 'toolbar', 'aria-label': t('button.label') },
            h('button', {
              type: 'button',
              className: 'dsh-xq-action dsh-xq-action-primary',
              title: quickTip,
              'aria-label': quickTip,
              disabled: quickDisabled,
              onClick: runLocal,
            }, t('btn.quick')),
            h('button', {
              type: 'button',
              className: 'dsh-xq-action' + (pendingLlm ? ' dsh-xq-action-active' : ''),
              title: aiTip,
              'aria-label': aiTip,
              disabled: pendingLlm ? false : aiDisabled,
              onClick: runLlm,
            }, pendingLlm ? t('btn.cancel') : t('btn.llm')),
            h('button', {
              type: 'button',
              className: 'dsh-xq-action' + (personaActive ? ' dsh-xq-action-active' : ''),
              title: personaTip,
              'aria-label': personaTip,
              'aria-pressed': personaActive,
              disabled: writeBlocked,
              onClick: togglePersona,
            }, personaActive ? t('btn.personaActive') : t('btn.persona')),
            undoActive ? h('button', {
              type: 'button',
              className: 'dsh-xq-action',
              title: restoreTip,
              'aria-label': restoreTip,
              disabled: restoreDisabled,
              onClick: handleRestore,
            }, t('btn.restore')) : null,
            notice ? h('span', { className: 'dsh-xq-notice', role: 'status' }, notice) : null,
            (!preview && error) ? h('span', { className: 'dsh-xq-error', role: 'alert' },
              error,
              llmFailed ? h('button', {
                type: 'button',
                className: 'dsh-xq-fallback',
                disabled: quickDisabled,
                onClick: runLocal,
                title: t('btn.fallbackTitle'),
                'aria-label': t('btn.fallbackTitle'),
              }, t('btn.fallback')) : null,
            ) : null,
          ),
          h('div', { className: 'dsh-xq-dock-legend' }, toolbarLegend),
        ),
        dialogNode ? (Portal ? h(Portal, null, dialogNode) : dialogNode) : null,
      )
    }

    const CSS = `
.dsh-xq-dock-wrap,.dsh-xq-settings,.dsh-xq-overlay,.dsh-xq-dialog{--dsh-xq-muted:color-mix(in srgb,var(--dsw-alias-label-primary) 78%,var(--dsw-alias-label-secondary))}
.dsh-xq-dock-wrap{width:100%;max-width:var(--dsh-composer-card-max-width,820px);margin:0 auto;box-sizing:border-box;padding:0 calc(var(--dsh-composer-side-clearance,0px) + 16px) 8px}
.dsh-xq-dock{display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:6px}
.dsh-xq-dock-legend{width:100%;margin-top:4px;padding:0 4px;box-sizing:border-box;font-size:11px;line-height:16px;color:var(--dsh-xq-muted);text-align:center;overflow-wrap:anywhere}
.dsh-xq-action{display:inline-flex;align-items:center;gap:4px;padding:4px 10px;border:1px solid var(--dsw-alias-border-l1);border-radius:999px;background:transparent;font:inherit;font-size:12px;line-height:18px;color:var(--dsh-xq-muted);cursor:pointer;transition:background-color .15s ease,border-color .15s ease,color .15s ease}
.dsh-xq-action:hover:not(:disabled){background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary)}
.dsh-xq-action-primary{border-color:var(--dsw-alias-label-primary);background:var(--dsw-alias-label-primary);color:var(--dsw-alias-bg-base);font-weight:600}
.dsh-xq-action-primary:hover:not(:disabled){background:var(--dsw-alias-label-primary);color:var(--dsw-alias-bg-base)}
.dsh-xq-action-active{border-color:var(--dsw-alias-brand-primary);background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);box-shadow:inset 0 0 0 1px var(--dsw-alias-brand-primary)}
.dsh-xq-action:disabled{opacity:.45;cursor:not-allowed}
    .dsh-xq-action:focus-visible,.dsh-xq-tier:focus-visible,.dsh-xq-switch:focus-visible,.dsh-xq-input:focus-visible,.dsh-xq-select:focus-visible,.dsh-xq-save:focus-visible,.dsh-xq-link-button:focus-visible,.dsh-xq-dialog-close:focus-visible,.dsh-xq-dialog-cancel:focus-visible,.dsh-xq-dialog-replace:focus-visible,.dsh-xq-fallback:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}
.dsh-xq-notice{font-size:12px;line-height:18px;color:var(--dsh-xq-muted)}
.dsh-xq-error{display:inline-flex;align-items:center;gap:6px;padding:4px 8px;border:1px solid var(--dsw-alias-border-l1);border-left:3px solid var(--dsw-alias-state-error-primary);border-radius:8px;background:var(--dsw-alias-bg-layer-1);font-size:12px;line-height:18px;color:var(--dsw-alias-label-primary)}
.dsh-xq-fallback{padding:2px 8px;border:1px solid var(--dsw-alias-border-l2);border-radius:999px;background:transparent;font:inherit;font-size:11.5px;color:var(--dsw-alias-label-primary);cursor:pointer}
.dsh-xq-fallback:disabled{opacity:.45;cursor:not-allowed}
.dsh-xq-overlay{position:fixed;inset:0;z-index:1000;display:flex;align-items:center;justify-content:center;padding:24px;background:color-mix(in srgb,var(--dsw-alias-bg-base) 78%,transparent);box-sizing:border-box}
.dsh-xq-dialog{display:flex;flex-direction:column;width:min(860px,100%);max-height:min(84vh,680px);overflow:hidden;border:1px solid var(--dsw-alias-border-l1);border-radius:16px;background:var(--dsw-alias-bg-overlay);color:var(--dsw-alias-label-primary);box-shadow:0 24px 64px color-mix(in srgb,var(--dsw-alias-label-secondary) 22%,transparent);font-family:inherit;font-size:13px;line-height:1.6}
.dsh-xq-dialog *{box-sizing:border-box}
.dsh-xq-dialog-head{flex:none;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:12px 16px;border-bottom:1px solid var(--dsw-alias-border-l1)}
.dsh-xq-dialog-title-wrap{display:flex;flex-direction:column;gap:2px;min-width:0}
.dsh-xq-dialog-title{margin:0;font-size:14px;font-weight:600;color:var(--dsw-alias-label-primary)}
.dsh-xq-dialog-subtitle{margin:0;font-size:11.5px;color:var(--dsh-xq-muted)}
.dsh-xq-dialog-close{display:inline-flex;align-items:center;justify-content:center;flex:none;width:28px;height:28px;padding:0;border:0;border-radius:8px;background:transparent;color:var(--dsh-xq-muted);cursor:pointer;font:inherit}
.dsh-xq-dialog-close:hover{background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary)}
.dsh-xq-dialog-columns{flex:1;display:flex;min-height:0}
.dsh-xq-dialog-col{flex:1;min-width:0;display:flex;flex-direction:column;padding:12px 16px}
.dsh-xq-dialog-col + .dsh-xq-dialog-col{border-left:1px solid var(--dsw-alias-border-l1)}
.dsh-xq-dialog-col-title{margin:0 0 8px;font-size:12px;font-weight:600;color:var(--dsh-xq-muted)}
.dsh-xq-pre{flex:1;min-height:0;margin:0;overflow:auto;font:inherit;font-size:13px;line-height:20px;color:var(--dsw-alias-label-primary);white-space:pre-wrap;word-break:break-word}
.dsh-xq-dialog-status{flex:none;padding:8px 16px;border-top:1px solid var(--dsw-alias-border-l1);font-size:12px;color:var(--dsh-xq-muted)}
.dsh-xq-dialog-error{flex:none;margin:0 16px 12px;padding:8px 10px;border:1px solid var(--dsw-alias-border-l1);border-left:3px solid var(--dsw-alias-state-error-primary);border-radius:8px;background:var(--dsw-alias-bg-layer-1);font-size:12px;line-height:18px;color:var(--dsw-alias-label-primary)}
.dsh-xq-dialog-footer{flex:none;display:flex;justify-content:flex-end;flex-wrap:wrap;gap:8px;padding:12px 16px;border-top:1px solid var(--dsw-alias-border-l1)}
.dsh-xq-dialog-replace{padding:6px 14px;border:1px solid transparent;border-radius:8px;background:var(--dsw-alias-label-primary);font:inherit;font-size:13px;color:var(--dsw-alias-bg-base);cursor:pointer}
.dsh-xq-dialog-cancel{padding:6px 14px;border:1px solid var(--dsw-alias-border-l2);border-radius:8px;background:transparent;font:inherit;font-size:13px;color:var(--dsw-alias-label-primary);cursor:pointer}
.dsh-xq-dialog-replace:disabled,.dsh-xq-dialog-cancel:disabled{opacity:.45;cursor:not-allowed}
.dsh-xq-settings{display:flex;flex-direction:column;gap:16px;max-width:640px;padding:2px;color:var(--dsw-alias-label-primary);font-family:inherit;font-size:13px;line-height:1.6}
.dsh-xq-settings *{box-sizing:border-box}
.dsh-xq-settings-head{display:flex;align-items:center;gap:12px}
.dsh-xq-mark{display:grid;place-items:center;flex:none;width:36px;height:36px;border:1px solid var(--dsw-alias-border-l1);border-radius:10px;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary)}
.dsh-xq-settings-title{margin:0;font-size:16px;line-height:24px;font-weight:600;color:var(--dsw-alias-label-primary)}
.dsh-xq-settings-desc{margin:2px 0 0;font-size:12px;line-height:18px;color:var(--dsh-xq-muted)}
.dsh-xq-section{display:flex;flex-direction:column;gap:10px;padding-top:14px;border-top:1px solid var(--dsw-alias-border-l1)}
.dsh-xq-section-head{display:flex;flex-direction:column;gap:2px}
.dsh-xq-label{font-size:13px;line-height:20px;font-weight:600;color:var(--dsw-alias-label-primary)}
.dsh-xq-hint{margin:0;font-size:12px;line-height:18px;color:var(--dsh-xq-muted)}
.dsh-xq-segment{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.dsh-xq-tier{display:flex;flex-direction:column;align-items:flex-start;gap:2px;padding:9px 10px;border:1px solid var(--dsw-alias-border-l1);border-radius:10px;background:transparent;color:var(--dsh-xq-muted);font:inherit;text-align:left;cursor:pointer;transition:background-color .15s ease,border-color .15s ease}
.dsh-xq-tier:hover{border-color:var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-2)}
.dsh-xq-tier[aria-checked="true"]{border-color:var(--dsw-alias-brand-primary);background:var(--dsw-alias-bg-layer-2);box-shadow:inset 0 0 0 1px var(--dsw-alias-brand-primary)}
.dsh-xq-tier-name{font-size:13px;line-height:20px;font-weight:600;color:var(--dsw-alias-label-primary)}
.dsh-xq-tier-desc{font-size:11px;line-height:16px;color:var(--dsh-xq-muted)}
.dsh-xq-toggle-row{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:10px 12px;border:1px solid var(--dsw-alias-border-l1);border-radius:10px}
.dsh-xq-toggle-copy{min-width:0}
.dsh-xq-switch{position:relative;flex:none;width:38px;height:22px;padding:0;border:1px solid var(--dsw-alias-border-l2);border-radius:999px;background:var(--dsw-alias-bg-layer-2);cursor:pointer;transition:background-color .15s ease,border-color .15s ease}
.dsh-xq-switch.is-on{background:var(--dsw-alias-label-primary);border-color:var(--dsw-alias-label-primary)}
.dsh-xq-knob{position:absolute;top:2px;left:2px;width:16px;height:16px;border-radius:50%;background:var(--dsw-alias-label-primary);transition:transform .15s ease,background-color .15s ease}
.dsh-xq-switch.is-on .dsh-xq-knob{transform:translateX(16px);background:var(--dsw-alias-bg-base)}
.dsh-xq-field{display:flex;flex-direction:column;gap:8px}
.dsh-xq-field-row{display:flex;flex-direction:column;gap:6px}
.dsh-xq-select,.dsh-xq-input{padding:5px 8px;border:1px solid var(--dsw-alias-border-l1);border-radius:6px;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);font:inherit;font-size:12px;line-height:18px}
.dsh-xq-select{width:100%;max-width:400px}
.dsh-xq-input{width:100%}
.dsh-xq-input-row{display:flex;flex-wrap:wrap;gap:8px}
    .dsh-xq-input-row .dsh-xq-input{flex:1 1 220px;min-width:0}
    .dsh-xq-timeout{width:140px}
    .dsh-xq-advanced-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px 14px}
    .dsh-xq-advanced-field{display:flex;flex-direction:column;gap:4px;min-width:0}
    .dsh-xq-advanced-input-row{display:flex;align-items:center;gap:6px;min-width:0}
    .dsh-xq-advanced-input{flex:1 1 auto;width:auto;min-width:0}
    .dsh-xq-unit{flex:none;font-size:11.5px;line-height:18px;color:var(--dsh-xq-muted)}
.dsh-xq-link-button{padding:2px 0;border:0;background:transparent;color:var(--dsw-alias-label-primary);font:inherit;font-size:12px;text-decoration:underline;cursor:pointer}
.dsh-xq-skill-list{margin:0;padding-left:18px;color:var(--dsh-xq-muted);font-size:12px;line-height:18px}
.dsh-xq-settings-note{margin:0;padding:10px 12px;border:1px solid var(--dsw-alias-border-l1);border-left:3px solid var(--dsw-alias-state-warn-primary);border-radius:8px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font-size:12px;line-height:18px}
.dsh-xq-settings-actions{display:flex;align-items:center;flex-wrap:wrap;gap:10px;padding-top:12px;border-top:1px solid var(--dsw-alias-border-l1)}
.dsh-xq-save{padding:6px 16px;border:1px solid transparent;border-radius:8px;background:var(--dsw-alias-label-primary);color:var(--dsw-alias-bg-base);font:inherit;font-size:13px;cursor:pointer}
.dsh-xq-save:disabled{opacity:.45;cursor:not-allowed}
.dsh-xq-saved{font-size:12px;color:var(--dsh-xq-muted)}
.dsh-xq-error-text{margin:0;font-size:12px;line-height:18px;color:var(--dsw-alias-label-primary);border-left:3px solid var(--dsw-alias-state-error-primary);padding-left:8px}
.dsh-xq-settings-footer{display:flex;justify-content:space-between;gap:8px 16px;flex-wrap:wrap;padding-top:12px;border-top:1px solid var(--dsw-alias-border-l1);font-size:11px;line-height:16px;color:var(--dsh-xq-muted)}
@media (max-width:720px){.dsh-xq-dialog-columns{flex-direction:column;overflow:auto}.dsh-xq-dialog-col{flex:none}.dsh-xq-dialog-col + .dsh-xq-dialog-col{border-left:0;border-top:1px solid var(--dsw-alias-border-l1)}.dsh-xq-pre{max-height:28vh}}
    @media (max-width:640px){.dsh-xq-segment,.dsh-xq-advanced-grid{grid-template-columns:1fr}.dsh-xq-tier{flex-direction:row;align-items:baseline;gap:8px}}
@media (prefers-reduced-motion:reduce){.dsh-xq-action,.dsh-xq-tier,.dsh-xq-switch,.dsh-xq-knob{transition:none}}
`

    function apply(ctx) {
      ctx.effect(() => ctx.locale.register(NS, LOCALES), 'dsh-xqcify: dictionaries')
      try {
        boundTranslate = ctx.locale.bind(NS)
      } catch (error) {
        console.error('[dsh-xqcify] locale binding failed:', error)
      }
      ctx.effect(() => {
        const style = document.createElement('style')
        style.dataset.plugin = NS
        style.textContent = CSS
        document.head.appendChild(style)
        return () => { style.remove() }
      }, 'dsh-xqcify: styles')
      ctx.slots.inject('conversation.input.dock', () => ctx.slots.register({
        name: 'conversation.input.dock',
        id: 'xqcify',
        order: 26,
        label: () => t('button.label'),
        locale: NS,
      }, XQcifyDock))
      ctx.slots.inject('settings.section', () => ctx.slots.register({
        name: 'settings.section',
        id: 'dsh-xqcify',
        order: 36,
        label: () => t('settings.nav'),
        locale: NS,
      }, XQcifySettings))
    }

    return {
      inject: ['slots', 'locale'],
      apply,
    }
  },
})
