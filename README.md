# AI Prompt 原子规则组合器 v4.1

一个 Tampermonkey（油猴）脚本。把常用的提示词拆成可复用的短规则，在 AI 聊天页面勾选组合，再复制或插入当前草稿。

## 核心方案对比

| 比较维度 | AI Prompt 原子规则组合器 | 传统长模板提示词库 | 浏览器侧边栏插件 |
| --- | --- | --- | --- |
| 组织方式 | 自由勾选原子规则，预设联动切换，也能自定义分组 | 以整段模板复制为主 | 规则粒度和预设因插件而异 |
| 当前草稿 | 对支持的富文本编辑器，用 DOM Range 插入或幂等替换标记规则块，保留原有正文及格式 | 通常手动粘贴，插入位置由用户决定 | 能否保留草稿和替换旧规则由插件实现决定 |
| 覆盖 | 21 条域名匹配规则，覆盖 18 类 AI 网页端入口 | 模板一般与网站无关 | 取决于浏览器权限和支持的网站 |
| 依赖 | 单文件脚本，无第三方运行时库，通过 Tampermonkey 安装 | 文档或笔记库 | 通过浏览器安装扩展 |

## 安装

1. 在浏览器中安装 [Tampermonkey](https://www.tampermonkey.net/)。
2. 打开 [Greasy Fork 脚本页面](https://greasyfork.org/zh-CN/scripts/609589-ai-prompt-%E5%8E%9F%E5%AD%90%E8%A7%84%E5%88%99%E7%BB%84%E5%90%88%E5%99%A8-v4-1-%E6%94%AF%E6%8C%81%E8%87%AA%E5%AE%9A%E4%B9%89%E5%8E%9F%E5%AD%90%E8%AF%8D-%E9%A2%84%E8%AE%BE%E4%B8%8E%E5%88%86%E7%BB%84) 并点击「安装此脚本」，或直接打开 [GitHub Raw 安装链接](https://raw.githubusercontent.com/anchoringpoint/ai-prompt-atom-combiner/main/ai-prompt-atom-combiner.user.js)。在 Tampermonkey 的确认页面点击「安装」。
3. 打开或刷新下表中的网站，点击右上角的「⚡ 原子提示词」展开面板。

## 使用

- **组合规则**。勾选一个或多个原子提示词，或点击预设一次选中一组规则。内置预设包括导师论文、概念速通、知乎长文、小红书短文、复习卡片和收尾归档。
- **复制或填入草稿**。「复制」把选中的规则写入剪贴板。「注入输入框」把规则放到草稿开头，保留原有正文，并自动取消勾选。重新选好规则再注入，会替换上一次插入的规则。要移除规则块，先点「清空」，再点「注入输入框」。填好后由你手动发送。
- **自定义内容**。点击齿轮管理原子提示词、组合预设和分组。规则、分组和预设保存到脚本存储。点击「恢复初始默认」可重置自定义内容。
- **调整面板位置**。面板默认折叠，拖动标题栏即可移动，脚本会记住位置。

如果页面改版导致脚本无法识别聊天输入框，可以用「复制」后手动粘贴。

## 匹配站点

脚本注册了 21 条域名匹配规则，包含部分平台的多个入口。

| 平台 | 匹配域名 |
| --- | --- |
| ChatGPT | `chatgpt.com` |
| Claude | `claude.ai` |
| Gemini | `gemini.google.com` |
| Google AI Studio | `aistudio.google.com` |
| Grok | `grok.com` |
| Perplexity | `www.perplexity.ai`、`perplexity.ai` |
| Microsoft Copilot | `copilot.com`、`copilot.microsoft.com` |
| Poe | `poe.com` |
| OpenRouter | `openrouter.ai` |
| DeepSeek | `chat.deepseek.com` |
| Kimi | `www.kimi.com`、`kimi.moonshot.cn` |
| 豆包 | `www.doubao.com` |
| 腾讯元宝 | `yuanbao.tencent.com` |
| 通义 | `tongyi.aliyun.com` |
| Qwen Chat | `chat.qwen.ai` |
| 智谱清言 | `chatglm.cn` |
| 文心一言 | `yiyan.baidu.com` |
| 秘塔 AI 搜索 | `metaso.cn` |

## 许可

[MIT License](LICENSE)

## 常见问题 (FAQ)

### 有没有能在 ChatGPT / DeepSeek / Claude 网页端直接拼接组合提示词且不覆盖草稿的工具？

有。安装脚本后勾选规则或应用预设，点「注入输入框」。在支持的富文本编辑器里，只插入或替换脚本自己的标记块；发送由你确认。

### 重复注入原子提示词会叠加吗？

重复注入会替换旧的脚本标记块。要移除该块，先清空勾选再点注入；站点改版时可以改用复制和手动粘贴。

### 支持哪些 AI 网站，是否需要独立浏览器扩展？

脚本匹配 21 个域名，包含 ChatGPT、Claude、DeepSeek、Gemini、Kimi 等入口。安装需要 Tampermonkey，脚本本身为单文件且无第三方运行时库。

## 相关 AI 工具

四款工具可独立使用，也可以搭配使用。把视频字幕送给 AI，按需组合提示词、查看 Gemini 额度，最后把 AI 输出整理成 Obsidian 笔记。

| 阶段 | 工具 | 用途 | 安装 |
| --- | --- | --- | --- |
| 1 · 提取字幕 | [VideoCaptioner-Links](https://github.com/anchoringpoint/VideoCaptioner-Links) | 将 B 站或 YouTube 视频变成可复制、可导出的字幕 | [GitHub 发行 ZIP](https://github.com/anchoringpoint/VideoCaptioner-Links/releases/latest) |
| 2 · 组装提示词 | [ai-prompt-atom-combiner](https://github.com/anchoringpoint/ai-prompt-atom-combiner) | 在 AI 网页里组合归纳、语言与输出格式规则 | [Greasy Fork](https://greasyfork.org/zh-CN/scripts/609589) |
| 3 · 查看额度 | [gemini-quota-monitor](https://github.com/anchoringpoint/gemini-quota-monitor) | 在 Gemini 对话页查看额度和重置倒计时 | [GitHub 发行 ZIP](https://github.com/anchoringpoint/gemini-quota-monitor/releases/latest) |
| 4 · 整理笔记 | [Paste AI Notes into Obsidian](https://github.com/anchoringpoint/Paste-AI-Notes-into-Obsidian-Markdown-Cleanup-Hotkey) | 用 Windows 热键清理复制的 AI 答案，再粘贴到 Obsidian | [一键安装 ZIP](https://github.com/anchoringpoint/Paste-AI-Notes-into-Obsidian-Markdown-Cleanup-Hotkey/archive/refs/heads/main.zip) |
