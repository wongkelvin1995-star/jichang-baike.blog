import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { writeFile } from 'node:fs/promises';
import { chromium } from 'playwright';

const server = spawn(process.execPath, ['scripts/serve.mjs', '0'], { stdio: ['ignore', 'pipe', 'inherit'] });
let browser;
try {
  const base = (await once(server.stdout, 'data'))[0].toString().trim();
  browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'msedge' });
  const rows = [];
  for (const route of ['/', '/wiki/basics/what-is-airport/', '/brands/lingdong/', '/tools/package-compare/']) {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, deviceScaleFactor: 2, hasTouch: true });
    const page = await context.newPage();
    const cdp = await context.newCDPSession(page);
    await cdp.send('Network.enable');
    await cdp.send('Network.emulateNetworkConditions', {
      offline: false, latency: 150, downloadThroughput: 200000, uploadThroughput: 93750
    });
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    await page.addInitScript(() => {
      let largest = null;
      let cls = 0;
      let session = 0;
      let first = 0;
      let last = 0;
      new PerformanceObserver((entries) => {
        for (const entry of entries.getEntries()) largest = Math.round(entry.startTime);
      }).observe({ type: 'largest-contentful-paint', buffered: true });
      new PerformanceObserver((entries) => {
        for (const entry of entries.getEntries()) {
          if (entry.hadRecentInput) continue;
          if (!session || entry.startTime - last > 1000 || entry.startTime - first > 5000) {
            first = entry.startTime;
            session = 0;
          }
          last = entry.startTime;
          session += entry.value;
          cls = Math.max(cls, session);
        }
      }).observe({ type: 'layout-shift', buffered: true });
      window.readLabMetrics = () => ({ largest, cls });
    });
    await page.goto(base + route, { waitUntil: 'networkidle' });
    const { largest, cls } = await page.evaluate(() => window.readLabMetrics());
    rows.push('| ' + route + ' | ' + (largest == null ? '未观测' : largest + ' ms') + ' | ' + cls.toFixed(3) + ' |');
    await context.close();
  }
  const report = ['# 本地移动实验室性能', '', 'Windows Edge ' + browser.version() +
    '，390 × 844、DPR 2、4× CPU 降速、模拟 RTT 150 ms、下行 1.6 Mbps。每页一次冷上下文采样，本地 HTTP 与原始构建资源。', '',
    '| 代表页面 | LCP | CLS |', '|---|---:|---:|', ...rows, '',
    '该采样用于本地回归。真实 p75 INP、生产 CDN 缓存和现场网络需上线后另行观察。'].join('\n') + '\n';
  await writeFile('reports/performance.md', report);
  console.log(report);
} finally {
  await browser?.close();
  server.kill();
}
