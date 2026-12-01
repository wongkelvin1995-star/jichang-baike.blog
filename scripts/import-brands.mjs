import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { editorial, specificRelated } from './brands-editorial.mjs';

const dataPath = new URL('../src/brands-data.mjs', import.meta.url);
const reportPath = new URL('../reports/brands-data-verification.md', import.meta.url);
const sourcePath = process.argv[2];
const verifyOnly = process.argv[3] === '--check';
if (!sourcePath || (process.argv[3] && !verifyOnly)) {
  throw new Error('用法：node scripts/import-brands.mjs <品牌资料 Markdown 路径> [--check]');
}

const text = (await readFile(sourcePath, 'utf8')).replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
const [index, ...chapters] = text.split(/^# (?=.+｜核心资料\s*$)/m);
const indexRows = index.split('\n').filter((line) => /^\|\s*\d{2}\s*\|/.test(line));
assert.equal(chapters.length, 20, '合并档案应有 20 个品牌章节');
assert.equal(indexRows.length, 20, '合并档案索引应有 20 行');

const splitRow = (line) => line.trim().slice(1, -1).split('|').map((cell) => cell.trim());
const bulletItems = (section) => section.split('\n').filter((line) => line.startsWith('- ')).map((line) => line.slice(2));
const moneyFrom = (value) => Number(value.match(/¥(\d+(?:\.\d+)?)/)?.[1]);
const plainUrl = /https:\/\/[^\s（）)；。，]+/;
const periodMonths = { 月付: 1, 季付: 3, 半年: 6, 年付: 12, 两年: 24, 三年: 36, 一次性: null };

function assertHttps(url) {
  const parsed = new URL(url);
  assert(parsed.protocol === 'https:' && !parsed.username && !parsed.password, '只接受无用户名或密码的 HTTPS 资料链接');
  return url;
}

function asGb(value) {
  const match = value.match(/(\d+(?:\.\d+)?)\s*(GB|TB)/i);
  return match ? Number(match[1]) * (match[2].toUpperCase() === 'TB' ? 1000 : 1) : null;
}

function parsePlanTable(section) {
  const [head, separator, ...rows] = section.split('\n').filter((line) => line.startsWith('|'));
  assert.match(separator, /^\|[\s:|-]+\|$/);
  const periods = splitRow(head).slice(2).map((label) => label.replace(/（元）$/, ''));
  assert.equal(periods[0], '月付');
  assert.equal(periods.at(-1), '一次性');
  assert(periods.every((name) => Object.hasOwn(periodMonths, name)));
  const planTable = rows.map(splitRow);
  const plans = [];
  for (const [name, allowanceLabel, ...priceCells] of planTable) {
    assert.equal(priceCells.length, periods.length, name);
    const gb = asGb(allowanceLabel);
    const allowanceConflict = /另有/.test(allowanceLabel);
    const allowanceIsFrom = allowanceLabel.includes('起');
    for (const [index, priceLabel] of priceCells.entries()) {
      if (priceLabel === '—') continue;
      assert.match(priceLabel, /^\d+(?:\.\d+)?\+?$/, name);
      const months = periodMonths[periods[index]];
      const kind = months === null ? 'quota' : 'periodic';
      assert.equal(allowanceLabel.includes('总量'), kind === 'quota', name);
      const priceIsFrom = priceLabel.endsWith('+');
      plans.push({
        name, price: Number.parseFloat(priceLabel), currency: 'CNY', months, gb, kind,
        allowanceLabel, priceLabel, allowanceConflict, allowanceIsFrom, priceIsFrom,
        note: [priceIsFrom && '历史起价', allowanceConflict && '额度有不同记录', allowanceIsFrom && '额度起点', gb === null && '额度需按协议确认'].filter(Boolean).join('；'),
      });
    }
  }
  return { periods, planTable, plans };
}

function parseSource(line) {
  const linked = line.match(/\[([^\]]+)\]\((https:\/\/[^)]+)\)/);
  if (linked) return [line.split('：')[0], assertHttps(linked[2])];
  const url = line.match(plainUrl)?.[0];
  if (url) return [line.split('：')[0], assertHttps(url)];
  return null;
}

function parseEvidence(line, sources) {
  const direct = line.match(plainUrl)?.[0];
  const source = direct
    ? ['第三方历史记录', assertHttps(direct)]
    : sources.find(([label]) => /测速|测试/.test(label));
  assert(source, '每项历史记录须保留出处');
  const [, date, clock] = line.match(/(\d{4}-\d{2}-\d{2})(?:\s+(\d{2}:\d{2}|下午))?/) ?? [];
  assert(date, '第三方记录应保留原始日期');
  const numberAfter = (pattern) => {
    const match = line.match(pattern);
    return match ? Number(match[1]) : null;
  };
  const measured = line.match(/最小\/中位\/最大\s+([\d.]+)\/([\d.]+)\/([\d.]+)\s*ms/i);
  const counts = line.match(/(\d+)\s*条、超时\s*(\d+)\s*条/);
  return {
    date, time: clock ?? null, type: '第三方历史记录', source: source[1],
    downloadMbps: numberAfter(/下载约?\s*([\d.]+)\s*Mbps/i),
    uploadMbps: numberAfter(/上传约?\s*([\d.]+)\s*Mbps/i),
    rttMs: numberAfter(/(?:RTT|延迟)约?\s*([\d.]+)\s*ms/i),
    delayRangeMs: measured ? measured.slice(1).map(Number) : null,
    samples: counts ? Number(counts[1]) : numberAfter(/(\d+)\s*个样本/),
    timeouts: counts ? Number(counts[2]) : null,
    details: line.replace(/\s*来源：https:\/\/.*$/u, '').replace(/^([^：]{2,12})：/, '').trim(),
  };
}

const alternateRecords = {
  breezenet: [
    { price: 27, months: 1, gb: null, name: '乘风', note: '资料说明另记乘风 ¥27/月，额度沿用同名档仍待确认。' },
    { price: 99, months: 12, gb: 99, name: '历史年包口径', note: '年付对应 99 GB 版本。' },
    { price: 137, months: 12, gb: 100, name: '历史年包口径', note: '年付对应 100 GB 版本。' },
  ],
  dalaoyun: [
    { price: 42, months: 3, gb: null, name: '福云限时版', note: '季度费用另载 42 元。' },
    { price: 81, months: 6, gb: null, name: '福云限时版', note: '半年费用另载 81 元。' },
    { price: null, months: null, gb: 120, name: '财云福利版', note: '旧摘要载每月 120 GB，不能与主表价格拼配。' },
  ],
  worryfree: [
    { price: 108, months: null, gb: null, name: '一次性小包', note: '对应历史价格口径，具体权益待核对。' },
    { price: 298, months: null, gb: null, name: '一次性大包', note: '对应历史价格口径，具体权益待核对。' },
  ],
  lightspeed: [
    { price: 17, months: 1, gb: 110, name: '历史月档', note: '旧入门价格记录。' },
    { price: 23, months: 1, gb: 148, name: '历史月档', note: '另一批历史档案。' },
    { price: 90, months: 12, gb: 59, name: '历史年档', note: '另一批历史档案。' },
    { price: 680, months: null, gb: 1000, name: '历史一次性包', note: '总量 1 TB。' },
  ],
  stardream: [
    { price: 16, months: 1, gb: 100, name: '双专线月档', note: '另一月付版本，未确认是否与主表并行。' },
    { price: 32, months: 1, gb: 240, name: '双专线月档', note: '另一月付版本，未确认是否与主表并行。' },
    { price: null, months: null, gb: 500, name: '一次性大包', note: '另一记录载总量 500 GB，不能与主表价格拼配。' },
  ],
};

const brands = chapters.map((chapter, offset) => {
  const [positionText, displayName, monthlyIndex, annualIndex, monthlyAverage, couponIndex, affiliateIndex, idCell] = splitRow(indexRows[offset]);
  const position = offset + 1;
  assert.equal(Number(positionText), position);
  const [, id] = idCell.match(/^.+\/([\w-]+)\.md\)$/) ?? [];
  assert(id && editorial[id], '品牌 ID 不在已复核清单中');
  const [heading, positioning, pricing, service, evidenceSection, scenarios, , provenance] = chapter.split(/^## \d+ .+\n/m);
  assert(provenance && heading.startsWith(displayName), id);
  const profile = bulletItems(positioning);
  const priceNotes = bulletItems(pricing);
  const sources = bulletItems(provenance).map(parseSource).filter(Boolean);
  assert(sources.length, id);
  const rawIdentity = profile.find((line) => line.startsWith('品牌：'));
  assert.equal(rawIdentity.match(/ID：([\w-]+)/)?.[1], id);
  const name = rawIdentity.match(/^品牌：([^；]+)/)[1];
  const aliases = [rawIdentity.match(/英文：([^；]+)/)?.[1], ...(rawIdentity.match(/别名：([^；]+)/)?.[1]?.split(/\s*\/\s*/) ?? [])].filter((alias) => alias && alias !== '—');
  const ordering = profile.find((line) => line.includes('编辑展示顺序：'));
  assert.equal(Number(ordering.match(/编辑展示顺序：(\d+)/)?.[1]), position);
  const summary = profile.find((line) => line.startsWith('定位：')).slice(3).split('；')[0];
  const affiliateLine = profile.find((line) => line.startsWith('指定推广链接：'));
  const affiliateUrl = assertHttps(affiliateLine.match(plainUrl)[0]);
  assert.equal(affiliateUrl, affiliateIndex, id);
  const couponLine = priceNotes.find((line) => line.startsWith('优惠码：'));
  const code = couponLine.match(/\x60([^\x60]+)\x60/)[1];
  assert.equal(code, couponIndex.match(/\x60([^\x60]+)\x60/)[1]);
  const discount = /用户已核实/.test(couponIndex) ? 0.8 : null;
  assert.equal(discount, /8\s*折（[^）]*用户已核实/.test(couponLine) ? 0.8 : null, id);
  const coupon = {
    code, discount,
    note: couponLine.replace(/^优惠码：\x60[^\x60]+\x60[；]?/, '').replace(/^\s+/, ''),
    status: discount === null ? '用户指定，当前折扣未确认' : '用户确认 8 折，未独立验券',
    applicability: null,
  };
  const { periods, planTable, plans } = parsePlanTable(pricing);
  const monthly = moneyFrom(monthlyIndex);
  const year = moneyFrom(annualIndex);
  const yearMonthly = (year / 12).toFixed(2);
  assert.equal(yearMonthly, moneyFrom(monthlyAverage).toFixed(2), id);
  assert.equal(Math.min(...plans.filter((plan) => plan.months === 1 && !plan.priceIsFrom).map((plan) => plan.price)), monthly, id);
  assert.equal(Math.min(...plans.filter((plan) => plan.months === 12 && !plan.priceIsFrom).map((plan) => plan.price)), year, id);
  const evidence = bulletItems(evidenceSection).filter((line) => /^(历史)?第三方|^\d{4}-\d{2}-\d{2}/.test(line)).map((line) => parseEvidence(line, sources));
  assert(evidence.length, id);
  for (const sample of evidence) {
    if (!sources.some(([, url]) => url === sample.source)) sources.push(['第三方历史记录', sample.source]);
  }
  const notes = priceNotes
    .filter((line) => /^(注意：|其他|长周期)/.test(line))
    .map((line) => line.replace(/^注意：/, '').replace(/指定入口 tizi2\.lingdongaff\.com 的公开抓取标题/, '指定入口的公开抓取标题'));
  return {
    id, name, displayName, aliases, position, summary,
    monthly, year, yearMonthly, plans, periods, planTable,
    coupon,
    referenceDate: heading.match(/核实日期：(\d{4}-\d{2}-\d{2})/)[1],
    alternateRecords: alternateRecords[id] ?? [],
    annualAlternatives: (alternateRecords[id] ?? []).filter((record) => record.months === 12),
    affiliate: {
      url: affiliateUrl, verified: false, status: id === 'tiziyun' ? 'reference-mismatch' : 'pending-verification',
      note: id === 'tiziyun' ? '现有公开标题与目标品牌不符，暂不展示。' : '用户指定的推广入口。可达性及目的品牌待核验。',
    },
    sections: [
      { title: '如何选套餐', paragraphs: [editorial[id]] },
      { title: '价格记录与限制', paragraphs: notes },
      { title: '线路、设备与订阅', paragraphs: bulletItems(service) },
    ],
    candidateUses: bulletItems(scenarios).find((line) => line.startsWith('候选用户：'))?.slice(5) ?? null,
    evidence,
    sources,
    related: [specificRelated[id], '/research/prices/', '/tools/annual-cost/'],
  };
});

assert.equal(new Set(brands.map(({ id }) => id)).size, 20);
assert.equal(new Set(brands.map(({ coupon }) => coupon.code)).size, 20);
assert.equal(brands.filter(({ coupon }) => coupon.discount === 0.8).length, 19);

const data = '// Generated by scripts/import-brands.mjs from the user-supplied brand archive.\n// Affiliate destinations are retained for editorial verification. Publish only verified links.\nexport const brands = ' + JSON.stringify(brands, null, 2) + ';\n';
const priceCount = brands.reduce((total, { plans }) => total + plans.length, 0);
const evidenceCount = brands.reduce((total, { evidence }) => total + evidence.length, 0);
const report = [
  '# 品牌档案数据验收',
  '',
  '来源为用户提供的《20家机场核心资料_推广链接完整版.md》。导入覆盖索引及所有 20 个品牌章节。源资料中的公开档案是历史记录，来源之间可能相关。站点可发布的描述依据供稿，实际在售、节点状态和账号权益仍需购买前确认。',
  '',
  '## 自动比对结果',
  '',
  '- 索引与品牌章节的 ID、展示顺序、推广链接及优惠码逐项一致。',
  '- 套餐表的月付、年付主参考档分别与索引比对，20 家年付金额除以 12 的折月均与索引一致。',
  '- 共归一化 ' + priceCount + ' 条主参考价格记录、' + evidenceCount + ' 条附来源的第三方历史测试记录。币种均为人民币。起价、额度不明和额度冲突单独标记。TB 换算采用十进制，原始额度标签一并保留。',
  '- 19 个优惠码为用户确认 8 折，星岛梦折扣待确认。全部优惠码的具体当前适用套餐未独立复核，套餐价格未自动叠加优惠。',
  '- 指定推广 URL 原样保存在源数据。梯子云现有公开标题与品牌不符。20 个入口均需验证归属，发布档案不显示待验证的入口。',
  '',
  '| 编辑位 | 品牌 | 月付主参考 | 年付主参考 | 年付折月 | 优惠码状态 | 套餐价格条数 | 历史记录条数 |',
  '|---:|---|---:|---:|---:|---|---:|---:|',
  ...brands.map((brand) => '| ' + brand.position + ' | ' + brand.displayName + ' | ¥' + brand.monthly + ' | ¥' + brand.year + ' | ¥' + brand.yearMonthly + ' | ' + brand.coupon.status + ' | ' + brand.plans.length + ' | ' + brand.evidence.length + ' |'),
  '',
  '## 历史口径差异',
  '',
  ...brands.filter(({ id }) => ['breezenet', 'dalaoyun', 'invisible', 'worryfree', 'quanqiuyun', 'v2yun', 'sogo', 'kuajie', 'flashleap', 'civet', 'lightspeed', 'stardream'].includes(id))
    .map((brand) => '- ' + brand.displayName + '。' + brand.sections[1].paragraphs.join('')),
  '',
  '第三方记录保留供稿中的日期、指标、环境和来源。未取得原图；缺失字段维持未知。没有自动测速、现场购买或独立验券记录。价格冲突版本不进入主参考横向比较。',
  '',
  '复现命令为 node scripts/import-brands.mjs "资料文件的绝对路径" --check。去掉 --check 可重新生成数据与本报告。',
  '',
].join('\n');

if (verifyOnly) {
  const [currentData, currentReport] = await Promise.all([readFile(dataPath, 'utf8'), readFile(reportPath, 'utf8')]);
  assert.equal(currentData.replace(/\r\n/g, '\n'), data, '已提交的归一化数据与输入不一致');
  assert.equal(currentReport.replace(/\r\n/g, '\n'), report, '品牌验收报告需要更新');
} else {
  await Promise.all([writeFile(dataPath, data), writeFile(reportPath, report)]);
}
console.log('品牌源库比对通过：20 家、' + priceCount + ' 条价格记录、' + evidenceCount + ' 条第三方记录。');
