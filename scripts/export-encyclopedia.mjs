import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { posix } from 'node:path';
import { articles, brands, byPath, category } from '../src/site.mjs';

const check = process.argv.includes('--check');
const blocks = [];
const docs = new Map();
const brandPath = (branding) => 'docs/brands/' + branding.id + '.md';
const articlePath = (article) => 'docs' + article.path.slice(0, -1) + '.md';
const markdown = (value) => String(value ?? '').replace(/[\\`*_\[\]<>|]/g, '\\$&').replace(/[\r\n]+/g, ' ');
const money = (value) => typeof value === 'number' ? '¥' + value.toFixed(2) : '待确认';
const table = (head, rows) => [head, head.map(() => '---'), ...rows].map((row) => '| ' + row.map(markdown).join(' | ') + ' |').join('\n');
const parts = (sections) => sections.flatMap((section) => ['## ' + markdown(section.title), ...section.paragraphs.map(markdown)]);
const link = (label, url) => {
  if (url.startsWith('/')) return '[‘' + markdown(label) + '’](../../../README.md)';
  try {
    const destination = new URL(url);
    if (destination.protocol === 'https:' && !destination.username && !destination.password) {
      return '[' + markdown(label) + '](<' + destination.href.replaceAll('<', '%3C').replaceAll('>', '%3E') + '>)';
    }
  } catch {
    // Keep the source name when it has no usable public URL.
  }
  return markdown(label);
};
const sources = (items) => items.map(([label, url, note]) => '- ' + link(label, url) + (note ? ' · ' + markdown(note) : '')).join('\n');

blocks.push('## 机场百科核心知识',
  '这里的「机场」指提供网络代理订阅与节点接入的服务。服务商提供套餐与订阅，客户端读取配置并连接节点。选购时可分别核对订阅权限、套餐周期、线路证据与实测条件。');
const summaries = [
  '套餐规定付款周期和可使用的权益。节点是连接配置的一项，入口地区与出口 IP 所显示的地区也可能不同。',
  '直连与中转描述连接拓扑。IEPL、IPLC 和 BGP 应按各自技术含义核对，商家线路描述需要结合套餐条款和来源。',
  '代理协议、传输层与运行内核的职责各异。订阅地址可能含可用令牌，遇到泄露应向服务方核对撤销和换链方式。',
  '年付折月等于总价除以月数。一次性包看总额度和有效期，周期套餐还要看每月重置与倍率。',
  '下载前核对项目官方来源、操作系统和版本。导入前核对订阅格式、内核兼容性与品牌提供的权限。',
  'RTT、丢包、抖动和吞吐应分别记录；比较时尽量使用同一目标、工具、网络和时段。'
];
for (const [i, item] of category.entries()) {
  blocks.push('### ' + item.title, summaries[i],
    articles.filter((article) => article.path.startsWith(item.path))
      .map((article) => '- [' + markdown(article.title) + '](' + articlePath(article) + ')').join('\n'));
}

blocks.push('## 推荐机场完整档案',
  '下表按照原资料的编辑顺序排列。价格为历史参考，折月是年付均摊。档案内附全部已归档的套餐价格、优惠状态、连接与客户端信息、历史测试证据、资料来源和关联词条。推广链接有单独标记，购买可能产生佣金；最终页面归属待核验的链接已注明。',
  ['| 品牌与完整档案 | 服务特点 | 参考年付 | 折合每月 |', '|---|---|---:|---:|',
    ...brands.map((b) => '| [' + markdown(b.displayName) + '](' + brandPath(b) + ') | ' + markdown(b.summary) + ' | ' + money(b.year) + ' | ¥' + b.yearMonthly + ' |')].join('\n'),
  '[内容与 URL 清单](reports/content-map.md) · [品牌数据核验](reports/brands-data-verification.md) · [推广入口核验](reports/brands-link-verification.md)');

for (const article of articles) {
  docs.set(articlePath(article), [
    '# ' + markdown(article.title), '[返回机场百科](../../../README.md)', markdown(article.description), ...parts(article.sections),
    '## 常见问题', ...article.faq.flatMap(([q, a]) => ['### ' + markdown(q), markdown(a)]),
    '## 参考来源', sources(article.sources), '## 相关词条',
    article.related.map((path) => byPath.get(path)).filter((page) => page?.kind === 'article')
      .map((page) => '- [' + markdown(page.title) + '](' + posix.relative(posix.dirname(articlePath(article)), articlePath(page)) + ')').join('\n')
  ]);
}
for (const b of brands) {
  const related = b.related.map((path) => byPath.get(path)).filter(Boolean);
  const entry = b.affiliate.status === 'reference-mismatch'
    ? '原入口存在品牌归属冲突，正确地址待确认。'
    : link('访问' + b.name + '（推广）', b.affiliate.url) + ' · ' +
      (b.affiliate.verified ? '目的地已核验。' : '资料提供方指定，最终页面归属待核验。') + ' 通过推广链接购买可能产生佣金。';
  docs.set(brandPath(b), [
    '# ' + markdown(b.displayName) + '机场档案', '[返回推荐机场索引](../../README.md#推荐机场完整档案)',
    markdown(b.summary) + '。资料汇编日期 ' + b.referenceDate + '。',
    ...(b.aliases.length ? ['别名：' + b.aliases.map(markdown).join('、')] : []),
    '参考月付 ' + money(b.monthly) + ' · 参考年付 ' + money(b.year) + ' · 折合每月 ¥' + b.yearMonthly + '。价格及权益以实际结算与条款为准。',
    entry, markdown(b.candidateUses), '## 套餐资料',
    table(['套餐', '额度', ...b.periods], b.planTable),
    ...(b.alternateRecords.length ? ['### 其他历史版本', table(['套餐', '旧记录价格（人民币）', '周期（月）', '记录说明'],
      b.alternateRecords.map((row) => [row.name, money(row.price), row.months ?? '待确认', row.note]))] : []),
    '## 优惠记录', markdown(b.coupon.code) + ' · ' + markdown(b.coupon.status) + '。' + markdown(b.coupon.note),
    ...parts(b.sections), '## 第三方历史测试证据',
    b.evidence.length ? b.evidence.map((row) => '- ' + [row.date, row.time, row.type, row.details].filter(Boolean).map(markdown).join(' · ') +
      (row.source ? ' · ' + link('原记录', row.source) : '')).join('\n') : '暂无可引用的历史测试结果。',
    '## 资料来源', sources(b.sources), '## 关联知识',
    related.map((page) => '- [' + markdown(page.title) + '](' + (page.kind === 'article'
      ? posix.relative('docs/brands', articlePath(page)) : '../../README.md') + ')').join('\n')
  ]);
}

const readme = (await readFile('README.md', 'utf8')).replaceAll('\r\n', '\n');
const begin = '<!-- encyclopedia-start -->';
const end = '<!-- encyclopedia-end -->';
const generated = begin + '\n\n' + blocks.join('\n\n') + '\n\n' + end;
const next = readme.includes(begin)
  ? readme.slice(0, readme.indexOf(begin)) + generated + readme.slice(readme.indexOf(end) + end.length)
  : readme.replace('## 本地运行', generated + '\n\n## 本地运行');
assert.equal(docs.size, 50);
for (const [path, content] of [['README.md', next], ...[...docs].map(([path, sections]) => [path, sections.filter(Boolean).join('\n\n') + '\n'])]) {
  if (check) assert.equal((await readFile(path, 'utf8')).replaceAll('\r\n', '\n'), content, path);
  else {
    await mkdir(posix.dirname(path), { recursive: true });
    await writeFile(path, content);
  }
}
console.log('README 和 20 个品牌档案、30 篇百科正文已' + (check ? '核对' : '生成') + '。');
