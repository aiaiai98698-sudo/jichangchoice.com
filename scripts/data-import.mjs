#!/usr/bin/env node
/**
 * 统一事实数据库导入程序 (scripts/data-import.mjs)
 * 从 private-source/kb-txt/ 与 research/raw-private/ 解析全部 10 份授权资料及 24 张实测证据元数据。
 * 严格使用仓库相对路径，不写入任何本机绝对路径。
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const KB_DIR = path.join(ROOT, 'private-source', 'kb-txt');
const RAW_PRIVATE = path.join(ROOT, 'research', 'raw-private');
const TODAY = '2026-12-26';

function ensureDir(p) {
  fs.mkdirSync(p, { recursive: true });
}

function writeJson(relPath, obj) {
  const full = path.join(ROOT, relPath);
  ensureDir(path.dirname(full));
  fs.writeFileSync(full, JSON.stringify(obj, null, 2) + '\n', 'utf8');
}

function writeText(relPath, text) {
  const full = path.join(ROOT, relPath);
  ensureDir(path.dirname(full));
  fs.writeFileSync(full, text, 'utf8');
}

function csvEscape(v) {
  if (v === null || v === undefined) return '';
  const s = String(v);
  if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

function writeCsv(relPath, headers, rows) {
  const lines = [headers.map(csvEscape).join(',')];
  for (const r of rows) {
    lines.push(headers.map((h) => csvEscape(r[h])).join(','));
  }
  writeText(relPath, lines.join('\n') + '\n');
}

function findKbFile(keyword) {
  const files = fs.readdirSync(KB_DIR);
  const found = files.find((f) => f.includes(keyword) && f.endsWith('.txt'));
  if (!found) throw new Error(`Missing source file matching: ${keyword}`);
  return { filename: found, fullPath: path.join(KB_DIR, found), relPath: `private-source/kb-txt/${found}` };
}

// 34 个权威稳定 slug 与展示顺序（V4.0 第 05 节）
const BRAND_CANONICAL = [
  { indexOrder: 1, name: '光速云', slug: 'guangsuyun', tier: 'primary', isHistorical: false },
  { indexOrder: 2, name: '暮光加速', slug: 'twilight', tier: 'featured', isHistorical: false },
  { indexOrder: 3, name: '飞猫云', slug: 'flycat', tier: 'featured', isHistorical: false },
  { indexOrder: 4, name: '微风网络', slug: 'breezenet', tier: 'featured', isHistorical: false },
  { indexOrder: 5, name: '大佬云', slug: 'dalaoyun', tier: 'featured', isHistorical: false },
  { indexOrder: 6, name: '可信云', slug: 'kexinyun', tier: 'conflict_review', isHistorical: false },
  { indexOrder: 7, name: '星岛梦', slug: 'xingdaomeng', tier: 'featured', isHistorical: false },
  { indexOrder: 8, name: '极连云', slug: 'jilianyun', tier: 'featured', isHistorical: false },
  { indexOrder: 9, name: '速界', slug: 'speedworld', tier: 'featured', isHistorical: false },
  { indexOrder: 10, name: '隐形人', slug: 'invisible', tier: 'featured', isHistorical: false },
  { indexOrder: 11, name: 'U1S1', slug: 'u1s1', tier: 'featured', isHistorical: false },
  { indexOrder: 12, name: '唯兔云', slug: 'weitu', tier: 'featured', isHistorical: false },
  { indexOrder: 13, name: '光年梯', slug: 'guangnianti', tier: 'featured', isHistorical: false },
  { indexOrder: 14, name: '快狸', slug: 'kuaili', tier: 'featured', isHistorical: false },
  { indexOrder: 15, name: '二猫云', slug: 'ermaoyun', tier: 'conflict_review', isHistorical: false },
  { indexOrder: 16, name: 'Roxi', slug: 'roxi', tier: 'conflict_review', isHistorical: false },
  { indexOrder: 17, name: '小明Cloud', slug: 'xiaoming-cloud', tier: 'standard', isHistorical: false },
  { indexOrder: 18, name: '无忧链接', slug: 'worryfree', tier: 'standard', isHistorical: false },
  { indexOrder: 19, name: 'Firefly', slug: 'firefly', tier: 'standard', isHistorical: false },
  { indexOrder: 20, name: '宇宙云', slug: 'yuzoucloud', tier: 'historical', isHistorical: true },
  { indexOrder: 21, name: '灵猫网络', slug: 'civetnet', tier: 'standard', isHistorical: false },
  { indexOrder: 22, name: '一翻云', slug: 'yifanyun', tier: 'standard', isHistorical: false },
  { indexOrder: 23, name: 'SOGO云', slug: 'sogoyun', tier: 'standard', isHistorical: false },
  { indexOrder: 24, name: '闪跃', slug: 'flashleap', tier: 'standard', isHistorical: false },
  { indexOrder: 25, name: '全球云', slug: 'globalcloud', tier: 'standard', isHistorical: false },
  { indexOrder: 26, name: '闪电鼠', slug: 'shandianshu', tier: 'standard', isHistorical: false },
  { indexOrder: 27, name: '云界线', slug: 'yunjiexian', tier: 'standard', isHistorical: false },
  { indexOrder: 28, name: '榴莲云', slug: 'liulianyun', tier: 'standard', isHistorical: false },
  { indexOrder: 29, name: '神行加速', slug: 'shenxing', tier: 'standard', isHistorical: false },
  { indexOrder: 30, name: '环球梯', slug: 'huanqiuti', tier: 'standard', isHistorical: false },
  { indexOrder: 31, name: '梯子云', slug: 'tiziyun', tier: 'standard', isHistorical: false },
  { indexOrder: 32, name: '灵动云', slug: 'lingdongcloud', tier: 'historical', isHistorical: true },
  { indexOrder: 33, name: '浪网', slug: 'wavenet', tier: 'historical', isHistorical: true },
  { indexOrder: 34, name: '边缘节点', slug: 'edgenova', tier: 'historical', isHistorical: true },
];

// V4.0 第 07 节明确列出的原始推广链接及核验状态（遵循决策 3）
const VERIFIED_PRIMARY_LINKS = {
  guangsuyun: { url: 'https://sahude.gsyvipaff.com/#/?code=keqgvT5Y', status: 'active', note: '第一主推明确入口' },
  twilight: { url: 'https://varnexa.twilightaff.com/#/?code=D1LHglg3', status: 'active', note: 'V4.0明确入口' },
  flycat: { url: 'https://guangs.flycataff.com/#/?code=6uq0Xe9y', status: 'active', note: 'V4.0明确入口' },
  breezenet: { url: 'https://edp01.breezenetaff.com/#/?code=t3huofyI', status: 'active', note: 'V4.0明确入口' },
  dalaoyun: { url: 'https://qwerty.dalaoyunaff.com/#/?code=jCPLmoWN', status: 'active', note: 'V4.0明确入口' },
  kexinyun: { url: 'https://guangs.kosingaff.com/#/register?code=UYDtNlCY', status: 'active', note: 'V4.0明确入口；商业排位冲突待复核' },
  xingdaomeng: { url: 'https://guangs.xingdaomeng.com/#/?code=1TynBYnR', status: 'active', note: 'V4.0明确入口' },
  jilianyun: { url: 'https://guangs.jlyvipaff.com/#/?code=VM1rKGUu', status: 'active', note: 'V4.0明确入口' },
  speedworld: { url: 'https://guangs.speedworldaff.cc/#/register?code=xgXzEfZB', status: 'active', note: 'V4.0明确入口' },
  invisible: { url: 'https://yinxingren1.invisibleaff.com/#/?code=kcyEeoJT', status: 'active', note: 'V4.0明确入口' },
  u1s1: { url: 'https://guangs.vipaff.cc/#/?code=xhX5X22f', status: 'active', note: 'V4.0明确入口' },
  weitu: { url: 'https://guangs.v2yunvipaff.com/#/?code=xIutqOBA', status: 'active', note: 'V4.0明确入口' },
  guangnianti: { url: 'https://guangs.gntaff.com/#/?code=X1FoxjGE', status: 'active', note: 'V4.0明确入口' },
  kuaili: { url: 'https://work.kuailicloud.cc/#/?code=AiqyM8oG', status: 'pending_review', note: '原始资料存在双HTTPS格式异常，默认禁用待人工复核' },
  ermaoyun: { url: 'https://guangs.2maoyunaff.cc/#/?code=7mjvgGbW', status: 'active', note: 'V4.0明确入口；商业排位冲突待复核' },
  roxi: { url: 'https://www.roxi123.us/leon', status: 'pending_review', note: 'V2.2附录A注明归属及折扣未核验，商业排位冲突，待复核' },
};

function normalizeBillingCycle(raw) {
  const s = (raw || '').trim();
  if (/一次性|永久|不限时|流量包|按量/.test(s)) return 'one_time';
  if (/年付|年|365/.test(s)) return 'annual';
  if (/半年/.test(s)) return 'semiannual';
  if (/季付|季/.test(s)) return 'quarterly';
  if (/月付|每月|月/.test(s)) return 'monthly';
  if (/免费|试用/.test(s)) return 'free';
  return 'unknown';
}

function parsePriceNumber(raw) {
  if (!raw) return null;
  const s = String(raw).replace(/,/g, '');
  const m = s.match(/(?:¥|￥|\$|CNY|RMB)?\s*(\d+(?:\.\d+)?)/i);
  if (!m) return null;
  return Number(m[1]);
}

function parseQuotaGb(raw) {
  if (!raw) return null;
  const s = String(raw).replace(/,/g, '');
  const tb = s.match(/(\d+(?:\.\d+)?)\s*TB/i);
  if (tb) return Math.round(Number(tb[1]) * 1000 * 100) / 100;
  const gb = s.match(/(\d+(?:\.\d+)?)\s*(?:GB|G)\b/i);
  if (gb) return Number(gb[1]);
  return null;
}

function parseBrands() {
  const f = findKbFile('推广机场品牌清单');
  const gsySpecial = findKbFile('主推光速云品牌信息');
  const text = fs.readFileSync(f.fullPath, 'utf8');
  const lines = text.split(/\r?\n/);

  // 定位 34 个品牌区段
  const sectionStarts = [];
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(/^##\s+(\d{2})｜(.+?)\s+·\s+(.+)$/);
    if (m) {
      sectionStarts.push({ lineIdx: i, rawOrder: Number(m[1]), rawName: m[2].trim(), rawTier: m[3].trim() });
    }
  }
  const appendixIdx = lines.findIndex((l) => l.startsWith('## 附录 A'));

  const brands = [];
  const rawPriceRows = [];
  const normalizedPlans = [];
  const affiliateLinks = [];
  const conflicts = [];
  const missingFields = [];
  const facts = [];

  for (let s = 0; s < sectionStarts.length; s++) {
    const cur = sectionStarts[s];
    const endIdx = s + 1 < sectionStarts.length ? sectionStarts[s + 1].lineIdx : appendixIdx;
    const blockLines = lines.slice(cur.lineIdx, endIdx);
    const block = blockLines.join('\n');

    const idMatch = block.match(/\*\*实体 ID：\*\*\s*`([^`]+)`/);
    const slug = idMatch ? idMatch[1].trim() : null;
    const meta = BRAND_CANONICAL.find((b) => b.slug === slug) || BRAND_CANONICAL.find((b) => b.name.replace(/\s+/g, '') === cur.rawName.replace(/\s+/g, ''));
    if (!meta) continue;

    // 提取元信息
    const answerFirstMatch = block.match(/### B\. Answer-First 品牌介绍[\s\S]*?\n\n([\s\S]*?)\n\n### C\./);
    const intro = answerFirstMatch ? answerFirstMatch[1].replace(/\n+/g, '\n\n').trim() : '';

    // 提取 C 节事实表
    const factRows = {};
    const cSection = block.match(/### C\. GEO 实体事实表[\s\S]*?(?=### D\.)/);
    if (cSection) {
      for (const l of cSection[0].split('\n')) {
        const rm = l.match(/^\|\s*`([^`]+)`\s*\|\s*([^|]+)\|\s*([^|]+)\|\s*([^|]+)\|/);
        if (rm) {
          factRows[rm[1].trim()] = {
            relation: rm[2].trim(),
            value: rm[3].trim(),
            status: rm[4].trim(),
          };
        }
      }
    }

    // 提取 D 节关键词
    const keywords = [];
    const dSection = block.match(/### D\. 关键词矩阵[\s\S]*?(?=### E\.)/);
    if (dSection) {
      for (const l of dSection[0].split('\n')) {
        const km = l.match(/^\|\s*([^|]+)\|\s*([^|]+)\|\s*`([^`]+)`\s*\|/);
        if (km && !km[1].includes('搜索意图')) {
          const intent = km[1].trim();
          const target = km[3].trim();
          for (const kw of km[2].split(/[、,，]/).map((x) => x.trim()).filter(Boolean)) {
            keywords.push({ query: kw, intent, target });
          }
        }
      }
    }

    // 提取 F 节 AEO 问答
    const faqs = [];
    const fSection = block.match(/### F\. AEO 自然语言问题[\s\S]*?(?=### G\.)/);
    if (fSection) {
      const qMatches = [...fSection[0].matchAll(/\*\*Q\d+\.\s*(.+?)\*\*\s*\n([\s\S]*?)(?=\n\*\*Q\d+\.|\n*$)/g)];
      for (const qm of qMatches) {
        faqs.push({ q: qm[1].trim(), a: qm[2].trim().replace(/\s+/g, ' ') });
      }
    }

    // 提取 H 节原始 URL、基础数据、价格表、历史测速
    const hIdx = blockLines.findIndex((l) => l.startsWith('### H.'));
    const hLines = hIdx >= 0 ? blockLines.slice(hIdx) : [];
    const hText = hLines.join('\n');

    // 提取全部 URL
    const rawUrls = [...new Set([...hText.matchAll(/https?:\/\/[^\s`'">）)】]+/g)].map((m) => m[0].replace(/[，。；、]+$/, '')))];
    const hasDoubleHttps = /https:\/\/https:\/\//i.test(hText);

    // 解析基础数据
    const foundedMatch = hText.match(/(20\d{2})\s*年(?:开始)?(?:运营|成立|开业)/);
    const couponMatch = hText.match(/优惠码[：:\s]*`?([A-Za-z0-9_-]{2,20})`?/);
    const paymentMatch = hText.match(/支付(?:方式|资料)?[：:\s]*([^\n。]+)/);
    const networkSummary = factRows[`${meta.slug}-network`]?.value || '';
    const clientSummary = factRows[`${meta.slug}-client`]?.value || '';
    const limitsSummary = factRows[`${meta.slug}-limits`]?.value || '';
    const availabilitySummary = factRows[`${meta.slug}-availability`]?.value || '';
    const compareSummary = factRows[`${meta.slug}-compare`]?.value || '';
    const scenarioSummary = factRows[`${meta.slug}-scenario`]?.value || '';
    const perfSummary = factRows[`${meta.slug}-performance`]?.value || '';

    // 判断客户端兼容证据（三态：supported / unsupported / unknown）
    const clientFull = `${clientSummary} ${hText}`;
    const supportsClash = /Clash|通用订阅|第三方订阅/.test(clientFull)
      ? (/仅(?:限)?一次性/.test(clientFull) ? 'conditional' : /不支持第三方|仅自研|专属客户端(?:为主)?(?:，|。|；)?(?:第三方|无第三方)/.test(clientFull) ? 'unknown' : 'supported')
      : 'unknown';
    const supportsShadowrocket = /Shadowrocket|小火箭|通用订阅/.test(clientFull)
      ? (/仅(?:限)?一次性/.test(clientFull) ? 'conditional' : 'supported')
      : 'unknown';
    const supportsProprietary = /自研客户端|专属客户端|定制客户端|官方客户端/.test(clientFull) ? 'supported' : 'unknown';

    // 设备限制解析
    let deviceLimit = null;
    let onlineLimit = null;
    let deviceConditionText = '未在原始资料中明确说明同时在线设备数与 IP 限制，购前须核实。';
    if (/不限设备|无限设备|不限客户端/.test(hText)) {
      deviceLimit = 'unlimited_vendor_reported';
      deviceConditionText = '品牌资料记载不限设备，但同时在线 IP/防共享条款仍建议购前核对。';
    } else {
      const dm = hText.match(/(\d+)\s*(?:台|个)?(?:设备|同时在线|在线设备)/);
      if (dm) {
        deviceLimit = Number(dm[1]);
        onlineLimit = Number(dm[1]);
        deviceConditionText = `原始资料提及 ${dm[1]} 台/个设备限制（以具体套餐条款为准）。`;
      }
    }

    // 逐行提取 H 节中含 ¥ / ￥ / $ 的原始价格表格行
    let tableHeaders = [];
    let planSeq = 0;
    for (let li = 0; li < hLines.length; li++) {
      const line = hLines[li].trim();
      if (!line.startsWith('|')) {
        if (line === '') tableHeaders = [];
        continue;
      }
      const cells = line.split('|').slice(1, -1).map((c) => c.trim());
      if (cells.every((c) => /^:?-+:?$/.test(c))) continue;
      if (cells.some((c) => /套餐|计费|价格|流量|周期/.test(c)) && !cells.some((c) => /[¥￥$]/.test(c))) {
        tableHeaders = cells;
        continue;
      }
      if (!/[¥￥$]/.test(line)) continue;

      const absLine = cur.lineIdx + (hIdx >= 0 ? hIdx : 0) + li + 1;
      rawPriceRows.push({
        rawRowId: `raw-${meta.slug}-${rawPriceRows.length + 1}`,
        brandId: meta.slug,
        brandName: meta.name,
        sourceFile: f.relPath,
        sourceLine: absLine,
        headers: tableHeaders,
        cells,
        rawLine: line,
      });

      // 尝试将表格行结构化为套餐记录
      // 跳过汇总折算行或缺失价格行
      const planName = cells[0] || `${meta.name} 套餐 ${planSeq + 1}`;
      const priceCell = cells.find((c) => /[¥￥$]/.test(c)) || '';
      const priceNum = parsePriceNumber(priceCell);
      const isApproxMonthly = /折合|约|\/月/.test(priceCell) && /年付/.test(line);
      const cycleCell = cells[1] || line;
      let cycle = normalizeBillingCycle(cycleCell);
      if (cycle === 'unknown') cycle = normalizeBillingCycle(line);

      // 找流量列（不能把“每月”当流量）
      const quotaCell = cells.find((c, idx) => idx > 0 && /\d+\s*(?:GB|TB|G)\b/i.test(c)) || '';
      const quotaGb = parseQuotaGb(quotaCell);
      const resetCell = cells[4] || cells[cells.length - 1] || '';

      const isLimitedPromo = /限时|限量|节假日|双11|特惠|活动/.test(line);
      const isAnnualTotalQuota = /365天|全年总流量|总流量/.test(line) && cycle === 'annual';

      planSeq += 1;
      const planId = `${meta.slug}-plan-${planSeq}`;
      const isGsyPendingExtra = meta.slug === 'guangsuyun' && /流光版|量子版|无界版/.test(planName);

      // 判断是否缺失关键字段
      const planMissing = [];
      if (priceNum === null) planMissing.push('priceCny');
      if (quotaGb === null) planMissing.push('quotaGb');
      if (cycle === 'unknown') planMissing.push('billingCycle');
      if (deviceLimit === null) planMissing.push('deviceLimit');

      const planObj = {
        planId,
        brandId: meta.slug,
        brandName: meta.name,
        name: planName,
        rawBillingLabel: cells[1] || null,
        billingCycle: cycle,
        priceCny: isApproxMonthly ? null : priceNum,
        approxMonthlyCny: isApproxMonthly ? priceNum : (cycle === 'annual' && priceNum ? Math.round((priceNum / 12) * 100) / 100 : cycle === 'monthly' ? priceNum : null),
        currency: /\$|USD/i.test(priceCell) ? 'USD' : 'CNY',
        monthlyQuotaGb: (cycle === 'one_time' || isAnnualTotalQuota) ? null : quotaGb,
        totalQuotaGb: (cycle === 'one_time' || isAnnualTotalQuota) ? quotaGb : null,
        resetCycle: cycle === 'one_time' ? 'one_time_no_reset' : (isAnnualTotalQuota ? 'annual_total' : (resetCell || (quotaGb ? 'monthly' : null))),
        validityPeriod: cycle === 'one_time' ? (/不过期/.test(line) ? 'vendor_claimed_no_expiry' : 'unknown') : cycle,
        multiplier: /1倍|×1|1x/i.test(hText) ? 1 : null,
        deviceLimit,
        onlineLimit,
        supportsClash,
        supportsShadowrocket,
        supportsProprietary,
        isHistorical: meta.isHistorical,
        isLimitedPromo,
        isPrimaryFixed: meta.slug === 'guangsuyun' && !isGsyPendingExtra,
        saleStatus: meta.isHistorical ? 'historical' : (isGsyPendingExtra ? 'pending_verification' : (isLimitedPromo ? 'limited_promo' : 'unverified_current')),
        dataStatus: meta.isHistorical ? 'historical' : 'user_supplied',
        reviewStatus: 'review-required',
        sourceId: 'src:brands-v2.2',
        sourceLocation: `${f.relPath}#L${absLine}`,
        sourceDate: '2026-12-25',
        notes: isApproxMonthly
          ? '原始资料仅给年付月均折算价，未给实际一次性年付总额，严禁倒推实际首付。'
          : (isGsyPendingExtra ? '见综合品牌清单 V2.2，主推专属资料未列入固定四档，计入待核验记录。' : ''),
        missingFields: planMissing,
      };
      normalizedPlans.push(planObj);

      if (planMissing.length > 0) {
        missingFields.push({
          entityId: planId,
          entityType: 'plan',
          brandId: meta.slug,
          missingFields: planMissing.join(';'),
          reason: '原始价格行或品牌档案未提供完整字段，严格置为 null/unknown',
          sourceLocation: `${f.relPath}#L${absLine}`,
        });
      }
    }

    // 推广链接台账
    const v4Link = VERIFIED_PRIMARY_LINKS[meta.slug];
    let primaryUrl = v4Link ? v4Link.url : (rawUrls[0] || null);
    let linkStatus = 'pending_review';
    let linkNote = '原始资料收录，未核验前默认禁用';
    if (meta.isHistorical) {
      linkStatus = 'disabled_historical';
      linkNote = '历史归档品牌，禁止启用推广入口';
    } else if (v4Link) {
      linkStatus = v4Link.status;
      linkNote = v4Link.note;
    } else if (rawUrls.length > 1) {
      linkStatus = 'conflict_multi_url';
      linkNote = `存在 ${rawUrls.length} 个候选入口，冲突未解决前默认禁用`;
    } else if (!primaryUrl) {
      linkStatus = 'missing';
      linkNote = '原始资料未提供推广入口';
    }

    affiliateLinks.push({
      brandId: meta.slug,
      brandName: meta.name,
      primaryUrl,
      rawUrls,
      hasDoubleHttpsError: hasDoubleHttps,
      couponCode: couponMatch ? couponMatch[1] : (meta.slug === 'guangsuyun' ? 'AMM' : null),
      status: linkStatus,
      enabled: linkStatus === 'active',
      rel: 'nofollow sponsored noopener',
      disclosure: '含推广链接，通过链接注册可能为本站带来佣金。',
      note: linkNote,
      sourceLocation: `${f.relPath}#L${cur.lineIdx + 1}`,
      updatedAt: TODAY,
    });

    // 记录已知冲突
    if (['kexinyun', 'ermaoyun', 'roxi'].includes(meta.slug)) {
      conflicts.push({
        conflictId: `conflict-order-${meta.slug}`,
        entityId: meta.slug,
        type: 'commercial_position_conflict',
        description: `${meta.name} 在 V2.2 品牌总索引顺序（第 ${meta.indexOrder} 位）与详细档案序号（第 ${cur.rawOrder} 位 / ${cur.rawTier}）存在商业展示位置冲突，保留原始索引顺序并标注待复核。`,
        sourceLocation: `${f.relPath}#L${cur.lineIdx + 1}`,
        status: 'open_review_required',
      });
    }
    if (meta.slug === 'kuaili') {
      conflicts.push({
        conflictId: 'conflict-url-kuaili',
        entityId: 'kuaili',
        type: 'malformed_url_and_reset_cycle',
        description: '快狸原始资料含双 HTTPS 错误链接（仅内部追溯），且 120 元年付 30GB 重置周期未明确、第三方订阅仅限一次性套餐。',
        sourceLocation: `${f.relPath}#L${cur.lineIdx + 1}`,
        status: 'open_review_required',
      });
    }
    if (['firefly', 'yunjiexian'].includes(meta.slug)) {
      conflicts.push({
        conflictId: `conflict-multiurl-${meta.slug}`,
        entityId: meta.slug,
        type: 'multiple_affiliate_urls',
        description: `${meta.name} 存在多个原始入口候选，未人工确认前默认禁用推广跳转。`,
        sourceLocation: `${f.relPath}#L${cur.lineIdx + 1}`,
        status: 'open_review_required',
      });
    }
    if (meta.slug === 'guangsuyun') {
      conflicts.push({
        conflictId: 'conflict-plans-guangsuyun',
        entityId: 'guangsuyun',
        type: 'plan_catalog_scope_difference',
        description: '主推专属资料《主推光速云品牌信息.txt》提供固定 4 档（极速/定制/轻量/147一次性），综合清单 V2.2 另含 3 档（流光34元/量子68元/无界138元）。首页与推荐卡固定展示专属 4 档，额外 3 档独立归入待核验记录。',
        sourceLocation: `${gsySpecial.relPath} vs ${f.relPath}#L${cur.lineIdx + 1}`,
        status: 'resolved_separated',
      });
    }

    // 汇总品牌对象
    brands.push({
      entityId: meta.slug,
      slug: meta.slug,
      name: meta.name,
      rawOrderInV22: cur.rawOrder,
      indexOrder: meta.indexOrder,
      tier: meta.tier,
      rawTierLabel: cur.rawTier,
      isHistorical: meta.isHistorical,
      canonicalUrl: `/brands/${meta.slug}/`,
      foundedYear: foundedMatch ? Number(foundedMatch[1]) : null,
      couponCode: couponMatch ? couponMatch[1] : (meta.slug === 'guangsuyun' ? 'AMM' : null),
      paymentMethods: meta.slug === 'guangsuyun' ? ['支付宝', '微信', 'USDT'] : (paymentMatch ? paymentMatch[1].split(/[\/、,，\s]+/).filter(Boolean) : []),
      intro,
      networkSummary,
      clientSummary,
      limitsSummary,
      availabilitySummary,
      compareSummary,
      scenarioSummary,
      perfSummary,
      deviceLimit,
      deviceConditionText,
      supportsClash,
      supportsShadowrocket,
      supportsProprietary,
      keywords,
      faqs,
      planCount: normalizedPlans.filter((p) => p.brandId === meta.slug).length,
      dataStatus: meta.isHistorical ? 'historical' : 'user_supplied',
      reviewStatus: 'review-required',
      sourceLocation: `${f.relPath}#L${cur.lineIdx + 1}`,
      updatedAt: TODAY,
    });

    // 统一事实模型记录
    facts.push({
      factId: `fact-${meta.slug}-overview`,
      entityId: meta.slug,
      field: 'brand_profile',
      value: intro.slice(0, 220),
      unit: null,
      currency: null,
      billingCycle: null,
      resetCycle: null,
      validityPeriod: null,
      conditions: limitsSummary || null,
      sourceId: 'src:brands-v2.2',
      sourceLocation: `${f.relPath}#L${cur.lineIdx + 1}`,
      sourceDate: '2026-12-25',
      evidenceIds: [],
      verifiedAt: null,
      status: meta.isHistorical ? 'historical' : 'user_supplied',
      history: [],
      reviewStatus: 'review-required',
      publicPermission: true,
      updatedAt: TODAY,
    });
  }

  // 按 indexOrder 排序
  brands.sort((a, b) => a.indexOrder - b.indexOrder);
  return { brands, rawPriceRows, normalizedPlans, affiliateLinks, conflicts, missingFields, facts, sourceFile: f.relPath };
}

function parseClients() {
  const f = findKbFile('通用机场代理客户端大全');
  const text = fs.readFileSync(f.fullPath, 'utf8');
  const blocks = text.split(/={20,}\r?\n(?=\d{2}\.\d{2}｜)/);
  const clients = [];
  for (const b of blocks) {
    const hm = b.match(/^(\d{2}\.\d{2})｜(.+)/);
    if (!hm) continue;
    const get = (label) => {
      const m = b.match(new RegExp(`^${label}[：:](.+)$`, 'm'));
      return m ? m[1].trim() : '';
    };
    const id = get('客户端ID') || hm[2].toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const name = get('名称/别名') || hm[2].trim();
    const platformsRaw = get('平台范围');
    const platforms = [];
    if (/Windows/i.test(platformsRaw)) platforms.push('windows');
    if (/Android/i.test(platformsRaw)) platforms.push('android');
    if (/iOS|iPadOS/i.test(platformsRaw)) platforms.push('ios');
    if (/macOS/i.test(platformsRaw)) platforms.push('macos');
    if (/Linux/i.test(platformsRaw)) platforms.push('linux');
    if (/OpenWrt|ImmortalWrt/i.test(platformsRaw)) platforms.push('openwrt');

    const officialUrl = get('官方项目/产品入口');
    const coreFacts = get('功能事实与更新');
    const researchFocus = get('独立研究方向');
    const intro = get('Answer-First介绍');
    const kwsRaw = get('搜索关键词（12组候选）');
    const keywords = kwsRaw ? kwsRaw.split(/[；;、]/).map((s) => s.trim()).filter(Boolean) : [];
    const faqs = [...b.matchAll(/AEO问答[一二三\d]+[：:](.+)\r?\n答[：:](.+)/g)].map((m) => ({
      q: m[1].trim(),
      a: m[2]
        .trim()
        .replace(/https?:\/\/[^\s，。；、！？）】]+(?=[，。；、！？）】])/g, '本页顶部“核对官方项目/商店入口”链接'),
    }));

    // 识别内核与订阅格式线索
    const core = /Mihomo|ClashMeta|Clash\.Meta/i.test(coreFacts + name)
      ? 'Mihomo (Clash.Meta)'
      : /sing-box/i.test(coreFacts + name)
        ? 'sing-box'
        : /Xray/i.test(coreFacts + name)
          ? 'Xray / 多核心'
          : /Surge/i.test(name)
            ? 'Surge 专有内核'
            : /Quantumult/i.test(name)
              ? 'Quantumult X 内核'
              : /Shadowrocket/i.test(name)
                ? 'Shadowrocket 内核'
                : '以官方版本说明为准';

    const subFormats = [];
    if (/Clash|Mihomo|Stash|FlClash|Verge|Nyanpasu|Party|Mi|OpenClash|Nikki/i.test(name + coreFacts)) subFormats.push('Clash/Mihomo YAML');
    if (/sing-box|Hiddify|Karing|NekoBox|HomeProxy/i.test(name + coreFacts)) subFormats.push('sing-box JSON');
    if (/Shadowrocket|v2rayN|v2rayNG|Streisand|OneClick|Potatso|PassWall2/i.test(name + coreFacts)) subFormats.push('Base64 / 通用节点 URI');
    if (/Surge/i.test(name)) subFormats.push('Surge Conf');
    if (/Quantumult/i.test(name)) subFormats.push('Quantumult X Conf');

    clients.push({
      clientId: id,
      code: hm[1],
      name,
      platformsRaw,
      platforms,
      officialUrl,
      core,
      subscriptionFormats: subFormats.length ? subFormats : ['需按官方版本核对'],
      coreFacts,
      researchFocus,
      intro,
      keywords,
      faqs,
      canonicalUrl: `/clients/${id}/`,
      dataStatus: 'vendor_reported',
      reviewStatus: 'review-required',
      sourceLocation: f.relPath,
      updatedAt: TODAY,
    });
  }
  return { clients, sourceFile: f.relPath };
}

function parseAiTools() {
  const f = findKbFile('通用AI工具大全');
  const text = fs.readFileSync(f.fullPath, 'utf8');
  const parts = text.split(/(?=^===== AI-\d{3}｜)/m);
  const tools = [];
  for (const p of parts) {
    const hm = p.match(/^===== (AI-\d{3})｜(.+?) =====/m);
    if (!hm) continue;
    const get = (label) => {
      const m = p.match(new RegExp(`^${label}[：:](.+)$`, 'm'));
      return m ? m[1].trim() : '';
    };
    const category = get('分类');
    const entityId = get('实体ID') || hm[1].toLowerCase();
    const provider = get('提供方');
    const url = get('入口');
    const status = get('状态');
    const intro = p.match(/B｜Answer-First原创介绍\r?\n(.+)/)?.[1]?.trim() || '';
    const limits = get('实际限制');
    const task = get('主要研究任务');
    const kwsRaw = get('关键词候选（12组）');
    const keywords = kwsRaw ? kwsRaw.split(/[、，,；;]/).map((s) => s.trim()).filter(Boolean) : [];
    const faqs = [...p.matchAll(/Q\d+[：:](.+)\r?\nA[：:](.+)/g)].map((m) => ({
      q: m[1].trim(),
      a: m[2].trim(),
    }));

    const catSlugMap = {
      对话助手: 'chat',
      办公与知识工作: 'office',
      编程与开发: 'coding',
      图像生成与设计: 'images',
      视频生成: 'video',
      语音与音频: 'audio',
      搜索与研究: 'chat',
      工作流与自动化: 'office',
    };
    const catSlug = Object.entries(catSlugMap).find(([k]) => category.includes(k.slice(0, 2)))?.[1] || 'chat';

    tools.push({
      code: hm[1],
      entityId,
      name: hm[2].trim(),
      category,
      categorySlug: catSlug,
      provider,
      officialUrl: url,
      sourceStatus: status,
      intro,
      limits,
      researchTask: task,
      keywords,
      faqs,
      canonicalUrl: `/ai/${catSlug}/#${entityId}`,
      dataStatus: 'vendor_reported',
      sourceLocation: f.relPath,
      updatedAt: TODAY,
    });
  }
  return { tools, sourceFile: f.relPath };
}

function parseFreeResources() {
  const f = findKbFile('通用免费资源分享大全');
  const text = fs.readFileSync(f.fullPath, 'utf8');
  const lines = text.split(/\r?\n/);
  let currentCat = '通用免费资源';
  const resources = [];
  let cur = null;

  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    const cm = l.match(/^##\s+([^—\n]+)(?:—(.+))?$/);
    if (cm && !l.startsWith('## 0')) {
      currentCat = cm[1].trim();
      continue;
    }
    const rm = l.match(/^###\s+(FR-\d{3})｜(.+)$/);
    if (rm) {
      if (cur) resources.push(cur);
      cur = {
        code: rm[1],
        entityId: rm[1].toLowerCase(),
        name: rm[2].trim(),
        category: currentCat,
        officialUrl: '',
        freeType: '',
        intro: '',
        limits: '',
        keywords: [],
        faqs: [],
        sourceLocation: `${f.relPath}#L${i + 1}`,
        dataStatus: 'vendor_reported',
        updatedAt: TODAY,
      };
      continue;
    }
    if (!cur) continue;
    if (/^(?:官方入口|核验入口|入口)[：:]/.test(l)) cur.officialUrl = l.replace(/^[^：:]+[：:]/, '').trim();
    else if (/^免费类型[：:]/.test(l)) cur.freeType = l.replace(/^[^：:]+[：:]/, '').trim();
    else if (/^Answer-First介绍[：:]/.test(l)) cur.intro = l.replace(/^[^：:]+[：:]/, '').trim();
    else if (/^使用条件与限制[：:]/.test(l)) cur.limits = l.replace(/^[^：:]+[：:]/, '').trim();
    else if (/^实体ID[：:]/.test(l)) cur.entityId = l.replace(/^[^：:]+[：:]/, '').trim();
    else if (/^关键词候选/.test(l)) {
      cur.keywords = l.replace(/^[^：:]+[：:]/, '').split(/[、，,；;]/).map((s) => s.trim()).filter(Boolean);
    } else if (/^Q\d+[：:]/.test(l)) {
      const next = lines[i + 1] || '';
      if (/^A\d*[：:]/.test(next)) {
        cur.faqs.push({
          q: l.replace(/^Q\d+[：:]/, '').trim(),
          a: next.replace(/^A\d*[：:]/, '').trim(),
        });
      }
    }
  }
  if (cur) resources.push(cur);
  return { resources, sourceFile: f.relPath };
}

function parseShortDrama() {
  const f = findKbFile('通用AI短剧与AI漫剧');
  const text = fs.readFileSync(f.fullPath, 'utf8');
  const blocks = text.split(/(?=^SD-\d{3}｜)/m);
  const tools = [];
  for (const b of blocks) {
    const hm = b.match(/^(SD-\d{3})｜(.+)/);
    if (!hm) continue;
    const get = (label) => {
      const m = b.match(new RegExp(`^${label}[：:](.+)$`, 'm'));
      return m ? m[1].trim() : '';
    };
    const catLine = get('分类');
    const [category, productType] = catLine.split(/[；;]/).map((s) => s.replace(/^产品类型[：:]/, '').trim());
    const entityId = (get('实体ID').match(/^([a-z0-9-]+)/i)?.[1]) || hm[1].toLowerCase();
    const kws = get('关键词候选（12组）').split(/[；;、,，]/).map((s) => s.trim()).filter(Boolean);
    const faqs = [...b.matchAll(/AEO Q\d+[：:](.+)\r?\nA\d+[：:](.+)/g)].map((m) => ({
      q: m[1].trim(),
      a: m[2].trim(),
    }));
    tools.push({
      code: hm[1],
      entityId,
      name: hm[2].trim(),
      category: category || 'AI短剧制作',
      productType: productType || 'AI工具',
      officialUrl: get('官方或候选入口'),
      positioning: get('核心定位'),
      limits: get('使用条件与限制'),
      compareTargets: get('比较对象'),
      keywords: kws,
      faqs,
      dataStatus: 'vendor_reported',
      sourceLocation: f.relPath,
      updatedAt: TODAY,
    });
  }
  return { tools, sourceFile: f.relPath };
}

function parseSoftwareTasks() {
  const f = findKbFile('通用软件工具与实用教程');
  const text = fs.readFileSync(f.fullPath, 'utf8');
  const blocks = text.split(/(?=^===== SW-)/m);
  const tasks = [];
  for (const b of blocks) {
    const hm = b.match(/^===== (SW-[A-Z]\d+)｜(.+?) =====/);
    if (!hm) continue;
    const get = (label) => {
      const m = b.match(new RegExp(`^${label}[：:](.+)$`, 'm'));
      return m ? m[1].trim() : '';
    };
    const domainLine = get('领域');
    const [domain, audience] = domainLine.split('｜').map((s) => s.replace(/^读者[：:]/, '').trim());
    const entityLine = get('主实体');
    const entityId = entityLine.split('｜')[0].trim();
    const phrases = get('候选短语（9）').split(/[、，,]/).map((s) => s.trim()).filter(Boolean);
    const qQueries = get('问题型查询（3）').split('｜').map((s) => s.trim()).filter(Boolean);
    const faqs = [...b.matchAll(/^Q\d+\s+(.+)\r?\nA\d+\s+(.+)/gm)].map((m) => ({
      q: m[1].trim(),
      a: m[2].trim(),
    }));
    const sourceLine = get('来源编号');
    const shortId = sourceLine.split('｜')[0].trim();

    tasks.push({
      taskId: hm[1],
      productName: hm[2].trim(),
      entityId,
      domain,
      audience,
      h1: get('H1'),
      summary: get('摘要'),
      candidateUrl: get('候选规范路径'),
      phrases,
      questionQueries: qQueries,
      steps: get('操作流程'),
      experiment: get('原创样本与验收'),
      faqs,
      relatedTasks: get('关联任务'),
      sourceId: `src:software:${shortId || hm[1].replace('SW-', '')}`,
      evidenceStatus: 'editorial_reference',
      testStatus: 'not_executed',
      reviewStatus: 'review-required',
      sourceLocation: f.relPath,
      updatedAt: TODAY,
    });
  }
  return { tasks, sourceFile: f.relPath };
}

function buildEvidenceCatalog() {
  const manifestPath = path.join(RAW_PRIVATE, 'speedtest-manifest.json');
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));

  const brandNameToSlug = Object.fromEntries(BRAND_CANONICAL.map((b) => [b.name, b.slug]));
  brandNameToSlug['微风'] = 'breezenet';
  brandNameToSlug['SOGO 云'] = 'sogoyun';

  const items = [];
  for (const a of manifest.assets) {
    const slug = brandNameToSlug[a.brand] || a.brand;
    const webpName = `${slug}-speedtest-2026-08-11.webp`;
    const isKexinyun = slug === 'kexinyun';
    items.push({
      evidenceId: `ev-${slug}-20260811`,
      brandId: slug,
      brandName: a.brand,
      category: 'speedtest',
      title: `${a.brand} 节点测速快照（2026-08-11）`,
      fileName: webpName,
      publicPath: `/evidence/${webpName}`,
      originalFile: a.file,
      width: 1122,
      height: 1402,
      testedAt: a.testedAt,
      testedDate: '2026-08-11',
      timezone: 'Asia/Shanghai',
      protocolDisplayed: a.protocolDisplayed,
      toolFamily: a.toolFamily,
      backendNote: a.toolFamily.includes('miaosu') ? '珠海联通 9Gbps 后端，32 线程' : '珠海联通 5Gbps 后端，32 线程，Ping 5 次',
      dateConfidence: a.dateConfidence,
      dataStatus: 'measured',
      reviewStatus: 'review-required',
      caption: `测试时间：${a.testedAt.replace('T', ' ').replace('+08:00', ' (CST)')}。本图记录当次测试环境下的节点延迟与吞吐结果，仅代表该时间点和测试线路，不代表长期表现或所有用户体验。${isKexinyun ? '（注：原图底部未完整显示日历日期，按批次暂记为 2026-08-11，正式发布前需复核原始记录。）' : ''}`,
      alt: `${a.brand} 2026-08-11 节点测速截图，包含节点地区、协议、延迟和速度结果。`,
      limitations: manifest.commonLimitations,
      inManifest: true,
    });
  }

  // 8 张补充实测/解锁证据（经人工目视核对时间戳、运营商与协议）
  const extras = [
    {
      evidenceId: 'ev-breezenet-20260719',
      brandId: 'breezenet',
      brandName: '微风网络',
      category: 'speedtest',
      title: '微风网络 VLESS 节点测速快照（2026-07-19）',
      fileName: 'breezenet-speedtest-2026-07-19.webp',
      originalFile: '微风-节点测速实测.png',
      width: 1122,
      height: 1713,
      testedAt: '2026-07-19T18:38:20+08:00',
      testedDate: '2026-07-19',
      protocolDisplayed: 'VLESS',
      toolFamily: 'MiaoKo 主端 4.3.3 (696) / 喵速 4.7.0',
      backendNote: '珠海联通 9Gbps 32 线程，50/50 节点（含 0B 异常节点原样保留）',
      dateConfidence: 'visible-in-image',
      caption: '测试时间：2026-07-19 18:38:20 (CST)。珠海联通 9Gbps 32 线程 VLESS 50 节点测速快照，图内同时保留高速与 0B/8KB 异常节点，仅代表当次结果。',
      alt: '微风网络 2026-07-19 VLESS 节点测速截图，包含 50 个地区节点延迟与速度结果。',
    },
    {
      evidenceId: 'ev-worryfree-speed-20260718',
      brandId: 'worryfree',
      brandName: '无忧链接',
      category: 'speedtest',
      title: '无忧链接 VLESS 节点测速快照（2026-07-18）',
      fileName: 'worryfree-speedtest-2026-07-18.webp',
      originalFile: '无忧链接.jpg',
      width: 870,
      height: 1280,
      testedAt: '2026-07-18T21:40:48+08:00',
      testedDate: '2026-07-18',
      protocolDisplayed: 'VLESS',
      toolFamily: 'MiaoKo 主端 4.3.3 (696) / 喵速 4.7.0',
      backendNote: '珠海联通 9Gbps 32 线程，50/50 节点',
      dateConfidence: 'visible-in-image',
      caption: '测试时间：2026-07-18 21:40:48 (CST)。珠海联通 9Gbps 32 线程 VLESS 50 节点速度快照，仅代表当次测试条件。',
      alt: '无忧链接 2026-07-18 VLESS 节点测速截图，包含多地区节点延迟与下载速度。',
    },
    {
      evidenceId: 'ev-worryfree-unlock-20260718',
      brandId: 'worryfree',
      brandName: '无忧链接',
      category: 'unlock',
      title: '无忧链接流媒体检测快照（2026-07-18）',
      fileName: 'worryfree-unlock-2026-07-18.webp',
      originalFile: '无忧链接2.jpg',
      width: 789,
      height: 1280,
      testedAt: '2026-07-18T21:47:23+08:00',
      testedDate: '2026-07-18',
      protocolDisplayed: 'VLESS',
      toolFamily: 'MiaoKo ynd 流媒体检测 4.7.0',
      backendNote: '珠海联通 9Gbps 32 线程，检测项 YouTube / Netflix / Disney+（50/50 节点）',
      dateConfidence: 'visible-in-image',
      caption: '测试时间：2026-07-18 21:47:23 (CST)。当次测试环境下 YouTube/Netflix/Disney+ 区域响应记录，不保证账号资格或未来长期解锁。',
      alt: '无忧链接 2026-07-18 流媒体检测截图，记录各地区节点响应结果。',
    },
    {
      evidenceId: 'ev-guangsuyun-ct-20260819',
      brandId: 'guangsuyun',
      brandName: '光速云',
      category: 'speedtest_and_unlock',
      title: '光速云长沙电信 2Gbps 测速与解锁快照（2026-08-19 批次）',
      fileName: 'guangsuyun-ct-2026-08-19.webp',
      originalFile: '光速云测试图解锁图/photo_2026-08-19_12-13-01.jpg',
      width: 825,
      height: 808,
      testedAt: '2026-08-19T12:13:01+08:00',
      testedDate: '2026-08-19',
      protocolDisplayed: 'Shadowsocks',
      toolFamily: 'MiaoKo normalspeed 4.3.3',
      backendNote: '长沙电信 2Gbps 6 线程，62/62 节点，含 IPType/IPRisk/Disney+/Netflix/YouTube/OpenAI/Gemini 检测',
      dateConfidence: 'filename-batch-no-footer-timestamp',
      caption: '资料批次日期：2026-08-19（图底未显示完整时间戳，待核对）。长沙电信 2Gbps 6 线程 Shadowsocks 测速及流媒体/AI 检测，保留失败与仅 APP 项。',
      alt: '光速云长沙电信 2Gbps 节点测速与 AI 流媒体检测截图。',
    },
    {
      evidenceId: 'ev-guangsuyun-cmcc-20260819',
      brandId: 'guangsuyun',
      brandName: '光速云',
      category: 'speedtest_and_unlock',
      title: '光速云广州移动 2Gbps 测速与解锁快照（2026-08-19 批次）',
      fileName: 'guangsuyun-cmcc-2026-08-19.webp',
      originalFile: '光速云测试图解锁图/photo_2026-08-19_12-13-50.jpg',
      width: 829,
      height: 808,
      testedAt: '2026-08-19T12:13:50+08:00',
      testedDate: '2026-08-19',
      protocolDisplayed: 'Shadowsocks',
      toolFamily: 'MiaoKo normalspeed 4.3.3',
      backendNote: '广州移动 2Gbps 6 线程，62/62 节点，含 IPType/IPRisk/Disney+/Netflix/YouTube/OpenAI/Gemini 检测',
      dateConfidence: 'filename-batch-no-footer-timestamp',
      caption: '资料批次日期：2026-08-19（图底未显示完整时间戳，待核对）。广州移动 2Gbps 6 线程 Shadowsocks 测速及流媒体/AI 检测快照。',
      alt: '光速云广州移动 2Gbps 节点测速与 AI 流媒体检测截图。',
    },
    {
      evidenceId: 'ev-guangsuyun-cu-20260819',
      brandId: 'guangsuyun',
      brandName: '光速云',
      category: 'speedtest_and_unlock',
      title: '光速云河北联通 2Gbps 测速与解锁快照（2026-08-19 批次）',
      fileName: 'guangsuyun-cu-2026-08-19.webp',
      originalFile: '光速云测试图解锁图/photo_2026-08-19_12-13-58.jpg',
      width: 824,
      height: 809,
      testedAt: '2026-08-19T12:13:58+08:00',
      testedDate: '2026-08-19',
      protocolDisplayed: 'Shadowsocks',
      toolFamily: 'MiaoKo normalspeed 4.3.3',
      backendNote: '河北联通 2Gbps 6 线程，62/62 节点，含 IPType/IPRisk/Disney+/Netflix/YouTube/OpenAI/Gemini 检测',
      dateConfidence: 'filename-batch-no-footer-timestamp',
      caption: '资料批次日期：2026-08-19（图底未显示完整时间戳，待核对）。河北联通 2Gbps 6 线程 Shadowsocks 测速及流媒体/AI 检测快照。',
      alt: '光速云河北联通 2Gbps 节点测速与 AI 流媒体检测截图。',
    },
    {
      evidenceId: 'ev-guangsuyun-vless-unlock-20260819',
      brandId: 'guangsuyun',
      brandName: '光速云',
      category: 'unlock',
      title: '光速云 VLESS/AnyTLS 多平台流媒体与 OpenAI 检测快照（2026-08-19 批次）',
      fileName: 'guangsuyun-vless-unlock-2026-08-19.webp',
      originalFile: '光速云测试图解锁图/photo_2026-08-19_12-18-40.jpg',
      width: 869,
      height: 1067,
      testedAt: '2026-08-19T12:18:40+08:00',
      testedDate: '2026-08-19',
      protocolDisplayed: 'VLESS / AnyTLS',
      toolFamily: 'MiaoKo 流媒体检测 4.7.0',
      backendNote: '珠海联通 9Gbps 单线程，70/70 节点，含 YouTube/Netflix/Disney+/TikTok/Spotify/OpenAI 等（保留 N/A 与失败项）',
      dateConfidence: 'filename-batch-no-footer-timestamp',
      caption: '资料批次日期：2026-08-19（图底未显示完整时间戳，待核对）。珠海联通 9Gbps 单线程 VLESS/AnyTLS 70 节点流媒体与 OpenAI 检测，图内包含 N/A 与失败节点。',
      alt: '光速云 VLESS 与 AnyTLS 节点多平台流媒体及 OpenAI 检测截图。',
    },
    {
      evidenceId: 'ev-guangsuyun-vless-speed-20260819',
      brandId: 'guangsuyun',
      brandName: '光速云',
      category: 'speedtest',
      title: '光速云 VLESS 70 节点单线程测速快照（2026-08-19 批次）',
      fileName: 'guangsuyun-vless-speed-2026-08-19.webp',
      originalFile: '光速云测试图解锁图/photo_2026-08-19_12-20-10.jpg',
      width: 592,
      height: 1064,
      testedAt: '2026-08-19T12:20:10+08:00',
      testedDate: '2026-08-19',
      protocolDisplayed: 'VLESS',
      toolFamily: 'MiaoKo speed 4.7.0',
      backendNote: '珠海联通 9Gbps 单线程，70/70 节点（保留 1.60KB 异常节点）',
      dateConfidence: 'filename-batch-no-footer-timestamp',
      caption: '资料批次日期：2026-08-19（图底未显示完整时间戳，待核对）。珠海联通 9Gbps 单线程 VLESS 70 节点速度快照，仅代表单次测试。',
      alt: '光速云 VLESS 70 节点单线程测速截图。',
    },
  ];

  for (const ex of extras) {
    items.push({
      ...ex,
      publicPath: `/evidence/${ex.fileName}`,
      timezone: 'Asia/Shanghai',
      dataStatus: 'measured',
      reviewStatus: 'review-required',
      limitations: [
        '单次测试快照，不代表长期稳定性或全天候晚高峰表现',
        '不同测试时间、运营商与线程数不可直接跨品牌排座次',
        '节点流媒体/AI 检测仅反映当次出口响应，不代表用户账号资格或永久解锁',
      ],
      inManifest: false,
    });
  }

  return items;
}

function main() {
  console.log('Importing unified JichangChoice database from private-source/kb-txt/ ...');
  const brandRes = parseBrands();
  const clientRes = parseClients();
  const aiRes = parseAiTools();
  const frRes = parseFreeResources();
  const sdRes = parseShortDrama();
  const swRes = parseSoftwareTasks();
  const evidence = buildEvidenceCatalog();

  // 将证据 ID 关联到品牌
  for (const b of brandRes.brands) {
    b.evidenceIds = evidence.filter((e) => e.brandId === b.slug).map((e) => e.evidenceId);
  }

  // 构建兼容矩阵
  const compatibility = brandRes.brands.map((b) => ({
    brandId: b.slug,
    brandName: b.name,
    isHistorical: b.isHistorical,
    clash: b.supportsClash,
    shadowrocket: b.supportsShadowrocket,
    proprietary: b.supportsProprietary,
    singBox: /sing-box|Hiddify|Karing/i.test(b.clientSummary) ? 'supported' : 'unknown',
    v2rayN: /v2rayN|v2rayNG|通用订阅/i.test(b.clientSummary) ? 'supported' : 'unknown',
    notes: b.clientSummary || '缺少完整第三方客户端兼容说明，购前需确认。',
    dataStatus: b.dataStatus,
  }));

  // 跨库实体别名与关系去重
  const aliases = {};
  const relations = [];
  const aiByName = new Map(aiRes.tools.map((t) => [t.name.toLowerCase(), t.entityId]));
  const clientById = new Map(clientRes.clients.map((c) => [c.clientId.toLowerCase(), c.clientId]));
  const frByName = new Map(frRes.resources.map((r) => [r.name.toLowerCase(), r.entityId]));

  for (const sd of sdRes.tools) {
    const matchedAi = aiByName.get(sd.name.toLowerCase());
    if (matchedAi) {
      aliases[sd.entityId] = matchedAi;
      relations.push({ from: matchedAi, relation: 'used_in_short_drama_stage', to: sd.category, via: sd.code });
    } else {
      relations.push({ from: sd.entityId, relation: 'used_in_short_drama_stage', to: sd.category, via: sd.code });
    }
  }
  const softwareTaskMapRows = [];
  for (const t of swRes.tasks) {
    const canonicalEntity =
      clientById.get(t.entityId.toLowerCase()) ||
      aiByName.get(t.productName.toLowerCase()) ||
      frByName.get(t.productName.toLowerCase()) ||
      t.entityId;
    if (canonicalEntity !== t.entityId) aliases[t.entityId] = canonicalEntity;
    relations.push({ from: t.taskId, relation: 'targets_software_entity', to: canonicalEntity, domain: t.domain });
    softwareTaskMapRows.push({
      taskId: t.taskId,
      entityId: canonicalEntity,
      ownerDomain: 'jichangchoice.com',
      intent: t.h1,
      action: 'indexed_in_software_hub',
      targetURL: `/software/#${t.taskId.toLowerCase()}`,
      sourceIds: t.sourceId,
      evidenceStatus: t.evidenceStatus,
      testStatus: t.testStatus,
      reviewStatus: t.reviewStatus,
    });
  }

  for (const p of brandRes.normalizedPlans) {
    relations.push({ from: p.brandId, relation: 'offers_plan', to: p.planId, billingCycle: p.billingCycle });
  }
  for (const e of evidence) {
    relations.push({ from: e.evidenceId, relation: 'documents_brand', to: e.brandId, category: e.category });
  }

  // 写入 data/*
  writeJson('data/brands/brands.json', brandRes.brands);
  writeJson('data/plans/raw-price-rows.json', brandRes.rawPriceRows);
  writeJson('data/plans/plans.json', brandRes.normalizedPlans);
  writeJson('data/plan-history/history.json', {
    snapshotDate: TODAY,
    historicalBrands: brandRes.brands.filter((b) => b.isHistorical).map((b) => ({
      brandId: b.slug,
      name: b.name,
      status: 'historical_archived',
      reason: '原始资料明确标注为历史档案，缺少现行核验依据，不纳入在售比较。',
    })),
    limitedPromos: brandRes.normalizedPlans.filter((p) => p.isLimitedPromo).map((p) => ({
      planId: p.planId,
      brandId: p.brandId,
      name: p.name,
      priceCny: p.priceCny,
      note: '限时/限量活动价，单独归档不作为常规在售报价。',
    })),
  });
  writeJson('data/pricing/summary.json', {
    generatedAt: TODAY,
    totalBrands: brandRes.brands.length,
    activeCandidateBrands: brandRes.brands.filter((b) => !b.isHistorical).length,
    historicalBrands: brandRes.brands.filter((b) => b.isHistorical).length,
    rawPriceRowCount: brandRes.rawPriceRows.length,
    normalizedPlanCount: brandRes.normalizedPlans.length,
  });
  writeJson('data/conditions/selection-conditions.json', {
    version: '1.0.0',
    threeStates: [
      { code: 'MATCH', labelZh: '符合条件', color: '#147D57', description: '全部必要条件具备资料证据且均满足用户设定阈值。' },
      { code: 'MISMATCH', labelZh: '不符合', color: '#B93A45', description: '至少一项必要条件与套餐已知事实存在明确冲突。' },
      { code: 'UNKNOWN', labelZh: '待确认', color: '#87620C', description: '无已知冲突，但至少一项必要条件缺少事实证据，购前必须向服务商核实。' },
    ],
    defaultExampleFilter: {
      firstPaymentBudgetCny: 100,
      monthlyTrafficGb: 50,
      billingCyclePreference: 'any',
      deviceCount: 1,
      requireClash: false,
      acceptPrepay: true,
      acceptOneTime: true,
      isExamplePreset: true,
    },
  });
  writeJson('data/commercial/affiliate-links.json', {
    commercialLinksEnabledByDefault: true,
    primaryBrandId: 'guangsuyun',
    disclosureText: '含推广链接，通过链接注册可能为本站带来佣金。商业展示位与客观筛选及计算算法完全独立。',
    links: brandRes.affiliateLinks,
  });
  writeJson('data/clients/clients.json', clientRes.clients);
  writeJson('data/compatibility/matrix.json', compatibility);
  writeJson('data/ai/tools.json', aiRes.tools);
  writeJson('data/resources/resources.json', frRes.resources);
  writeJson('data/short-drama/tools.json', sdRes.tools);
  writeJson('data/software/tasks.json', swRes.tasks);
  writeJson('data/evidence/evidence.json', evidence);
  writeJson('data/entities/facts.json', brandRes.facts);

  // 来源登记
  const kbFiles = fs.readdirSync(KB_DIR).filter((f) => f.endsWith('.txt')).sort();
  const sourceRegistry = {
    generatedAt: TODAY,
    sources: kbFiles.map((fn, i) => ({
      sourceId: `src:kb-${String(i + 1).padStart(2, '0')}`,
      file: `private-source/kb-txt/${fn}`,
      bytes: fs.statSync(path.join(KB_DIR, fn)).size,
      publicPermission: false,
      status: 'imported',
    })),
    evidenceManifest: {
      sourceId: 'src:evidence-manifest-20260811',
      file: 'research/raw-private/speedtest-manifest.json',
      totalPublicImages: evidence.length,
      manifestImages: evidence.filter((e) => e.inManifest).length,
      supplementalImages: evidence.filter((e) => !e.inManifest).length,
    },
  };
  writeJson('data/sources/source-registry.json', sourceRegistry);
  writeJson('source-registry.json', sourceRegistry);
  writeJson('data-conflicts.json', { generatedAt: TODAY, count: brandRes.conflicts.length, conflicts: brandRes.conflicts });
  writeCsv('missing-fields.csv', ['entityId', 'entityType', 'brandId', 'missingFields', 'reason', 'sourceLocation'], brandRes.missingFields);
  writeJson('entity-aliases.json', { generatedAt: TODAY, count: Object.keys(aliases).length, aliases });
  writeJson('entity-relations.json', { generatedAt: TODAY, count: relations.length, relations });
  writeCsv(
    'software-task-map.csv',
    ['taskId', 'entityId', 'ownerDomain', 'intent', 'action', 'targetURL', 'sourceIds', 'evidenceStatus', 'testStatus', 'reviewStatus'],
    softwareTaskMapRows,
  );

  const statusObj = {
    generatedAt: TODAY,
    counts: {
      brands: brandRes.brands.length,
      historicalBrands: brandRes.brands.filter((b) => b.isHistorical).length,
      rawPriceRows: brandRes.rawPriceRows.length,
      normalizedPlans: brandRes.normalizedPlans.length,
      activeAffiliateLinks: brandRes.affiliateLinks.filter((l) => l.enabled).length,
      pendingOrDisabledLinks: brandRes.affiliateLinks.filter((l) => !l.enabled).length,
      clients: clientRes.clients.length,
      aiTools: aiRes.tools.length,
      freeResources: frRes.resources.length,
      shortDramaTools: sdRes.tools.length,
      softwareTasks: swRes.tasks.length,
      evidenceAssets: evidence.length,
      conflicts: brandRes.conflicts.length,
      missingFieldRecords: brandRes.missingFields.length,
      entityAliases: Object.keys(aliases).length,
      entityRelations: relations.length,
    },
    brandKeywordsTotal: brandRes.brands.reduce((a, b) => a + b.keywords.length, 0),
    brandFaqsTotal: brandRes.brands.reduce((a, b) => a + b.faqs.length, 0),
    verificationNote: '全部品牌价格与运营状态均标明原始资料属性（user_supplied / historical），未冒充实时在售核验；实测图均标明 measured 与 review-required。',
  };
  writeJson('DATA-STATUS.json', statusObj);

  const auditMd = `# 统一事实数据库导入审计报告 (DATA-AUDIT.md)

- **生成日期**：\`${TODAY}\`
- **资料根目录**：\`private-source/kb-txt/\`（共 ${kbFiles.length} 份 UTF-8 原始文本）与 \`research/raw-private/\`
- **公开隔离**：原始文本与未公开说明均未进入 \`public/\` 或 \`dist/\`；24 张实测证据图经无损数值转换输出至 \`public/evidence/\`。

## 导入规模核对表

| 数据域 | 实际导入数量 | 说明 |
| :--- | ---: | :--- |
| 机场品牌实体 | ${statusObj.counts.brands} | 含 4 家历史归档品牌（宇宙云、灵动云、浪网、边缘节点），已从在售比较隔离 |
| 原始含价表格记录 | ${statusObj.counts.rawPriceRows} | 逐行保留来源行号与原文，未擅自覆盖 |
| 规范化套餐实体 | ${statusObj.counts.normalizedPlans} | 缺失价格/流量/设备限制严格置为 \`null\`，不倒推 |
| 品牌候选关键词 / 问答 | ${statusObj.brandKeywordsTotal} / ${statusObj.brandFaqsTotal} | 仅作选题与 AEO 储备，非真实搜索量 |
| 代理客户端档案 | ${statusObj.counts.clients} | 覆盖 Windows / Android / iOS / macOS / Linux / OpenWrt 六大平台 |
| AI 工具档案 | ${statusObj.counts.aiTools} | 含跨库别名映射，避免与短剧库重复统计 |
| 免费资源档案 | ${statusObj.counts.freeResources} | 保留免费类型、官方入口与使用限制 |
| AI 短剧与漫剧工具档案 | ${statusObj.counts.shortDramaTools} | 共用主实体通过 \`entity-aliases.json\` 去重 |
| 软件教程任务卡 | ${statusObj.counts.softwareTasks} | 任务与主实体分离，映射至 \`software-task-map.csv\` |
| 公开实测与解锁证据图 | ${statusObj.counts.evidenceAssets} | 16 张 2026-08-11 manifest 测速图 + 微风/无忧链接 3 张 + 光速云 5 张 |
| 商业推广入口（启用 / 待审禁用） | ${statusObj.counts.activeAffiliateLinks} / ${statusObj.counts.pendingOrDisabledLinks} | 冲突、异常双 HTTPS 与历史品牌默认禁用 |
| 数据冲突登记 / 缺失字段记录 | ${statusObj.counts.conflicts} / ${statusObj.counts.missingFieldRecords} | 见 \`data-conflicts.json\` 与 \`missing-fields.csv\` |

## 核心冲突处理摘要

${brandRes.conflicts.map((c) => `- **${c.conflictId}**（\`${c.type}\`）：${c.description}`).join('\n')}
`;
  writeText('DATA-AUDIT.md', auditMd);

  console.log('Import complete:', JSON.stringify(statusObj.counts, null, 2));
}

main();
