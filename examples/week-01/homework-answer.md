# 第 1 周作业答案版

## 作业目标

- 跑通第一个大模型调用
- 理解 `system`、`user`、`assistant`
- 会用环境变量管理模型配置

## 参考答案思路

- 把 `API Key`、`Base URL`、`Model` 放进环境变量
- 写一个 `chat(messages)` 函数统一调用模型
- 用 `system prompt` 先定义“AI 助教”角色
- 让 `user` 只传具体问题

## 对照示例

- `hello-llm.mjs`
- `hello-llm.py`

## 推荐提交物

- 一份可运行脚本
- 一张消息角色说明图
- 一页《我理解的大模型》

## 自测标准

- 能返回模型内容
- 报错时能看到清晰错误信息
- 不把 Key 写死在代码里
