# dsh-xqcify

一体化 **DeepSeek Harness（DSH 0.3.x）** 插件：把 [xQcify-for-Codex v2.0.0](https://github.com/wishlessable/xQcify-for-Codex) 的本地提示词改写引擎、可选的 AI 改写、专用模型选择器，以及两个内置 Agent Skill 集成在一起。

配置集中在 **Settings → xQcify**；输入框工具栏只保留动作按钮，不再放语气档、STT 或语言开关。

## 安装到 DSH

不需要发布到 npm，可以直接在 DSH 里安装：

1. 打开 **Plugins → Add plugin**。
2. 在安装框填写：
   ```text
   github:kamuhds/dsh-xqcify
   ```
3. 按界面提示安装并启用。DSH 会从 GitHub 默认分支 `main` 取包；需要固定版本时，可在地址末尾追加 `#<完整 commit SHA>`。
4. 打开任意会话；输入框上方会出现 xQcify 工具栏。若尚未显示，可切换会话或刷新页面。

也可以克隆或下载本仓库，然后在 **Plugins → Add plugin** 选择本地目录，指向仓库根目录（包含 `package.json` 与 `cordis.patch.yml` 的那一层），再启用。

## 功能

### 输入框工具栏

- **⚡ 快捷改写**：同步使用内置 v2.0.0 规则引擎直接改写当前草稿，不调用模型、不发起网络请求。
- **✨ AI 改写**：使用专用模型（或未指定时当前会话所选的模型）和内置 Skill 规则改写当前草稿，先弹出原文 / 改写后预览；支持重新生成、取消和替换到输入框。运行中按钮会变成 **⏳ 取消改写**。
- **🎭 xQc 角色**：在可安全写入的普通草稿前切换 `/xqc-persona` 前缀。
- **↩ 还原原文**：只保留最近一次成功写入的撤销基线；手动编辑草稿或新增结构化内容后自动失效。

工具栏下方会常驻一行动作图例；悬停任意按钮可看到完整说明（是否会调用模型、是否直接覆盖草稿、如何撤回等）。AI 改写进行中，图例和按钮提示会切换为取消说明。AI 预览里的 **替换到输入框**、**重新生成** 和 **关闭** 也带有悬停提示。

### 设置页

打开 **Settings → xQcify** 可以查看和修改全部可调项：

- 启用 / 隐藏输入框工具栏。
- 快捷改写和 AI 改写共用的语气档：**Steady**、**Live**、**Rage128**。
- **STT 语音误识别梗**开关。
- AI 改写专用模型：从 DSH 已配置的提供方 / 模型目录选择，或手动填写 provider 与模型 ID；不指定则跟随当前会话所选的模型。
- AI 改写是否融合 `xqc-persona` 角色 Skill。
- AI 改写输出语言与主超时时间（秒）。
- **高级参数**：温度、最大输入字符数、普通 / 思考模型输出预算、超时上下限、模型信息读取超时与缓存 TTL、截断重试最小剩余时间、内置 Skill 排序优先级。
- 内置 Skills 列表与说明。

所有默认值、允许范围和校验都来自同一个共享模式 [`lib/settings-schema.cjs`](lib/settings-schema.cjs)，Host 与浏览器端使用同一份代码，不再各自维护常量。

点击 **保存设置** 后，设置先写入本地存储并立刻刷新工具栏，再同步到宿主运行时；宿主确认同步成功后才显示「已保存并生效」。如果宿主同步失败，会明确提示本地已保存但宿主未应用。

设置持久化在浏览器 / 桌面端 `localStorage`（键：`dsh-xqcify:prefs`）。旧 `dsh-xqc-suite:settings` 偏好会自动读取；缺失的新字段继承当前宿主默认值，并在首次同步 / 保存时迁移到新键。旧 profile 的 `cordis.patch.yml` 顶层字段（`defaultTier`、`defaultStt`、`temperature`、`timeoutMs`、`skillRank`、`provider`、`model`）仍作为启动默认值兼容读取，设置页保存后以设置页为准。

#### 配置项与默认值

| 设置项 | 默认值 | 允许范围 / 说明 |
| --- | --- | --- |
| `enabled` | `true` | 是否显示输入框工具栏；不影响两个内置 Skill |
| `tier` | `live` | `steady` / `live` / `rage128`，快捷改写与 AI 改写共用 |
| `stt` | `true` | STT 语音误识别梗开关 |
| `provider` / `model` | 空 | AI 改写专用模型；留空跟随当前会话所选的模型 |
| `lang` | `auto` | `auto` / `zh` / `en` |
| `roleEnhance` | `true` | AI 改写是否融合 `xqc-persona` |
| `timeoutMs` | `60000` | 主超时，1–600 秒，必须位于当前超时上下限之间 |
| `minTimeoutMs` | `5000` | 超时下限，1–60 秒；主超时低于此值会被拒绝 |
| `maxTimeoutMs` | `300000` | 超时上限，5–600 秒；主超时高于此值会被拒绝 |
| `temperature` | `0.7` | 0–2 |
| `maxInputChars` | `20000` | 1000–200000；超过上限的改写请求返回 `too_long` |
| `maxOutputTokensPlain` | `4096` | 256–32768，普通模型输出预算 |
| `maxOutputTokensThinking` | `32768` | 1024–131072，思考模型输出预算，且不小于普通预算 |
| `modelInfoTimeoutMs` | `1200` | 100–10000 毫秒，模型信息读取超时 |
| `modelInfoTtlMs` | `300000` | 0–86400000 毫秒，缓存 TTL；0 表示不缓存 |
| `minRetryMs` | `2000` | 0–60000 毫秒，截断重试所需的最小剩余时间 |
| `skillRank` | `550` | 0–10000，两个内置 Skill 的排序优先级 |

### 内置 Skills

插件通过 `ctx.skills.registerProvider` 自动注册两个 Skill，Web、桌面端、TUI、Headless 均可用：

- **`/xqc-persona`**：xQc 直播间技术督工角色，适合写代码、Code Review、架构评审和排查问题。
- **`/xqc-prompt-rewrite`**：蒸馏版 xQc 提示词改写 Skill，适合主会话直接调用或交给轻量只读子代理。

## 模型路由优先级

`✨ AI 改写` 按以下顺序选择模型：

1. Settings 中指定的专用 provider / model（实时生效）。
2. 发起改写的会话当前所选模型：宿主用请求里的 `sessionId` 读取 `ctx.agents.get(sessionId).model.current()`，优先使用该会话待生效的选择，其次是最近一次请求使用的模型，最后是 agent 初始 options。
3. 旧 profile `cordis.patch.yml` 中 `xqcify` 节点的 `provider` / `model` 兼容回退配置。
4. DSH 当前默认模型（`agentDefaultModel`）。

每一级都作为完整的 provider / model 配对使用；缺少其中一项的旧配置不会与另一来源的 provider 硬拼。

## 行为与边界

- **快捷改写**由内置 v2.0.0 规则引擎同步完成，不调用模型、不发起网络请求，也不读取会话历史。
- **AI 改写**只把当前草稿和内置 Skill 规则发送给选中的模型（专用模型或当前会话模型），不创建会话、不读取会话历史；会消耗该模型的调用额度，失败时可用 **改用快捷改写** 回退到本地引擎。
- **配置快照**：每次 AI 改写开始时固化一份设置；进行中的请求不会因另一处保存设置而混用两套温度、预算或超时。下一次请求立即使用新设置。
- 工具栏的快捷改写、AI 替换、角色切换和还原都会直接调用 `setDraft(string)`。由于该接口会清空内联引用块、`@` 引用与命令，如果当前草稿包含引用块、`@` 引用、附件或已认领的斜杠命令，或无法核对宿主语义草稿快照（`dsh.conversation.<sessionId>`），这些写入动作会禁用；不会靠行首 `> ` 之类的文本猜测结构。
- AI 改写预览绑定请求时的会话与原始草稿；草稿变化、切换会话、关闭预览或卸载组件会取消 / 作废请求，迟到结果不会覆盖新草稿。
- 引擎会识别「不要用子代理 / 只读 / 不要提交 / 保留 API」等护栏，并在输出中保留原提示词的关键内容与数量约束。它仍是风格化改写器，不是语义校对器；改写会直接覆盖草稿，请留意内容变化，必要时用还原按钮。
- 输入框为空、正在提交 / 裁决 / 发送、或草稿结构受保护时，对应写入按钮会禁用。
- 敏感 Host API `/xqcify/api/*` 要求 DSH owner 认证，并只接受 JSON POST；同一 profile 内不会与旧 `dsh-xqc-suite` 路由 / Skill provider 名称冲突。
- 插件面向当前运行的 DSH `0.3.0-rc.2`，清单声明 `engines.dsh: ^0.3.0-rc.2`、`engines.node: >=20`。

## 开发

```powershell
cd dsh-xqcify
node scripts/build.mjs
node scripts/test.mjs
```

- `index.js`：Host 入口；注册两个内置 Skill 和 `/xqcify/api/*`（health、config、models、rewrite、cancel）。
- `lib/settings-schema.cjs`：全部设置的默认值、允许范围、规范化与校验；Host 直接导入，构建时原样嵌入浏览器端。
- `lib/local-engine.js`：Host 端使用的 v2.0.0 规则引擎 ESM 版本。
- `src/client.js`：工具栏、AI 预览、设置页与交互源码，含占位符 `/* @@XQCIFY_ENGINE@@ */` 与 `/* @@XQCIFY_SETTINGS_SCHEMA@@ */`。
- `vendor/xqcify-v2.js`：原样保留的参考引擎，带原始 MIT 许可证与来源注释；构建时嵌入 `client.js`，用于浏览器内快捷改写。
- `skills/`：两个内置 `SKILL.md`。
- `scripts/build.mjs`：把引擎与共享设置模式嵌入 `src/client.js`，生成 DSH 直接加载的 `client.js`。
- `scripts/test.mjs`：验证清单、引擎、Skills、Host 路由、工具栏 / 设置页契约、主题 token 与可复现构建。

## 来源与许可

插件新增的界面与胶水代码采用 MIT 许可证，见 [LICENSE](LICENSE)。引擎来自 wishlessable 的 xQcify-for-Codex v2.0.0，采用 MIT 许可证；原始版权声明、来源链接和完整许可证保留在 [vendor/xqcify-v2.js](vendor/xqcify-v2.js)、[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) 及生成的 `client.js` 中。
