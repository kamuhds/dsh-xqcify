window.__ModuleLoader__.load({
  id: 'dsh-xqcify',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const { useCallback, useEffect, useRef, useState } = React

    /* @@XQCIFY_ENGINE@@ */

    const NS = 'dsh-xqcify'
    const PREFS_KEY = 'dsh-xqcify:prefs'
    const PREFS_EVENT = 'dsh-xqcify:prefs-changed'
    const CONVERSATION_STORAGE_PREFIX = 'dsh.conversation.'
    const TIER_ORDER = ['steady', 'live', 'rage128']
    const BUSY_PHASES = ['submitting', 'adjudicating', 'sending']
    const ZERO_WIDTH_RE = /\u200B/g
    const DEFAULT_PREFS = { tier: 'live', stt: true }

    const LOCALES = {
      zh: {
        'button.label': 'xQcify 改写提示词',
        'button.rewriteTitle': '用 xQcify 改写提示词（{tier} · {stt}）',
        'button.undo': '撤销 xQcify 改写',
        'button.busy': '输入框正忙，等当前提交完成后再试。',
        'button.protected': '当前草稿含引用块、@ 引用、附件或命令，或无法核对结构；xQcify 不会直接改写。',
        'button.empty': '先输入提示词，再点这里改写。',
        'button.dismiss': '关闭提示',
        'field.style': '语气档位',
        'field.styleHint': '工具栏按钮会按这个档位直接改写当前草稿。',
        'field.stt': 'STT 语音误识别梗',
        'field.sttHint': '遇到匹配词时，补一段故意听错的语音识别梗。',
        'tier.steady.label': 'Steady',
        'tier.steady.desc': '克制、直接，少整活。',
        'tier.live.label': 'Live',
        'tier.live.desc': '默认档，有梗但收得住。',
        'tier.rage128.label': 'Rage128',
        'tier.rage128.desc': '火力全开，128% 的戏。',
        'badge.sttOn': 'STT 开',
        'badge.sttOff': 'STT 关',
        'settings.nav': 'xQcify',
        'settings.title': 'xQcify 提示词改写',
        'settings.desc': '设置工具栏 xQcify 按钮的改写方式。更改会立即保存，并用于下一次点击。',
        'settings.note': '工具栏按钮现在会直接改写输入框草稿，不再弹出配置窗口。若草稿包含引用块、@ 引用、附件或命令，或无法核对草稿结构，按钮会禁用以保护内容。',
        'settings.autoSave': '更改会自动保存在此浏览器中。',
        'error.rewrite': '改写失败：{message}',
        'error.undo': '撤销失败：{message}',
        'footer.local': '在浏览器本地运行，不调用模型。',
        'footer.version': 'xQcify v2.0.0 规则引擎',
      },
      en: {
        'button.label': 'xQcify prompt rewriter',
        'button.rewriteTitle': 'Rewrite prompt with xQcify ({tier} · {stt})',
        'button.undo': 'Undo xQcify',
        'button.busy': 'The composer is busy. Wait for the current submission to finish.',
        'button.protected': 'This draft contains a quote, reference chip, attachment, or command, or its plain-text state could not be verified; xQcify will not rewrite it in place.',
        'button.empty': 'Write a prompt first, then click here to rewrite it.',
        'button.dismiss': 'Dismiss',
        'field.style': 'Energy',
        'field.styleHint': 'The toolbar button rewrites the current draft directly at this energy.',
        'field.stt': 'STT xQcnese',
        'field.sttHint': 'When a matching term appears, add a misheard voice-to-text gag.',
        'tier.steady.label': 'Steady',
        'tier.steady.desc': 'Calm, direct, minimal chaos.',
        'tier.live.label': 'Live',
        'tier.live.desc': 'Default energy: specific and playful.',
        'tier.rage128.label': 'Rage128',
        'tier.rage128.desc': 'Maximum volume. Full throttle.',
        'badge.sttOn': 'STT on',
        'badge.sttOff': 'STT off',
        'settings.nav': 'xQcify',
        'settings.title': 'xQcify prompt rewriter',
        'settings.desc': 'Choose how the xQcify toolbar button rewrites your prompt. Changes are saved immediately and apply to the next click.',
        'settings.note': 'The toolbar button now rewrites the composer draft directly instead of opening a configuration dialog. It is disabled when the draft contains a quote, reference chip, attachment, or command, or when its structure cannot be verified.',
        'settings.autoSave': 'Changes are saved automatically in this browser.',
        'error.rewrite': 'Could not rewrite the prompt: {message}',
        'error.undo': 'Could not undo: {message}',
        'footer.local': 'Runs locally in your browser. No model call.',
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

    function loadPrefs() {
      try {
        const raw = window.localStorage.getItem(PREFS_KEY)
        if (!raw) return { ...DEFAULT_PREFS }
        const parsed = JSON.parse(raw)
        return {
          tier: TIER_ORDER.indexOf(parsed && parsed.tier) !== -1 ? parsed.tier : DEFAULT_PREFS.tier,
          stt: typeof (parsed && parsed.stt) === 'boolean' ? parsed.stt : DEFAULT_PREFS.stt,
        }
      } catch (_error) {
        return { ...DEFAULT_PREFS }
      }
    }

    function savePrefs(prefs) {
      try {
        window.localStorage.setItem(PREFS_KEY, JSON.stringify({ tier: prefs.tier, stt: prefs.stt }))
      } catch (_error) { /* preferences are optional */ }
      try {
        window.dispatchEvent(new Event(PREFS_EVENT))
      } catch (_error) { /* keep the in-memory update */ }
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

    function UndoGlyph({ size = 15 }) {
      return h('svg', {
        width: size, height: size, viewBox: '0 0 16 16', fill: 'none', 'aria-hidden': true,
      },
      h('path', {
        d: 'M3 7.5h6.2a3.3 3.3 0 0 1 0 6.6H7',
        stroke: 'currentColor', strokeWidth: 1.3, strokeLinecap: 'round', strokeLinejoin: 'round',
      }),
      h('path', {
        d: 'M5.4 4.8 3 7.5l2.4 2.6',
        stroke: 'currentColor', strokeWidth: 1.3, strokeLinecap: 'round', strokeLinejoin: 'round',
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

    function XQcifySettings() {
      const [prefs, setPrefs] = useState(loadPrefs)

      useEffect(() => {
        const refresh = () => setPrefs(loadPrefs())
        window.addEventListener('storage', refresh)
        return () => { window.removeEventListener('storage', refresh) }
      }, [])

      const updateTier = useCallback((tier) => {
        const next = { ...loadPrefs(), tier }
        setPrefs(next)
        savePrefs(next)
      }, [])

      const toggleStt = useCallback(() => {
        const current = loadPrefs()
        const next = { ...current, stt: !current.stt }
        setPrefs(next)
        savePrefs(next)
      }, [])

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
            h('div', { className: 'dsh-xq-label' }, t('field.style')),
            h('div', { className: 'dsh-xq-hint' }, t('field.styleHint')),
          ),
          h(TierSelector, { value: prefs.tier, onChange: updateTier }),
        ),
        h('div', { className: 'dsh-xq-toggle-row' },
          h('div', { className: 'dsh-xq-toggle-copy' },
            h('div', { className: 'dsh-xq-label' }, t('field.stt')),
            h('div', { className: 'dsh-xq-hint' }, t('field.sttHint')),
          ),
          h('button', {
            type: 'button',
            role: 'switch',
            'aria-checked': prefs.stt,
            'aria-label': t('field.stt'),
            className: 'dsh-xq-switch' + (prefs.stt ? ' is-on' : ''),
            onClick: toggleStt,
          }, h('span', { className: 'dsh-xq-knob' })),
        ),
        h('p', { className: 'dsh-xq-settings-note' }, t('settings.note')),
        h('div', { className: 'dsh-xq-settings-footer' },
          h('span', null, t('settings.autoSave')),
          h('span', null, t('footer.local')),
          h('span', null, t('footer.version')),
        ),
      )
    }

    function XQcifyButton(props) {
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
      const [error, setError] = useState(null)
      const buttonRef = useRef(null)

      useEffect(() => {
        setUndo(null)
        setError(null)
      }, [props.sessionId])

      useEffect(() => {
        if (!undo) return
        if (undo.sessionId !== props.sessionId) {
          setUndo(null)
          return
        }
        if (hasStructuredInput) {
          setUndo(null)
          return
        }
        if (text === undo.applied || text === undo.previous) return
        setUndo(null)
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
        if (!error) return undefined
        const timer = window.setTimeout(() => setError(null), 8000)
        return () => { window.clearTimeout(timer) }
      }, [error])

      const blocked = !canWrite || inputBusy || usableText === '' || draftProtected
      const tierName = t('tier.' + prefs.tier + '.label')
      const sttLabel = prefs.stt ? t('badge.sttOn') : t('badge.sttOff')
      const title = inputBusy || !canWrite
        ? t('button.busy')
        : draftProtected
          ? t('button.protected')
          : usableText === ''
            ? t('button.empty')
            : tf('button.rewriteTitle', { tier: tierName, stt: sttLabel })
      const accessibleLabel = error || title
      const undoBlocked = !canWrite || inputBusy || Boolean(hasStructuredInput)

      const rewrite = useCallback(() => {
        if (blocked) return
        const fresh = loadPrefs()
        const input = cleanText(text).trim()
        try {
          const output = xqcifyEngine.rewrite(input, { tier: fresh.tier, stt: fresh.stt })
          if (typeof output !== 'string' || output.trim() === '') throw new Error('The rule engine returned an empty result.')
          const previous = text
          inputActions.setDraft(output)
          setUndo({ previous, applied: output, sessionId: props.sessionId })
          setError(null)
        } catch (error) {
          setError(tf('error.rewrite', { message: errorMessage(error) }))
          console.error('[dsh-xqcify] rewrite failed:', error)
        }
      }, [blocked, text, inputActions, props.sessionId])

      const undoApply = useCallback(() => {
        if (!undo || undoBlocked) return
        try {
          inputActions.setDraft(undo.previous)
        } catch (error) {
          setError(tf('error.undo', { message: errorMessage(error) }))
          return
        }
        setUndo(null)
        setError(null)
        const button = buttonRef.current
        if (button) button.focus()
      }, [undo, undoBlocked, inputActions])

      return h(React.Fragment, null,
        h('span', { className: 'dsh-xq-slot', 'data-dsh-xqcify': 'slot' },
          h('button', {
            ref: buttonRef,
            type: 'button',
            className: 'dsh-xq-trigger',
            title: accessibleLabel,
            'aria-label': accessibleLabel,
            disabled: blocked,
            onClick: rewrite,
            'data-dsh-xqcify': 'trigger',
          }, h(Glyph, { size: 18 })),
          undo ? h('button', {
            type: 'button',
            className: 'dsh-xq-undo',
            title: t('button.undo'),
            'aria-label': t('button.undo'),
            disabled: undoBlocked,
            onClick: undoApply,
            'data-dsh-xqcify': 'undo',
          }, h(UndoGlyph, { size: 15 })) : null,
        ),
        error && Portal ? h(Portal, null,
          h('div', { className: 'dsh-xq-toast', role: 'alert' },
            h('span', null, error),
            h('button', {
              type: 'button',
              className: 'dsh-xq-toast-close',
              onClick: () => setError(null),
              'aria-label': t('button.dismiss'),
              title: t('button.dismiss'),
            }, h(CloseGlyph, { size: 14 })),
          ),
        ) : null,
      )
    }

    const CSS = `
.dsh-xq-slot,.dsh-xq-settings,.dsh-xq-toast{--dsh-xq-muted:color-mix(in srgb,var(--dsw-alias-label-primary) 78%,var(--dsw-alias-label-secondary))}
.dsh-xq-slot{display:inline-flex;align-items:center;gap:2px;flex:none}
.dsh-xq-trigger,.dsh-xq-undo{display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;padding:0;border:0;border-radius:6px;background:transparent;color:var(--dsh-xq-muted);cursor:pointer;font:inherit;transition:background-color .15s ease,color .15s ease}
.dsh-xq-trigger:hover:not(:disabled),.dsh-xq-undo:hover:not(:disabled){background:var(--dsw-alias-bg-overlay);color:var(--dsw-alias-label-primary)}
.dsh-xq-trigger:focus-visible,.dsh-xq-undo:focus-visible,.dsh-xq-tier:focus-visible,.dsh-xq-switch:focus-visible,.dsh-xq-toast-close:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}
.dsh-xq-trigger:disabled,.dsh-xq-undo:disabled{opacity:.45;cursor:not-allowed}
.dsh-xq-trigger svg,.dsh-xq-undo svg{display:block}
.dsh-xq-settings{display:flex;flex-direction:column;gap:16px;max-width:640px;padding:2px;color:var(--dsw-alias-label-primary);font-family:inherit;font-size:13px;line-height:1.6}
.dsh-xq-settings *{box-sizing:border-box}
.dsh-xq-settings-head{display:flex;align-items:center;gap:12px}
.dsh-xq-mark{display:grid;place-items:center;flex:none;width:36px;height:36px;border:1px solid var(--dsw-alias-border-l1);border-radius:10px;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary)}
.dsh-xq-settings-title{margin:0;font-size:16px;line-height:24px;font-weight:600;color:var(--dsw-alias-label-primary)}
.dsh-xq-settings-desc{margin:2px 0 0;font-size:12px;line-height:18px;color:var(--dsh-xq-muted)}
.dsh-xq-section{display:flex;flex-direction:column;gap:8px;padding-top:14px;border-top:1px solid var(--dsw-alias-border-l1)}
.dsh-xq-section-head{display:flex;flex-direction:column;gap:2px}
.dsh-xq-label{font-size:13px;line-height:20px;font-weight:600;color:var(--dsw-alias-label-primary)}
.dsh-xq-hint{font-size:12px;line-height:18px;color:var(--dsh-xq-muted)}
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
.dsh-xq-settings-note{margin:0;padding:10px 12px;border:1px solid var(--dsw-alias-border-l1);border-left:3px solid var(--dsw-alias-state-warn-primary);border-radius:8px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font-size:12px;line-height:18px}
.dsh-xq-settings-footer{display:flex;justify-content:space-between;gap:8px 16px;flex-wrap:wrap;padding-top:12px;border-top:1px solid var(--dsw-alias-border-l1);font-size:11px;line-height:16px;color:var(--dsh-xq-muted)}
.dsh-xq-toast{position:fixed;right:16px;bottom:96px;z-index:1300;display:flex;align-items:flex-start;gap:10px;max-width:min(420px,calc(100vw - 32px));padding:10px 12px;border:1px solid var(--dsw-alias-border-l1);border-left:3px solid var(--dsw-alias-state-error-primary);border-radius:8px;background:var(--dsw-alias-bg-overlay);color:var(--dsw-alias-label-primary);font-family:inherit;font-size:12px;line-height:18px;box-shadow:0 16px 40px color-mix(in srgb,var(--dsw-alias-label-secondary) 22%,transparent)}
.dsh-xq-toast-close{display:inline-flex;align-items:center;justify-content:center;flex:none;width:24px;height:24px;padding:0;border:0;border-radius:6px;background:transparent;color:var(--dsh-xq-muted);cursor:pointer;font:inherit}
.dsh-xq-toast-close:hover{background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary)}
@media (max-width:640px){.dsh-xq-segment{grid-template-columns:1fr}.dsh-xq-tier{flex-direction:row;align-items:baseline;gap:8px}}
@media (prefers-reduced-motion:reduce){.dsh-xq-trigger,.dsh-xq-undo,.dsh-xq-tier,.dsh-xq-switch,.dsh-xq-knob{transition:none}}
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
      ctx.slots.inject('conversation.input.right', () => ctx.slots.register({
        name: 'conversation.input.right',
        id: 'xqcify',
        order: 21,
        label: () => t('button.label'),
        locale: NS,
      }, XQcifyButton))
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
