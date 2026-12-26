#!/usr/bin/env node
/**
 * 正式发布门禁综合校验 (scripts/release-check.mjs)
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const readJson = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8'));

const checks = [];
const mustExist = [
  'dist/index.html',
  'dist/404.html',
  'dist/robots.txt',
  'dist/sitemap.xml',
  'dist/rss.xml',
  'dist/_headers',
  'dist/pagefind/pagefind.js',
  'dist/og/jichangchoice-og.png',
  'dist/compare/guangsuyun-vs-twilight/index.html',
  'dist/compare/guangsuyun-vs-xingdaomeng/index.html',
  'dist/compare/jilianyun-vs-guangnianti/index.html',
  'dist/compare/flycat-vs-breezenet/index.html',
  '.node-version',
  'DATA-STATUS.json',
  'PAGE-DEPTH-MANIFEST.json',
  'CONTENT-FINGERPRINTS.json',
  'KEYWORD-MASTER.csv',
  'PAGE-KEYWORD-MATRIX.csv',
  'PAGE-AUDIT.csv',
  'EVIDENCE-REGISTRY.json',
  'RESEARCH-MANIFEST.json',
  'SEO-AUDIT.md',
  'INTERNAL-LINK-GRAPH.json',
  'reports/content-audit-report.json',
  'reports/seo-audit-report.json',
  'reports/schema-audit-report.json',
  'reports/privacy-audit-report.json',
];

for (const rel of mustExist) {
  const ok = fs.existsSync(path.join(ROOT, rel));
  checks.push({ item: `file:${rel}`, status: ok ? 'PASS' : 'FAIL' });
}

const contentAudit = readJson('reports/content-audit-report.json');
const seoAudit = readJson('reports/seo-audit-report.json');
const schemaAudit = readJson('reports/schema-audit-report.json');
const privacyAudit = readJson('reports/privacy-audit-report.json');
const linkGraph = readJson('INTERNAL-LINK-GRAPH.json');
const depth = readJson('PAGE-DEPTH-MANIFEST.json');

checks.push({ item: 'content-audit', status: contentAudit.status });
checks.push({ item: 'seo-audit', status: seoAudit.status });
checks.push({ item: 'schema-audit', status: schemaAudit.status });
checks.push({ item: 'privacy-audit', status: privacyAudit.status });
checks.push({ item: 'zero-broken-links', status: linkGraph.brokenLinkCount === 0 ? 'PASS' : 'FAIL' });
checks.push({ item: 'zero-orphan-pages', status: linkGraph.orphanPageCount === 0 ? 'PASS' : 'FAIL' });

// 校验全部 12 篇 S++ 万字旗舰 + 10 篇 S+ 深度专题达到承诺字数
const ALL_22_FLAGSHIPS = [
  '/guide/choosing-an-airport/',
  '/research/monthly-vs-annual/',
  '/brands/guangsuyun/',
  '/beginners/',
  '/plans/',
  '/budget/',
  '/multi-device/',
  '/usage-based/',
  '/risks/',
  '/clash/',
  '/routes/',
  '/ai-network/',
  '/monthly/',
  '/pricing/',
  '/deals/',
  '/vpn/',
  '/reviews/',
  '/high-data/',
  '/backup/',
  '/streaming/',
  '/subscriptions/',
  '/troubleshooting/',
];
for (const url of ALL_22_FLAGSHIPS) {
  const p = depth.pages.find((x) => x.url === url);
  const ok = Boolean(p && p.actualHanChars >= p.committedHanChars);
  checks.push({ item: `flagship-depth:${url}`, status: ok ? 'PASS' : 'FAIL', actual: p?.actualHanChars, committed: p?.committedHanChars });
}

const failed = checks.filter((c) => c.status !== 'PASS');
const report = {
  checkedAt: new Date().toISOString().slice(0, 10),
  totalChecks: checks.length,
  passed: checks.length - failed.length,
  failed: failed.length,
  status: failed.length === 0 ? 'PASS' : 'FAIL',
  checks,
};

fs.writeFileSync(path.join(ROOT, 'reports', 'release-check-report.json'), JSON.stringify(report, null, 2) + '\n', 'utf8');
if (failed.length > 0) {
  console.error('Release check FAILED:\n', JSON.stringify(failed, null, 2));
  process.exit(1);
}
console.log(`Release check PASS: ${report.passed}/${report.totalChecks} gates passed.`);
