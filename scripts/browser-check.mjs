import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright';

const server = spawn(process.execPath, ['scripts/serve.mjs', '0'], { stdio: ['ignore', 'pipe', 'inherit'] });
let browser;
try {
  const base = (await once(server.stdout, 'data'))[0].toString().trim();
  browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 960 }, locale: 'zh-CN' });
  const errors = new Set();
  page.on('pageerror', (error) => errors.add(error.message));
  page.on('console', (message) => { if (message.type() === 'error') errors.add(message.text()); });
  page.on('response', (response) => { if (response.status() >= 400) errors.add(response.status() + ' ' + response.url()); });
  await mkdir('reports/screenshots', { recursive: true });

  const routes = ['/', '/wiki/basics/what-is-airport/', '/brands/lingdong/', '/tools/package-compare/'];
  const widths = [320, 375, 390, 768, 1280, 1440];
  for (const width of widths) {
    await page.setViewportSize({ width, height: 960 });
    for (const route of routes) {
      assert.equal((await page.goto(base + route)).status(), 200);
      assert.equal(await page.locator('html').getAttribute('lang'), 'zh-CN');
      assert.equal(await page.locator('main h1').count(), 1);
      assert(!await page.locator('main').innerText().then((text) => text.includes('\uFFFD')));
      const dimensions = await page.evaluate(() => ({ actual: document.documentElement.scrollWidth, width: innerWidth }));
      assert(dimensions.actual <= dimensions.width, JSON.stringify({ route, ...dimensions }));
    }
  }
  await page.goto(base + '/');
  await page.screenshot({ path: 'reports/screenshots/home-desktop.png' });
  await page.keyboard.press('Tab');
  assert.equal(await page.evaluate(() => document.activeElement.getAttribute('href')), '#main');
  await page.keyboard.press('Enter');
  assert.equal(await page.evaluate(() => document.activeElement.id), 'main');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(base + '/');
  await page.screenshot({ path: 'reports/screenshots/home-mobile.png' });
  const drawer = page.locator('.mobile-nav summary');
  await drawer.focus();
  await page.keyboard.press('Enter');
  assert(await page.locator('.mobile-nav').evaluate((item) => item.open));
  await page.setViewportSize({ width: 320, height: 750 });
  await page.goto(base + '/wiki/basics/what-is-airport/');
  await page.screenshot({ path: 'reports/screenshots/article-mobile.png' });
  await page.locator('.toc-drawer summary').focus();
  await page.keyboard.press('Enter');
  assert(await page.locator('.toc-drawer').evaluate((item) => item.open));

  await page.setViewportSize({ width: 1280, height: 960 });
  await page.goto(base + '/brands/lingdong/');
  const brandVisit = page.getByRole('link', { name: '访问灵动云（推广入口）' });
  assert(await brandVisit.isVisible());
  assert.match(await brandVisit.getAttribute('href'), /^https:\/\/varnexa\.lingdongaff\.com\/#\/\?code=/);
  assert.equal(await brandVisit.getAttribute('target'), '_blank');
  assert.equal(await brandVisit.getAttribute('rel'), 'sponsored noopener');
  await page.goto(base + '/brands/tiziyun/');
  assert.equal(await page.locator('.brand-visit').count(), 0);
  await page.goto(base + '/tools/annual-cost/');
  await page.locator('[name="total"]').fill('99');
  await page.locator('[name="months"]').fill('12');
  await page.getByRole('button', { name: '计算', exact: true }).click();
  assert.match(await page.locator('output').innerText(), /8\.25/);
  await page.locator('[name="useDiscount"]').check();
  await page.locator('[name="discount"]').fill('80');
  await page.getByRole('button', { name: '计算', exact: true }).click();
  assert.match(await page.locator('output').innerText(), /79\.20.*6\.60/);
  await page.locator('[name="months"]').fill('0');
  assert.equal(await page.locator('[name="months"]').evaluate((node) => node.validity.rangeUnderflow), true);
  await page.goto(base + '/tools/traffic-estimator/');
  await page.locator('[name="rate"]').fill('8');
  await page.locator('[name="duration"]').fill('1');
  await page.getByRole('button', { name: '计算', exact: true }).click();
  assert.match(await page.locator('output').innerText(), /3\.6 GB/);
  await page.goto(base + '/tools/latency-reader/');
  await page.locator('[name="rtt"]').fill('45');
  await page.locator('[name="loss"]').fill('0');
  await page.getByRole('button', { name: '解读结果' }).click();
  assert.match(await page.locator('output').innerText(), /45 ms.*未知.*0%/);
  await page.goto(base + '/tools/package-compare/');
  await page.locator('[name="minGB"]').fill('999999');
  await page.getByRole('button', { name: '筛选', exact: true }).click();
  assert.match(await page.locator('output').innerText(), /没有符合/);
  assert(await page.locator('[data-plan][data-kind="quota"]:visible').count() > 0);
  await page.getByRole('button', { name: '清除筛选' }).click();
  assert(await page.locator('[data-plan][data-kind="periodic"]:visible').count() > 0);
  await page.goto(base + '/brands/');
  await page.locator('[data-brand-sort]').selectOption('price');
  const prices = await page.locator('[data-price]').evaluateAll((items) => items.map((item) => Number(item.dataset.price)));
  assert.deepEqual(prices, [...prices].sort((a, b) => a - b));
  await page.goto(base + '/search/?q=' + encodeURIComponent('灵动云'));
  await page.locator('[data-search-results] a').first().waitFor();
  assert(await page.locator('[data-search-results] a').first().innerText().then((text) => text.includes('灵动云')));
  await page.locator('[data-site-search] [name="q"]').fill('没有这种词检索987654321');
  await page.locator('[data-site-search] [name="q"]').press('Enter');
  await page.getByText('没有匹配结果。').waitFor();

  await page.goto(base + '/');
  const heroSearch = page.locator('.hero-search input');
  await heroSearch.fill('穿云，70GB');
  await heroSearch.press('Enter');
  const lingdong = page.locator('[data-search-results] a[href="/brands/lingdong/"]');
  await lingdong.waitFor();
  await page.locator('[data-site-search] select[name="group"]').selectOption('brands');
  await page.waitForURL('**/search/?*group=brands');
  await page.reload();
  await lingdong.waitFor();

  await page.goto(base + '/tools/ai-qa/');
  await page.getByRole('button', { name: 'IEPL 和 IPLC 有什么区别？' }).click();
  await page.locator('[data-ask-answer]').getByText('国际以太网专线', { exact: false }).waitFor();
  await page.locator('[data-ask-answer]').getByRole('link', { name: '查看原问答' }).click();
  assert.match(page.url(), /\/wiki\/network\/line-qa\/#iepl-iplc$/);
  await page.goto(base + '/tools/ai-qa/');
  await page.locator('[data-ask] input').fill('https://example.com/sub');
  await page.getByRole('button', { name: '查找答案' }).click();
  await page.getByText('请移除链接，再用文字描述问题。').waitFor();

  const plain = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  const plainPage = await plain.newPage();
  for (const route of routes) {
    await plainPage.goto(base + route);
    assert(await plainPage.locator('main h1').isVisible());
    assert(await plainPage.locator('main').innerText().then((text) => text.length >= 150));
  }
  await plain.close();
  await page.goto(base + '/wiki/basics/what-is-airport/');
  await page.evaluate(() => {
    document.documentElement.style.setProperty('font-size', '200%', 'important');
  });
  assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement).fontSize), '32px');
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  assert.deepEqual([...errors], []);
  await writeFile('reports/browser-test.md', '# 实际浏览器测试\n\n' +
    '- Windows Edge Chromium ' + browser.version() + '，本地静态 HTTP。\n' +
    '- 320、375、390、768、1280、1440 CSS 像素，首页、词条、品牌档案、套餐工具共 24 次布局检查。\n' +
    '- 键盘跳至正文、移动导航及目录，200% 根字号放大检查。\n' +
    '- 品牌入口、冲突入口状态、年付折月和手动折扣、非法月份、流量估算、延迟解读、同周期筛选、品牌价格排序、中文搜索与无结果状态均通过。\n' +
    '- 关闭 JavaScript 后，四类页面的主标题和正文可见。无页面、控制台或 HTTP 资源错误。\n' +
    '- 桌面、移动首页与移动词条截图见 reports/screenshots。\n' +
    '- 本次未执行 Lighthouse 或采集真实用户 Core Web Vitals。\n');
  console.log('Edge 完成 24 次布局检查、工具与搜索交互、键盘、字号与无脚本验证。');
} finally {
  await browser?.close();
  server.kill();
}
