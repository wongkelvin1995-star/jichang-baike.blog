# 本地移动实验室性能

Windows Edge 158.0.4370.45，390 × 844、DPR 2、4× CPU 降速、模拟 RTT 150 ms、下行 1.6 Mbps。每页一次冷上下文采样，本地 HTTP 与原始构建资源。

| 代表页面 | LCP | CLS |
|---|---:|---:|
| / | 1936 ms | 0.000 |
| /wiki/basics/what-is-airport/ | 848 ms | 0.000 |
| /brands/lingdong/ | 1064 ms | 0.000 |
| /tools/package-compare/ | 1188 ms | 0.000 |

该采样用于本地回归。真实 p75 INP、生产 CDN 缓存和现场网络需上线后另行观察。
