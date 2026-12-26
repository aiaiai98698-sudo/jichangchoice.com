#!/usr/bin/env node
/**
 * 原创研究一：付款周期临界点可复算脚本 (scripts/research-recalculate.mjs)
 * 从 data/plans/plans.json 与固定首批样本复算结果并输出至 research/results/break-even-results.json。
 */
import fs from 'node:fs';
import path from 'node:path';
import { calcBreakEven, calcOneTimeLifespan } from '../src/lib/calculator-engine.mjs';

const ROOT = process.cwd();
const TODAY = '2026-12-26';

// V4.0 第 13 节首批 5 组标准研究样本（均源自原始价格资料）
const SAMPLES = [
  { brandId: 'guangsuyun', brandName: '光速云', monthlyPlan: '极速版', annualPlan: '轻量版', monthlyPrice: 25, annualPrice: 99, monthlyQuotaGb: 168, annualMonthlyQuotaGb: 69 },
  { brandId: 'twilight', brandName: '暮光加速', monthlyPlan: '常规月付', annualPlan: '年付基础档', monthlyPrice: 20, annualPrice: 109, monthlyQuotaGb: 120, annualMonthlyQuotaGb: 70 },
  { brandId: 'flycat', brandName: '飞猫云', monthlyPlan: '常规月付', annualPlan: '学生版年付', monthlyPrice: 25, annualPrice: 84, monthlyQuotaGb: 150, annualMonthlyQuotaGb: 50 },
  { brandId: 'breezenet', brandName: '微风网络', monthlyPlan: '常规月付', annualPlan: '清风年付', monthlyPrice: 27, annualPrice: 137, monthlyQuotaGb: 200, annualMonthlyQuotaGb: 100 },
  { brandId: 'xingdaomeng', brandName: '星岛梦', monthlyPlan: '常规月付', annualPlan: '年付入门档', monthlyPrice: 25, annualPrice: 96, monthlyQuotaGb: 150, annualMonthlyQuotaGb: 60 },
];

const results = SAMPLES.map((s) => {
  const calc = calcBreakEven({
    monthlyPrice: s.monthlyPrice,
    annualPrice: s.annualPrice,
    monthlyQuotaGb: s.monthlyQuotaGb,
    annualMonthlyQuotaGb: s.annualMonthlyQuotaGb,
    userMonthlyGb: Math.min(s.monthlyQuotaGb, s.annualMonthlyQuotaGb),
    plannedMonths: 12,
  });
  return {
    ...s,
    commonQuotaCapGb: calc.commonQuotaCapGb,
    strictCheaperMonth: calc.strictCheaperMonth,
    equalMonth: calc.equalMonth,
    withinFirstYear: calc.withinFirstYear,
    monthlyEquivOfAnnual: calc.monthlyEquivOfAnnual,
    savingAt12MonthsCny: calc.schedule[11].annualSavingVsMonthly,
    monthlyCumulativeAtBreakEven: calc.schedule[calc.strictCheaperMonth - 1]?.monthlyCumulative ?? null,
    schedule12: calc.schedule.slice(0, 12),
    caveat: '基于原始资料条件计算，不证明当前在售状态或两档套餐线路/权益完全一致。',
  };
});

const oneTimeCases = [
  { label: '光速云 147元/247GB · 轻度 50GB/月', ...calcOneTimeLifespan({ totalQuotaGb: 247, monthlyBilledGb: 50, priceCny: 147 }) },
  { label: '光速云 147元/247GB · 中度 100GB/月', ...calcOneTimeLifespan({ totalQuotaGb: 247, monthlyBilledGb: 100, priceCny: 147 }) },
  { label: '光速云 147元/247GB · 备用 25GB/月', ...calcOneTimeLifespan({ totalQuotaGb: 247, monthlyBilledGb: 25, priceCny: 147 }) },
  { label: '星岛梦 100元/100GB · 备用 25GB/月', ...calcOneTimeLifespan({ totalQuotaGb: 100, monthlyBilledGb: 25, priceCny: 100 }) },
  { label: '二猫云 99元/100GB · 备用 25GB/月', ...calcOneTimeLifespan({ totalQuotaGb: 100, monthlyBilledGb: 25, priceCny: 99 }) },
];

const payload = {
  studyId: 'study-01-monthly-vs-annual',
  generatedAt: TODAY,
  methodology: '1–12 个月区间内，连续月付成本 = M × N，年付首期成本 = Y，首次严格节省月份 = floor(Y ÷ M) + 1；前提为同币种且用户月需求 ≤ min(Qm, Qy)。',
  dataStatus: 'user_supplied_calculated',
  samplesCount: results.length,
  samples: results,
  oneTimeCases,
};

fs.mkdirSync(path.join(ROOT, 'research', 'results'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'research', 'results', 'break-even-results.json'), JSON.stringify(payload, null, 2) + '\n', 'utf8');
console.log(
  'Recalculated break-even samples:',
  results.map((r) => `${r.brandName}: 第${r.strictCheaperMonth}个月 (上限${r.commonQuotaCapGb}GB)`).join(' | '),
);
