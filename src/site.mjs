import { articles } from './wiki-content.mjs';
import { brands } from './brands-data.mjs';

export const origin = 'https://jichang-baike.blog';
export const siteName = '机场百科博客';
export const category = [
  ['basics', '机场基础知识', 'book', '认识机场、节点、订阅与套餐，从定义入门。'],
  ['network', '线路与节点', 'network', '理解线路、传输路径、延迟和下载速度。'],
  ['protocols', '协议与安全', 'shield', '区分网络代理协议、软件内核和订阅安全边界。'],
  ['traffic', '流量与价格', 'gauge', '读懂计量单位、流量重置、倍率及折月成本。'],
  ['clients', '客户端知识', 'device', '核对软件来源、平台兼容性与配置权限。'],
  ['diagnostics', '网络故障诊断', 'pulse', '分辨连接故障、测速差异与样本局限。']
].map(([id, title, icon, description]) => ({ id, title, icon, description, path: '/wiki/' + id + '/' }));

const fixed = [
  ['/', '机场百科｜机场知识、节点线路、订阅套餐与品牌档案', '从第一条订阅链接读起，弄懂节点线路、代理协议和客户端。查阅有来源的机场品牌档案，比较流量与年付套餐，了解测速结果和常见连接故障。', '机场百科', 'home'],
  ['/wiki/', '机场术语词典', '按六个知识领域查阅网络代理词条，理解原理、计量、公示套餐和常见故障。', '机场术语词典', 'wiki'],
  ['/brands/', '机场品牌资料库', '按编辑顺序查阅品牌档案。筛选历史参考年付记录，区分公开资料、优惠核验和待核对项。', '机场品牌资料库', 'brands'],
  ['/research/', '机场价格与数据研究', '了解网络服务价格资料的采集口径、版本冲突、测试证据与比较限制。', '机场价格与数据研究', 'research'],
  ['/research/prices/', '机场套餐价格研究', '对照参考年付、折月金额、优惠核验与价格版本，了解影响套餐比较的条件。', '机场套餐价格研究', 'prices'],
  ['/clients/', '客户端官方来源目录', '查看网络代理软件原项目的文档或发布页，核对软件来源、平台、版本和签名。', '客户端官方来源目录', 'clients'],
  ['/tools/', '机场网络计算工具', '计算年付折月成本和传输量，比较同周期套餐，解读延迟、抖动与丢包。', '机场网络计算工具', 'tools'],
  ['/tools/annual-cost/', '年付折月计算器', '输入总价、月数和可选折扣，计算实际支出和每月均摊；查看 99 元年付的算例。', '年付折月计算器', 'annual'],
  ['/tools/traffic-estimator/', '流量估算器', '按平均传输速率和时长估算理论 GB/GiB，支持不同速率和时间单位。', '流量估算器', 'traffic'],
  ['/tools/package-compare/', '机场套餐比较工具', '按同周期筛选参考套餐，单列一次性流量包，区分月额度和总价。', '机场套餐比较工具', 'compare'],
  ['/tools/latency-reader/', '延迟测试结果解读', '填写 RTT、抖动、丢包和测试条件，理解网络样本的含义与局限。', '延迟测试结果解读', 'latency'],
  ['/tools/ai-qa/', '机场百科 AI 问答', '按自然语言提问，查找机场专线、节点、套餐和客户端的站内答案与资料来源。', '机场百科AI问答', 'ai-qa'],
  ['/wiki/network/line-qa/', '机场专线深度问答与选购问卷', '从 IEPL、IPLC、BGP 到线路验收、带宽、SLA 和流量倍率，附逐题答案及判断练习。', '机场专线深度问答', 'line-qa'],
  ['/search/', '站内搜索', '搜索机场品牌、别名、术语，或按知识分类筛选。', '站内搜索', 'search'],
  ['/about/', '关于机场百科', '机场百科的内容范围、知识结构和运营信息。', '关于机场百科', 'policy'],
  ['/editorial-policy/', '编辑与核验政策', '了解文章来源、价格资料核对、网络测试环境记录与更正方法。', '机场百科编辑政策', 'policy'],
  ['/disclosure/', '推广关系说明', '了解品牌资料、推广佣金、编辑排序和关系披露。', '机场百科推广说明', 'policy'],
  ['/privacy/', '隐私政策', '了解静态博客的站内搜索、计算输入、外链和服务器日志。', '机场百科隐私政策', 'policy'],
  ['/contact/', '联系与纠错', '查看正式联系渠道状态，以及提交更正时建议提供的资料。', '机场百科联系与纠错', 'policy']
].map(([path, title, description, query, kind]) => ({ path, title, description, query, kind, noindex: ['/search/', '/contact/'].includes(path) }));

export const pages = [
  ...fixed,
  ...category.map((c) => ({ ...c, query: c.title, kind: 'category' })),
  ...articles.map((a) => ({ ...a, kind: 'article', category: category.find((c) => a.path.startsWith(c.path)) })),
  ...brands.map((b) => ({
    path: '/brands/' + b.id + '/',
    title: b.name + '机场资料｜参考套餐、线路与来源',
    description: '查阅' + b.name + '的参考价格、套餐口径、优惠状态和证据限制，了解购买前需要核对的条件。',
    query: b.name + '机场资料',
    kind: 'brand',
    aliases: b.aliases,
    noindex: b.indexable === false,
    brand: b
  }))
];
export const byPath = new Map(pages.map((page) => [page.path, page]));
if (byPath.size !== pages.length) throw new Error('重复页面 URL');

export const notFound = {
  path: '/404/', kind: 'missing', title: '找不到这个页面',
  description: '通过词典、品牌资料或站内搜索继续浏览机场百科。', noindex: true
};

export function breadcrumbs(page) {
  if (page.path === '/') return [];
  const slugs = page.path.split('/').filter(Boolean);
  const parents = slugs.map((_, i) => '/' + slugs.slice(0, i + 1).join('/') + '/');
  return [pages[0], ...parents.map((path) => byPath.get(path)).filter(Boolean)];
}

export function related(page) {
  const ids = new Set(page.related ?? []);
  if (page.kind === 'article') {
    for (const item of articles) {
      if (item.related?.includes(page.path)) ids.add(item.path);
    }
    for (const item of articles) {
      if (item.path.startsWith(page.category.path)) ids.add(item.path);
    }
  }
  if (page.kind === 'brand') {
    ids.add('/research/prices/');
    ids.add('/wiki/basics/subscription-plan/');
    ids.add('/wiki/protocols/subscription-security/');
    ids.add('/tools/package-compare/');
  }
  ids.delete(page.path);
  return [...ids].map((path) => byPath.get(path)).filter((item) => item !== undefined).slice(0, 8);
}

export function searchIndex(renderContent) {
  return pages.filter((page) => !['search', 'missing'].includes(page.kind)).map((page) => ({
    title: page.kind === 'brand' ? page.brand.name : page.title,
    path: page.path,
    description: page.description,
    terms: [page.query, ...(page.aliases ?? []), page.brand?.displayName, ...(page.sections ?? []).map((section) => section.title)].filter(Boolean),
    body: renderContent(page).replace(/<[^>]+>/g, '\n')
      .replace(/&(?:amp|lt|gt|quot|#39);/g, (entity) => ({
        '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'"
      })[entity]).replace(/\n{2,}/g, '\n').trim(),
    group: page.category?.id ?? (page.kind === 'line-qa' ? 'network' : page.kind === 'category' ? page.id : page.kind === 'brand' ? 'brands' : 'site')
  }));
}

export { articles, brands };
