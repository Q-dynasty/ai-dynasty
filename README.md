# AI 大模型前沿教学台

一个零依赖、可直接本地打开的交互式前端教案，适合开发者系统学习大模型集成与工程落地。

## 内容结构

- 前沿模型版图：帮助你区分闭源前沿、开源可控、高性价比路线
- 12 周完整教案：每周 3 课，从新手启蒙到精通落地
- 算法通俗课：用生活类比解释 token、embedding、attention、MoE、RAG 等概念
- 代码实验室：提供 Node / TS 与 Python 两套示例
- 阶段项目：从 Prompt Playground 一路做到企业 AI 平台底座
- 每周示例代码：位于 `examples/`
- 每周作业答案版：位于各周目录下的 `homework-answer.md`
- Markdown 讲义：位于 `handbook/`
- React 可运行课程站：位于 `react-course/`
- React 站点现已支持：学习进度保存、作业提交页、在线讲义阅读页

## 使用方式

直接在浏览器打开 `index.html` 即可。

如果你想用本地静态服务打开，也可以执行：

```bash
python3 -m http.server 8080
```

然后访问 `http://localhost:8080`。

## React 课程站运行

进入 `react-course/` 后执行：

```bash
npm install
npm run dev
```

生产构建：

```bash
npm run build
```

## 推荐下一步

- 把示例代码替换成你自己正在使用的模型与 API Key
- 将 `script.js` 中的教学内容迁移到真实的 React / Vue 项目
- 按教学计划逐周补充自己的业务案例、知识库文档与工具接口
# ai-dynasty
