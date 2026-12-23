# Willy Prompter

这是 2026-10-23 已归档的 V2 Dual Timer 交付版，包含可编辑的源码，不是反编译。原版 App 内资源未修改。

## 工程入口
- `Willy.Prompter.app/Contents/Resources/prompter.html`：提词器 UI、滚动、计时和快捷键。
- `Willy.Prompter.app/Contents/Resources/launcher.js`：macOS JXA，负责 Cocoa 悬浮窗口和 WKWebView。
- `Willy.Prompter.app/Contents/MacOS/launcher`：启动脚本。图标与 Info.plist 同在 App 包内。

## 开发与验收
解压后在 Codex 选这个文件夹作为本地项目。用 macOS 12 或更新版本打开其中的 App；无 npm 或 Xcode 工程依赖。改动后运行 `open -n Willy.Prompter.app`，逐项验收：初次打开不白屏；关窗口后从 Dock 恢复；置顶、滚动和字号快捷键可用；TOTAL 从首次开始持续计时，SPEAK 跟随开始/暂停；单击 RESET 归零 SPEAK，双击也归零 TOTAL。

交接时已验证 ZIP、plist、入口、文件字节及 JavaScript 语法；未在真实 Mac 上启动。发布可用 `ditto -c -k --keepParent Willy.Prompter.app Willy.Prompter.zip` 打包，发布前在 Mac 上重新验证。
