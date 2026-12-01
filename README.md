# 机场百科博客

面向网络代理订阅的中文知识库，覆盖术语、线路、流量、客户端、故障诊断与价格研究。主题采用三栏知识库和 Bento Grid，Astro 在构建时生成页面。搜索、筛选与计算器在浏览器中运行，正文、表格、目录和站内链接都在初始 HTML 中。

## 本地运行

需要 Node.js 22.23.4 或更高的 Astro 支持版本。测试环境为 Windows 与 Node.js 26.13.0。

```sh
npm ci
npm run dev
npm run check
npm run lint
npm test
npm run build
npm run audit
npm run test:browser
```

Windows PowerShell 可使用 `npm.cmd`。浏览器测试默认启动系统 Edge。设置 `BROWSER_CHANNEL=chrome` 可改用系统 Chrome。浏览器测试需要先完成构建。运行 `npm run preview` 可以按项目的尾斜线策略、静态头和真实 404 预览构建。可运行 `npm run test:performance` 测量本地代表页的 LCP 和 CLS。

## 项目内容

- `src/wiki-content.mjs` — 30 篇知识文章，包含正文、来源、FAQ 和关联词条。
- `src/brands-data.mjs` — 20 家品牌的归一数据、各档套餐和证据来源。在部署产物中仅公开经筛选渲染的数据。
- `src/site.mjs`、`src/pages` — 统一路由、搜索索引、robots 和 sitemap。
- `src/SiteLayout.astro`、`src/html.mjs`、`public/assets` — 页面布局、语义 HTML、工具与本地静态素材。
- `scripts`、`tests` — 数据导入、构建后 HTTP 审计、浏览器验收、计算逻辑测试与 IndexNow。
- `reports` — 已跑的验收、内容清单、关键词研究、编辑队列与发布步骤。

### 资料更新

在本地保留原始品牌 Markdown。它包括推广地址、来源说明及未获验证的数据，原文件不放入 `public/`。使用实际文件路径运行：

```sh
node scripts/import-brands.mjs "<品牌资料原始文件路径>"
node scripts/import-brands.mjs "<品牌资料原始文件路径>" --check
```

更新时审查价格、真实交易周期、优惠范围、链接目的地和商业关系。已生成的归一模块可以独立参与构建。新增知识内容前对照 `reports/editorial-queue.md`，通过编辑和来源检查后才添加路由。以 `reports/RELEASE.md` 为生产发布指南。
