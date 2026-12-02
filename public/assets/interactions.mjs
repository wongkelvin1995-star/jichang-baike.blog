import { annualCost, trafficEstimate, latencyRead, numeric, searchEntries, findLineAnswer, matchesPlan } from './logic.mjs';

async function readJson(path) {
  const response = await fetch(path);
  if (!response.ok) throw new Error('资料读取失败');
  return response.json();
}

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
  function restoreSearch() {
    const params = new URLSearchParams(location.search);
    query.value = params.get('q')?.slice(0, 120) ?? '';
    group.value = [...group.options].some((option) => option.value === params.get('group')) ? params.get('group') : '';
  }
  restoreSearch();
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
      index ??= readJson('/search-index.json').catch((error) => {
        index = undefined;
        throw error;
      });
      const entries = await index;
      if (request !== generation) return;
      const matches = searchEntries(entries, term, classification);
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
  function commitSearch() {
    const url = new URL(location.href);
    for (const [key, value] of [['q', query.value.trim()], ['group', group.value]]) {
      if (value) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    }
    if (url.href !== location.href) history.pushState(null, '', url);
    void runSearch();
  }
  search.addEventListener('submit', (event) => { event.preventDefault(); commitSearch(); });
  group.addEventListener('change', commitSearch);
  window.addEventListener('popstate', () => { restoreSearch(); void runSearch(); });
  if (query.value || group.value) void runSearch();
}

const ask = document.querySelector('[data-ask]');
if (ask) {
  const question = ask.elements.namedItem('question');
  const status = document.querySelector('[data-ask-status]');
  const output = document.querySelector('[data-ask-answer]');
  let questions;
  let request = 0;
  const reference = (label, path) => {
    const anchor = document.createElement('a');
    anchor.href = path;
    anchor.textContent = label;
    return anchor;
  };
  ask.addEventListener('submit', async (event) => {
    event.preventDefault();
    const current = ++request;
    const input = question.value.trim();
    output.replaceChildren();
    if (!input) {
      status.textContent = '请输入问题。';
      return;
    }
    if (/https?:\/\/|(?:ss|vless|trojan|vmess):\/\//i.test(input)) {
      status.textContent = '请移除链接，再用文字描述问题。';
      return;
    }
    status.textContent = '正在查找站内资料…';
    try {
      questions ??= await readJson('/line-answers.json');
      if (current !== request) return;
      const match = findLineAnswer(questions, input);
      if (!match) {
        const keywords = input.replace(/^(?:请问|我想了解|我想知道)\s*/, '')
          .replace(/(?:是什么意思|是什么|怎么样|怎么用|如何使用|吗)[？?！!。\s]*$/, '');
        const entries = await readJson('/search-index.json');
        if (current !== request) return;
        const reading = searchEntries(entries, keywords).filter((entry) =>
          entry.path !== '/tools/ai-qa/' && entry.path !== '/').slice(0, 3);
        status.textContent = reading.length ? '没有对应的已整理答案，找到以下相关资料。'
          : '没有找到足够匹配的站内资料。试试输入品牌、协议或指标的名称。';
        for (const entry of reading) {
          const item = document.createElement('p');
          item.append(reference(entry.title, entry.path), ' · ' + entry.description);
          output.append(item);
        }
        output.append(reference('打开全站搜索', '/search/?q=' + encodeURIComponent(keywords)));
        return;
      }
      const [id, title, , answer, path] = match;
      const heading = document.createElement('h3');
      const paragraph = document.createElement('p');
      heading.textContent = title;
      paragraph.textContent = answer;
      output.append(heading, paragraph, reference('查看关联词条', path), ' · ',
        reference('查看原问答', '/wiki/network/line-qa/#' + id));
      status.textContent = '找到一条站内参考答案。';
    } catch {
      if (current === request) status.textContent = '暂时无法加载问答，请直接浏览专线问卷。';
    }
  });
  document.querySelector('[data-question-examples]').addEventListener('click', (event) => {
    const example = event.target.closest('button');
    if (!example) return;
    question.value = example.textContent;
    ask.requestSubmit();
  });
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
