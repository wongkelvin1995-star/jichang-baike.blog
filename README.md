# 机场百科博客

面向网络代理订阅的中文知识库，覆盖术语、线路、流量、客户端、故障诊断与价格研究。主题采用三栏知识库和 Bento Grid，Astro 在构建时生成页面。搜索、筛选与计算器在浏览器中运行，正文、表格、目录和站内链接都在初始 HTML 中。

<!-- encyclopedia-start -->

## 机场百科核心知识

这里的「机场」指提供网络代理订阅与节点接入的服务。服务商提供套餐与订阅，客户端读取配置并连接节点。选购时可分别核对订阅权限、套餐周期、线路证据与实测条件。

### 机场基础知识

套餐规定付款周期和可使用的权益。节点是连接配置的一项，入口地区与出口 IP 所显示的地区也可能不同。

- [机场是什么？理解订阅、节点与客户端](docs/wiki/basics/what-is-airport.md)
- [机场和 VPN 有什么区别？比较连接范围与信任边界](docs/wiki/basics/airport-vs-vpn.md)
- [机场节点是什么？读懂入口、出口与地区标签](docs/wiki/basics/what-is-node.md)
- [机场订阅链接是什么？配置格式、刷新及权限](docs/wiki/basics/subscription.md)
- [机场套餐是怎样计费的？周期、总量和账户权限](docs/wiki/basics/subscription-plan.md)

### 线路与节点

直连与中转描述连接拓扑。IEPL、IPLC 和 BGP 应按各自技术含义核对，商家线路描述需要结合套餐条款和来源。

- [IEPL 与 IPLC 有什么区别？认识两种国际专线口径](docs/wiki/network/iepl-iplc.md)
- [BGP 是什么？理解跨网路由和多线宣传](docs/wiki/network/bgp.md)
- [中转线路与直连线路有什么区别？从连接拓扑看](docs/wiki/network/relay-direct.md)
- [节点延迟多少毫秒是什么意思？区分 RTT、抖动与丢包](docs/wiki/network/latency.md)
- [带宽与下载速度如何换算？看懂 Mbps 和 MB/s](docs/wiki/network/bandwidth.md)

### 协议与安全

代理协议、传输层与运行内核的职责各异。订阅地址可能含可用令牌，遇到泄露应向服务方核对撤销和换链方式。

- [Shadowsocks 是什么？读懂协议、加密版本和兼容性](docs/wiki/protocols/shadowsocks.md)
- [VLESS 是什么？区分代理、传输和连接保护](docs/wiki/protocols/vless.md)
- [Trojan 协议是什么？理解 TLS 握手和代理连接](docs/wiki/protocols/trojan.md)
- [sing-box 与 Mihomo 有什么区别？内核和配置的对照](docs/wiki/protocols/sing-box-mihomo.md)
- [为什么订阅链接不能公开？识别令牌和处理泄露](docs/wiki/protocols/subscription-security.md)

### 流量与价格

年付折月等于总价除以月数。一次性包看总额度和有效期，周期套餐还要看每月重置与倍率。

- [GB 与 TB 怎么换算？区分十进制和二进制](docs/wiki/traffic/gb-tb.md)
- [机场年付折月价怎么算？区分均摊金额和实际支付](docs/wiki/traffic/annual-price.md)
- [流量倍率是什么？估算账户余额会扣多少](docs/wiki/traffic/traffic-multiplier.md)
- [流量重置是什么意思？核对日期、周期与结转](docs/wiki/traffic/traffic-reset.md)
- [不限时流量包与月付有什么区别？比较总量与续费](docs/wiki/traffic/one-time-package.md)

### 客户端知识

下载前核对项目官方来源、操作系统和版本。导入前核对订阅格式、内核兼容性与品牌提供的权限。

- [Clash 是什么？区分原项目、衍生内核和图形客户端](docs/wiki/clients/clash.md)
- [Clash Verge Rev 是什么？核对桌面版本和内核](docs/wiki/clients/clash-verge.md)
- [Shadowrocket 是什么？核对 App Store 商品与费用](docs/wiki/clients/shadowrocket.md)
- [v2rayN 是什么？核对官方仓库、平台和内核](docs/wiki/clients/v2rayn.md)
- [怎样判断客户端兼容性？设备、协议和订阅三项检查](docs/wiki/clients/client-compatibility.md)

### 网络故障诊断

RTT、丢包、抖动和吞吐应分别记录；比较时尽量使用同一目标、工具、网络和时段。

- [如何看懂机场测速结果？分开阅读速度和延迟](docs/wiki/diagnostics/speedtest.md)
- [为什么低延迟不代表速度快？按应用选对指标](docs/wiki/diagnostics/latency-vs-speed.md)
- [订阅更新失败？按请求、解析和权限分步排查](docs/wiki/diagnostics/subscription-error.md)
- [节点无法连接？依次检查本地、账户与服务端](docs/wiki/diagnostics/connection-error.md)
- [怎样判断网络服务稳定性？记录跨时段失败和波动](docs/wiki/diagnostics/stability.md)

## 推荐机场完整档案

下表按照原资料的编辑顺序排列。价格为历史参考，折月是年付均摊。档案内附全部已归档的套餐价格、优惠状态、连接与客户端信息、历史测试证据、资料来源和关联词条。推广链接有单独标记，购买可能产生佣金；最终页面归属待核验的链接已注明。

| 品牌与完整档案 | 服务特点 | 参考年付 | 折合每月 |
|---|---|---:|---:|
| [灵动云](docs/brands/lingdong.md) | 多档周期与独享定制 | ¥99.00 | ¥8.25 |
| [暮光加速](docs/brands/twilight.md) | 轻量年付、周期订阅和按量包 | ¥109.00 | ¥9.08 |
| [微风网络](docs/brands/breezenet.md) | 中高月流量与按量备用 | ¥99.00 | ¥8.25 |
| [飞猫云](docs/brands/flycat.md) | 学生年包与阶梯流量 | ¥84.00 | ¥7.00 |
| [大佬云](docs/brands/dalaoyun.md) | 多周期和两档一次性流量包 | ¥96.00 | ¥8.00 |
| [FLYV](docs/brands/flyv.md) | 周期订阅、大流量与定制 | ¥99.00 | ¥8.25 |
| [浪网](docs/brands/wavenet.md) | 宽流量档位与按量包 | ¥119.00 | ¥9.92 |
| [隐形人](docs/brands/invisible.md) | 多档周期与独享出口 | ¥109.00 | ¥9.08 |
| [梯子云](docs/brands/tiziyun.md) | 阶梯线路与多档流量 | ¥89.00 | ¥7.42 |
| [无忧连接](docs/brands/worryfree.md) | 低门槛年付、多档月付 | ¥79.00 | ¥6.58 |
| [Firefly](docs/brands/firefly.md) | 轻量年包及 150GB 起月档 | ¥96.00 | ¥8.00 |
| [全球云](docs/brands/quanqiuyun.md) | 多档 BGP 套餐和一次性包 | ¥99.00 | ¥8.25 |
| [唯兔云](docs/brands/v2yun.md) | 低价年包、灵活周期和总量包 | ¥79.90 | ¥6.66 |
| [U1S1](docs/brands/u1s1.md) | 学生年包与多档周期 | ¥96.00 | ¥8.00 |
| [Sogo云](docs/brands/sogo.md) | 小包与多档周期、总量包 | ¥98.00 | ¥8.17 |
| [跨界云](docs/brands/kuajie.md) | 大流量周期与两档年包 | ¥96.00 | ¥8.00 |
| [闪跃](docs/brands/flashleap.md) | 轻量年付与四档月付 | ¥96.00 | ¥8.00 |
| [灵猫网络](docs/brands/civet.md) | 小额年包、两档周期与一次性包 | ¥85.00 | ¥7.08 |
| [光速云 LightSpeed](docs/brands/lightspeed.md) | 轻量年付、多档月付及一次性流量包的综合网络代理服务 | ¥99.00 | ¥8.25 |
| [星岛梦 StarDream](docs/brands/stardream.md) | 以专线为卖点，提供轻量年付、大流量月付及一次性流量包 | ¥96.00 | ¥8.00 |

[内容与 URL 清单](reports/content-map.md) · [品牌数据核验](reports/brands-data-verification.md) · [推广入口核验](reports/brands-link-verification.md)

<!-- encyclopedia-end -->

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

更新网站内容后，运行 `node scripts/export-encyclopedia.mjs` 同步 GitHub 的全文档案，再运行 `node scripts/export-encyclopedia.mjs --check` 核对生成结果。
