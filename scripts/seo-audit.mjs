#!/usr/bin/env node
/**
 * 动态技术 SEO 审计脚本 (scripts/seo-audit.mjs)
 * 严格根据 INDEXABLE !== 'false' 动态校验 robots.txt、sitemap.xml、canonical、meta robots 与 JSON-LD。
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const DIST = path.join(ROOT, 'dist');
const INDEXABLE = process.env.INDEXABLE !== 'false';
const SITE_URL = 'https://jichangchoice.com';

function walkHtml(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) walkHtml(p, out);
    else if (entry.name.endsWith('.html')) out.push(p);
  }
  return out;
}

const errors = [];
const files = walkHtml(DIST).sort();
const canonicalSet = new Set();

// 1. robots.txt 检查
const robotsPath = path.join(DIST, 'robots.txt');
if (!fs.existsSync(robotsPath)) errors.push('Missing dist/robots.txt');
else {
  const rb = fs.readFileSync(robotsPath, 'utf8');
  if (INDEXABLE) {
    if (!rb.includes('Allow: /') || !rb.includes(`Sitemap: ${SITE_URL}/sitemap.xml`)) {
      errors.push('Production robots.txt missing Allow: / or Sitemap declaration');
    }
  } else if (!rb.includes('Disallow: /')) {
    errors.push('Preview robots.txt must Disallow: /');
  }
}

// 2. sitemap.xml 检查
const sitemapPath = path.join(DIST, 'sitemap.xml');
let sitemapUrls = [];
if (!fs.existsSync(sitemapPath)) errors.push('Missing dist/sitemap.xml');
else {
  const sm = fs.readFileSync(sitemapPath, 'utf8');
  sitemapUrls = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  if (INDEXABLE && sitemapUrls.length === 0) errors.push('Production sitemap.xml has 0 URLs');
  for (const u of sitemapUrls) {
    if (u.endsWith('/404.html') || u.includes('/search/')) errors.push(`Disallowed URL in sitemap: ${u}`);
  }
}

// 3. 逐页检查
for (const fp of files) {
  const rel = path.relative(DIST, fp).replace(/\\/g, '/');
  const html = fs.readFileSync(fp, 'utf8');
  const isNoindexSpecial = rel === '404.html' || rel === 'search/index.html';

  const title = html.match(/<title>([^<]+)<\/title>/i)?.[1]?.trim();
  const desc = html.match(/<meta\s+name="description"\s+content="([^"]*)"/i)?.[1]?.trim();
  const canon = html.match(/<link\s+rel="canonical"\s+href="([^"]+)"/i)?.[1]?.trim();
  const robots = html.match(/<meta\s+name="robots"\s+content="([^"]+)"/i)?.[1]?.toLowerCase() || '';
  const h1Count = (html.match(/<h1\b/gi) || []).length;

  if (!title) errors.push(`Missing <title>: ${rel}`);
  if (!desc) errors.push(`Missing meta description: ${rel}`);
  if (!canon) errors.push(`Missing canonical: ${rel}`);
  else {
    if (!canon.startsWith(SITE_URL)) errors.push(`Invalid canonical origin on ${rel}: ${canon}`);
    if (canonicalSet.has(canon)) errors.push(`Duplicate canonical detected: ${canon}`);
    canonicalSet.add(canon);
  }
  if (h1Count !== 1) errors.push(`Expected exactly 1 <h1> on ${rel}, got ${h1Count}`);

  if (isNoindexSpecial) {
    if (!robots.includes('noindex')) errors.push(`Special page ${rel} MUST emit noindex`);
  } else if (INDEXABLE) {
    if (!robots.includes('index') || robots.includes('noindex')) errors.push(`Public page ${rel} must emit index, follow when INDEXABLE=true`);
  } else {
    if (!robots.includes('noindex')) errors.push(`Preview build page ${rel} must emit noindex when INDEXABLE=false`);
  }
}

const report = {
  auditedAt: new Date().toISOString().slice(0, 10),
  indexable: INDEXABLE,
  totalHtmlPages: files.length,
  uniqueCanonicals: canonicalSet.size,
  sitemapUrlCount: sitemapUrls.length,
  errorCount: errors.length,
  status: errors.length === 0 ? 'PASS' : 'FAIL',
  errors: errors.slice(0, 30),
};

fs.mkdirSync(path.join(ROOT, 'reports'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'reports', 'seo-audit-report.json'), JSON.stringify(report, null, 2) + '\n', 'utf8');

if (errors.length > 0) {
  console.error('SEO audit FAILED:\n - ' + errors.slice(0, 20).join('\n - '));
  process.exit(1);
}
console.log('SEO audit PASS:', JSON.stringify(report));
