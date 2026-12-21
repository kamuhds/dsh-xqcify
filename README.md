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
- **✨ AI 改写**：使用专用模型和内置 Skill 规则改写当前草稿，先弹出原文 / 改写后预览；支持重新生成、取消和替换到输入框。运行中按钮会变成 **⏳ 取消改写**。
- **🎭 xQc 角色**：在可安全写入的普通草稿前切换 `/xqc-persona` 前缀。
- **↩ 还原原文**：只保留最近一次成功写入的撤销基线；手动编辑草稿或新增结构化内容后自动失效。

### 设置页

打开 **Settings → xQcify** 可以配置：

- 启用 / 隐藏输入框工具栏。
- 快捷改写和 AI 改写共用的语气档：**Steady**、**Live**、**Rage128**。
- **STT 语音误识别梗**开关。
- AI 改写专用模型：从 DSH 已配置的提供方 / 模型目录选择，或手动填写 provider 与模型 ID；不指定则跟随当前会话默认模型。
- AI 改写是否融合 `xqc-persona` 角色 Skill。
- AI 改写输出语言与超时时间（5–300 秒）。

点击 **保存设置** 后立即生效。设置保存在浏览器 / 桌面端 `localStorage`（键：`dsh-xqcify:prefs`），并兼容读取旧 `dsh-xqc-suite:settings` 偏好。

### 内置 Skills

插件通过 `ctx.skills.registerProvider` 自动注册两个 Skill，Web、桌面端、TUI、Headless 均可用：

- **`/xqc-persona`**：xQc 直播间技术督工角色，适合写代码、Code Review、架构评审和排查问题。
- **`/xqc-prompt-rewrite`**：蒸馏版 xQc 提示词改写 Skill，适合主会话直接调用或交给轻量只读子代理。

## 模型路由优先级

`✨ AI 改写` 按以下顺序选择模型：

1. Settings 中指定的专用 provider / model（实时生效）。
2. profile `cordis.patch.yml` 中 `xqcify` 节点的 `provider` / `model` 回退配置。
3. DSH 当前默认模型（`agentDefaultModel`）。

## 行为与边界

- **快捷改写**由内置 v2.0.0 规则引擎同步完成，不调用模型、不发起网络请求，也不读取会话历史。
- **AI 改写**只把当前草稿和内置 Skill 规则发送给所选模型，不创建会话、不读取会话历史；会消耗该模型的调用额度，失败时可用 **改用快捷改写** 回退到本地引擎。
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
- `lib/local-engine.js`：Host 端使用的 v2.0.0 规则引擎 ESM 版本。
- `src/client.js`：工具栏、AI 预览、设置页与交互源码，含占位符 `/* @@XQCIFY_ENGINE@@ */`。
- `vendor/xqcify-v2.js`：原样保留的参考引擎，带原始 MIT 许可证与来源注释；构建时嵌入 `client.js`，用于浏览器内快捷改写。
- `skills/`：两个内置 `SKILL.md`。
- `scripts/build.mjs`：把引擎嵌入 `src/client.js` 生成 DSH 直接加载的 `client.js`。
- `scripts/test.mjs`：验证清单、引擎、Skills、Host 路由、工具栏 / 设置页契约、主题 token 与可复现构建。

## 来源与许可

插件新增的界面与胶水代码采用 MIT 许可证，见 [LICENSE](LICENSE)。引擎来自 wishlessable 的 xQcify-for-Codex v2.0.0，采用 MIT 许可证；原始版权声明、来源链接和完整许可证保留在 [vendor/xqcify-v2.js](vendor/xqcify-v2.js)、[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) 及生成的 `client.js` 中。
