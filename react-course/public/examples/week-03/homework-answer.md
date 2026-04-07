# 第 3 周作业答案版

## 作业目标

- 让模型输出稳定 JSON
- 学会校验字段
- 学会重试和降级思路

## 参考答案思路

- 先定义最小 schema
- 再要求模型只输出该 schema
- 收到结果后立刻做 `JSON.parse`
- 再做字段合法性检查

## 推荐提交物

- 一份 schema 定义
- 一份校验函数
- 一个失败示例和修复策略说明

## 对照示例

- `structured-output.mjs`
- `structured-output.py`

## 自测标准

- 漏字段时能发现
- priority 值非法时能拦截
- tasks 非数组时能报错
