import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { comparePlans } from '../src/lib/selector-engine.mjs';

const plans = JSON.parse(fs.readFileSync('data/plans/plans.json', 'utf8'));

test('多套餐对比识别一次性与周期混合并正确计算覆盖量与缺口', () => {
  const pMonthly = plans.find((p) => p.brandId === 'guangsuyun' && p.name.includes('极速版'));
  const pAnnual = plans.find((p) => p.brandId === 'guangsuyun' && p.name.includes('轻量版'));
  const pOneTime = plans.find((p) => p.brandId === 'guangsuyun' && p.name.includes('147'));

  const cmp = comparePlans([pMonthly, pAnnual, pOneTime], 50, 6);
  assert.equal(cmp.valid, true);
  assert.equal(cmp.hasMixedBillingCycles, true);
  assert.equal(cmp.items.length, 3);

  // 6个月×50GB = 300GB 需求
  const itemMonthly = cmp.items[0];
  assert.equal(itemMonthly.estimatedTotalCostForMonths, 150);
  assert.equal(itemMonthly.coveredGb, 300);
  assert.equal(itemMonthly.deficitGb, 0);

  const itemAnnual = cmp.items[1];
  assert.equal(itemAnnual.estimatedTotalCostForMonths, 99);
  assert.equal(itemAnnual.coveredGb, 300);

  const itemOneTime = cmp.items[2];
  assert.equal(itemOneTime.estimatedTotalCostForMonths, 147);
  assert.equal(itemOneTime.coveredGb, 247);
  assert.equal(itemOneTime.deficitGb, 53);
});

test('空套餐列表返回 valid: false', () => {
  const cmp = comparePlans([], 50, 6);
  assert.equal(cmp.valid, false);
});
