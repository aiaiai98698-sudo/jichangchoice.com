/**
 * 机场选择 JichangChoice — 三态必要条件筛选与套餐比较算法 (src/lib/selector-engine.mjs)
 * 纯函数实现，零佣金排序干预，浏览器与 Node 测试共用。
 */

export const STATE = Object.freeze({
  MATCH: 'MATCH',
  MISMATCH: 'MISMATCH',
  UNKNOWN: 'UNKNOWN',
});

export const STATE_LABELS_ZH = Object.freeze({
  MATCH: '符合条件',
  MISMATCH: '不符合',
  UNKNOWN: '待确认',
});

export const CYCLE_LABELS_ZH = Object.freeze({
  monthly: '月付',
  quarterly: '季付',
  semiannual: '半年付',
  annual: '年付',
  one_time: '一次性总量',
  free: '免费体验',
  unknown: '周期未注明',
});

function round2(n) {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

/**
 * 评估单个套餐是否符合用户设定的必要条件与偏好条件
 * @param {object} plan 规范化套餐对象
 * @param {object} criteria 用户筛选条件
 */
export function evaluatePlan(plan, criteria = {}) {
  const {
    firstPaymentBudgetCny = null,
    maxMonthlyAvgCny = null,
    monthlyTrafficGb = null,
    expectedMonths = 1,
    billingCyclePreference = 'any',
    deviceCount = 1,
    requireSimultaneousOnline = false,
    clientRequirement = 'any',
    acceptPrepay = true,
    acceptOneTime = true,
    includeHistorical = false,
  } = criteria;

  const checks = [];
  const satisfied = [];
  const conflicts = [];
  const missingEvidence = [];
  const calcSteps = [];

  const pushCheck = (key, label, status, detail) => {
    checks.push({ key, label, status, detail });
    if (status === STATE.MATCH) satisfied.push({ key, label, detail });
    else if (status === STATE.MISMATCH) conflicts.push({ key, label, detail });
    else missingEvidence.push({ key, label, detail });
  };

  // 0. 历史归档检查
  if (plan.isHistorical && !includeHistorical) {
    pushCheck('historical', '在售与档案状态', STATE.MISMATCH, '该品牌属于历史归档档案，缺少现行核验依据，不纳入在售比较。');
  }

  // 1. 首次实际付款预算（严禁以年付折合月价替代首次实际付款）
  if (firstPaymentBudgetCny !== null && firstPaymentBudgetCny !== undefined && firstPaymentBudgetCny !== '') {
    const budget = Number(firstPaymentBudgetCny);
    if (!Number.isFinite(budget) || budget <= 0) {
      pushCheck('firstPaymentBudget', '首次付款预算', STATE.UNKNOWN, '请输入大于 0 的有效首次预算金额。');
    } else if (plan.currency && plan.currency !== 'CNY') {
      pushCheck('firstPaymentBudget', '首次付款预算', STATE.UNKNOWN, `套餐标价币种为 ${plan.currency}，需按实时汇率换算人民币后核对。`);
    } else if (plan.priceCny === null || plan.priceCny === undefined) {
      pushCheck('firstPaymentBudget', '首次付款预算', STATE.UNKNOWN, '原始资料缺少该档实际首次付款总额（仅见折算或待核实），无法确认是否在预算内。');
    } else {
      calcSteps.push(`实际首付 ¥${plan.priceCny} vs 预算上限 ¥${budget}`);
      if (plan.priceCny <= budget) {
        pushCheck('firstPaymentBudget', '首次付款预算', STATE.MATCH, `实际首次付款 ¥${plan.priceCny} ≤ 预算 ¥${budget}。`);
      } else {
        const extraNote = plan.billingCycle === 'annual' && plan.approxMonthlyCny
          ? `（尽管折合月均约 ¥${plan.approxMonthlyCny}/月，但首次仍须实付 ¥${plan.priceCny}）`
          : '';
        pushCheck('firstPaymentBudget', '首次付款预算', STATE.MISMATCH, `实际首次付款 ¥${plan.priceCny} 超出预算 ¥${budget}${extraNote}。`);
      }
    }
  }

  // 2. 可接受月均成本（可选必要条件）
  if (maxMonthlyAvgCny !== null && maxMonthlyAvgCny !== undefined && maxMonthlyAvgCny !== '') {
    const cap = Number(maxMonthlyAvgCny);
    if (Number.isFinite(cap) && cap > 0) {
      let monthlyEquiv = null;
      if (plan.billingCycle === 'monthly' && plan.priceCny !== null) monthlyEquiv = plan.priceCny;
      else if (plan.billingCycle === 'quarterly' && plan.priceCny !== null) monthlyEquiv = round2(plan.priceCny / 3);
      else if (plan.billingCycle === 'semiannual' && plan.priceCny !== null) monthlyEquiv = round2(plan.priceCny / 6);
      else if (plan.billingCycle === 'annual' && plan.priceCny !== null) monthlyEquiv = round2(plan.priceCny / 12);
      else if (plan.approxMonthlyCny !== null) monthlyEquiv = plan.approxMonthlyCny;
      else if (plan.billingCycle === 'one_time' && plan.priceCny !== null && expectedMonths > 0) {
        monthlyEquiv = round2(plan.priceCny / expectedMonths);
      }

      if (monthlyEquiv === null) {
        pushCheck('monthlyAvgCost', '可接受月均成本', STATE.UNKNOWN, '缺少完整价格或周期数据，无法核算月均成本。');
      } else if (monthlyEquiv <= cap) {
        pushCheck('monthlyAvgCost', '可接受月均成本', STATE.MATCH, `折算月均约 ¥${monthlyEquiv}/月 ≤ 上限 ¥${cap}/月。`);
      } else {
        pushCheck('monthlyAvgCost', '可接受月均成本', STATE.MISMATCH, `折算月均约 ¥${monthlyEquiv}/月 高于上限 ¥${cap}/月。`);
      }
    }
  }

  // 3. 付款周期接受度与偏好
  if (!acceptPrepay && ['annual', 'semiannual', 'quarterly'].includes(plan.billingCycle)) {
    pushCheck('prepayPolicy', '长期预付接受度', STATE.MISMATCH, `用户不接受长期预付，该套餐为${CYCLE_LABELS_ZH[plan.billingCycle] || plan.billingCycle}。`);
  }
  if (!acceptOneTime && plan.billingCycle === 'one_time') {
    pushCheck('oneTimePolicy', '一次性套餐接受度', STATE.MISMATCH, '用户排除了按量/一次性流量套餐。');
  }
  if (billingCyclePreference && billingCyclePreference !== 'any') {
    if (plan.billingCycle === 'unknown') {
      pushCheck('billingCycle', '付款周期', STATE.UNKNOWN, '该套餐计费周期未在原始资料中明确标注。');
    } else if (plan.billingCycle === billingCyclePreference) {
      pushCheck('billingCycle', '付款周期', STATE.MATCH, `计费方式为${CYCLE_LABELS_ZH[plan.billingCycle]}，与设定一致。`);
    } else {
      pushCheck('billingCycle', '付款周期', STATE.MISMATCH, `套餐为${CYCLE_LABELS_ZH[plan.billingCycle] || plan.billingCycle}，与设定的${CYCLE_LABELS_ZH[billingCyclePreference]}不符。`);
    }
  }

  // 4. 每月计费流量需求（区分月度重置额度与一次性总量，绝不把一次性总量当作每月流量）
  if (monthlyTrafficGb !== null && monthlyTrafficGb !== undefined && monthlyTrafficGb !== '') {
    const needGb = Number(monthlyTrafficGb);
    const months = Math.max(1, Number(expectedMonths) || 1);
    if (!Number.isFinite(needGb) || needGb < 0) {
      pushCheck('traffic', '每月计费流量', STATE.UNKNOWN, '请输入有效的流量需求数值（GB）。');
    } else if (plan.billingCycle === 'one_time') {
      if (plan.totalQuotaGb === null || plan.totalQuotaGb === undefined) {
        pushCheck('traffic', '一次性总流量', STATE.UNKNOWN, '原始资料未注明一次性流量总额度。');
      } else {
        const neededTotal = round2(needGb * months);
        const estMonths = needGb > 0 ? round2(plan.totalQuotaGb / needGb) : null;
        calcSteps.push(`一次性总量 ${plan.totalQuotaGb}GB ÷ 每月 ${needGb}GB = 理论可用 ${estMonths ?? '∞'} 个月（设定 ${months} 个月共需 ${neededTotal}GB）`);
        if (plan.totalQuotaGb >= neededTotal) {
          pushCheck('traffic', '一次性流量覆盖', STATE.MATCH, `一次性总量 ${plan.totalQuotaGb}GB 可覆盖 ${months} 个月共 ${neededTotal}GB 需求（非每月重置额度）。`);
        } else {
          pushCheck('traffic', '一次性流量覆盖', STATE.MISMATCH, `一次性总量仅 ${plan.totalQuotaGb}GB（非每月 ${plan.totalQuotaGb}GB），不足以覆盖 ${months} 个月共 ${neededTotal}GB 需求。`);
        }
      }
    } else if (plan.resetCycle === 'annual_total' && plan.totalQuotaGb !== null) {
      const avgPerMonth = round2(plan.totalQuotaGb / 12);
      calcSteps.push(`全年总额 ${plan.totalQuotaGb}GB ÷ 12 = 月均 ${avgPerMonth}GB`);
      if (avgPerMonth >= needGb) {
        pushCheck('traffic', '年度总流量折算', STATE.MATCH, `全年总量 ${plan.totalQuotaGb}GB（月均 ${avgPerMonth}GB）满足 ${needGb}GB/月需求。`);
      } else {
        pushCheck('traffic', '年度总流量折算', STATE.MISMATCH, `全年总量 ${plan.totalQuotaGb}GB（月均仅 ${avgPerMonth}GB），低于 ${needGb}GB/月需求。`);
      }
    } else {
      if (plan.monthlyQuotaGb === null || plan.monthlyQuotaGb === undefined) {
        pushCheck('traffic', '每月计费流量', STATE.UNKNOWN, '原始资料缺少该档每月流量额度或重置周期，待核实。');
      } else {
        calcSteps.push(`套餐月流量 ${plan.monthlyQuotaGb}GB/月 vs 需求 ${needGb}GB/月`);
        if (plan.monthlyQuotaGb >= needGb) {
          pushCheck('traffic', '每月计费流量', STATE.MATCH, `每月额度 ${plan.monthlyQuotaGb}GB ≥ 需求 ${needGb}GB/月。`);
        } else {
          pushCheck('traffic', '每月计费流量', STATE.MISMATCH, `每月额度仅 ${plan.monthlyQuotaGb}GB，低于设定的 ${needGb}GB/月需求。`);
        }
      }
    }
  }

  // 5. 多设备与同时在线限制（未知必须输出 UNKNOWN，不得默认支持或不支持）
  const reqDevices = Number(deviceCount) || 1;
  if (reqDevices > 1 || requireSimultaneousOnline) {
    if (plan.deviceLimit === null || plan.deviceLimit === undefined) {
      pushCheck('devices', '设备与同时在线限制', STATE.UNKNOWN, `用户需要 ${reqDevices} 台设备${requireSimultaneousOnline ? '同时在线' : ''}，但原始资料未给出设备/在线数条款，须购前核实。`);
    } else if (plan.deviceLimit === 'unlimited_vendor_reported') {
      if (requireSimultaneousOnline && plan.onlineLimit === null) {
        pushCheck('devices', '同时在线与 IP 规则', STATE.UNKNOWN, '品牌资料记载不限设备，但未披露同时在线 IP 上限与防共享细则，标记待确认。');
      } else {
        pushCheck('devices', '设备数量条件', STATE.MATCH, `品牌资料记载不限设备（满足 ${reqDevices} 台初步要求，仍建议核对同时在线 IP 条款）。`);
      }
    } else if (typeof plan.deviceLimit === 'number') {
      if (plan.deviceLimit >= reqDevices) {
        pushCheck('devices', '设备数量条件', STATE.MATCH, `资料记载设备上限 ${plan.deviceLimit} 台 ≥ 需求 ${reqDevices} 台。`);
      } else {
        pushCheck('devices', '设备数量条件', STATE.MISMATCH, `资料记载设备上限仅 ${plan.deviceLimit} 台，低于需求的 ${reqDevices} 台。`);
      }
    }
  }

  // 6. 客户端兼容性（三态检查）
  if (clientRequirement && clientRequirement !== 'any') {
    const map = {
      clash: { field: plan.supportsClash, label: 'Clash / Mihomo 订阅兼容' },
      shadowrocket: { field: plan.supportsShadowrocket, label: 'Shadowrocket 订阅兼容' },
      proprietary: { field: plan.supportsProprietary, label: '官方自研/专属客户端' },
    };
    const target = map[clientRequirement];
    if (target) {
      if (target.field === 'supported') {
        pushCheck('client', target.label, STATE.MATCH, `原始资料记载支持 ${target.label}（具体版本与套餐权限购前复核）。`);
      } else if (target.field === 'unsupported') {
        pushCheck('client', target.label, STATE.MISMATCH, `原始资料记载不支持 ${target.label}。`);
      } else if (target.field === 'conditional') {
        if (plan.billingCycle === 'one_time') {
          pushCheck('client', target.label, STATE.MATCH, `资料注明一次性档可支持 ${target.label}，仍建议购前确认。`);
        } else {
          pushCheck('client', target.label, STATE.MISMATCH, `原始资料注明该品牌第三方订阅仅限特定一次性档，当前套餐不满足。`);
        }
      } else {
        pushCheck('client', target.label, STATE.UNKNOWN, `原始资料未明确说明是否支持 ${target.label}，标记待确认。`);
      }
    }
  }

  // 严格三态汇总：任意 MISMATCH -> MISMATCH；否则任意 UNKNOWN -> UNKNOWN；否则 MATCH
  let overallStatus = STATE.MATCH;
  if (conflicts.length > 0) overallStatus = STATE.MISMATCH;
  else if (missingEvidence.length > 0) overallStatus = STATE.UNKNOWN;

  const nominalUnitPrice =
    plan.priceCny !== null && plan.monthlyQuotaGb && plan.billingCycle === 'monthly'
      ? round2(plan.priceCny / plan.monthlyQuotaGb)
      : plan.priceCny !== null && plan.totalQuotaGb && plan.billingCycle === 'one_time'
        ? round2(plan.priceCny / plan.totalQuotaGb)
        : plan.priceCny !== null && plan.monthlyQuotaGb && plan.billingCycle === 'annual'
          ? round2(plan.priceCny / (plan.monthlyQuotaGb * 12))
          : null;

  return {
    planId: plan.planId,
    brandId: plan.brandId,
    brandName: plan.brandName,
    planName: plan.name,
    billingCycle: plan.billingCycle,
    billingCycleZh: CYCLE_LABELS_ZH[plan.billingCycle] || '未知',
    priceCny: plan.priceCny,
    approxMonthlyCny: plan.approxMonthlyCny,
    monthlyQuotaGb: plan.monthlyQuotaGb,
    totalQuotaGb: plan.totalQuotaGb,
    nominalUnitPrice,
    overallStatus,
    overallLabelZh: STATE_LABELS_ZH[overallStatus],
    qualificationNote:
      overallStatus === STATE.MATCH
        ? '按原始资料计算的初步符合（正式付款前请核实实时在售与细则）'
        : overallStatus === STATE.UNKNOWN
          ? '无已知冲突，但存在缺少证据的必要条件，须核实后再定'
          : '存在明确条件冲突，不建议直接选用',
    satisfied,
    conflicts,
    missingEvidence,
    checks,
    calcSteps,
    sourceDate: plan.sourceDate,
    dataStatus: plan.dataStatus,
    brandUrl: `/brands/${plan.brandId}/`,
  };
}

/**
 * 批量筛选并按用户指定的客观维度排序（零佣金干预）
 */
export function filterAndSortPlans(plans, criteria = {}, sortBy = 'status_then_price') {
  const results = plans.map((p) => evaluatePlan(p, criteria));
  const statusRank = { [STATE.MATCH]: 0, [STATE.UNKNOWN]: 1, [STATE.MISMATCH]: 2 };

  const numOrInf = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : Number.POSITIVE_INFINITY);
  const numOrNegInf = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : Number.NEGATIVE_INFINITY);

  results.sort((a, b) => {
    if (sortBy === 'price_asc') {
      return numOrInf(a.priceCny) - numOrInf(b.priceCny) || a.planId.localeCompare(b.planId);
    }
    if (sortBy === 'quota_desc') {
      const qa = a.monthlyQuotaGb ?? a.totalQuotaGb;
      const qb = b.monthlyQuotaGb ?? b.totalQuotaGb;
      return numOrNegInf(qb) - numOrNegInf(qa) || numOrInf(a.priceCny) - numOrInf(b.priceCny);
    }
    if (sortBy === 'unit_price_asc') {
      return numOrInf(a.nominalUnitPrice) - numOrInf(b.nominalUnitPrice) || numOrInf(a.priceCny) - numOrInf(b.priceCny);
    }
    // 默认：先按三态（符合 -> 待确认 -> 不符合），同状态内严格按实际首付升序，绝不按佣金排序
    return (
      statusRank[a.overallStatus] - statusRank[b.overallStatus] ||
      numOrInf(a.priceCny) - numOrInf(b.priceCny) ||
      a.planId.localeCompare(b.planId)
    );
  });

  return {
    criteria,
    sortBy,
    summary: {
      total: results.length,
      match: results.filter((r) => r.overallStatus === STATE.MATCH).length,
      unknown: results.filter((r) => r.overallStatus === STATE.UNKNOWN).length,
      mismatch: results.filter((r) => r.overallStatus === STATE.MISMATCH).length,
    },
    results,
  };
}

/**
 * 多套餐横向客观对比引擎（2–4 档套餐）
 */
export function comparePlans(plans, userUsageGb = 50, expectedMonths = 6) {
  if (!Array.isArray(plans) || plans.length === 0) {
    return { valid: false, reason: '请至少选择 1 档套餐进行比较。', items: [] };
  }
  const months = Math.max(1, Number(expectedMonths) || 1);
  const usage = Math.max(0, Number(userUsageGb) || 0);

  const items = plans.map((p) => {
    const isOneTime = p.billingCycle === 'one_time';
    let periodCost = null;
    if (p.priceCny !== null) {
      if (p.billingCycle === 'monthly') periodCost = round2(p.priceCny * months);
      else if (p.billingCycle === 'quarterly') periodCost = round2(p.priceCny * Math.ceil(months / 3));
      else if (p.billingCycle === 'semiannual') periodCost = round2(p.priceCny * Math.ceil(months / 6));
      else if (p.billingCycle === 'annual') periodCost = round2(p.priceCny * Math.ceil(months / 12));
      else if (isOneTime) periodCost = p.priceCny;
    }

    const totalNeed = round2(usage * months);
    const totalAvail = isOneTime
      ? p.totalQuotaGb
      : p.monthlyQuotaGb !== null
        ? round2(p.monthlyQuotaGb * months)
        : p.totalQuotaGb;

    const covered = totalAvail !== null ? round2(Math.min(totalNeed, totalAvail)) : null;
    const deficit = totalAvail !== null ? round2(Math.max(totalNeed - totalAvail, 0)) : null;
    const idle = totalAvail !== null ? round2(Math.max(totalAvail - totalNeed, 0)) : null;
    const effectiveUnitCost = periodCost !== null && covered && covered > 0 ? round2(periodCost / covered) : null;

    return {
      planId: p.planId,
      brandId: p.brandId,
      brandName: p.brandName,
      planName: p.name,
      billingCycle: p.billingCycle,
      billingCycleZh: CYCLE_LABELS_ZH[p.billingCycle] || '未知',
      firstPaymentCny: p.priceCny,
      estimatedTotalCostForMonths: periodCost,
      monthlyQuotaGb: p.monthlyQuotaGb,
      totalQuotaGb: p.totalQuotaGb,
      coveredGb: covered,
      deficitGb: deficit,
      idleGb: idle,
      effectiveUnitCostCnyPerGb: effectiveUnitCost,
      deviceLimit: p.deviceLimit,
      supportsClash: p.supportsClash,
      isHistorical: p.isHistorical,
      mixedCycleWarning: isOneTime ? '一次性总额度套餐，按总额度扣减，不按月重置。' : null,
    };
  });

  const cycles = new Set(items.map((i) => i.billingCycle));
  return {
    valid: true,
    usageGbPerMonth: usage,
    expectedMonths: months,
    hasMixedBillingCycles: cycles.size > 1,
    hasMixedCurrencies: new Set(plans.map((p) => p.currency || 'CNY')).size > 1,
    items,
  };
}
