import assert from 'node:assert/strict';
import test from 'node:test';
import { annualCost, trafficEstimate, latencyRead, numeric, searchEntries, matchesPlan } from '../public/assets/logic.mjs';

test('decimal parsing and invalid input', () => {
  for (const value of ['', ' ', '-1', 'NaN', 'Infinity', '0x20', null, Infinity]) assert.equal(numeric(value), null);
  assert.equal(numeric('0'), 0);
  assert.equal(numeric('1e2'), 100);
});
test('folded month cost and discounts', () => {
  assert.deepEqual(annualCost('99', '12'), { paid: 99, monthly: 8.25 });
  const discounted = annualCost('99', '12', '80');
  assert.equal(discounted.paid.toFixed(2), '79.20');
  assert.equal(discounted.monthly.toFixed(2), '6.60');
  assert.deepEqual(annualCost('0', '12', '100'), { paid: 0, monthly: 0 });
  for (const count of ['0', '-1', '1.5', '', 'NaN']) assert.equal(annualCost('99', count), null);
  assert.equal(annualCost('99', '12', ''), null);
  assert.equal(annualCost('99', '12', '120'), null);
});
test('throughput conversion and nonstandard units', () => {
  assert.equal(trafficEstimate('8', 'Mbps', '1', 'h').gb, 3.6);
  assert(Math.abs(trafficEstimate('1', 'MB/s', '60', 'min').gb - 3.6) < 1e-12);
  assert.equal(trafficEstimate('8', 'Unknown', '1', 'h'), null);
  assert.equal(trafficEstimate('8', 'Mbps', '1', 'day'), null);
  assert.equal(trafficEstimate('0', 'Mbps', '1', 'h').gb, 0);
  assert.equal(trafficEstimate('1e308', 'Gbps', '1e308', 'h'), null);
});
test('latency sample and unknowns', () => {
  assert.deepEqual(latencyRead('12', '', '0', ''), { trip: 12, variance: null, packetLoss: 0, context: '' });
  assert.equal(latencyRead('12', '1', '101', ''), null);
});
test('Chinese aliases and scoped empty search', () => {
  const a = { title: '星岛梦', terms: ['StarDream'], description: '机场档案', group: 'brands' };
  assert.deepEqual(searchEntries([a], 'ＳｔａｒＤｒｅａｍ'), [a]);
  assert.deepEqual(searchEntries([a], '星岛'), [a]);
  assert.deepEqual(searchEntries([a], '延迟'), []);
  assert.deepEqual(searchEntries([a], '', 'brands'), [a]);
  assert.deepEqual(searchEntries([a], '星岛', 'traffic'), []);
});
test('plan filters exclude unknown data, starting prices, foreign currencies and quota', () => {
  const plan = { kind: 'periodic', currency: 'CNY', period: '12', price: '99', gb: '100' };
  assert(matchesPlan(plan, { period: '12', minGB: 100, maxPrice: 99 }));
  assert(!matchesPlan(plan, { period: '6' }));
  assert(!matchesPlan({ ...plan, gb: '' }, { minGB: 0 }));
  assert(!matchesPlan({ ...plan, priceFrom: 'true' }, { maxPrice: 99 }));
  assert(!matchesPlan({ ...plan, currency: 'USD' }, { maxPrice: 99 }));
  assert(!matchesPlan({ ...plan, kind: 'quota' }));
});
