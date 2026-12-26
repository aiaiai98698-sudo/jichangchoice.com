import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();

function loadJson<T>(relPath: string): T {
  return JSON.parse(fs.readFileSync(path.join(ROOT, relPath), 'utf8')) as T;
}

export interface Brand {
  entityId: string;
  slug: string;
  name: string;
  rawOrderInV22: number;
  indexOrder: number;
  tier: string;
  rawTierLabel: string;
  isHistorical: boolean;
  canonicalUrl: string;
  foundedYear: number | null;
  couponCode: string | null;
  paymentMethods: string[];
  intro: string;
  networkSummary: string;
  clientSummary: string;
  limitsSummary: string;
  availabilitySummary: string;
  compareSummary: string;
  scenarioSummary: string;
  perfSummary: string;
  deviceLimit: string | number | null;
  deviceConditionText: string;
  supportsClash: string;
  supportsShadowrocket: string;
  supportsProprietary: string;
  keywords: Array<{ query: string; intent: string; target: string }>;
  faqs: Array<{ q: string; a: string }>;
  planCount: number;
  evidenceIds: string[];
  dataStatus: string;
  reviewStatus: string;
  sourceLocation: string;
  updatedAt: string;
}

export interface Plan {
  planId: string;
  brandId: string;
  brandName: string;
  name: string;
  rawBillingLabel: string | null;
  billingCycle: string;
  priceCny: number | null;
  approxMonthlyCny: number | null;
  currency: string;
  monthlyQuotaGb: number | null;
  totalQuotaGb: number | null;
  resetCycle: string | null;
  validityPeriod: string | null;
  multiplier: number | null;
  deviceLimit: string | number | null;
  onlineLimit: number | null;
  supportsClash: string;
  supportsShadowrocket: string;
  supportsProprietary: string;
  isHistorical: boolean;
  isLimitedPromo: boolean;
  isPrimaryFixed: boolean;
  saleStatus: string;
  dataStatus: string;
  reviewStatus: string;
  sourceId: string;
  sourceLocation: string;
  sourceDate: string;
  notes: string;
  missingFields: string[];
}

export interface AffiliateLink {
  brandId: string;
  brandName: string;
  primaryUrl: string | null;
  rawUrls: string[];
  hasDoubleHttpsError: boolean;
  couponCode: string | null;
  status: string;
  enabled: boolean;
  rel: string;
  disclosure: string;
  note: string;
  sourceLocation: string;
  updatedAt: string;
}

export interface EvidenceItem {
  evidenceId: string;
  brandId: string;
  brandName: string;
  category: string;
  title: string;
  fileName: string;
  publicPath: string;
  originalFile: string;
  width: number;
  height: number;
  testedAt: string;
  testedDate: string;
  timezone: string;
  protocolDisplayed: string;
  toolFamily: string;
  backendNote: string;
  dateConfidence: string;
  dataStatus: string;
  reviewStatus: string;
  caption: string;
  alt: string;
  limitations: string[];
  inManifest: boolean;
}

export interface ClientItem {
  clientId: string;
  code: string;
  name: string;
  platformsRaw: string;
  platforms: string[];
  officialUrl: string;
  core: string;
  subscriptionFormats: string[];
  coreFacts: string;
  researchFocus: string;
  intro: string;
  keywords: string[];
  faqs: Array<{ q: string; a: string }>;
  canonicalUrl: string;
  dataStatus: string;
  reviewStatus: string;
  sourceLocation: string;
  updatedAt: string;
}

export const getBrands = () => loadJson<Brand[]>('data/brands/brands.json');
export const getPlans = () => loadJson<Plan[]>('data/plans/plans.json');
export const getRawPriceRows = () => loadJson<any[]>('data/plans/raw-price-rows.json');
export const getAffiliateConfig = () => loadJson<{ commercialLinksEnabledByDefault: boolean; primaryBrandId: string; disclosureText: string; links: AffiliateLink[] }>('data/commercial/affiliate-links.json');
export const getClients = () => loadJson<ClientItem[]>('data/clients/clients.json');
export const getCompatibility = () => loadJson<any[]>('data/compatibility/matrix.json');
export const getAiTools = () => loadJson<any[]>('data/ai/tools.json');
export const getFreeResources = () => loadJson<any[]>('data/resources/resources.json');
export const getShortDramaTools = () => loadJson<any[]>('data/short-drama/tools.json');
export const getSoftwareTasks = () => loadJson<any[]>('data/software/tasks.json');
export const getEvidence = () => loadJson<EvidenceItem[]>('data/evidence/evidence.json');
export const getBreakEvenResearch = () => loadJson<any>('research/results/break-even-results.json');
export const getConflicts = () => loadJson<any>('data-conflicts.json');
export const getDataStatus = () => loadJson<any>('DATA-STATUS.json');

export function formatDataStatusZh(status: string): string {
  const map: Record<string, string> = {
    user_supplied: '资料收录·待实售核验',
    vendor_reported: '品牌/官方资料',
    measured: '单次实测快照',
    historical: '历史归档',
    conflict: '存在资料冲突',
    unknown: '待确认',
    not_tested: '未执行测试',
    verified: '已核验',
    'review-required': '待真人复核',
    approved: '已审核',
    active: '已启用',
    pending_review: '待核验暂停',
    disabled_historical: '历史停用',
    conflict_multi_url: '多入口冲突暂停',
    missing: '暂无入口',
    supported: '资料记载支持',
    unsupported: '资料记载不支持',
    conditional: '仅限特定套餐',
  };
  return map[status] || status;
}

export function formatCycleZh(cycle: string): string {
  const map: Record<string, string> = {
    monthly: '月付',
    quarterly: '季付',
    semiannual: '半年付',
    annual: '年付',
    one_time: '一次性总量',
    free: '免费体验',
    unknown: '周期未注明',
  };
  return map[cycle] || cycle;
}

export function formatDateYmd(input: string | null | undefined): string {
  if (!input) return '2026-12-26';
  const m = String(input).match(/(\d{4}-\d{2}-\d{2})/);
  return m ? m[1] : '2026-12-26';
}
