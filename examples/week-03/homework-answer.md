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

## 动手修复

网页实验提供“语法错误”“字段错误”“合法示例”三种输入。先观察失败，再按 `errors` 中的字段路径逐项修复。

本例约定：顶层为对象，仅包含 `title`、`priority`、`tasks`；标题和任务项为非空字符串；任务数组至少有一项；优先级只能为 low、medium、high。额外字段也会报错。

Node 版本需要同时下载 `structured-output.mjs` 和 `plan-validation.mjs`，放在同一目录。Python 版本只需要 `structured-output.py`。均无需密钥和第三方依赖：

```bash
node structured-output.mjs
python3 structured-output.py
```

把自己的 JSON 保存为 `plan.json`，从标准输入验证：

```bash
node structured-output.mjs --stdin < plan.json
python3 structured-output.py --stdin < plan.json
```

`stage` 区分 syntax（语法失败）、schema（字段契约失败）、passed（结构通过）。通过时退出状态为 0，失败为 1。结构正确仍可能包含错误事实，不能直接等同于业务任务完成。
