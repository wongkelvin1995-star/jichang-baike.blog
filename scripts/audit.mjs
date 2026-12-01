import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { pages, origin, brands } from '../src/site.mjs';

const fromDisk = await readFile('dist/sitemap.xml', 'utf8');
const sitemapPaths = [...fromDisk.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => {
  assert.equal(new URL(url).origin, origin);
  return new URL(url).pathname;
});
assert.deepEqual(sitemapPaths.sort(), pages.filter((p) => !p.noindex).map((p) => p.path).sort());
const entry = process.env.AUDIT_BASE;
const preview = entry ? null : spawn(process.execPath, ['scripts/serve.mjs', '0'], { stdio: ['ignore', 'pipe', 'inherit'] });
try {
  const base = entry || (await once(preview.stdout, 'data'))[0].toString().trim();
  assert.match(base, /^https?:\/\//);
  const clean = (s) => s.replace(/<[^>]+>/g, '').trim();
  const linked = new Set();
  const htmlByPage = new Map();
  const titleSet = new Set();
  const descriptionSet = new Set();
  const querySet = new Set();
  for (const page of pages) {
    assert(!querySet.has(page.query), '重复主词：' + page.query);
    querySet.add(page.query);
    const result = await fetch(base + page.path);
    assert.equal(result.status, 200, page.path);
    assert.match(result.headers.get('content-type'), /^text\/html/);
    const html = await result.text();
    htmlByPage.set(page.path, html);
    assert.match(html, /<html lang="zh-CN"/);
    assert.match(html, /<meta charset="UTF-8"/i);
    assert.equal([...html.matchAll(/<h1(?:\s|>)/g)].length, 1, page.path);
    assert(html.includes('<link rel="canonical" href="' + origin + page.path + '"'), page.path);
    assert(html.includes('content="' + (page.noindex ? 'noindex' : 'index') + ', follow"'), page.path);
    const title = clean(html.match(/<title>([^<]+)<\/title>/)[1]);
    const description = html.match(/name="description" content="([^"]+)"/)[1];
    assert(!titleSet.has(title), title);
    assert(!descriptionSet.has(description), description);
    titleSet.add(title);
    descriptionSet.add(description);
    for (const [, data] of html.matchAll(/<script type="application\/ld\+json">([^<]+)<\/script>/g)) {
      assert(Array.isArray(JSON.parse(data)['@graph']));
    }
    if (page.kind === 'article') {
      assert(page.sections.length >= 3 && page.faq.length >= 2 && page.sources.length >= 1, page.path);
      assert(page.sections.flatMap((s) => s.paragraphs).join('').length >= 300, page.path);
      assert.match(html, /<article>.*<h2/s);
    }
    if (page.kind === 'brand') {
      assert(page.brand.plans.length > 0, page.path);
      assert.match(html, /<table>/);
      assert(html.includes(page.brand.coupon.code), page.path);
      const entry = page.brand.affiliate;
      const expected = entry.status === 'reference-mismatch' ? [] : [
        new URL(entry.url).href.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll("'", '&#39;')
      ];
      const destinations = [...html.matchAll(/href="([^"]+)" class="button brand-visit" target="_blank" rel="sponsored noopener"/g)]
        .map(([, destination]) => destination);
      assert.deepEqual(destinations, expected, page.path);
      if (!expected.length) assert(!html.includes(entry.url), page.path);
    }
    for (const [, path] of html.matchAll(/href="(\/[^"?#]*)(?:[?#][^"]*)?"/g)) linked.add(path);
    for (const [, hash] of html.matchAll(/href="#([^"]+)"/g)) {
      assert(html.includes('id="' + hash + '"'), page.path + '#' + hash);
    }
  }
  for (const path of linked) {
    assert.equal((await fetch(base + path)).status, 200, '内部链接：' + path);
  }
  for (const { path } of pages) assert(linked.has(path), '孤立页面：' + path);
  for (const path of ['/', '/wiki/basics/what-is-airport/', '/brands/lingdong/', '/tools/package-compare/']) {
    const html = await (await fetch(base + path, { headers: { 'User-Agent': 'bingbot' } })).text();
    assert.equal(html, htmlByPage.get(path), path);
  }
  assert.equal((await fetch(base + '/definitely-missing/')).status, 404);
  assert.equal((await fetch(base + '/wiki', { redirect: 'manual' })).status, 308);
  assert.match(await (await fetch(base + '/robots.txt')).text(), /Allow: \/\s+Sitemap: https:\/\/jichang-baike.blog\/sitemap.xml/);
  const search = await (await fetch(base + '/search-index.json')).json();
  assert(search.length > 0);
  assert(!JSON.stringify(search).includes('affiliate'));
  assert.equal(new Set(brands.map((b) => b.id)).size, 20);
  assert.equal(brands.filter((b) => b.coupon.discount === 0.8).length, 19);
  assert.equal(brands.find((b) => b.id === 'stardream').coupon.discount, null);
  assert(brands.every((b) => (b.year / 12).toFixed(2) === b.yearMonthly));
  await mkdir('reports', { recursive: true });
  const lines = [
    '# 站点 HTTP 与 SEO 自动验收', '',
    '- HTTP 200、唯一主关键词/title/description/H1、canonical、robots 指令、核心正文和资料表、可解析 JSON-LD：' + pages.length + ' 页。',
    '- Sitemap 与可索引页面集合完全一致：' + sitemapPaths.length + ' 个 URL。',
    '- 内部链接可达与无孤页：' + linked.size + ' 个 HTML 链接目标和静态资源。',
    '- UA 内容一致：抽查首页、词条、品牌档案、套餐工具。',
    '- HTTP 状态：不存在的路由返回 404，缺少尾斜线的栏目返回 308。',
    '- 品牌数据：20 个唯一 ID、年付折月一致、19 个 8 折与 1 个未确认。19 个指定推广入口与对应品牌数据一致，梯子云冲突入口未发布。',
    '- 检查对象：本地 dist HTTP 响应。'
  ];
  await writeFile('reports/http-audit.md', lines.join('\n') + '\n');
  const mapping = ['# SEO URL 与内容清单', '', '关键词为内容意图候选，搜索量与地区排名尚未取得。', '',
    '| 主词 | URL | 标题 | 来源数 | 状态 | 重复检查 |', '|---|---|---|---:|---|---|',
    ...pages.map((p) => '| ' + p.query + ' | ' + p.path + ' | ' + p.title.replaceAll('|', '／') +
      ' | ' + (p.brand?.sources?.length ?? p.sources?.length ?? 0) + ' | ' + (p.noindex ? 'noindex' : '构建验收') + ' | 主词/URL 唯一 |')];
  await writeFile('reports/content-map.md', mapping.join('\n') + '\n');
  console.log(lines.slice(2).join('\n'));
} finally {
  preview?.kill();
}
