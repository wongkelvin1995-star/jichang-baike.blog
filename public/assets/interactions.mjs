import { annualCost, trafficEstimate, latencyRead, numeric, searchEntries, matchesPlan } from './logic.mjs';

const display = new Intl.NumberFormat('zh-CN', { maximumFractionDigits: 4 });
const yuan = new Intl.NumberFormat('zh-CN', { style: 'currency', currency: 'CNY' });

const tool = document.querySelector('[data-tool]');
if (tool) {
  const kind = tool.dataset.tool;
  const output = tool.querySelector('output');
  const discount = tool.querySelector('[name="useDiscount"]');
  discount?.addEventListener('change', () => {
    const fields = tool.querySelector('[data-discount]');
    fields.hidden = !discount.checked;
    fields.disabled = !discount.checked;
    output.textContent = '';
  });
  tool.addEventListener('input', () => { output.textContent = ''; });
  tool.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(tool);
    const value = (name) => data.get(name);
    if (kind === 'annual') {
      const result = annualCost(value('total'), value('months'), discount.checked ? value('discount') : null);
      output.textContent = result
        ? '估算总支付 ' + yuan.format(result.paid) + '，每月均摊 ' + yuan.format(result.monthly) + '。'
        : '请检查总价、正整数月数与适用折扣。';
    } else if (kind === 'traffic') {
      const result = trafficEstimate(value('rate'), value('rateUnit'), value('duration'), value('timeUnit'));
      output.textContent = result
        ? '理论传输量 ' + display.format(result.gb) + ' GB（' + display.format(result.gib) + ' GiB）。'
        : '请输入有效的非负速率和时长。';
    } else if (kind === 'latency') {
      const result = latencyRead(value('rtt'), value('jitter'), value('loss'), value('context'));
      output.textContent = result
        ? '该样本 RTT 为 ' + display.format(result.trip) + ' ms。抖动 ' +
          (result.variance === null ? '未知' : display.format(result.variance) + ' ms') + '，丢包 ' +
          (result.packetLoss === null ? '未知' : display.format(result.packetLoss) + '%') + '。' +
          (result.context ? '条件：' + result.context + '。' : '条件待补充。') + '对比前请核对目标、工具和样本数。'
        : '请检查 RTT、抖动和 0–100% 范围内的丢包率。';
    }
  });
}

const search = document.querySelector('[data-site-search]');
if (search) {
  const results = document.querySelector('[data-search-results]');
  const status = document.querySelector('[data-search-status]');
  const query = search.elements.namedItem('q');
  const group = search.elements.namedItem('group');
  query.value = new URL(location.href).searchParams.get('q')?.slice(0, 120) ?? '';
  let index;
  let generation = 0;
  async function runSearch() {
    const request = ++generation;
    const term = query.value.trim();
    const classification = group.value;
    results.replaceChildren();
    if (!term && !classification) {
      status.textContent = '请输入关键词或选择分类。';
      return;
    }
    status.textContent = '正在读取索引…';
    try {
      index ??= await fetch('/search-index.json').then((response) => {
        if (!response.ok) throw new Error('索引读取失败');
        return response.json();
      });
      if (request !== generation) return;
      const matches = searchEntries(index, term, classification);
      status.textContent = matches.length ? '找到 ' + matches.length + ' 条结果。' : '没有匹配结果。试试简称、术语或其他分类。';
      for (const entry of matches) {
        if (!/^\/(?:[a-z0-9-]+\/)*$/.test(entry.path)) continue;
        const li = document.createElement('li');
        const anchor = document.createElement('a');
        const description = document.createElement('p');
        anchor.href = entry.path;
        anchor.textContent = entry.title;
        description.textContent = entry.description;
        li.append(anchor, description);
        results.append(li);
      }
    } catch {
      if (request === generation) status.textContent = '暂时无法读取索引。可直接浏览词典与品牌档案。';
    }
  }
  search.addEventListener('submit', (event) => { event.preventDefault(); void runSearch(); });
  search.addEventListener('change', (event) => { if (event.target === group) void runSearch(); });
  if (query.value) void runSearch();
}

const compare = document.querySelector('[data-compare]');
if (compare) {
  const rows = [...document.querySelectorAll('[data-plan][data-kind="periodic"]')];
  const output = compare.querySelector('output');
  compare.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(compare);
    const filter = { period: data.get('period'), minGB: numeric(data.get('minGB')), maxPrice: numeric(data.get('maxPrice')) };
    let count = 0;
    for (const row of rows) {
      row.hidden = !matchesPlan(row.dataset, filter);
      if (!row.hidden) count++;
    }
    output.textContent = count ? '有 ' + count + ' 条符合条件的周期套餐。' : '没有符合条件的周期套餐。';
  });
  compare.addEventListener('reset', () => {
    for (const row of rows) row.hidden = false;
    output.textContent = '';
  });
}

const sorter = document.querySelector('[data-brand-sort]');
if (sorter) {
  const grid = document.querySelector('.brand-grid');
  const cards = [...grid.querySelectorAll('[data-order]')];
  sorter.addEventListener('change', () => {
    cards.sort((a, b) => {
      const order = Number(a.dataset.order) - Number(b.dataset.order);
      if (sorter.value !== 'price') return order;
      const left = numeric(a.dataset.price) ?? Infinity;
      const right = numeric(b.dataset.price) ?? Infinity;
      return (left - right) || order;
    });
    grid.append(...cards);
  });
}
