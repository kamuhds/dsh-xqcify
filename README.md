# dsh-xqcify

把 [xQcify-for-Codex v2.0.0](https://github.com/wishlessable/xQcify-for-Codex) 的提示词改写引擎接进 DeepSeek Harness（DSH）输入框。配置集中在 DSH 设置页；工具栏按钮只负责把当前草稿直接改写成更有语气、更具体、带角色反应的提示词。它不调用模型，也不把你的草稿发到任何地方。

## 安装到 DSH

不需要发布到 npm，可以直接在 DSH 里安装：

1. 打开 **Plugins → Add plugin**。
2. 在安装框填写：
   ```text
   github:kamuhds/dsh-xqcify
   ```
3. 按界面提示安装并启用。DSH 会从 GitHub 默认分支 `main` 取包；需要固定版本时，可在地址末尾追加 `#<完整 commit SHA>`。
4. 打开任意会话；输入框工具栏会出现带闪电的对话气泡按钮。若尚未显示，可切换会话或刷新页面。

也可以克隆或下载本仓库，然后在 **Plugins → Add plugin** 选择本地目录，指向仓库根目录（包含 `package.json` 与 `cordis.patch.yml` 的那一层），再启用。

## 怎么用

1. 打开 DSH 的 **Settings**，进入 **xQcify** 设置页，选择工具栏按钮使用的语气档：
   - **Steady**：克制、直接，少整活。
   - **Live**：默认档，有梗但收得住。
   - **Rage128**：火力全开，128% 的戏。
2. 按需开关 **STT 语音误识别梗**。开启后，若提示词里出现匹配的中英文术语，改写会补上一句故意的听错梗。
3. 回到输入框，在现有 ✨ 增强按钮旁点击 **xQcify**（一个带闪电的对话气泡）。它不会弹配置窗口，而是立即用已保存的语气档和 STT 开关直接改写当前草稿。
4. 改写后，工具栏会出现独立的 **撤销 xQcify 改写** 按钮，可一键恢复改写前的文本。撤销只保留最近一次；再次改写会以当前草稿作为新的撤销基线。手动编辑草稿或新增结构化内容后，撤销会自动失效，避免覆盖新内容。

设置页的更改会立即保存，并用于下一次点击工具栏按钮。

## 行为与边界

- 改写由内置的 xQcify v2.0.0 规则引擎同步完成，不产生模型请求、网络请求，也不读取会话历史。
- 只保存语气档和 STT 开关到浏览器 `localStorage`（键：`dsh-xqcify:prefs`）。草稿与改写结果不持久化。
- 工具栏按钮直接调用 `setDraft(string)` 写入改写结果。由于该接口会清空内联引用块、`@` 引用与命令，如果当前草稿包含引用块、`@` 引用、附件或已认领的斜杠命令，改写按钮会禁用，旁边也不会出现撤销按钮。检测会读取宿主保存在浏览器里的语义草稿快照（`dsh.conversation.<sessionId>`）来核对内联引用块、引用与命令，不靠文本猜测；若快照缺失、无法解析或与当前文本不一致，也会保守地禁用改写。
- 引擎会识别「不要用子代理 / 只读 / 不要提交 / 保留 API」等护栏，并在输出中保留原提示词的关键内容与数量约束。它仍是风格化改写器，不是语义校对器；改写会直接覆盖草稿，请留意内容变化，必要时用旁边的撤销按钮还原。
- 如果输入框为空，或正在提交、裁决或发送，改写按钮会禁用；忙碌结束后自动恢复可用。
- 插件面向当前运行的 DSH `0.3.0-rc.2`，清单声明 `engines.dsh: ^0.3.0-rc.2`。

## 开发

```powershell
cd dsh-xqcify
node scripts/build.mjs
node scripts/test.mjs
```

- `src/client.js`：设置页、工具栏按钮与交互源码，含占位符 `/* @@XQCIFY_ENGINE@@ */`。
- `vendor/xqcify-v2.js`：原样保留的参考引擎，带原始 MIT 许可证与来源注释。
- `scripts/build.mjs`：把引擎嵌入 `src/client.js` 生成 DSH 直接加载的 `client.js`。原始引擎在一个隔离函数作用域里执行，避免污染全局。
- `scripts/test.mjs`：验证引擎导出、三种语气档、STT、护栏、数量约束、设置页与按钮注册、产物与清单。

## 来源与许可

插件新增的界面与胶水代码采用 MIT 许可证，见 [LICENSE](LICENSE)。引擎来自 wishlessable 的 xQcify-for-Codex v2.0.0，采用 MIT 许可证；原始版权声明、来源链接和完整许可证保留在 [vendor/xqcify-v2.js](vendor/xqcify-v2.js)、[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) 及生成的 `client.js` 中。
