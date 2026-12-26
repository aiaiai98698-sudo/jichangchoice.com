import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { evaluatePlan, filterAndSortPlans, STATE } from '../src/lib/selector-engine.mjs';

const plans = JSON.parse(fs.readFileSync('data/plans/plans.json', 'utf8'));
const gsyPlans = plans.filter((p) => p.brandId === 'guangsuyun');
const findGsy = (kw) => gsyPlans.find((p) => p.name.includes(kw));

test('预算 100 元、月需求 50GB、周期不限：轻量版与极速版符合，定制版与 147 一次性超预算', () => {
  const criteria = { firstPaymentBudgetCny: 100, monthlyTrafficGb: 50, billingCyclePreference: 'any' };
  assert.equal(evaluatePlan(findGsy('轻量版'), criteria).overallStatus, STATE.MATCH);
  assert.equal(evaluatePlan(findGsy('极速版'), criteria).overallStatus, STATE.MATCH);
  assert.equal(evaluatePlan(findGsy('定制'), criteria).overallStatus, STATE.MISMATCH);
  assert.equal(evaluatePlan(findGsy('147'), criteria).overallStatus, STATE.MISMATCH);
});

test('月需求 100GB 时，光速云轻量版（69GB/月）必须判为 MISMATCH', () => {
  const res = evaluatePlan(findGsy('轻量版'), { firstPaymentBudgetCny: 200, monthlyTrafficGb: 100 });
  assert.equal(res.overallStatus, STATE.MISMATCH);
});

test('首次预算 30 元时，99 元年付轻量版严禁因折合 8.25 元而入选', () => {
  const res = evaluatePlan(findGsy('轻量版'), { firstPaymentBudgetCny: 30, monthlyTrafficGb: 50 });
  assert.equal(res.overallStatus, STATE.MISMATCH);
  assert.ok(res.conflicts.some((c) => c.key === 'firstPaymentBudget'));
});

test('一次性 247GB 严禁视为每月 247GB：3 个月 × 100GB = 300GB 必须判为 MISMATCH', () => {
  const res = evaluatePlan(findGsy('147'), {
    firstPaymentBudgetCny: 200,
    monthlyTrafficGb: 100,
    expectedMonths: 3,
  });
  assert.equal(res.overallStatus, STATE.MISMATCH);
});

test('要求 3 台设备同时在线时，缺少设备/同时在线规则的套餐必须判为 UNKNOWN', () => {
  const unknownDevicePlan = plans.find((p) => !p.isHistorical && p.deviceLimit === null && p.priceCny !== null && p.priceCny <= 100 && p.monthlyQuotaGb >= 50);
  assert.ok(unknownDevicePlan, 'Need a sample plan with null deviceLimit');
  const res = evaluatePlan(unknownDevicePlan, {
    firstPaymentBudgetCny: 100,
    monthlyTrafficGb: 50,
    deviceCount: 3,
    requireSimultaneousOnline: true,
  });
  assert.equal(res.overallStatus, STATE.UNKNOWN);
});

test('相同筛选条件产生完全可复现结果，且不因商业主推身份越过价格升序规则', () => {
  const criteria = { firstPaymentBudgetCny: 100, monthlyTrafficGb: 50, billingCyclePreference: 'monthly' };
  const r1 = filterAndSortPlans(plans, criteria, 'status_then_price');
  const r2 = filterAndSortPlans(plans, criteria, 'status_then_price');
  assert.deepEqual(r1.results.map((x) => x.planId), r2.results.map((x) => x.planId));
  const matched = r1.results.filter((x) => x.overallStatus === STATE.MATCH);
  for (let i = 1; i < matched.length; i++) {
    assert.ok(matched[i].priceCny >= matched[i - 1].priceCny, 'Matched plans must be strictly sorted by price ascending');
  }
});

test('历史品牌默认被排除为 MISMATCH', () => {
  const histPlan = plans.find((p) => p.isHistorical);
  assert.ok(histPlan);
  const res = evaluatePlan(histPlan, { firstPaymentBudgetCny: 500, monthlyTrafficGb: 10 });
  assert.equal(res.overallStatus, STATE.MISMATCH);
});
