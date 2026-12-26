#!/usr/bin/env node
/**
 * 预览构建 noindex 隔离烟雾测试 (scripts/preview-noindex-test.mjs)
 * 使用独立临时输出目录 .preview-smoke 执行 INDEXABLE=false 构建，
 * 绝不覆盖正式生产 dist/，校验 robots.txt=Disallow:/、sitemap=0 URL、全页 noindex, nofollow。
 */
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const SMOKE = path.join(ROOT, '.preview-smoke');

function walkHtml(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) walkHtml(p, out);
    else if (entry.name.endsWith('.html')) out.push(p);
  }
  return out;
}

const errors = [];
let totalHtml = 0;
let noindexCount = 0;
let robotsOk = false;
let sitemapCount = -1;

try {
  fs.rmSync(SMOKE, { recursive: true, force: true });
  execSync('npx astro build --outDir .preview-smoke', {
    cwd: ROOT,
    stdio: 'pipe',
    env: { ...process.env, INDEXABLE: 'false', OUT_DIR: '.preview-smoke' },
  });
  execSync('node scripts/postbuild.mjs', {
    cwd: ROOT,
    stdio: 'pipe',
    env: { ...process.env, INDEXABLE: 'false', OUT_DIR: '.preview-smoke' },
  });

  const rb = fs.readFileSync(path.join(SMOKE, 'robots.txt'), 'utf8');
  robotsOk = rb.includes('Disallow: /') && !rb.includes('Allow: /');
  if (!robotsOk) errors.push(`Preview robots.txt invalid: ${rb.trim()}`);

  const sm = fs.readFileSync(path.join(SMOKE, 'sitemap.xml'), 'utf8');
  sitemapCount = [...sm.matchAll(/<loc>/g)].length;
  if (sitemapCount !== 0) errors.push(`Preview sitemap.xml expected 0 URLs, got ${sitemapCount}`);

  const files = walkHtml(SMOKE);
  totalHtml = files.length;
  for (const fp of files) {
    const html = fs.readFileSync(fp, 'utf8');
    const rel = path.relative(SMOKE, fp);
    const meta = html.match(/<meta\s+name="robots"\s+content="([^"]+)"/i)?.[1]?.toLowerCase() || '';
    if (meta.includes('noindex') && meta.includes('nofollow')) {
      noindexCount++;
    } else {
      errors.push(`${rel}: expected noindex, nofollow, got "${meta}"`);
    }
  }
} finally {
  fs.rmSync(SMOKE, { recursive: true, force: true });
}

const report = {
  testedAt: new Date().toISOString().slice(0, 10),
  mode: 'INDEXABLE=false isolated smoke test (.preview-smoke, dist untouched)',
  totalHtml,
  noindexCount,
  robotsDisallowAll: robotsOk,
  sitemapUrlCount: sitemapCount,
  errorCount: errors.length,
  status: errors.length === 0 ? 'PASS' : 'FAIL',
  errors: errors.slice(0, 20),
};

fs.mkdirSync(path.join(ROOT, 'reports'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'reports', 'preview-noindex-report.json'), JSON.stringify(report, null, 2) + '\n', 'utf8');

if (errors.length > 0) {
  console.error('Preview noindex test FAILED:\n - ' + errors.slice(0, 20).join('\n - '));
  process.exit(1);
}
console.log('Preview noindex test PASS:', JSON.stringify(report));
