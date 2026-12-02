export function numeric(input, { min = 0, max = Infinity, integer = false } = {}) {
  if (typeof input !== 'string' && typeof input !== 'number') return null;
  if (typeof input === 'string' && (input.trim() === '' || !/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(input.trim()))) return null;
  const value = Number(input);
  return Number.isFinite(value) && value >= min && value <= max && (!integer || Number.isSafeInteger(value)) ? (Object.is(value, -0) ? 0 : value) : null;
}

export function annualCost(total, months, discount = null) {
  const price = numeric(total);
  const count = numeric(months, { min: 1, integer: true });
  const rate = discount === null ? 100 : numeric(discount, { max: 100 });
  if (price === null || count === null || rate === null) return null;
  const paid = price * (rate / 100);
  return { paid, monthly: paid / count };
}

export function trafficEstimate(rate, rateUnit, duration, timeUnit) {
  const rateFactors = new Map([['Kbps', 0.001], ['Mbps', 1], ['Gbps', 1000], ['MB/s', 8]]);
  const timeFactors = new Map([['s', 1], ['min', 60], ['h', 3600]]);
  const speed = numeric(rate);
  const period = numeric(duration);
  if (speed === null || period === null || !rateFactors.has(rateUnit) || !timeFactors.has(timeUnit)) return null;
  const gb = speed * (rateFactors.get(rateUnit) / 8000) * period * timeFactors.get(timeUnit);
  return Number.isFinite(gb) ? { gb, gib: gb * (1e9 / 2 ** 30) } : null;
}

export function latencyRead(rtt, jitter, loss, context) {
  const trip = numeric(rtt);
  const variance = jitter === '' ? null : numeric(jitter);
  const packetLoss = loss === '' ? null : numeric(loss, { max: 100 });
  if (trip === null || (jitter !== '' && variance === null) || (loss !== '' && packetLoss === null)) return null;
  return { trip, variance, packetLoss, context: String(context ?? '').trim() };
}

const normalized = (text) => String(text ?? '').normalize('NFKC').toLocaleLowerCase('zh-CN').trim();
const compact = (text) => normalized(text).replace(/[^\p{L}\p{N}]+/gu, '');

export function searchEntries(entries, query, group = '') {
  const words = [...new Set(normalized(query).match(/[\p{L}\p{N}]+/gu) ?? [])];
  const phrase = words.join('');
  if (!words.length && !group) return [];
  return entries.map((entry) => {
    if (group && entry.group !== group) return null;
    const title = compact(entry.title);
    const aliases = entry.terms.map(compact);
    const notes = compact(entry.description);
    const body = compact(entry.body);
    let relevance = phrase && title === phrase ? 24 : 0;
    for (const word of words) {
      if (title === word) relevance += 12;
      else if (title.includes(word)) relevance += 6;
      else if (aliases.some((alias) => alias.includes(word))) relevance += 4;
      else if (notes.includes(word)) relevance += 2;
      else if (body.includes(word)) relevance += 1;
      else return null;
    }
    return { entry, relevance };
  }).filter(Boolean).sort((a, b) => b.relevance - a.relevance).map(({ entry }) => entry);
}

export function findLineAnswer(questions, query) {
  const text = compact(query);
  if (!text) return null;
  const ranked = questions.map((item) => {
    const [, question, keywords] = item;
    const score = keywords.split(' ').map(compact).filter((term) => term && text.includes(term))
      .reduce((sum, term) => sum + term.length, 0);
    return { item, score: compact(question) === text ? Infinity : score };
  }).sort((a, b) => b.score - a.score);
  return ranked[0]?.score >= 2 ? ranked[0].item : null;
}

export function matchesPlan(plan, { period = '', minGB = null, maxPrice = null } = {}) {
  if (plan.kind !== 'periodic') return false;
  if (period && plan.period !== period) return false;
  const gb = numeric(plan.gb);
  const price = numeric(plan.price);
  if (minGB !== null && (gb === null || gb < minGB)) return false;
  return maxPrice === null || (plan.currency === 'CNY' && plan.priceFrom !== 'true' && price !== null && price <= maxPrice);
}
