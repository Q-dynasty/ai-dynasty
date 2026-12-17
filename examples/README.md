# 每周示例代码

这套示例按 `12 周` 课程节奏组织，每周都提供：

- `Node.js` 版：`.mjs`
- `Python` 版：`.py`

默认环境变量：

- `OPENAI_API_KEY`
- `OPENAI_BASE_URL`
- `LLM_MODEL`

第一周建议先完成不需要密钥的离线演练，再做配置格式自检；真正发送请求时才需要可用模型与密钥。详见 [首次运行与排错指南](week-01/README.md)。

```bash
node week-01/hello-llm.mjs --dry-run
python3 week-01/hello-llm.py --dry-run
```

两个脚本都支持 `--check`（不发请求），默认不加参数才真实调用。Node 需要 22.12+，Python 需要 3.9+；`LLM_TIMEOUT_SECONDS` 默认 30，可设置为 1–120 的整数。本例不自动重试。其余周次中的教学模拟不代表已接入真实供应商。

推荐学习方式：

1. 先看本周讲义
2. 再跑本周最小示例
3. 自己修改 Prompt、参数或数据
4. 最后写本周复盘
5. 对照本周 `homework-answer.md` 做答案复盘

## 目录

- `week-01`：最小模型调用
- [第 2 周提示词修订与样本对照](week-02/README.md)
- `week-03`：结构化输出
- `week-04`：语义检索
- `week-05`：RAG 基础
- `week-06`：RAG 优化
- `week-07`：工具调用
- `week-08`：Agent 循环
- `week-09`：模型路由与记忆
- `week-10`：评测与回归
- `week-11`：安全护栏
- `week-12`：平台网关骨架

## 作业答案版

每周目录都新增了：

- `homework-answer.md`

内容包含：

- 作业目标
- 参考答案思路
- 推荐提交物
- 对照示例
- 自测标准
