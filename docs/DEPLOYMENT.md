# 部署知行 AI

## 产物与运行环境

- 构建机：Node.js 22.13+，推荐 Node 22，npm 使用 lockfile 安装；完整验证还需要 Python 3（执行下载示例一致性检查）。
- 运行端：现代浏览器；可选择 HTTPS 静态托管（无需 Node 服务），或使用本文的自带 Node 静态服务；纯静态模式不需要数据库；可选账号模式使用服务端 SQLite。
- 主入口：`react-course/index.html`，生产产物在 `react-course/dist/`。
- 课程、自测、实验可本地运行；首次加载、讲义与代码资源需要访问站点。没有离线 Service Worker。

```bash
cd react-course
npm ci
npm run verify
npm audit --audit-level=moderate
```

把整个 `dist/` 目录部署到静态服务器。不要发布仓库根目录、`node_modules/`、开发服务器或 `.env` 文件。`npm run preview` 用于本地检查，不是生产托管服务。

## 自带生产静态服务与发布包

可选择已有 HTTPS 静态托管，或使用项目自带的 Node.js 生产静态服务。后者只依赖 Node.js 22.13+，运行时不需要安装依赖。

```bash
npm run build
npm run test:hosting
npm run package:hosting
npm run test:package
```

发布包与 SHA-256 校验文件位于 `react-course/artifacts/`。将发布包传到你的服务器，解压到一个新的版本目录，在该目录运行：

```bash
npm start
```

默认地址为 `http://127.0.0.1:8080/`。`HOST` 和 `PORT` 控制监听，例如部署到受控容器网络可使用 `HOST=0.0.0.0 PORT=8080 npm start`。公网入口由 HTTPS 反向代理提供。无需在运行包里执行 `npm install`，不要把供应商密钥放入静态服务。

构建产物的 `deployment.json` 记录部署前缀，服务启动时读取它，不通过另一个运行时变量覆盖。根路径健康检查为 `/healthz`，子路径 `/academy/` 对应 `/academy/healthz`；缺少入口时返回 503。构建配置缺失或无效会导致启动失败。

服务包含响应类型、安全响应头、ETag、HEAD 和缓存策略：带内容哈希的 JS/CSS 缓存一年，其余资源需重新验证；不存在的资源直接返回 404，不回退为 HTML。拒绝目录遍历、隐藏文件和越出发布目录的符号链接。进程收到终止信号后停止接收新请求，最多等待 10 秒退出。

升级时创建新版本目录并切换服务，保留旧目录作为回滚版本。不要原地覆盖正在提供的产物，避免同一页面混用新旧 JS、CSS 和内容。切换后检查健康路径，并按下方清单验证。实际进程守护、TLS 证书、域名和监控告警由部署环境配置。

CI 分别测试根路径和子路径生产服务，生成并解压测试 Node 运行包，同时保留纯静态产物供其他托管平台使用。

## 域名根路径与子路径

域名根路径部署使用默认构建。仓库 Pages 或反向代理子目录部署时，在构建时设置带首尾斜杠的路径：

```bash
VITE_BASE_PATH=/academy/ npm run build
```

生成的 JS/CSS、图标、讲义、答案与实验代码均使用该前缀。应用用站内状态切换页面，无需 URL 重写规则；刷新仍会回到本地保存的位置。更换域名或部署路径可能改变浏览器存储边界，应先导出备份。

## Nginx 示例

以下根路径示例假设 `dist/` 已复制至 `/srv/academy/`，TLS 在入口代理配置。哈希资源可以长缓存，HTML 与课程内容需要重新验证。

```nginx
server {
    listen 80;
    server_name academy.example.com;
    root /srv/academy;
    index index.html;

    add_header X-Content-Type-Options nosniff always;
    add_header Referrer-Policy strict-origin-when-cross-origin always;
    add_header Permissions-Policy "camera=(), microphone=(), geolocation=()" always;
    add_header Content-Security-Policy "default-src 'self'; script-src 'self'; style-src 'self'; style-src-attr 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'" always;

    location / {
        try_files $uri $uri/ =404;
        expires -1;
    }
}
```

此 CSP 面向生产静态构建；开发环境的热更新需要不同策略。通过托管平台配置相同响应头时，先使用仅报告模式验证再强制执行。应用的动态进度条需要 `style-src-attr`。

## 上线验收

1. 以无历史数据的浏览器打开首页，完成一节课、一次自测和一次模拟。
2. 切换周次后确认作业草稿互相隔离，刷新后进度能恢复。
3. 打开讲义、答案、Node 和 Python 示例，检查资源返回正文而不是 HTML 错误页。
4. 导出备份，在另一浏览器导入，预览后确认恢复。
5. 在手机尺寸测试导航、输入、代码滚动和自测。
6. 检查托管响应头、HTTPS 和缺失资源的 404 状态。

## 内容与运营

维护前沿专题时以官方文档为准，更新核验日期并保留练习验收标准；上线前由内容负责人复核。课程中的角色覆盖用于学习自查，不代表职业认证或就业承诺。

现在可选启用服务端会话及按账号隔离的学习记录，配置、限制与备份要求见 [账号部署说明](ACCOUNTS.md)。管理员账号运营见 [管理员说明](ADMIN.md)。支付与内容教务管理仍待接入。

部署前请项目所有者确认仓库内容与引用资料的使用权，确定品牌、联系方式和适用的运营条款。当前文档不会替项目所有者授予代码或课程的商业再分发许可。

## 部署人工开通的会员课程

在 `react-course` 目录构建并打包。两个版本使用独立输出目录，会员归档文件名带 `-members` 后缀。

```sh
npm run build:members
npm run package:members
npm run test:members
```

部署到子路径时，在构建命令前指定 `VITE_BASE_PATH=/academy/`。将会员归档解压到新的服务器版本目录，按 [账号部署说明](ACCOUNTS.md) 设置持久数据库目录、站点来源和注册方式，再运行 `npm start`。会员包要求启用账号服务。按 [管理员说明](ADMIN.md) 指定首位管理员，随后可在学习记录页为学员开通课程。

反向代理应将整个站点路径交给 Node 服务。归档本身、`private-content`、服务器源文件和数据库都应留在站点对外目录之外。公开目录提供课程标题、学习路线与前沿专题。课程正文、测验、示例下载、讲义和答案由服务端逐次检查会话与课程权限。若从公开版本切换，请移除原站的公开下载文件并清理代理缓存。已分发的内容无法撤回。
