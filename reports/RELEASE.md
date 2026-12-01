# jichang-baike.blog 发布指南

## 1. 构建并准备发布

1. 通过本地预览核对首页、典型品牌页、政策、价格研究和工具。补齐确认的运营主体、署名、纠错渠道、托管日志说明以及和灵动云等品牌的利益关系。
2. 使用锁文件 `npm ci`，运行 `npm run check`、`npm run lint`、`npm test`、`npm run build`、`npm run audit` 和 `npm run test:browser`。
3. 生产发布上传 `dist/` 内部内容，保留 `404.html`、`_headers`、`robots.txt`、`sitemap.xml` 和 `assets/`。托管构建命令为 `npm run build`，输出目录为 `dist`。仅发布构建输出。
4. 使用私有预览或访问控制。公开预览构建设置 `PUBLIC_SITE_PREVIEW=1` 并使用单独输出目录 `npm run build -- --outDir dist-preview`。生产构建清除此环境变量。构建后观察首页 robots 元数据和 sitemap。

## 2. 绑定生产域名

配置裸域 `https://jichang-baike.blog/`、有效 TLS 及 `www`/HTTP 到 HTTPS 裸域的永久重定向。在支持的托管平台保留原路径和查询参数；有旧地址时根据实际旧站 URL 清单设定 301/308。启用尾斜线形式的目录索引。禁用把所有缺失路由回退到首页的 SPA 模式。确保 `/404.html` 用于错误页面，未知路径的 HTTP 状态是 404。

支持 `_headers` 的静态平台读取该文件。其他平台按同样规则配置头部，并确保 `.mjs` 使用 JavaScript MIME。保留 UTF-8、gzip/Brotli 和 CDN 缓存。在尚未采用指纹文件名时，HTML、CSS 和 JS 更新后应验证缓存刷新。

上线后用公开网络核对：

```sh
curl -I https://jichang-baike.blog/
curl -I https://jichang-baike.blog/wiki
curl -I https://www.jichang-baike.blog/wiki/
curl -I http://jichang-baike.blog/wiki/
curl -I https://jichang-baike.blog/missing-route-check/
curl -I https://jichang-baike.blog/search/
curl -I https://jichang-baike.blog/assets/interactions.mjs
```

检查 200、301/308、404、搜索页 noindex 与资源 MIME。以 `AUDIT_BASE=https://jichang-baike.blog npm run audit` 复核线上 HTML 及链接。若平台使用 301，可将审计状态检验调整为与实际托管行为一致；生产仍需保留最终唯一 canonical。

## 3. Bing Webmaster Tools

1. 添加 HTTPS 裸域站点。按站长账户提供的真实 DNS、meta 或验证 XML 完成验证。
2. 只提交生产 sitemap `https://jichang-baike.blog/sitemap.xml`。用 URL Inspection 查首页和典型分类、文章、品牌、工具。
3. 追踪每周可索引核心页的 Bing 收录变化、抓取错误、搜索展现和点击率。固定地域、语言、设备和关键词，把自然搜索结果与广告分开。记录关键词对应 URL 及改版时间。
4. 从「机场百科」及首发词中优先观察出现展现的词。按有效流量、现有内容重叠、实际商业转化与独立价值决定更新；每周查看指标异常，保留实质更新记录。

## 4. IndexNow

拿到域名部署权限后运行 `npm run indexnow -- init`，以加密随机数生成 key 并放进站点根目录。完成构建部署后确认 HTTPS 可访问对应 key 文件。将本地配置 `indexnow-local.json` 保留在部署者工作环境，它在 .gitignore 中。

按实际新增、实质更新或删除提交，例如 `npm run indexnow -- send /wiki/basics/what-is-airport/`。脚本按生产域名和格式检查 URL、去重、验证 key、记录 HTTP 状态，遇到服务端 5xx 至多重试一次。确认 Bing Webmaster Tools 中的提交记录。记录页面真实发布时间与实质修改日期后再维护 sitemap 的 lastmod。

[官方 Bing 站长指南](https://www.bing.com/webmasters/help/bing-webmaster-guidelines-30fba23a) · [官方 URL 提交说明](https://www.bing.com/webmasters/help/URL-Submission-62f2860b) · [IndexNow 入门](https://www.bing.com/indexnow/getstarted)
