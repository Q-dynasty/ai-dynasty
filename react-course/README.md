# AI 工程学习产品

这是一个基于 `React + Vite` 的学生端 AI 工程学习产品，不是单纯的课件站或讲义页。

项目围绕一个完整旗舰项目组织学习路径，把最小调用、Prompt、结构化输出、RAG、Tool Calling、Agent、Eval、Guardrails、Observability 与 Deployment 串成一条面向真实岗位的学习主线，适合已经有 `Python / Java` 开发基础、希望系统转向 AI 工程的学习者。

## 产品定位

- 首页：从“今天做什么”出发，给出当前项目、当前阶段和下一步学习建议
- 项目闯关：把旗舰项目拆成阶段图，明确每一阶段的交付物
- 阶段学习包：把课时、实验、验收标准、岗位覆盖和简历成果收进一个学习面板
- 实验室：每周都包含可运行 Demo、预期输出、排查步骤、完成证据和挑战升级
- 求职地图：把当前阶段能力映射到 JD 关键词、简历成果和面试表达
- 学习中枢：集中展示进度、知识欠账、阶段复盘和作业提交
- 文档库：提供知识图谱入口与 Markdown 在线讲义阅读

## 目录结构

- `src/App.jsx`：产品主壳与页面切换
- `src/data/courseData.mjs`：课程骨架与课时深度内容
- `src/data/productData.mjs`：产品阶段、项目与文档库主题数据
- `src/data/capabilityData.mjs`：岗位能力地图与求职映射
- `src/data/demoRegistry.mjs`：实验室 Demo 与实验元数据
- `src/components/`：首页、项目主线、阶段学习包、实验室、求职地图、学习中枢、文档库等页面组件
- `src/hooks/useLocalStorage.js`：本地进度、作业、学习中枢数据持久化
- `public/handbook/full-course-handbook.md`：在线讲义源文件
- `public/homework-answers/`：每周作业参考答案

## 本地运行

先确认本机 `Node.js >= 18`，再执行：

```bash
npm install
npm run dev
```

默认开发地址通常为：

```bash
http://localhost:5173
```

## 验证与构建

```bash
npm test
npm run build
```

## GitHub Pages 部署

这个项目可以直接部署成免费的在线文档式学习站。

仓库根目录已经包含 GitHub Actions 工作流：

- `.github/workflows/deploy-pages.yml`

当代码推送到发布分支后，工作流会自动：

1. 安装 `react-course/` 依赖
2. 运行测试
3. 构建静态站点
4. 发布 `react-course/dist` 到 GitHub Pages

### Pages 设置

在 GitHub 仓库中进入：

`Settings -> Pages`

确认 `Source` 选择：

- `GitHub Actions`

### 访问地址

如果仓库名是 `ai-sdddup`，默认访问地址通常是：

```bash
https://Q-dynasty.github.io/ai-sdddup/
```

### 基础路径

`vite.config.js` 已支持：

- 本地开发默认使用 `/`
- GitHub Actions 构建时自动使用 `/${仓库名}/`
- 手动通过 `VITE_BASE_PATH` 覆盖

例如：

```bash
VITE_BASE_PATH=/ npm run build
```

## 当前产品能力

- 学习进度、作业草稿、阶段数据自动保存在浏览器本地
- 首页、项目主线、阶段学习包、实验室、求职地图、学习中枢、文档库已连成完整产品流
- 每课支持小白版、工程版、面试版三种解释方式
- 每课支持真实案例、常见误区、项目应用、岗位覆盖与面试表达
- 实验页支持示例代码切换、运行结果记录与完成证据
- 文档库支持主题导航与在线 Markdown 阅读

## 后续可继续扩展

- 接学员账号体系、云端进度同步与后台管理
- 接真实模型 API、向量库、评测平台与日志平台
- 增加阶段结营、证书、排行榜和讲师批改能力
- 接入更细粒度的岗位 JD 数据与阶段覆盖看板
