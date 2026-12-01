# 首发关键词和相邻站点重叠核对

核对日为 2026-12-01。范围为首页主词和全部 30 个 A 阶段知识词。分类入口、品牌和工具的全站映射另见项目生成的 URL 清单。

## Bing 查询取样

以中国大陆市场参数（cc=CN）、简体中文（setlang=zh-Hans）做探索请求。用户尚未确认目标市场。尝试的词为“机场百科”“机场是什么”“IEPL和IPLC区别”“机场测速怎么看”。网页工具返回 Bing 直达检索页不可访问，命令行请求返回 EACCES，均未获得可复核的自然结果列表或设备视图。

公开网页检索显示，未限定语境的“机场百科”可指向代理订阅站，也可出现在民航资料中。同名代理订阅站 jichangbaike.com 可见公开页面，相关 IEPL/IPLC 问题也已有专门解读。根据这些样本，本项目在首页首屏和搜索摘要明确网络代理含义，线路正文将运营商定义、分段覆盖和实测证据分开。公开样本仅供判断主题，当前没有 Bing 名次、竞争度或搜索量证据。 [同名公开站页面](https://jichangbaike.com/include/) · [民航资料用例](https://lib.bupt.edu.cn/a/tongxinqingbaojiance/yataiboyu/pdf/%E4%BF%A1%E6%81%AF%E4%BA%A7%E4%B8%9A%E7%9B%91%E6%B5%8B150408.pdf#page=30) · [IEPL/IPLC 解读样本](https://jichangtui.org/explain/iplc-iepl/)

Bing Webmaster Tools Keyword Research 尚未取得站长会话或查询导出。地区、设备、搜索量、自然前三 URL、现有竞争页面表现、转化和历史排名仍待取得。站长登录后按确认市场和简体中文分别取桌面、移动结果，保留同样的时间窗口，记录查询、自然前三、意图、同域命中页和日期。 [Bing Keyword Research 官方说明](https://www.bing.com/webmasters/help/keyword-research-628070b6)

## 相邻项目静态内容取样

审阅同目录中能找到静态首页的 jcxueyuan.blog、jichang-zhinan.blog、dongjichang.blog、jichangbijiao.com、jichangriji.blog、jichang-wending.blog。仅比较本地 dist 或 out 中首页及公开知识、工具和文章目录两层内的路径与 HTML 标题，未读取来源文件或修改其他站点。jichangbaodian.blog、jcshouce.xyz、jichang-tj.blog 在限定位置未找到静态首页。线上现状和未覆盖目录仍需实查。

机场指南的 /wiki/ 和懂机场的 /knowledge/ 都覆盖知识中心意图。机场学院已有定义与订阅词条，机场日记有客户端及故障专题，机场比较已有测速解读，机场稳定已有倍率、重置和不限时包。下面以近义标题记录可能重叠，并列出本项目实际正文的切分依据。标题匹配只提供线索，无匹配只表示本次取样未读到相近标题。未据此修改相邻站点、改变 canonical 或插入跨站链接。

| 目标词 | 当前 URL | 本地公开标题样本对应路径 | 本项目搜索意图与内容区分 |
| --- | --- | --- | --- |
| 机场百科 | / | jichang-zhinan.blog/wiki/、dongjichang.blog/knowledge/（知识中心近义） | 百科总入口。用代理订阅语境、六类主题和到达具体词条的路径解决同名与民航歧义。 |
| 机场是什么 | /wiki/basics/what-is-airport/ | jichang-zhinan.blog/guides/shenme-shi-jichang-xinshou-bidu/ | 定义。用账户、配置交付、入口与目标之间的失败案例代替选购导览。 |
| 机场和VPN的区别 | /wiki/basics/airport-vs-vpn/ | jcxueyuan.blog/knowledge/airport-vs-vpn/ | 比较。以实际接管范围、接入场景和日志边界做决策，区别于学生向概览。 |
| 机场节点是什么意思 | /wiki/basics/what-is-node/ | jcxueyuan.blog/knowledge/node/ | 术语。具体区分配置条目、入口、出口和两条同标异拓扑的示意路径。 |
| 机场订阅链接是什么 | /wiki/basics/subscription/ | jcxueyuan.blog/knowledge/subscription/、jichangriji.blog/articles/what-is-subscription-link/ | 机制。保留请求、解析、应用配置的刷新链，凭证撤销留给安全词条。 |
| 机场套餐是什么意思 | /wiki/basics/subscription-plan/ | 本轮未见直接重叠 | 套餐模型。分开付款周期、账户有效期和额度周期。 |
| IEPL和IPLC区别 | /wiki/network/iepl-iplc/ | jichang-zhinan.blog/wiki/、jichang-zhinan.blog/wiki/iepl-iplc-bgp-zhilian-quebie/ | 线路术语对比。引用运营商交付文件并按端到端路径定位可验证范围。 |
| BGP线路是什么 | /wiki/network/bgp/ | jichang-zhinan.blog/wiki/iepl-iplc-bgp-zhilian-quebie/、jichangbijiao.com/guides/iepl-iplc-bgp-direct-lines/ | 协议原理。解释自治系统、路由策略和多线宣称适用范围。 |
| 中转和直连区别 | /wiki/network/relay-direct/ | jichang-zhinan.blog/wiki/iepl-iplc-bgp-zhilian-quebie/、jichangriji.blog/topics/bgp-cn2-relay/ | 拓扑。比较入口到目标的跨度，提供在同环境交替测试的方法。 |
| 节点延迟是什么 | /wiki/network/latency/ | jcxueyuan.blog/knowledge/node-availability/、jichang-zhinan.blog/guides/butong-diqu-jiedian-zenme-xuan/ | 指标定义。记录 RTT、范围、失败计数和评估时的统计口径。 |
| 带宽和下载速度区别 | /wiki/network/bandwidth/ | jichangriji.blog/articles/latency-loss-jitter-bandwidth/ | 单位加测量。用 Mbps、MB/s、MiB/s 算例与实际传输记录回答。 |
| Shadowsocks是什么 | /wiki/protocols/shadowsocks/ | 本轮未见直接重叠 | 协议。用官方 AEAD 文档辨别版本、算法和保护范围。 |
| VLESS是什么 | /wiki/protocols/vless/ | 本轮未见直接重叠 | 协议。分代理协议、传输和安全层检查版本支持。 |
| Trojan协议是什么 | /wiki/protocols/trojan/ | 本轮未见直接重叠 | 协议。按 TLS 与代理认证的阶段区分故障。 |
| sing-box和Mihomo区别 | /wiki/protocols/sing-box-mihomo/ | 本轮未见直接重叠 | 内核比较。围绕配置语义迁移并保留 DNS 与本地例外检查。 |
| 订阅链接安全 | /wiki/protocols/subscription-security/ | jcxueyuan.blog/knowledge/subscription/ | 令牌泄露处理。明确重置、节点凭证轮换和公开材料脱敏三个步骤。 |
| GB和TB换算 | /wiki/traffic/gb-tb/ | 本轮未见直接重叠 | 单位换算。用字节基数区分 GB/TB 与 GiB/TiB。相邻站仅题材接近。 |
| 机场年付折月怎么算 | /wiki/traffic/annual-price/ | jichang-zhinan.blog/guides/yuefu-jifu-nianfu-zenme-bijiao/ | 公式。拆分总价、有效月份、首次与续费，配合折月工具复算。 |
| 机场流量倍率是什么意思 | /wiki/traffic/traffic-multiplier/ | jichang-wending.blog/articles/node-traffic-multiplier-explained/ | 计量。用多个节点不同使用量的加权扣量例子和账单核对方法。 |
| 机场流量重置是什么意思 | /wiki/traffic/traffic-reset/ | jichangriji.blog/articles/traffic-reset-cycle/、jichang-wending.blog/articles/traffic-reset-cycle-calendar-vs-30days/ | 计费日期。用月底、时区和结转示例核对账户额，区别于纯促销条款。 |
| 不限时流量包和月付区别 | /wiki/traffic/one-time-package/ | jichang-zhinan.blog/guides/pianyi-jichang-taocan-bijiao-fangfa/、jichang-wending.blog/articles/is-lifetime-data-pack-worth-buying/ | 费用与权益比较。按累计量及单周期峰值测算，分开账户有效条件。 |
| Clash是什么 | /wiki/clients/clash/ | jichangriji.blog/articles/clash-and-airport-subscription/、jichangriji.blog/guides/ | 项目识别。区分原项目、配置风格、衍生内核和图形界面。 |
| Clash Verge Rev是什么 | /wiki/clients/clash-verge/ | jichangriji.blog/topics/clash-verge-rev/ | 官方发布核对。围绕版本、签名、支持架构和升级前后可重复测试。 |
| Shadowrocket是什么 | /wiki/clients/shadowrocket/ | jichangriji.blog/topics/、jichangriji.blog/topics/shadowrocket/ | 官方商店核对。区分当前商店兼容性、软件购置与订阅费用。 |
| v2rayN是什么 | /wiki/clients/v2rayn/ | 本轮未见直接重叠 | 官方软件识别。明确 2dust 发布包、内核以及来源三项证据。 |
| 机场客户端兼容性怎么看 | /wiki/clients/client-compatibility/ | jcxueyuan.blog/tools/device-check/、jichangriji.blog/articles/client-experience/ | 兼容性判定。以读取、连接、使用三个可复现结果替代泛平台清单。 |
| 机场测速怎么看 | /wiki/diagnostics/speedtest/ | jichang-zhinan.blog/methodology/、jichangbijiao.com/guides/how-to-read-speedtest-reports/ | 测速报告解读。保留样本条件、方向、负载前后和失败样本。 |
| 低延迟不等于网速快 | /wiki/diagnostics/latency-vs-speed/ | jichang-zhinan.blog/wiki/jiedian-di-yanchi-que-sudu-man/ | 指标对照。用同一换算模型比较小对象与大文件，不在文章提供排名。 |
| 订阅更新失败原因 | /wiki/diagnostics/subscription-error/ | jichangriji.blog/articles/subscription-update-failure-causes/、jichangriji.blog/topics/subscription-troubleshooting/ | 故障。按 HTTP 状态、格式和权限建立诊断顺序，保护令牌。 |
| 节点无法连接原因 | /wiki/diagnostics/connection-error/ | jcxueyuan.blog/campus-network/connection/、jichangriji.blog/articles/connection-troubleshooting/ | 故障。用不同设备、节点及应用的最小对照分离故障层级。 |
| 机场稳定性怎么看 | /wiki/diagnostics/stability/ | jichang-zhinan.blog/guides/wending-jichang-zenme-xuan/、jichang-wending.blog/articles/how-to-judge-stable-airport-2026/ | 稳定性证据。按时段给出成功率且保留失败分母，不做品牌排行榜。 |

后续如在 Bing 查询中发现多个站点长期争同一意图，结合各站收录、目标查询对应页与现有读者需求再决定主页面。在同一域内，如查询反复落到错误页面，先补清标题和内链边界，再评估合并。[Bing 站长指南](https://www.bing.com/webmasters/help/bing-webmaster-guidelines-30fba23a)
