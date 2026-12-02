import { articles, brands, byPath, category, related } from './site.mjs';
import { lineQuestions } from './line-questions.mjs';

export const escape = (v) => String(v ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
export const icon = (id) => '<svg class="icon" aria-hidden="true"><use href="/assets/icons.svg#' + escape(id) + '"></use></svg>';
export const categoryLinks = () => category.map((c) => '<a href="' + c.path + '">' + icon(c.icon) + escape(c.title) + '</a>').join('');
export const menu = [['/wiki/', '知识百科'], ['/brands/', '品牌档案'], ['/research/', '价格研究'], ['/tools/', '实用工具'], ['/tools/ai-qa/', 'AI 问答']];
export const policyMenu = [['/about/', '关于本站'], ['/editorial-policy/', '编辑政策'], ['/disclosure/', '推广说明'], ['/privacy/', '隐私政策'], ['/contact/', '联系纠错']];
export const links = (items) => items.map(([path, title]) => '<a href="' + escape(path) + '">' + escape(title) + '</a>').join('');
const list = (items) => '<ul class="card-list">' + items.map((a) => '<li><a href="' + escape(a.path) + '">' + escape(a.title) + '</a></li>').join('') + '</ul>';
const external = (label, url, sponsored = false) => {
  try {
    if (/^\/(?:[a-z0-9-]+\/)+$/.test(url) && byPath.has(url)) return '<a href="' + url + '">' + escape(label) + '</a>';
    const parsed = new URL(url);
    if (parsed.protocol !== 'https:' || parsed.username || parsed.password) return escape(label);
    const attributes = sponsored ? ' class="button brand-visit" target="_blank" rel="sponsored noopener"' : ' rel="noopener"';
    return '<a href="' + escape(parsed.href) + '"' + attributes + '>' + escape(label) + '</a>';
  } catch {
    return escape(label);
  }
};
const headings = (items) => items.map((section, index) => ({ id: 'topic-' + (index + 1), label: section.title }));
const faq = (items) => '<section id="faq" class="prose faq"><h2>常见问题</h2>' +
  items.map(([q, a]) => '<details><summary>' + escape(q) + '</summary><p>' + escape(a) + '</p></details>').join('') + '</section>';
const sources = (items) => items?.length ? '<section id="sources" class="prose"><h2>参考来源</h2><ul>' +
  items.map((item) => {
    const [label, url, provenance] = Array.isArray(item) ? item : [item.title ?? item.label, item.url, item.note];
    return '<li>' + external(label, url) + (provenance ? ' <span class="muted">' + escape(provenance) + '</span>' : '') + '</li>';
  }).join('') + '</ul></section>' : '';
const prose = (sections) => '<div class="prose">' + sections.map((section, index) => '<section id="topic-' + (index + 1) + '"><h2>' + escape(section.title) +
  '</h2>' + section.paragraphs.map((p) => '<p>' + escape(p) + '</p>').join('') + '</section>').join('') + '</div>';
const sectionHeading = (title, id, href, label) => '<div class="section-heading"><h2 id="' + id + '">' + title + '</h2>' +
  (href ? '<a class="section-link" href="' + href + '">' + label + '</a>' : '') + '</div>';
const cards = (items, grid = 'definition-grid') => '<div class="' + grid + '">' + items.map((item) =>
  '<a class="card" href="' + escape(item.path) + '">' + (item.icon ? icon(item.icon) : '') +
  '<strong>' + escape(item.title) + '</strong><span>' + escape(item.description) + '</span></a>').join('') + '</div>';
const toolCards = () => cards(['/tools/annual-cost/', '/tools/traffic-estimator/', '/tools/package-compare/', '/tools/latency-reader/'].map((p, i) =>
  ({ ...byPath.get(p), icon: ['calculator', 'gauge', 'layers', 'pulse'][i] })), 'tool-grid');
const articleCards = (items) => cards(items.map((a) => ({ ...a })));
const paths = (items) => items.map((p) => byPath.get(p)).filter(Boolean);
const money = (n) => typeof n === 'number' ? '¥' + n.toFixed(2) : '未知';
const annual = (n) => typeof n === 'number' ? money(n / 12) : '未知';

export function searchForm(className = '') {
  return '<form role="search" class="' + className + '" action="/search/" method="get"><label class="sr-only" for="search-' + className +
    '">搜索百科</label><input id="search-' + className + '" name="q" type="search" placeholder="搜索术语、线路或品牌" maxlength="120" required><button type="submit">' +
    icon('search') + '<span>搜索</span></button></form>';
}

function home(page) {
  const intro = paths(['/wiki/basics/what-is-airport/', '/wiki/network/relay-direct/', '/wiki/traffic/annual-price/']);
  const highlights = paths(['/wiki/network/line-qa/', '/wiki/network/iepl-iplc/', '/wiki/diagnostics/speedtest/']);
  return '<section class="hero" aria-labelledby="page-title"><div class="hero-copy"><h1 id="page-title">' + escape(page.title) +
    '</h1><p>' + escape(page.description) + '</p>' + searchForm('hero-search') +
    '<div class="hero-links"><a href="/wiki/basics/what-is-airport/">机场是什么</a><a href="/wiki/network/latency/">节点延迟</a><a href="/tools/annual-cost/">年付折月</a></div></div>' +
    '<img class="hero-art" src="/assets/hero.svg" alt="" width="344" height="272"></section>' +
    '<section>' + sectionHeading('六大知识分类', 'categories', '/wiki/', '浏览词典') + '<div class="bento-grid">' +
    category.map((c) => '<a class="tile" href="' + c.path + '"><span class="tile-icon">' + icon(c.icon) + '</span><strong>' + escape(c.title) +
      '</strong><span>' + escape(c.description) + '</span></a>').join('') + '</div></section>' +
    '<section>' + sectionHeading('新手阅读路径', 'reading') + cards(intro, 'path-grid') + '</section>' +
    '<section>' + sectionHeading('精选术语', 'definitions') + articleCards(paths(['/wiki/basics/what-is-node/', '/wiki/basics/subscription/', '/wiki/network/bandwidth/'])) + '</section>' +
    '<section>' + sectionHeading('关联专题', 'topics') + articleCards(highlights) + '</section>' +
    '<section>' + sectionHeading('价格与流量研究工具', 'tools', '/tools/', '全部工具') + toolCards() + '</section>' +
    '<section>' + sectionHeading('品牌档案', 'brands', '/brands/', '查看全部档案') +
    '<p>先看各家套餐额度、年付成本和线路资料。价格为历史参考，完整套餐、优惠条件和来源见各档案。</p>' +
    '<div class="brand-feature-grid">' + brands.slice(0, 6).map(brandFeature).join('') + '</div></section>' +
    '<section>' + sectionHeading('首批知识文章', 'recent', '/wiki/', '全部文章') + articleCards(articles.slice(-3)) + '</section>' +
    '<section>' + sectionHeading('测试证据方法', 'evidence') + '<p>比较结果前核对目标、运营商、设备、网络方式和采样时段。环境未知的记录只作历史参考。</p>' +
    '<a href="/research/">了解数据研究方法</a></section>' +
    '<section>' + sectionHeading('来源与编辑政策', 'editorial') + '<p>优先引用标准和项目文档。涉及套餐价格、推广关系及服务政策时注明证据来源与适用范围。</p><a href="/editorial-policy/">阅读编辑政策</a></section>' +
    faq([['这里的机场指什么？', '指提供网络代理订阅和节点接入资料的服务。这个词典解释其概念、计量、软件和连接问题。'],
      ['折月价可以按月支付吗？', '折月价把总价摊到对应月数，用来比较预算。支付方式由实际套餐条款决定。'],
      ['档案中的测试记录可以比较排名吗？', '只有目标、环境和测量条件足够一致的样本才适合比较。站内品牌按资料编辑顺序展示。']]);
}

function brandCards(items) {
  return '<div class="brand-grid">' + items.map((b) => '<a class="card brand-card" data-price="' + (b.year ?? '') + '" data-order="' + b.position +
    '" href="/brands/' + escape(b.id) + '/"><span class="tile-icon">' + icon('brand') + '</span><strong>' + escape(b.name) + '</strong><span>参考年付 ' +
    money(b.year) + ' · 折月 ' + annual(b.year) + '</span></a>').join('') + '</div>';
}

function brandFeature(brand) {
  const annualPlan = brand.plans.find((plan) => plan.kind === 'periodic' && plan.months === 12 &&
    plan.currency === 'CNY' && plan.price === brand.year && !plan.priceIsFrom);
  const allowance = annualPlan && !annualPlan.allowanceConflict && !annualPlan.allowanceIsFrom
    ? annualPlan.allowanceLabel : '';
  const line = brand.sections.flatMap((section) => section.paragraphs).find((paragraph) => paragraph.startsWith('线路：'))
    ?.replace(/^线路：|（品牌说明\/第三方记录，非独立线路验证）。$/g, '');
  const path = '/brands/' + escape(brand.id) + '/';
  const entry = brandEntry(brand);
  return '<article class="card brand-feature"><div class="brand-feature-heading"><span class="tile-icon">' + icon('brand') +
    '</span><h3><a href="' + path + '">' + escape(brand.name) + '</a></h3></div>' +
    '<p>' + escape(brand.summary) + '</p><dl>' +
    (annualPlan ? '<div><dt>参考年包</dt><dd>' + escape(annualPlan.name) + (allowance ? ' · ' + escape(allowance) : '') + '</dd></div>' : '') +
    '<div><dt>参考年付</dt><dd>' + money(brand.year) + ' <span>折月 ' + annual(brand.year) + '</span></dd></div>' +
    (line ? '<div><dt>历史线路</dt><dd>' + escape(line) + '</dd></div>' : '') + '</dl>' +
    '<div class="actions brand-feature-actions">' +
    (entry ? external('访问' + brand.name + '（推广）', entry.url, true) : '') +
    '<a href="' + path + '" aria-label="查看' + escape(brand.name) + '完整档案">查看完整档案</a></div></article>';
}

const planRows = () => brands.flatMap((b) => b.plans.map((p) => ({ ...p, brand: b })));
function planTable(rows, compare = false) {
  if (!rows.length) return '<p>这类套餐的可引用价格资料暂缺。</p>';
  return '<div class="table-wrap" tabindex="0" aria-label="套餐数据可横向滚动"><table><thead><tr>' +
    (compare ? '<th scope="col">品牌</th>' : '') + '<th scope="col">套餐</th><th scope="col">参考总价</th><th scope="col">周期</th><th scope="col">计量额度</th><th scope="col">来源口径</th></tr></thead><tbody>' +
    rows.map((p) => '<tr data-plan data-period="' + (p.months ?? '') + '" data-price="' + (p.price ?? '') + '" data-gb="' +
      (p.allowanceConflict || p.allowanceIsFrom ? '' : p.gb ?? '') + '" data-currency="' + escape(p.currency ?? '') + '" data-price-from="' + String(!!p.priceIsFrom) +
      '" data-kind="' + escape(p.kind) + '">' + (compare ? '<td><a href="/brands/' + escape(p.brand.id) + '/">' + escape(p.brand.name) + '</a></td>' : '') +
      '<th scope="row">' + escape(p.name) + '</th><td>' +
      escape(p.priceLabel ? (p.currency === 'CNY' && /^\d/.test(p.priceLabel) ? '¥' : '') + p.priceLabel : (p.currency && p.currency !== 'CNY' ? p.currency + ' ' + (p.price ?? '未知') : money(p.price))) +
      '</td><td>' + (p.kind === 'quota' ? '按量包' : p.months ? p.months + ' 个月' : '待核对') + '</td><td>' +
      escape(p.allowanceLabel || (p.gb == null ? '未知' : p.gb + ' GB' + (p.kind === 'periodic' ? '/月' : '总量'))) +
      '</td><td>' + escape(p.note || '资料库历史参考') + '</td></tr>').join('') + '</tbody></table></div>';
}

function brandEntry(brand) {
  return brand.affiliate?.status === 'reference-mismatch' ? null : brand.affiliate;
}

function brandAccess(brand) {
  const entry = brandEntry(brand);
  const access = entry
    ? '<div class="actions">' + external(entry.verified ? '访问' + brand.name + '官网（推广）' : '访问' + brand.name + '（推广入口）', entry.url, true) +
      '<a href="/disclosure/">推广关系说明</a></div><p>通过推广链接购买可能为本站带来佣金。' +
      (entry.verified ? '' : '该地址由资料提供方指定，最终页面归属待核验。') + '</p>'
    : '<p>资料中的入口与品牌归属有冲突，正确地址待确认。</p>';
  return '<section id="brand-access" class="brand-overview"><h2>品牌简介与访问入口</h2>' +
    (brand.summary ? '<p><strong>' + escape(brand.displayName ?? brand.name) + '</strong> · ' + escape(brand.summary) + '</p>' : '') +
    (brand.aliases?.length ? '<p>也可按 ' + brand.aliases.map(escape).join('、') + ' 查阅。</p>' : '') +
    access + '</section>';
}

function brandDetail(page) {
  const b = page.brand;
  const coupon = b.coupon ?? {};
  const evidence = Array.isArray(b.evidence) ? b.evidence : [];
  return '<p class="notice">品牌参考档案。套餐与条款以服务方当时公布的资料和实际结算为准。' +
    (b.referenceDate ? '资料汇编日期：<time datetime="' + escape(b.referenceDate) + '">' + escape(b.referenceDate) + '</time>。' : '') + '</p>' +
    brandAccess(b) + '<div class="definition-grid">' +
    '<div class="card"><strong>参考年付</strong><span>' + money(b.year) + '</span></div>' +
    '<div class="card"><strong>折合每月</strong><span>' + annual(b.year) + '</span></div>' +
    '<div class="card"><strong>优惠核验</strong><span>' + escape(coupon.discount == null ? '折扣待确认' : '资料提供方确认 ' + (coupon.discount * 10) + ' 折') + '</span></div></div>' +
    (b.candidateUses ? '<p>' + escape(b.candidateUses) + '</p>' : '') +
    '<section id="plans"><h2>历史套餐记录</h2><p>按周期与总量阅读；以下为资料中可引用的记录，版本差异保留在说明里。</p>' + planTable(b.plans) +
    (b.annualAlternatives?.length ? '<ul>' + b.annualAlternatives.map((value) => '<li>' + escape(value.name) + '：' +
      money(value.price) + '，折月 ' + annual(value.price) + '。' + escape(value.note) + '</li>').join('') + '</ul>' : '') + '</section>' +
    '<section id="discount" class="prose"><h2>优惠与购买前核对</h2><p>' +
    (coupon.code ? '<code>' + escape(coupon.code) + '</code> · ' : '') + escape(coupon.note ?? '适用范围待确认。') +
    '</p><a href="#brand-access">查看品牌访问入口</a></section>' + prose(b.sections ?? []) +
    '<section id="evidence" class="prose"><h2>测试证据记录</h2>' + (evidence.length ?
      '<p>以下为第三方历史资料。缺失字段代表未知，单样本只描述当时条件。</p><div class="table-wrap" tabindex="0" aria-label="证据数据可横向滚动"><table><thead><tr><th scope="col">日期／性质</th><th scope="col">观测条件与数据</th><th scope="col">来源</th></tr></thead><tbody>' +
      evidence.map((row) => '<tr><th scope="row">' + escape([row.date, row.time, row.type].filter(Boolean).join(' · ') || '未知') +
        '</th><td>' + escape(row.details || '未知') + '</td><td>' + (row.source ? external('第三方记录', row.source) : '来源待核对') +
        '</td></tr>').join('') + '</tbody></table></div>' : '<p>资料库暂无可引用的测试记录。设备、运营商、测试目标与结果均待核实。</p>') + '</section>' +
    sources(b.sources);
}

function prices() {
  const values = brands.map((b) => b.year).filter(Number.isFinite).sort((a, b) => a - b);
  const low = values[0];
  const high = values.at(-1);
  const middle = Math.floor(values.length / 2);
  const median = values.length % 2 ? values[middle] : (values[middle - 1] + values[middle]) / 2;
  return '<div class="prose"><p>统计口径为资料库列出的人民币参考年付。折月计算为年付总价除以 12，保留两位小数。折月金额不代表支持月付；以下价格不用于实时结算。</p><p>比较时先核对流量重置周期、倍率、可用线路和续费规则。多版本记录见各品牌档案，默认顺序来自资料库。</p></div>' +
    '<div class="definition-grid"><div class="card"><strong>有参考年付的样本</strong><span>' + values.length + ' 家</span></div>' +
    '<div class="card"><strong>参考年付范围</strong><span>' + money(low) + '–' + money(high) + '</span></div>' +
    '<div class="card"><strong>参考年付中位数</strong><span>' + money(median) + '</span></div></div>' +
    '<p>按每家档案选定的一条年付记录排序后计算中位数。这个样本描述已收录档案，样本之间的套餐权益可能不同。</p>' +
    '<div class="table-wrap" tabindex="0" aria-label="价格表可横向滚动"><table><thead><tr><th scope="col">品牌档案</th><th scope="col">参考年付总价</th><th scope="col">折合每月</th><th scope="col">优惠</th></tr></thead><tbody>' +
    brands.map((b) => '<tr><th scope="row"><a href="/brands/' + b.id + '/">' + escape(b.name) + '</a></th><td>' + money(b.year) + '</td><td>' +
      annual(b.year) + '</td><td>' + escape(b.coupon?.discount == null ? '折扣待核验' : '资料提供方确认 8 折，适用范围见档案') + '</td></tr>').join('') +
    '</tbody></table></div><p>要对照套餐流量和合同周期，请使用 <a href="/tools/package-compare/">同周期套餐比较</a>。</p>';
}

const clientSources = [
  ['sing-box 项目手册', 'https://sing-box.sagernet.org/', '查看配置参考、变更记录和平台提示。核对 GUI 所用的内核版本与文档分支。'],
  ['Mihomo 项目仓库', 'https://github.com/MetaCubeX/mihomo', '核对发布仓库和版本变更。核心程序与第三方界面应用分别核验。'],
  ['Xray-core 项目仓库', 'https://github.com/XTLS/Xray-core', '查看维护组织、发布说明和依赖要求。核对具体协议功能由哪一版支持。'],
  ['v2rayN 项目仓库', 'https://github.com/2dust/v2rayN', '根据 Release 中的平台和架构说明选择对应版本。使用项目公布的摘要或签名时，同时校验验证工具来源。']
];
const policy = {
  '/about/': [
    ['内容范围', ['机场百科聚焦网络代理订阅相关术语、线路、计量、客户端与故障诊断。首页把术语、品牌资料与计算工具连接起来，便于从一个问题沿相关词条继续阅读。']],
    ['资料与运营信息', ['品牌档案整理用户提供的资料汇编与可引用来源。站点运营主体及作者署名等待确认，页面使用站名标识编辑归属。']]
  ],
  '/editorial-policy/': [
    ['知识文章如何核验', ['优先使用标准、官方项目文档和发布记录。遇到协议、传输、软件或商业服务概念混用时，说明各层的边界。示意和算例写明假设及复算方法。']],
    ['价格与推广信息', ['保留套餐价格的周期、币种、额度和适用条件。不同版本并列记录，以实际结算为准。价格与线路信息来自哪个层级，在档案中分别标记。']],
    ['网络测试证据', ['记录时区、运营商、接入方式、工具、目标、协议和样本数量。原图只有取得授权并完成脱敏时才公开。条件缺失时仅作历史参考。']],
    ['如何处理纠错', ['勘误时优先保留准确的原始来源地址与实质更新时间。涉及订阅、凭证、用户身份的材料请先遮盖。']]
  ],
  '/disclosure/': [
    ['商业关系', ['品牌资料页展示资料提供方指定的推广入口，并注明目的地核验状态。通过推广链接购买可能产生佣金。运营方与各品牌的具体关系等待确认。']],
    ['编辑顺序', ['品牌目录采用资料库编辑顺序，价格排序可单独切换。当前档案以历史资料和公开来源为依据，性能未知项标注待核实。']]
  ],
  '/privacy/': [
    ['搜索和工具', ['站内搜索读取静态索引，在浏览器中匹配关键词。首页搜索通过查询参数传递，网址可能进入浏览器历史和部署方请求日志，避免输入真实订阅链接、令牌和个人数据。计算器输入仅在当前页面处理。']],
    ['服务器与第三方', ['站点代码没有登录、表单收集或第三方统计。部署商可能记录访问日志，运营方确认托管商及其保留政策后更新。外部链接由目标站点适用的隐私政策管理。']]
  ],
  '/contact/': [
    ['联系方式状态', ['公开纠错邮箱或工单渠道待运营方确认。']],
    ['准备更正材料', ['请准备页面 URL、需要更正的字段、可复核的公开来源与观察日期。图片请先遮盖 IP、订阅 URL、账户、令牌和二维码。']]
  ]
};

export function toc(page) {
  if (page.kind === 'home') return [['categories', '六大知识分类'], ['reading', '新手阅读路径'], ['definitions', '精选术语'], ['topics', '关联专题'], ['tools', '价格与流量研究'], ['brands', '品牌档案'], ['evidence', '测试证据'], ['faq', '常见问题']].map(([id, label]) => ({ id, label }));
  if (page.kind === 'article') return [...headings(page.sections), ...(page.faq?.length ? [{ id: 'faq', label: '常见问题' }] : []), { id: 'sources', label: '参考来源' }];
  if (page.kind === 'brand') return [{ id: 'brand-access', label: '品牌简介与访问入口' }, { id: 'plans', label: '历史套餐记录' }, { id: 'discount', label: '优惠与购买前核对' }, ...headings(page.brand.sections ?? [])];
  if (page.kind === 'policy') return headings(policy[page.path].map(([title]) => ({ title })));
  return [];
}

const field = (title, name, { step = 'any', min = '0', max = '', required = true } = {}) =>
  '<label>' + title + '<input name="' + name + '" type="number" inputmode="decimal" min="' + min + '" step="' + step +
  '"' + (max ? ' max="' + max + '"' : '') + (required ? ' required' : '') + '></label>';
const select = (title, name, choices) => '<label>' + title + '<select name="' + name + '">' +
  choices.map(([value, label]) => '<option value="' + value + '">' + label + '</option>').join('') + '</select></label>';
const toolForm = (kind, form, submit = '计算') => '<div class="tool-card"><form class="tool-form" data-tool="' + kind + '">' + form +
  '<button type="submit">' + submit + '</button><output class="tool-output" aria-live="polite"></output></form></div><noscript><p>启用 JavaScript 可交互计算。下方保留公式和算例。</p></noscript>';

function tool(page) {
  if (page.kind === 'annual') return toolForm('annual', field('总价（元）', 'total') + field('月数', 'months', { step: '1', min: '1' }) +
    '<label class="checkbox"><input type="checkbox" name="useDiscount"> 按已确认的折扣估算</label>' +
    '<fieldset data-discount hidden disabled><legend>折扣选项</legend>' + field('支付比例（%，例如 8 折输入 80）', 'discount', { max: '100' }) + '</fieldset>') +
    prose([{ title: '计算方法', paragraphs: ['总价除以月数就是折月价。年付 99 元，99 ÷ 12 = 8.25 元/月；这笔交易仍需要支付 99 元。如果确认优惠适用且还未计入总价，99 × 80% = 79.20 元，对应每月 6.60 元。'] },
      { title: '使用范围', paragraphs: ['折月价帮助把不同付款周期放进预算对比；支付、续订、退款和优惠叠加以套餐规则为准。'] }]);
  if (page.kind === 'traffic') return toolForm('traffic', field('平均速率', 'rate') +
    select('速率单位', 'rateUnit', [['Mbps', 'Mbps'], ['Kbps', 'Kbps'], ['Gbps', 'Gbps'], ['MB/s', 'MB/s']]) + field('持续时长', 'duration') +
    select('时间单位', 'timeUnit', [['h', '小时'], ['min', '分钟'], ['s', '秒']])) +
    prose([{ title: '换算公式', paragraphs: ['十进制 GB = Mbps × 3600 × 小时 ÷ 8000。平均 8 Mbps 持续 1 小时，对应 3.60 GB，约 3.35 GiB。1 GiB 是 1,073,741,824 字节。'] },
      { title: '估算边界', paragraphs: ['输入实际平均传输速率、持续时间与正确单位。公式忽略协议开销、重传、流量倍率和暂停时段。'] }]);
  if (page.kind === 'latency') return toolForm('latency', field('RTT（毫秒）', 'rtt') + field('抖动（毫秒）', 'jitter', { required: false }) +
    field('丢包（%）', 'loss', { max: '100', required: false }) + '<label>测量条件<input type="text" name="context" maxlength="160" placeholder="例：Wi-Fi、TCP 探测、30 次"></label>', '解读结果') +
    prose([{ title: '三个指标分别表示什么', paragraphs: ['RTT 是一次往返时间。抖动说明多次时延变化的程度，需说明采用的统计方法。丢包率描述观测中未收到的响应比例。'] },
      { title: '怎样复测', paragraphs: ['记录目标、接入网络、协议、工具和样本数。尽量只改变一个变量，分别保存对照组。RTT 无法推导下载带宽。'] }]);
  return '<div class="tool-card"><form class="tool-form" data-compare>' + select('套餐周期', 'period', [['', '全部周期'], ...[...new Set(planRows().map((p) => p.months).filter(Boolean))].sort((a,b) => a - b).map((n) => [String(n), n + ' 个月'])]) +
    field('最低每月额度（GB）', 'minGB', { required: false }) + field('最高总价（人民币）', 'maxPrice', { required: false }) +
    '<button type="submit">筛选</button><button type="reset">清除筛选</button><output class="tool-output" aria-live="polite"></output></form></div>' +
    '<section><h2>周期套餐</h2><p>价格限制仅匹配可确定的人民币总价；额度限制仅匹配资料可确认的每月 GB。</p>' + planTable(planRows().filter((p) => p.kind === 'periodic'), true) +
    '</section><section><h2>一次性流量包</h2><p>总量包单列，不参与月额度筛选。查看档案核对总量包有效期。</p>' +
    planTable(planRows().filter((p) => p.kind === 'quota'), true) + '</section>';
}

export function content(page) {
  switch (page.kind) {
    case 'home': return home(page);
    case 'wiki': return category.map((c) => '<section id="' + c.id + '">' + sectionHeading(c.title, c.id + '-title', c.path, '查看分类') + '<p>' +
      escape(c.description) + '</p>' + list(articles.filter((a) => a.path.startsWith(c.path))) + '</section>').join('');
    case 'category': return '<section><h2>本类词条</h2>' + articleCards(articles.filter((a) => a.path.startsWith(page.path)).concat(page.id === 'network' ? paths(['/wiki/network/line-qa/']) : [])) +
      '</section><section><h2>继续浏览</h2>' + cards(category.filter((c) => c.id !== page.id)) + '</section>';
    case 'article': return '<article>' + prose(page.sections) + (page.faq?.length ? faq(page.faq) : '') + sources(page.sources) +
      '<section id="related"><h2>相关词条</h2><p>沿本分类或文中相关概念，继续核对背景、测量口径和使用条件。</p>' +
      list(related(page)) + '</section></article>';
    case 'brand': return '<article>' + brandDetail(page) + '<section><h2>相关知识</h2><p>通过计费、订阅安全和套餐工具复核本档案列出的条件。</p>' + list(related(page)) + '</section></article>';
    case 'brands': return '<p>默认顺序来自原资料库，前 12 家采用指定编辑位。参考价排序只看档案的选定年付记录。</p><label class="inline-control">排序 <select data-brand-sort><option value="editorial">编辑顺序</option><option value="price">参考年付从低到高</option></select></label>' + brandCards(brands);
    case 'research': return prose([
      { title: '价格的归一口径', paragraphs: ['年度总价和月均成本同时展示。按周期重置的额度与一次性总量分栏比较。无法确认的额度、月数及优惠范围保持未知。', '例如，99 元年付折月为 8.25 元。如果 8 折确认适用且尚未计入标价，实际支付才可能按 79.20 元计算。实际权益同时受套餐周期、流量结转和价税规则影响。'] },
      { title: '历史记录与真实性', paragraphs: ['价格或额度存在多个版本时，在对应档案保留冲突。线路名称来自资料记录时按品牌披露理解。无匹配原图和完整测试条件的记录仅作历史资料。'] },
      { title: '证据分级与可比性', paragraphs: ['厂商或用户标注的记录能说明其在当时披露了什么。由站点测量的数据需要授权原图、可复跑条件和样本。比较时至少同步目标、工具、时区、地区和接入方式。'] }
    ]) + cards(paths(['/research/prices/', '/tools/package-compare/', '/editorial-policy/']));
    case 'prices': return prices();
    case 'clients': return '<div class="prose"><p>通过项目仓库与官方文档确认维护者、发布时间、平台与签名。软件下载前先确认架构与分发许可。</p>' +
      clientSources.map(([title, url, description]) => '<section><h2>' + external(title, url) + '</h2><p>' + escape(description) + '</p></section>').join('') +
      '</div>' + cards(paths(['/wiki/clients/', '/wiki/protocols/sing-box-mihomo/']));
    case 'tools': return toolCards() + prose([{ title: '选对计算口径', paragraphs: ['年度付款和按月出账是两个不同概念。流量工具使用理论速率，套餐工具读取参考记录，延迟工具解释你输入的观测条件。'] }]);
    case 'annual': case 'traffic': case 'compare': case 'latency': return tool(page);
    case 'ai-qa': return '<section class="tool-card"><h2>输入你的问题</h2><p>本地问答按关键词匹配本站已整理的答案和资料。提问在浏览器中处理，请勿粘贴订阅链接。</p>' +
      '<form data-ask><label>你的问题<input name="question" required maxlength="180" placeholder="例如：为什么晚高峰会变慢？"></label><button type="submit">查找答案</button></form>' +
      '<div class="actions" data-question-examples><button type="button" class="secondary">IEPL 和 IPLC 有什么区别？</button>' +
      '<button type="button" class="secondary">如何验证全程专线？</button><button type="button" class="secondary">怎么看 p95 延迟？</button></div>' +
      '<p data-ask-status role="status"></p><div class="prose" data-ask-answer></div></section>' +
      '<section><h2>浏览问卷与答案</h2><p><a href="/wiki/network/line-qa/">机场专线深度问答与选购问卷</a></p></section>';
    case 'line-qa': return '<section class="prose"><h2>专线验收问卷与参考答案</h2><p>先带着自己的套餐和使用条件做判断，再展开答案。建议记下接入运营商、目标地址、时段和套餐版本。</p>' +
      lineQuestions.map(([id, question, , answer, path]) => '<details id="' + id + '"><summary>' + escape(question) + '</summary><p>' + escape(answer) +
        '</p><p><a href="' + path + '">查看关联词条</a></p></details>').join('') + '</section>' +
      '<section class="prose"><h2>情景练习</h2><details><summary>套餐称 1 Gbps，晚高峰连接失败 3 次。先问带宽还是先记失败？</summary><p>两项都记。先核实 1 Gbps 的交付范围，再记录失败次数和总样本数，另测成功连接的实际吞吐。</p></details>' +
      '<details><summary>两次测速分别用不同运营商和节点，能按数值给专线排名吗？</summary><p>先固定目标、设备和测速方式，再对同套餐做换接入网络实验。原记录保留为各自条件下的观测。</p></details>' +
      '<details><summary>两个年付套餐的月额相同，其中一个常用节点按 2 倍计费，怎么比较？</summary><p>先核对倍率适用范围。若用量都在 2 倍节点上，同等配额可覆盖的实际传输量约减半，再比较总价、续费与其他权益。</p></details></section>' +
      sources([['MEF 7.4 以太网服务属性', 'https://www.mef.net/wp-content/uploads/2020/12/MEF-7.4.pdf'],
        ['RFC 2681 往返延迟', 'https://www.rfc-editor.org/rfc/rfc2681.html'], ['RFC 6349 TCP 吞吐测试框架', 'https://www.rfc-editor.org/rfc/rfc6349.html']]) +
      '<p><a href="/tools/ai-qa/">还有问题？试试机场百科 AI 问答</a></p>';
    case 'search': return '<div class="search-tools"><form role="search" data-site-search><label>关键词<input name="q" type="search" maxlength="120" placeholder="例如 订阅安全"></label>' +
      select('查阅范围', 'group', [['', '全部分类'], ...category.map((c) => [c.id, c.title]), ['brands', '品牌档案'], ['site', '站点与工具']]) +
      '<button type="submit">搜索</button></form></div><p data-search-status aria-live="polite">可以输入术语或选择一个分类。</p><ul class="search-results card-list" data-search-results></ul>' +
      '<noscript><p>搜索需要 JavaScript。也可以直接浏览 <a href="/wiki/">知识词典</a> 或 <a href="/brands/">品牌档案</a>。</p></noscript>';
    case 'policy': return prose(policy[page.path].map(([title, paragraphs]) => ({ title, paragraphs }))) + (page.path === '/editorial-policy/' ? '<p>参见 <a href="/contact/">联系与纠错</a>。</p>' : '');
    default: return cards(paths(['/wiki/', '/brands/', '/search/']));
  }
}
