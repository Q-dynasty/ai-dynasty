# React 课程站模板

这是一个可直接运行的 `React + Vite` 课程站项目，目的是把当前静态交互教案迁移成更适合继续扩展的组件化项目。

## 包含内容

- `src/App.jsx`：课程站主页面
- `src/data/courseData.mjs`：课程数据
- `src/components/WeekList.jsx`：周次导航
- `src/components/LessonPanel.jsx`：课时详情
- `src/components/HomeworkPanel.jsx`：作业提交页
- `src/components/MarkdownRenderer.jsx`：在线 Markdown 阅读器
- `src/hooks/useLocalStorage.js`：本地进度保存
- `src/styles.css`：样式
- `public/handbook/full-course-handbook.md`：在线讲义源文件
- `public/homework-answers/`：每周作业参考答案

## 运行方式

先确认本机 `Node.js >= 18.0.0`，再执行：

```bash
npm install
npm run dev
```

然后访问本地开发地址，一般是：

```bash
http://localhost:5173
```

如果要产出生产构建：

```bash
npm run build
npm run preview
```

## 说明

- 当前项目使用：
  - `vite@^5.3.5`
  - `@vitejs/plugin-react@^4.7.0`
  - `react@^18.3.1`
  - `react-dom@^18.3.1`
- 课程数据做了精简，方便你按业务继续扩展
- 如果你要接学员系统、进度管理、登录和后台，这个项目适合作为起点
- 当前已支持：
  - 学习进度本地保存
  - 课后作业提交与草稿保存
  - Markdown 讲义在线阅读
  - 每周作业参考答案在线查看
  - 每周可运行 Demo 实验台
  - Node / Python 课件示例代码在线查看与复制
