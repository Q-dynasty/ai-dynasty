# 知行 AI 学习站

React + Vite 的中文 AI 自学产品。产品说明见[仓库首页](../README.md)，部署见[部署文档](../docs/DEPLOYMENT.md)。

```bash
# Node.js 22.13+，推荐 nvm use
npm ci
npm run dev
```

```bash
npm run check:content # 课程、项目、实验、来源与资源一致性
npm run check:calls    # 第一周调用示例的离线配置、故障、CLI 检查
npm run check:examples # 实际执行并比较 Node/Python 与网页校验结果
npm test             # 学习闭环、数据迁移、损坏存储、备份恢复等行为
npm run build        # 生产静态资源到 dist/
npm run verify       # 顺序完成以上检查
npm run preview      # 仅本地预览构建产物
npm start            # 生产静态服务，须先 build
npm run test:hosting # 真实 HTTP 托管测试，须先 build
npm run package:hosting # 打包当前生产构建，输出到 artifacts/
npm run test:package # 解压并验证发布包
```

子路径部署必须在构建时设置前缀：

```bash
VITE_BASE_PATH=/academy/ npm run build
```

不要在浏览器端配置密钥。站点无需环境变量即可运行，实验台包含本地教学模拟和真实 JSON 校验。学习记录仅存当前浏览器，可在“学习记录”页导出与恢复。
