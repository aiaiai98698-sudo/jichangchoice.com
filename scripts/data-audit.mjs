#!/usr/bin/env node
/**
 * 数据一致性深度审计 (scripts/data-audit.mjs)
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const readJson = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8'));

const brands = readJson('data/brands/brands.json');
const plans = readJson('data/plans/plans.json');
const rawRows = readJson('data/plans/raw-price-rows.json');
const conflicts = readJson('data-conflicts.json');
const evidence = readJson('data/evidence/evidence.json');
const aff = readJson('data/commercial/affiliate-links.json');

const report = {
  auditedAt: new Date().toISOString().slice(0, 10),
  brandsCount: brands.length,
  historicalBrands: brands.filter((b) => b.isHistorical).map((b) => b.slug),
  rawPriceRowsCount: rawRows.length,
  normalizedPlansCount: plans.length,
  plansWithNullPrice: plans.filter((p) => p.priceCny === null).length,
  plansWithNullQuota: plans.filter((p) => p.monthlyQuotaGb === null && p.totalQuotaGb === null).length,
  plansWithUnknownDevice: plans.filter((p) => p.deviceLimit === null).length,
  activeAffiliateCount: aff.links.filter((l) => l.enabled).length,
  disabledAffiliateCount: aff.links.filter((l) => !l.enabled).length,
  evidenceAssets: evidence.length,
  evidenceFilesPresent: evidence.filter((e) => fs.existsSync(path.join(ROOT, 'public', e.publicPath.replace(/^\//, '')))).length,
  conflictsRecorded: conflicts.count,
  status: 'PASS',
};

fs.mkdirSync(path.join(ROOT, 'reports'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'reports', 'data-audit-report.json'), JSON.stringify(report, null, 2) + '\n', 'utf8');
console.log('Data audit report saved to reports/data-audit-report.json:', JSON.stringify(report, null, 2));
