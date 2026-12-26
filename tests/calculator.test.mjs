import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calcBreakEven,
  calcBilledTraffic,
  calcOneTimeLifespan,
  calcCoverageEconomics,
  estimateMonthlyTraffic,
  calcShortDramaBudget,
} from '../src/lib/calculator-engine.mjs';

test('付款周期临界点：5 组首批基准样本全部精确复算', () => {
  assert.equal(calcBreakEven({ monthlyPrice: 25, annualPrice: 99, monthlyQuotaGb: 168, annualMonthlyQuotaGb: 69 }).strictCheaperMonth, 4);
  assert.equal(calcBreakEven({ monthlyPrice: 20, annualPrice: 109, monthlyQuotaGb: 120, annualMonthlyQuotaGb: 70 }).strictCheaperMonth, 6);
  assert.equal(calcBreakEven({ monthlyPrice: 25, annualPrice: 84, monthlyQuotaGb: 150, annualMonthlyQuotaGb: 50 }).strictCheaperMonth, 4);
  assert.equal(calcBreakEven({ monthlyPrice: 27, annualPrice: 137, monthlyQuotaGb: 200, annualMonthlyQuotaGb: 100 }).strictCheaperMonth, 6);
  assert.equal(calcBreakEven({ monthlyPrice: 25, annualPrice: 96, monthlyQuotaGb: 150, annualMonthlyQuotaGb: 60 }).strictCheaperMonth, 4);
});

test('临界点边界：相等月份与超过 12 个月无节省点', () => {
  const exact = calcBreakEven({ monthlyPrice: 25, annualPrice: 100 });
  assert.equal(exact.equalMonth, 4);
  assert.equal(exact.strictCheaperMonth, 5);

  const overYear = calcBreakEven({ monthlyPrice: 10, annualPrice: 130 });
  assert.equal(overYear.withinFirstYear, false);
  assert.equal(overYear.strictCheaperMonth, 14);
});

test('流量需求超出额度时标记 quotaMismatch', () => {
  const res = calcBreakEven({ monthlyPrice: 25, annualPrice: 99, monthlyQuotaGb: 168, annualMonthlyQuotaGb: 69, userMonthlyGb: 100 });
  assert.equal(res.quotaMismatch, true);
});

test('一次性流量寿命：光速云 247GB 按 50GB 与 100GB 精确计算', () => {
  const c50 = calcOneTimeLifespan({ totalQuotaGb: 247, monthlyBilledGb: 50, priceCny: 147 });
  assert.equal(c50.theoreticalMonths, 4.94);
  assert.equal(c50.fullMonths, 4);
  assert.equal(c50.remainderGb, 47);

  const c100 = calcOneTimeLifespan({ totalQuotaGb: 247, monthlyBilledGb: 100, priceCny: 147 });
  assert.equal(c100.theoreticalMonths, 2.47);
});

test('流量倍率计算：10GB × 2 = 20GB，且已计费流量不二次乘倍率', () => {
  assert.equal(calcBilledTraffic({ rawTransferGb: 10, multiplier: 2, alreadyBilled: false }).billedGb, 20);
  assert.equal(calcBilledTraffic({ rawTransferGb: 20, multiplier: 2, alreadyBilled: true }).billedGb, 20);
});

test('极端值与非法输入安全拒绝，不产生 NaN/Infinity', () => {
  assert.equal(calcBreakEven({ monthlyPrice: 0, annualPrice: 99 }).valid, false);
  assert.equal(calcBreakEven({ monthlyPrice: -10, annualPrice: 99 }).valid, false);
  assert.equal(calcBreakEven({ monthlyPrice: null, annualPrice: 'abc' }).valid, false);
  assert.equal(calcOneTimeLifespan({ totalQuotaGb: 0, monthlyBilledGb: 50 }).valid, false);
  assert.equal(calcBilledTraffic({ rawTransferGb: -5, multiplier: 2 }).valid, false);
});

test('实际覆盖单位成本与短剧预算公式验证', () => {
  const cov = calcCoverageEconomics({ demandGb: 50, quotaGb: 168, actualPaidCny: 25 });
  assert.equal(cov.coveredGb, 50);
  assert.equal(cov.idleGb, 118);
  assert.equal(cov.deficitGb, 0);
  assert.equal(cov.effectiveUnitCost, 0.5);

  const est = estimateMonthlyTraffic({ webWorkHoursPerDay: 2, aiSessionsPerDay: 20, hdVideoHoursPerWeek: 3 });
  assert.equal(est.valid, true);
  assert.ok(est.recommendedWithBufferGb > est.billedTotalGb);

  const sd = calcShortDramaBudget({ episodes: 10, secondsPerEpisode: 60, reworkFactor: 2, unitPricePerSecond: 0.5, membershipAmortized: 100 });
  assert.equal(sd.generatedSeconds, 1200);
  assert.equal(sd.generationCost, 600);
  assert.equal(sd.totalBudget, 700);
});
