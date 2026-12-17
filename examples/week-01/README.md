# 第一周：从离线演练到真实调用

先选择一种语言即可：Node.js 22.12+ 或 Python 3.9+。两个脚本都只使用标准库，不需要安装 SDK。请在终端进入下载文件所在目录后运行。

## 1. 不花钱，先读懂请求

```bash
node hello-llm.mjs --dry-run
```

或者：

```bash
python3 hello-llm.py --dry-run
```

预期看到“离线演练”，以及 model、messages 字段。此步骤不读取密钥、不访问网络。把 user 消息换成另一个问题，解释它与 system 指令各自的作用。

## 2. 配置真实调用

在你自己的终端环境设置下面四项，真实值不要写入示例源码、作业或公开仓库。脚本读取环境变量，不会自动读取 `.env` 文件。

- OPENAI_API_KEY：供应商给你的 API 密钥，必填。
- LLM_MODEL：账号可以使用的真实模型 ID，必填；不要保留 YOUR_MODEL。
- OPENAI_BASE_URL：默认是 OpenAI 的 HTTPS API 基础地址，其他供应商需要兼容 Chat Completions 协议；不能包含账号、密码、查询参数或片段，也不要重复写 chat/completions。
- LLM_TIMEOUT_SECONDS：1 到 120 的整数，默认 30。Node 限制本次请求（含读取正文）的时长；Python 标准库限制单次阻塞网络操作，持续接收数据时不保证总耗时固定。

例如在 macOS/Linux 的 bash 或 zsh 中先配置模型与超时：

```bash
export LLM_MODEL='替换为你的模型ID'
export LLM_TIMEOUT_SECONDS='30'
```

密钥可用终端的隐藏输入读取，避免写成命令参数。bash 与 zsh 都可使用下面的命令；输入后按回车：

```bash
read -rs OPENAI_API_KEY
export OPENAI_API_KEY
```

Windows PowerShell：

```powershell
$env:LLM_MODEL = '替换为你的模型ID'
$env:LLM_TIMEOUT_SECONDS = '30'
$env:OPENAI_API_KEY = Read-Host 'API Key' -MaskInput
```

上面的 PowerShell 隐藏输入需要 PowerShell 7.1+。关闭终端后通常需要重新配置。

## 3. 自检配置，再发送请求

```bash
node hello-llm.mjs --check
```

或者：

```bash
python3 hello-llm.py --check
```

预期看到“配置格式自检通过，未发送请求”。这只检查本地格式，不能证明密钥有效、模型可用或有余额。

配置完成后去掉参数才会真实调用；供应商可能按使用量收费：

```bash
node hello-llm.mjs
python3 hello-llm.py
```

选一种运行即可。脚本不自动重试，也不跟随重定向。成功时退出状态为 0，失败为 1。它展示文本请求链路，不负责流式响应、工具执行或所有模型专属参数。

## 4. 根据错误定位问题

- 缺少配置：按提示设置密钥和模型，再运行 --check。
- HTTP 400：检查模型是否支持当前请求格式。
- HTTP 401 / 403：检查密钥有效性、账号权限及服务可用范围。
- HTTP 404：检查基础地址、模型 ID 和账号是否有访问权限。
- HTTP 429：既可能与请求频率有关，也可能是额度或余额问题；查明原因后再重试。
- HTTP 5xx：服务暂时不可用，稍后手动重试。
- 超时 / 无法连接：检查网络、代理和 HTTPS 地址，再酌情调整超时。
- 无效 JSON / 空文本：确认基础地址返回的是兼容 API 响应，而不是网站 HTML；响应为空、拒绝或截断都不会计为成功。

错误提示不会打印供应商原始错误正文。记录错误类别、发生时间和你尝试的排查方法即可，不要在求助时粘贴密钥。

## 完成标准

1. 解释离线演练、本地配置自检与真实调用的区别。
2. 缺少模型时能读懂错误提示，并成功修复。
3. 能说明为什么返回一段流畅文字仍然需要核验事实。
4. 有真实服务访问条件时，独立跑通一次请求并保存脱敏复盘；没有访问条件时，可先完成离线步骤继续课程。

## 官方资料

API 鉴权与请求格式：[OpenAI API Reference](https://developers.openai.com/api/reference/overview)。

HTTP 错误分类：[OpenAI Error codes](https://developers.openai.com/api/docs/guides/error-codes)。

文档核验日期：2026-11-16。模型权限、可用范围与余额以你的供应商账号为准。
