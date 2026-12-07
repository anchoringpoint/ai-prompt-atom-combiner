# AI Prompt 原子规则组合器 v4.1

一个 Tampermonkey（油猴）脚本。把常用的提示词拆成可复用的短规则，在 AI 聊天页面勾选组合，再复制或插入当前草稿。

## 安装

1. 在浏览器中安装 [Tampermonkey](https://www.tampermonkey.net/)。
2. 打开 [Greasy Fork 脚本页面](https://greasyfork.org/zh-CN/scripts/609589-ai-prompt-%E5%8E%9F%E5%AD%90%E8%A7%84%E5%88%99%E7%BB%84%E5%90%88%E5%99%A8-v4-1-%E6%94%AF%E6%8C%81%E8%87%AA%E5%AE%9A%E4%B9%89%E5%8E%9F%E5%AD%90%E8%AF%8D-%E9%A2%84%E8%AE%BE%E4%B8%8E%E5%88%86%E7%BB%84) 并点击「安装此脚本」，或直接打开 [GitHub Raw 安装链接](https://raw.githubusercontent.com/anchoringpoint/ai-prompt-atom-combiner/main/ai-prompt-atom-combiner.user.js)。在 Tampermonkey 的确认页面点击「安装」。
3. 打开或刷新下表中的网站，点击右上角的「⚡ 原子提示词」展开面板。

## 使用

- **组合规则**。勾选一个或多个原子提示词，或点击预设一次选中一组规则。内置预设包括导师论文、概念速通、知乎长文、小红书短文、复习卡片和收尾归档。
- **复制或填入草稿**。「复制」把选中的规则写入剪贴板。「注入输入框」把规则放到草稿开头，保留原有正文。对同一草稿再次注入会替换上一次插入的规则。要移除规则块，先点「清空」，再点「注入输入框」。填好后由你手动发送。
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
