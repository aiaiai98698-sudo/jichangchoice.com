/**
 * 机场选择 JichangChoice — 消费决策与数学研究计算引擎 (src/lib/calculator-engine.mjs)
 * 所有金额使用分/十进制安全运算并在输出端统一舍入，避免浮点精度漂移。
 */

function toCents(amount) {
  return Math.round(Number(amount) * 100);
}

function fromCents(cents) {
  return Math.round(cents) / 100;
}

function round(n, digits = 2) {
  const f = 10 ** digits;
  return Math.round((n + Number.EPSILON) * f) / f;
}

function isPosNum(v) {
  return typeof v === 'number' && Number.isFinite(v) && v > 0;
}

/**
 * 1. 月付 vs 年付付款周期临界点计算（V4.0 第 13 节）
 */
export function calcBreakEven({
  monthlyPrice,
  annualPrice,
  monthlyQuotaGb = null,
  annualMonthlyQuotaGb = null,
  userMonthlyGb = null,
  plannedMonths = 12,
  currency = 'CNY',
}) {
  const M = Number(monthlyPrice);
  const Y = Number(annualPrice);
  const N = Number(plannedMonths);

  if (!isPosNum(M) || !isPosNum(Y)) {
    return { valid: false, error: '月付价格 (M) 与年付实际价格 (Y) 必须为大于 0 的有效数字。' };
  }
  if (!Number.isFinite(N) || N < 1 || N > 60) {
    return { valid: false, error: '预计使用月份 (N) 需在 1 至 60 之间。' };
  }

  const commonQuotaCapGb =
    isPosNum(Number(monthlyQuotaGb)) && isPosNum(Number(annualMonthlyQuotaGb))
      ? Math.min(Number(monthlyQuotaGb), Number(annualMonthlyQuotaGb))
      : null;

  const U = userMonthlyGb !== null && userMonthlyGb !== undefined && userMonthlyGb !== '' ? Number(userMonthlyGb) : null;
  const exceedsMonthlyQuota = U !== null && isPosNum(Number(monthlyQuotaGb)) && U > Number(monthlyQuotaGb);
  const exceedsAnnualQuota = U !== null && isPosNum(Number(annualMonthlyQuotaGb)) && U > Number(annualMonthlyQuotaGb);
  const quotaMismatch = exceedsMonthlyQuota || exceedsAnnualQuota;

  const mCents = toCents(M);
  const yCents = toCents(Y);
  const equalMonth = yCents % mCents === 0 ? yCents / mCents : null;
  const strictCheaperMonth = Math.floor(yCents / mCents) + 1;
  const withinFirstYear = strictCheaperMonth <= 12;

  const schedule = [];
  const capMonths = Math.min(Math.max(12, Math.ceil(N)), 24);
  for (let m = 1; m <= capMonths; m++) {
    const monthlyCum = fromCents(mCents * m);
    const annualYears = Math.ceil(m / 12);
    const annualCum = fromCents(yCents * annualYears);
    const diff = fromCents(mCents * m - yCents * annualYears);
    schedule.push({
      month: m,
      monthlyCumulative: monthlyCum,
      annualCumulative: annualCum,
      annualSavingVsMonthly: diff,
      winner: diff > 0 ? 'annual' : diff < 0 ? 'monthly' : 'tie',
    });
  }

  const targetRow = schedule.find((r) => r.month === Math.ceil(N)) || schedule[schedule.length - 1];
  const monthlyEquivOfAnnual = round(Y / 12, 2);

  return {
    valid: true,
    currency,
    inputs: { M, Y, monthlyQuotaGb, annualMonthlyQuotaGb, userMonthlyGb: U, plannedMonths: N },
    commonQuotaCapGb,
    quotaMismatch,
    quotaWarning: quotaMismatch
      ? `用户月需求 ${U}GB 超出至少一档套餐月额度（月付 ${monthlyQuotaGb ?? '未知'}GB / 年付 ${annualMonthlyQuotaGb ?? '未知'}GB），不能直接应用简化临界点结论。`
      : null,
    equalMonth,
    strictCheaperMonth,
    withinFirstYear,
    monthlyEquivOfAnnual,
    plannedComparison: targetRow,
    summaryText: quotaMismatch
      ? '流量额度超出比较前提，请先排除额度不足的档位。'
      : withinFirstYear
        ? `在满足流量前提下，第 ${strictCheaperMonth} 个月起年付严格低于连续月付${equalMonth ? `（第 ${equalMonth} 个月两者总支出相等）` : ''}；年付折合 ¥${monthlyEquivOfAnnual}/月，但首付仍须一次性支付 ¥${Y}。`
        : `首个年度（1–12 个月）内无严格节省点（需至第 ${strictCheaperMonth} 个月才低于月付），不建议仅凭年付名义折算选购。`,
    schedule,
  };
}

/**
 * 2. 流量倍率与计费流量计算（防止重复乘倍率）
 */
export function calcBilledTraffic({ rawTransferGb, multiplier = 1, alreadyBilled = false }) {
  const raw = Number(rawTransferGb);
  const mult = Number(multiplier);
  if (!Number.isFinite(raw) || raw < 0) return { valid: false, error: '传输流量不能为负数或非数字。' };
  if (!isPosNum(mult)) return { valid: false, error: '流量倍率必须大于 0。' };

  const billedGb = alreadyBilled ? round(raw, 2) : round(raw * mult, 2);
  return {
    valid: true,
    rawTransferGb: round(raw, 2),
    multiplier: mult,
    alreadyBilled,
    billedGb,
    formula: alreadyBilled
      ? `输入值 ${round(raw, 2)}GB 已为计费流量，不再重复乘以 ${mult} 倍率`
      : `${round(raw, 2)}GB × ${mult} 倍率 = ${billedGb}GB 计费流量`,
  };
}

/**
 * 3. 一次性流量寿命计算（V4.0 第 14 节）
 */
export function calcOneTimeLifespan({ totalQuotaGb, monthlyBilledGb, priceCny = null }) {
  const total = Number(totalQuotaGb);
  const monthly = Number(monthlyBilledGb);
  if (!isPosNum(total)) return { valid: false, error: '一次性总额度必须大于 0。' };
  if (!isPosNum(monthly)) return { valid: false, error: '预计每月计费消耗必须大于 0。' };

  const theoreticalMonths = round(total / monthly, 2);
  const fullMonths = Math.floor(total / monthly);
  const remainderGb = round(total - fullMonths * monthly, 2);
  const nominalUnitPrice = isPosNum(Number(priceCny)) ? round(Number(priceCny) / total, 4) : null;
  const monthlyEffectiveCost = isPosNum(Number(priceCny)) && theoreticalMonths > 0 ? round(Number(priceCny) / theoreticalMonths, 2) : null;

  return {
    valid: true,
    totalQuotaGb: total,
    monthlyBilledGb: monthly,
    theoreticalMonths,
    fullMonths,
    remainderGb,
    nominalUnitPrice,
    monthlyEffectiveCost,
    summaryText: `总额 ${total}GB 按每月 ${monthly}GB 计费消耗，理论可用 ${theoreticalMonths} 个月（可完整覆盖 ${fullMonths} 个月，剩余 ${remainderGb}GB）。注意：一次性总额度不等于每月重置，且须核实有效期条款。`,
  };
}

/**
 * 4. 逐期覆盖率、闲置量、缺口与实际覆盖单位成本（V4.0 第 14 节）
 */
export function calcCoverageEconomics({ demandGb, quotaGb, actualPaidCny }) {
  const demand = Number(demandGb);
  const quota = Number(quotaGb);
  const paid = Number(actualPaidCny);
  if (!Number.isFinite(demand) || demand < 0 || !isPosNum(quota) || !isPosNum(paid)) {
    return { valid: false, error: '需求流量须 ≥ 0，可用额度与实际支付金额须 > 0。' };
  }

  const coveredGb = round(Math.min(demand, quota), 2);
  const deficitGb = round(Math.max(demand - quota, 0), 2);
  const idleGb = round(Math.max(quota - demand, 0), 2);
  const utilizationPct = round((coveredGb / quota) * 100, 1);
  const nominalUnitPrice = round(paid / quota, 4);
  const effectiveUnitCost = coveredGb > 0 ? round(paid / coveredGb, 4) : null;

  return {
    valid: true,
    demandGb: demand,
    quotaGb: quota,
    actualPaidCny: paid,
    coveredGb,
    deficitGb,
    idleGb,
    utilizationPct,
    nominalUnitPrice,
    effectiveUnitCost,
  };
}

/**
 * 5. 月度流量场景估算器
 */
export function estimateMonthlyTraffic({
  webWorkHoursPerDay = 2,
  aiSessionsPerDay = 20,
  hdVideoHoursPerWeek = 3,
  uhdVideoHoursPerWeek = 0,
  devDownloadsGbPerMonth = 5,
  multiplier = 1,
}) {
  const clamp = (x) => Math.max(0, Number(x) || 0);
  const webGb = clamp(webWorkHoursPerDay) * 0.08 * 30;
  const aiGb = clamp(aiSessionsPerDay) * 0.015 * 30;
  const hdGb = clamp(hdVideoHoursPerWeek) * 1.8 * 4.33;
  const uhdGb = clamp(uhdVideoHoursPerWeek) * 6.5 * 4.33;
  const devGb = clamp(devDownloadsGbPerMonth);
  const rawTotal = round(webGb + aiGb + hdGb + uhdGb + devGb, 1);
  const mult = Math.max(0.5, Number(multiplier) || 1);
  const billedTotal = round(rawTotal * mult, 1);
  const recommendedWithBuffer = Math.ceil(billedTotal * 1.25);

  return {
    valid: true,
    breakdown: {
      webWorkGb: round(webGb, 1),
      aiUsageGb: round(aiGb, 1),
      hdVideoGb: round(hdGb, 1),
      uhdVideoGb: round(uhdGb, 1),
      devDownloadsGb: round(devGb, 1),
    },
    rawTotalGb: rawTotal,
    multiplier: mult,
    billedTotalGb: billedTotal,
    recommendedWithBufferGb: recommendedWithBuffer,
    note: '估算基于典型网页/AI/1080p/4K码率假设，保留 25% 冗余缓冲，实际消耗以客户端统计为准。',
  };
}

/**
 * 6. AI 短剧与漫剧制作成本估算（V4.0 第 20 节）
 */
export function calcShortDramaBudget({
  episodes = 10,
  secondsPerEpisode = 90,
  reworkFactor = 2.5,
  unitPricePerSecond = 0.35,
  membershipAmortized = 0,
  assetsCost = 0,
  voiceCost = 0,
  laborCost = 0,
  otherCost = 0,
}) {
  const ep = Number(episodes);
  const sec = Number(secondsPerEpisode);
  const factor = Number(reworkFactor);
  const unit = Number(unitPricePerSecond);
  if (!isPosNum(ep) || !isPosNum(sec) || !isPosNum(factor) || !Number.isFinite(unit) || unit < 0) {
    return { valid: false, error: '集数、单集秒数与返工系数须大于 0，单价须 ≥ 0。' };
  }
  const generatedSeconds = round(ep * sec * factor, 1);
  const generationCost = round(generatedSeconds * unit, 2);
  const extras =
    Math.max(0, Number(membershipAmortized) || 0) +
    Math.max(0, Number(assetsCost) || 0) +
    Math.max(0, Number(voiceCost) || 0) +
    Math.max(0, Number(laborCost) || 0) +
    Math.max(0, Number(otherCost) || 0);
  const totalBudget = round(generationCost + extras, 2);

  return {
    valid: true,
    generatedSeconds,
    generationCost,
    extrasCost: round(extras, 2),
    totalBudget,
    costPerFinishedEpisode: round(totalBudget / ep, 2),
    note: '以上为按用户输入参数计算的估算值，不代表平台固定报价或成片商用授权承诺。',
  };
}
