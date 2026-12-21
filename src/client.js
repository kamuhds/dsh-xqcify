window.__ModuleLoader__.load({
  id: 'dsh-xqcify',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const { useCallback, useEffect, useId, useRef, useState } = React

    /* @@XQCIFY_ENGINE@@ */

    const NS = 'dsh-xqcify'
    const PREFS_KEY = 'dsh-xqcify:prefs'
    const CONVERSATION_STORAGE_PREFIX = 'dsh.conversation.'
    const TIER_ORDER = ['steady', 'live', 'rage128']
    const BUSY_PHASES = ['submitting', 'adjudicating', 'sending']
    const ZERO_WIDTH_RE = /\u200B/g
    const DEFAULT_PREFS = { tier: 'live', stt: true }

    const LOCALES = {
      zh: {
        'button.open': 'xQcify 提示词',
        'button.busy': '输入框正忙，等当前提交完成后再试。',
        'button.close': '关闭 xQcify',
        'button.rewrite': '改写提示词',
        'button.copy': '复制结果',
        'button.apply': '写入输入框',
        'button.alreadyApplied': '已在输入框中',
        'button.undo': '撤销 xQcify 改写',
        'button.structuredBlocked': '仅可复制：为保护草稿结构',
        'dialog.title': 'xQcify 提示词改写',
        'dialog.subtitle': '原话不丢，语气加满。纯本地运行，不调用模型。',
        'field.source': '原始提示词',
        'field.sourceHint': '可在这里修改，不会改动输入框草稿。',
        'field.sourcePlaceholder': '写下你想让助手做什么，或直接粘贴现有提示词…',
        'field.count': '{count} 个字符',
        'field.style': '语气档位',
        'field.styleHint': '选择改写要有多克制，或多疯。',
        'field.stt': 'STT 语音误识别梗',
        'field.sttHint': '遇到匹配词时，补一段故意听错的语音识别梗。',
        'field.rewriteHint': '不会把内容发到任何地方。',
        'field.result': '改写结果',
        'tier.steady.label': 'Steady',
        'tier.steady.desc': '克制、直接，少整活。',
        'tier.live.label': 'Live',
        'tier.live.desc': '默认档，有梗但收得住。',
        'tier.rage128.label': 'Rage128',
        'tier.rage128.desc': '火力全开，128% 的戏。',
        'badge.tier': '{tier} 档',
        'badge.sttOn': 'STT 开',
        'badge.sttOff': 'STT 关',
        'notice.rewritten': '已在本地改写，确认后再写入输入框。',
        'notice.copied': '结果已复制到剪贴板。',
        'notice.structured': '当前草稿包含引用块、@ 引用、附件或命令。直接写入会移除这些结构，因此这里只允许复制结果，不会改动草稿。',
        'notice.unverified': '无法核对当前草稿是否为纯文本。为保护可能存在的引用块或引用芯片，写入已禁用；请复制结果。',
        'error.empty': '先输入或粘贴一段提示词。',
        'error.rewrite': '改写失败：{message}',
        'error.copy': '复制失败：{message}',
        'error.apply': '写入输入框失败：{message}',
        'footer.local': '在浏览器本地运行，不调用模型。',
        'footer.version': 'xQcify v2.0.0 规则引擎',
      },
      en: {
        'button.open': 'xQcify prompt',
        'button.busy': 'The composer is busy. Wait for the current submission to finish.',
        'button.close': 'Close xQcify',
        'button.rewrite': 'Rewrite prompt',
        'button.copy': 'Copy result',
        'button.apply': 'Use in composer',
        'button.alreadyApplied': 'Already in composer',
        'button.undo': 'Undo xQcify',
        'button.structuredBlocked': 'Copy only: composer draft is protected',
        'dialog.title': 'xQcify prompt rewriter',
        'dialog.subtitle': 'Same prompt, more attitude. Runs locally — no model call.',
        'field.source': 'Your prompt',
        'field.sourceHint': 'Edit here without touching the composer draft.',
        'field.sourcePlaceholder': 'Describe what you want the assistant to build or fix, or paste an existing prompt…',
        'field.count': '{count} characters',
        'field.style': 'Energy',
        'field.styleHint': 'Pick how restrained or unhinged the rewrite should get.',
        'field.stt': 'STT xQcnese',
        'field.sttHint': 'When a matching term appears, add a misheard voice-to-text gag.',
        'field.rewriteHint': 'Nothing leaves this page.',
        'field.result': 'Rewritten prompt',
        'tier.steady.label': 'Steady',
        'tier.steady.desc': 'Calm, direct, minimal chaos.',
        'tier.live.label': 'Live',
        'tier.live.desc': 'Default energy: specific and playful.',
        'tier.rage128.label': 'Rage128',
        'tier.rage128.desc': 'Maximum volume. Full throttle.',
        'badge.tier': '{tier} style',
        'badge.sttOn': 'STT on',
        'badge.sttOff': 'STT off',
        'notice.rewritten': 'Rewritten locally. Review it before applying.',
        'notice.copied': 'Result copied to clipboard.',
        'notice.structured': 'This draft contains a quote, reference chip, attachment, or command. Applying would remove those structures, so the result is copy-only and your draft stays untouched.',
        'notice.unverified': 'Could not verify that this draft is plain text. To protect any quotes or reference chips it may contain, applying is disabled; copy the result instead.',
        'error.empty': 'Write or paste a prompt first.',
        'error.rewrite': 'Could not rewrite the prompt: {message}',
        'error.copy': 'Could not copy the result: {message}',
        'error.apply': 'Could not write to the composer: {message}',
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

    function CloseGlyph({ size = 16 }) {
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
      const hasStructuredDraft = Boolean(hasStructuredInput)
        || (storedDraftState.known && storedDraftState.structured)
        || draftUnverified
      const draftNotice = hasStructuredInput || (storedDraftState.known && storedDraftState.structured)
        ? t('notice.structured')
        : draftUnverified ? t('notice.unverified') : null
      const Portal = typeof props.useDocumentPortal === 'function' ? props.useDocumentPortal() : null

      const [open, setOpen] = useState(false)
      const [source, setSource] = useState('')
      const [result, setResult] = useState('')
      const [prefs, setPrefs] = useState(loadPrefs)
      const [notice, setNotice] = useState(null)
      const [undo, setUndo] = useState(null)

      const buttonRef = useRef(null)
      const dialogRef = useRef(null)
      const sourceRef = useRef(null)
      const wasOpenRef = useRef(false)
      const titleId = useId()
      const descId = useId()
      const sourceId = useId()

      useEffect(() => {
        setOpen(false)
        setSource('')
        setResult('')
        setNotice(null)
        setUndo(null)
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
        if (open) {
          const area = sourceRef.current
          if (area) {
            area.focus()
            try { area.setSelectionRange(area.value.length, area.value.length) } catch (_error) { /* ignore */ }
          }
        }
      }, [open])

      useEffect(() => {
        if (wasOpenRef.current && !open) {
          const button = buttonRef.current
          if (button) button.focus()
        }
        wasOpenRef.current = open
      }, [open])

      const closeDialog = useCallback(() => {
        setOpen(false)
        setNotice(null)
      }, [])

      const openDialog = useCallback(() => {
        if (!canWrite || inputBusy) return
        setSource(cleanText(text))
        setResult('')
        setNotice(null)
        setOpen(true)
      }, [canWrite, inputBusy, text])

      const updateTier = useCallback((nextTier) => {
        setPrefs(previous => {
          const next = { ...previous, tier: nextTier }
          savePrefs(next)
          return next
        })
        setResult('')
        setNotice(null)
      }, [])

      const toggleStt = useCallback(() => {
        setPrefs(previous => {
          const next = { ...previous, stt: !previous.stt }
          savePrefs(next)
          return next
        })
        setResult('')
        setNotice(null)
      }, [])

      const onSourceChange = useCallback((event) => {
        setSource(event.target.value)
        setResult('')
        setNotice(null)
      }, [])

      const rewrite = useCallback(() => {
        const input = cleanText(source).trim()
        if (!input) {
          setResult('')
          setNotice({ kind: 'error', text: t('error.empty') })
          return
        }
        try {
          const output = xqcifyEngine.rewrite(input, { tier: prefs.tier, stt: prefs.stt })
          if (typeof output !== 'string' || output.trim() === '') throw new Error('The rule engine returned an empty result.')
          setResult(output)
          setNotice({ kind: 'ok', text: t('notice.rewritten') })
        } catch (error) {
          setResult('')
          setNotice({ kind: 'error', text: tf('error.rewrite', { message: errorMessage(error) }) })
          console.error('[dsh-xqcify] rewrite failed:', error)
        }
      }, [source, prefs.tier, prefs.stt])

      const copyResult = useCallback(async () => {
        if (!result) return
        try {
          if (!navigator.clipboard || typeof navigator.clipboard.writeText !== 'function') {
            throw new Error('Clipboard API is unavailable.')
          }
          await navigator.clipboard.writeText(result)
          setNotice({ kind: 'ok', text: t('notice.copied') })
        } catch (error) {
          setNotice({ kind: 'error', text: tf('error.copy', { message: errorMessage(error) }) })
        }
      }, [result])

      const applyResult = useCallback(() => {
        if (!result || !canWrite || inputBusy || result === text || hasStructuredDraft) return
        const previous = text
        try {
          inputActions.setDraft(result)
        } catch (error) {
          setNotice({ kind: 'error', text: tf('error.apply', { message: errorMessage(error) }) })
          return
        }
        setUndo({ previous, applied: result, sessionId: props.sessionId })
        setOpen(false)
        setNotice(null)
      }, [result, canWrite, inputBusy, text, inputActions, props.sessionId, hasStructuredDraft])

      const undoApply = useCallback(() => {
        if (!undo || !canWrite || inputBusy || hasStructuredInput) return
        try {
          inputActions.setDraft(undo.previous)
        } catch (error) {
          setSource(cleanText(undo.previous))
          setResult('')
          setNotice({ kind: 'error', text: tf('error.apply', { message: errorMessage(error) }) })
          setOpen(true)
          return
        }
        setUndo(null)
        setOpen(false)
        setNotice(null)
        const button = buttonRef.current
        if (button) button.focus()
      }, [undo, canWrite, inputBusy, inputActions, hasStructuredInput])

      const onTierKeyDown = useCallback((event) => {
        const key = event.key
        if (key !== 'ArrowRight' && key !== 'ArrowDown' && key !== 'ArrowLeft' && key !== 'ArrowUp') return
        event.preventDefault()
        const current = TIER_ORDER.indexOf(prefs.tier)
        const step = key === 'ArrowRight' || key === 'ArrowDown' ? 1 : -1
        const next = TIER_ORDER[(current + step + TIER_ORDER.length) % TIER_ORDER.length]
        updateTier(next)
        const group = event.currentTarget
        const nextButton = Array.from(group.querySelectorAll('[role="radio"]')).find(node => node.getAttribute('data-tier') === next)
        if (nextButton) nextButton.focus()
      }, [prefs.tier, updateTier])

      const onPortalKeyDown = useCallback((event) => {
        if (!open) return
        if (event.isComposing || event.keyCode === 229) return
        if (event.key === 'Escape') {
          event.preventDefault()
          event.stopPropagation()
          closeDialog()
          return
        }
        if (event.key !== 'Tab') return
        const dialog = dialogRef.current
        if (!dialog) return
        const focusable = Array.from(dialog.querySelectorAll(
          'button:not([disabled]), textarea:not([disabled]), input:not([disabled]), [href], [tabindex]:not([tabindex="-1"])',
        ))
        if (focusable.length === 0) {
          event.preventDefault()
          dialog.focus()
          return
        }
        const first = focusable[0]
        const last = focusable[focusable.length - 1]
        const active = document.activeElement
        if (active === dialog) {
          event.preventDefault()
          ;(event.shiftKey ? last : first).focus()
          return
        }
        if (event.shiftKey) {
          if (active === first || !dialog.contains(active)) {
            event.preventDefault()
            last.focus()
          }
        } else if (active === last || !dialog.contains(active)) {
          event.preventDefault()
          first.focus()
        }
      }, [open, closeDialog])

      const onBackdropMouseDown = useCallback((event) => {
        if (event.target === event.currentTarget) closeDialog()
      }, [closeDialog])

      const blocked = !canWrite || inputBusy
      const triggerTitle = blocked ? t('button.busy') : t('button.open')
      const cleanSource = cleanText(source)
      const alreadyApplied = result !== '' && result === text
      const canApply = result !== '' && canWrite && !inputBusy && !alreadyApplied && !hasStructuredDraft
      const applyTitle = alreadyApplied
        ? t('button.alreadyApplied')
        : hasStructuredDraft ? t('button.structuredBlocked') : t('button.apply')
      const tierOptions = TIER_ORDER.map(id => ({
        id,
        label: t('tier.' + id + '.label'),
        desc: t('tier.' + id + '.desc'),
      }))

      return h('span', { className: 'dsh-xq-slot', 'data-dsh-xqcify': 'slot' },
        h('button', {
          ref: buttonRef,
          type: 'button',
          className: 'dsh-xq-trigger',
          title: triggerTitle,
          'aria-label': triggerTitle,
          'aria-haspopup': 'dialog',
          'aria-expanded': open,
          disabled: blocked,
          onClick: openDialog,
          'data-dsh-xqcify': 'trigger',
        }, h(Glyph, { size: 18 })),
        undo ? h('button', {
          type: 'button',
          className: 'dsh-xq-undo',
          title: t('button.undo'),
          'aria-label': t('button.undo'),
          disabled: blocked,
          onClick: undoApply,
          'data-dsh-xqcify': 'undo',
        }, h(UndoGlyph, { size: 15 })) : null,
        open && Portal ? h(Portal, { onKeyDownCapture: onPortalKeyDown },
          h('div', { className: 'dsh-xq-backdrop', onMouseDown: onBackdropMouseDown },
            h('section', {
              ref: dialogRef,
              className: 'dsh-xq-dialog',
              role: 'dialog',
              'aria-modal': 'true',
              'aria-labelledby': titleId,
              'aria-describedby': descId,
              tabIndex: -1,
              'data-dsh-xqcify': 'dialog',
            },
            h('header', { className: 'dsh-xq-head' },
              h('div', { className: 'dsh-xq-title-wrap' },
                h('span', { className: 'dsh-xq-mark', 'aria-hidden': true }, h(Glyph, { size: 22 })),
                h('div', { className: 'dsh-xq-heading' },
                  h('h2', { id: titleId, className: 'dsh-xq-title' }, t('dialog.title')),
                  h('p', { id: descId, className: 'dsh-xq-subtitle' }, t('dialog.subtitle')),
                ),
              ),
              h('button', {
                type: 'button',
                className: 'dsh-xq-iconbtn',
                onClick: closeDialog,
                'aria-label': t('button.close'),
                title: t('button.close'),
              }, h(CloseGlyph, { size: 16 })),
            ),
            draftNotice ? h('p', {
              className: 'dsh-xq-notice is-warning dsh-xq-structured',
              role: 'note',
            }, draftNotice) : null,
            h('div', { className: 'dsh-xq-source' },
              h('label', { className: 'dsh-xq-label', htmlFor: sourceId }, t('field.source')),
              h('textarea', {
                id: sourceId,
                ref: sourceRef,
                className: 'dsh-xq-textarea',
                value: source,
                rows: 5,
                placeholder: t('field.sourcePlaceholder'),
                onChange: onSourceChange,
                spellCheck: false,
                autoCapitalize: 'off',
                autoCorrect: 'off',
              }),
              h('div', { className: 'dsh-xq-meta' },
                h('span', null, t('field.sourceHint')),
                h('span', { className: 'dsh-xq-count' }, tf('field.count', { count: cleanSource.length })),
              ),
            ),
            h('div', { className: 'dsh-xq-controls' },
              h('div', { className: 'dsh-xq-control' },
                h('div', { className: 'dsh-xq-control-head' },
                  h('span', { className: 'dsh-xq-label' }, t('field.style')),
                  h('span', { className: 'dsh-xq-hint' }, t('field.styleHint')),
                ),
                h('div', {
                  className: 'dsh-xq-segment',
                  role: 'radiogroup',
                  'aria-label': t('field.style'),
                  onKeyDown: onTierKeyDown,
                }, tierOptions.map(item => h('button', {
                  key: item.id,
                  type: 'button',
                  role: 'radio',
                  'aria-checked': prefs.tier === item.id,
                  tabIndex: prefs.tier === item.id ? 0 : -1,
                  className: 'dsh-xq-tier',
                  'data-tier': item.id,
                  onClick: () => updateTier(item.id),
                },
                h('span', { className: 'dsh-xq-tier-name' }, item.label),
                h('span', { className: 'dsh-xq-tier-desc' }, item.desc),
                ))),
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
            ),
            h('div', { className: 'dsh-xq-actionbar' },
              h('button', {
                type: 'button',
                className: 'dsh-xq-btn dsh-xq-btn-primary',
                onClick: rewrite,
                disabled: cleanSource.trim().length === 0,
              }, t('button.rewrite')),
              h('span', { className: 'dsh-xq-actionhint' }, t('field.rewriteHint')),
            ),
            result ? h('div', { className: 'dsh-xq-result' },
              h('div', { className: 'dsh-xq-result-head' },
                h('span', { className: 'dsh-xq-label' }, t('field.result')),
                h('span', { className: 'dsh-xq-badge' }, tf('badge.tier', { tier: t('tier.' + prefs.tier + '.label') })),
                h('span', { className: 'dsh-xq-badge dsh-xq-badge-muted' }, prefs.stt ? t('badge.sttOn') : t('badge.sttOff')),
              ),
              h('textarea', {
                className: 'dsh-xq-textarea dsh-xq-output',
                readOnly: true,
                value: result,
                rows: 7,
                'aria-label': t('field.result'),
                spellCheck: false,
              }),
              h('div', { className: 'dsh-xq-result-actions' },
                h('button', { type: 'button', className: 'dsh-xq-btn', onClick: copyResult }, t('button.copy')),
                h('button', {
                  type: 'button',
                  className: 'dsh-xq-btn dsh-xq-btn-primary',
                  onClick: applyResult,
                  disabled: !canApply,
                  title: applyTitle,
                }, alreadyApplied ? t('button.alreadyApplied') : t('button.apply')),
              ),
            ) : null,
            notice ? h('p', {
              className: 'dsh-xq-notice' + (notice.kind === 'error' ? ' is-error' : ''),
              role: notice.kind === 'error' ? 'alert' : 'status',
            }, notice.text) : null,
            h('footer', { className: 'dsh-xq-footer' },
              h('span', null, t('footer.local')),
              h('span', null, t('footer.version')),
            ),
            ),
          ),
        ) : null,
      )
    }

    const CSS = `
.dsh-xq-slot,.dsh-xq-dialog{--dsh-xq-muted:color-mix(in srgb,var(--dsw-alias-label-primary) 78%,var(--dsw-alias-label-secondary))}
.dsh-xq-slot{display:inline-flex;align-items:center;gap:2px;flex:none}
.dsh-xq-trigger,.dsh-xq-undo{display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;padding:0;border:0;border-radius:6px;background:transparent;color:var(--dsh-xq-muted);cursor:pointer;font:inherit;transition:background-color .15s ease,color .15s ease}
.dsh-xq-trigger:hover:not(:disabled),.dsh-xq-undo:hover:not(:disabled),.dsh-xq-trigger[aria-expanded="true"]{background:var(--dsw-alias-bg-overlay);color:var(--dsw-alias-label-primary)}
.dsh-xq-trigger:focus-visible,.dsh-xq-undo:focus-visible,.dsh-xq-iconbtn:focus-visible,.dsh-xq-btn:focus-visible,.dsh-xq-tier:focus-visible,.dsh-xq-switch:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}
.dsh-xq-trigger:disabled,.dsh-xq-undo:disabled{opacity:.45;cursor:not-allowed}
.dsh-xq-trigger svg,.dsh-xq-undo svg{display:block}
.dsh-xq-backdrop{position:fixed;inset:0;z-index:1300;display:flex;align-items:center;justify-content:center;padding:24px;box-sizing:border-box;background:color-mix(in srgb,var(--dsw-alias-bg-base) 72%,transparent);backdrop-filter:blur(4px)}
.dsh-xq-dialog{width:min(680px,100%);max-height:calc(100dvh - 48px);overflow-y:auto;box-sizing:border-box;padding:20px 22px 18px;border:1px solid var(--dsw-alias-border-l1);border-radius:16px;background:var(--dsw-alias-bg-overlay);color:var(--dsw-alias-label-primary);font-family:inherit;font-size:14px;line-height:1.5;box-shadow:0 24px 64px color-mix(in srgb,var(--dsw-alias-label-secondary) 22%,transparent);outline:none}
.dsh-xq-dialog *{box-sizing:border-box}
.dsh-xq-head{display:flex;align-items:flex-start;justify-content:space-between;gap:16px;margin-bottom:16px}
.dsh-xq-title-wrap{display:flex;align-items:center;gap:12px;min-width:0}
.dsh-xq-mark{display:grid;place-items:center;flex:none;width:36px;height:36px;border:1px solid var(--dsw-alias-border-l1);border-radius:10px;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary)}
.dsh-xq-heading{min-width:0}
.dsh-xq-title{margin:0;font-size:16px;line-height:24px;font-weight:600;color:var(--dsw-alias-label-primary)}
.dsh-xq-subtitle{margin:2px 0 0;font-size:12px;line-height:18px;color:var(--dsh-xq-muted)}
.dsh-xq-iconbtn{display:inline-flex;align-items:center;justify-content:center;flex:none;width:28px;height:28px;padding:0;border:0;border-radius:6px;background:transparent;color:var(--dsh-xq-muted);cursor:pointer;font:inherit}
.dsh-xq-iconbtn:hover{background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary)}
.dsh-xq-source{display:flex;flex-direction:column;gap:6px}
.dsh-xq-label{font-size:13px;line-height:20px;font-weight:600;color:var(--dsw-alias-label-primary)}
.dsh-xq-hint{font-size:12px;line-height:18px;color:var(--dsh-xq-muted)}
.dsh-xq-textarea{display:block;width:100%;min-height:104px;max-height:240px;padding:10px 12px;border:1px solid var(--dsw-alias-border-l1);border-radius:10px;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);font:inherit;font-size:13px;line-height:1.55;resize:vertical;outline:none}
.dsh-xq-textarea::placeholder{color:var(--dsh-xq-muted);opacity:1}
.dsh-xq-textarea:focus{border-color:var(--dsw-alias-brand-primary);box-shadow:0 0 0 2px color-mix(in srgb,var(--dsw-alias-brand-primary) 18%,transparent)}
.dsh-xq-output{min-height:132px;max-height:220px;background:var(--dsw-alias-bg-layer-1)}
.dsh-xq-meta{display:flex;justify-content:space-between;gap:12px;font-size:12px;line-height:18px;color:var(--dsh-xq-muted)}
.dsh-xq-count{font-variant-numeric:tabular-nums;white-space:nowrap}
.dsh-xq-controls{display:flex;flex-direction:column;gap:14px;margin-top:16px}
.dsh-xq-control-head{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap;margin-bottom:8px}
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
.dsh-xq-actionbar{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-top:16px}
.dsh-xq-btn{display:inline-flex;align-items:center;justify-content:center;min-height:34px;padding:6px 14px;border:1px solid var(--dsw-alias-border-l2);border-radius:8px;background:transparent;color:var(--dsw-alias-label-primary);font:inherit;font-size:13px;font-weight:500;line-height:20px;cursor:pointer;transition:background-color .15s ease,opacity .15s ease}
.dsh-xq-btn:hover:not(:disabled){background:color-mix(in srgb,var(--dsw-alias-label-primary) 8%,transparent)}
.dsh-xq-btn-primary{border-color:var(--dsw-alias-label-primary);background:var(--dsw-alias-label-primary);color:var(--dsw-alias-bg-base)}
.dsh-xq-btn-primary:hover:not(:disabled){background:var(--dsw-alias-label-primary);opacity:.88}
.dsh-xq-btn:disabled{opacity:.45;cursor:not-allowed}
.dsh-xq-actionhint{font-size:12px;line-height:18px;color:var(--dsh-xq-muted)}
.dsh-xq-result{margin-top:16px;padding-top:16px;border-top:1px solid var(--dsw-alias-border-l1)}
.dsh-xq-result-head{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px}
.dsh-xq-badge{display:inline-flex;align-items:center;padding:1px 7px;border:1px solid var(--dsw-alias-border-l1);border-radius:999px;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);font-size:11px;font-weight:500;line-height:18px}
.dsh-xq-badge-muted{color:var(--dsh-xq-muted)}
.dsh-xq-result-actions{display:flex;justify-content:flex-end;gap:8px;flex-wrap:wrap;margin-top:10px}
.dsh-xq-notice{margin:12px 0 0;padding:8px 10px;border:1px solid var(--dsw-alias-border-l1);border-left:3px solid var(--dsw-alias-state-success-primary);border-radius:8px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font-size:12px;line-height:18px}
.dsh-xq-notice.is-error{border-left-color:var(--dsw-alias-state-error-primary)}
.dsh-xq-notice.is-warning{border-left-color:var(--dsw-alias-state-warn-primary)}
.dsh-xq-structured{margin:0 0 16px}
.dsh-xq-footer{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-top:16px;padding-top:12px;border-top:1px solid var(--dsw-alias-border-l1);font-size:11px;line-height:16px;color:var(--dsh-xq-muted)}
@media (max-width:640px){.dsh-xq-backdrop{align-items:flex-end;padding:10px}.dsh-xq-dialog{width:100%;max-height:calc(100dvh - 20px);padding:16px 14px 14px;border-radius:14px}.dsh-xq-segment{grid-template-columns:1fr}.dsh-xq-tier{flex-direction:row;align-items:baseline;gap:8px}.dsh-xq-result-actions .dsh-xq-btn{flex:1}}
@media (prefers-reduced-motion:reduce){.dsh-xq-trigger,.dsh-xq-undo,.dsh-xq-tier,.dsh-xq-switch,.dsh-xq-knob,.dsh-xq-btn{transition:none}}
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
        label: () => t('button.open'),
        locale: NS,
      }, XQcifyButton))
    }

    return {
      inject: ['slots', 'locale'],
      apply,
    }
  },
})
