#!/usr/bin/env node
/**
 * 静态 HTML 有效汉字统计与内容分级审计 (scripts/content-count.mjs)
 * 从最终构建的 dist/ HTML 可见正文统计 Unicode Han 字符：
 * 严格排除 header/nav/footer/aside/table/pre/code/script/style 与重复段落。
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const DIST = path.join(ROOT, 'dist');
const TODAY = '2026-12-26';

function walkHtml(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) walkHtml(p, out);
    else if (entry.name.endsWith('.html')) out.push(p);
  }
  return out;
}

function htmlPathToUrl(fp) {
  const rel = path.relative(DIST, fp).replace(/\\/g, '/');
  if (rel === 'index.html') return '/';
  if (rel === '404.html') return '/404.html';
  if (rel.endsWith('/index.html')) return '/' + rel.slice(0, -'index.html'.length);
  return '/' + rel;
}

function extractCleanProseHan(html) {
  const mainMatch = html.match(/<main[^>]*>([\s\S]*?)<\/main>/i);
  let body = mainMatch ? mainMatch[1] : html;
  // 排除脚本、样式、导航、目录、表格、代码块、表单控件与页脚
  body = body
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<nav[\s\S]*?<\/nav>/gi, ' ')
    .replace(/<aside[\s\S]*?<\/aside>/gi, ' ')
    .replace(/<table[\s\S]*?<\/table>/gi, ' ')
    .replace(/<pre[\s\S]*?<\/pre>/gi, ' ')
    .replace(/<code[\s\S]*?<\/code>/gi, ' ')
    .replace(/<svg[\s\S]*?<\/svg>/gi, ' ')
    .replace(/<form[\s\S]*?<\/form>/gi, ' ');

  // 拆段落去重，避免重复段落被多算
  const blocks = body.split(/<\/(?:p|li|h1|h2|h3|h4|figcaption|blockquote|div)>/i);
  const seen = new Set();
  let hanCount = 0;
  for (const raw of blocks) {
    const plain = raw.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    if (!plain) continue;
    if (plain.length >= 24) {
      if (seen.has(plain)) continue;
      seen.add(plain);
    }
    const han = plain.match(/[\u4E00-\u9FFF]/g);
    if (han) hanCount += han.length;
  }
  return hanCount;
}

const COMMITTED_TARGETS = {
  // 12 篇核心 S++ 超级旗舰
  '/guide/choosing-an-airport/': { grade: 'S++', recommended: 18000, committed: 12000, wave: 'flagship_s_pp' },
  '/research/monthly-vs-annual/': { grade: 'S++', recommended: 12000, committed: 12000, wave: 'flagship_s_pp' },
  '/brands/guangsuyun/': { grade: 'S++', recommended: 10000, committed: 10000, wave: 'flagship_s_pp' },
  '/beginners/': { grade: 'S++', recommended: 12000, committed: 12000, wave: 'flagship_s_pp' },
  '/plans/': { grade: 'S++', recommended: 15000, committed: 15000, wave: 'flagship_s_pp' },
  '/budget/': { grade: 'S++', recommended: 10000, committed: 10000, wave: 'flagship_s_pp' },
  '/multi-device/': { grade: 'S++', recommended: 10000, committed: 10000, wave: 'flagship_s_pp' },
  '/usage-based/': { grade: 'S++', recommended: 10000, committed: 10000, wave: 'flagship_s_pp' },
  '/risks/': { grade: 'S++', recommended: 12000, committed: 12000, wave: 'flagship_s_pp' },
  '/clash/': { grade: 'S++', recommended: 12000, committed: 12000, wave: 'flagship_s_pp' },
  '/routes/': { grade: 'S++', recommended: 12000, committed: 12000, wave: 'flagship_s_pp' },
  '/ai-network/': { grade: 'S++', recommended: 10000, committed: 10000, wave: 'flagship_s_pp' },
  // 10 篇 V3.0 升级 S+ 核心专题（全部 24 导航专题均达 S++/S+！）
  '/monthly/': { grade: 'S+', recommended: 8000, committed: 6000, wave: 'hub_s_plus' },
  '/pricing/': { grade: 'S+', recommended: 8000, committed: 6000, wave: 'hub_s_plus' },
  '/deals/': { grade: 'S+', recommended: 8000, committed: 6000, wave: 'hub_s_plus' },
  '/vpn/': { grade: 'S+', recommended: 8000, committed: 6000, wave: 'hub_s_plus' },
  '/reviews/': { grade: 'S+', recommended: 8000, committed: 6000, wave: 'hub_s_plus' },
  '/high-data/': { grade: 'S+', recommended: 8000, committed: 6000, wave: 'hub_s_plus' },
  '/backup/': { grade: 'S+', recommended: 8000, committed: 6000, wave: 'hub_s_plus' },
  '/streaming/': { grade: 'S+', recommended: 8000, committed: 6000, wave: 'hub_s_plus' },
  '/subscriptions/': { grade: 'S+', recommended: 8000, committed: 6000, wave: 'hub_s_plus' },
  '/troubleshooting/': { grade: 'S+', recommended: 8000, committed: 6000, wave: 'hub_s_plus' },
  // 治理与目录页（V3.0 §01 明确不强制扩写为长文，正确归类为 C）
  '/about/': { grade: 'C', recommended: 500, committed: 300, wave: 'governance' },
  '/contact/': { grade: 'C', recommended: 300, committed: 150, wave: 'governance' },
  '/privacy/': { grade: 'C', recommended: 400, committed: 250, wave: 'governance' },
  '/disclosure/': { grade: 'C', recommended: 500, committed: 300, wave: 'governance' },
  '/sitemap/': { grade: 'C', recommended: 500, committed: 300, wave: 'governance' },
};

const FEATURED_BRAND_STUDY_SLUGS = [
  'twilight', 'flycat', 'breezenet', 'dalaoyun', 'kexinyun', 'xingdaomeng', 'jilianyun',
  'speedworld', 'invisible', 'u1s1', 'weitu', 'guangnianti', 'kuaili', 'ermaoyun',
];

function classifyPage(url) {
  if (COMMITTED_TARGETS[url]) return COMMITTED_TARGETS[url];
  if (url === '/search/') return { grade: 'T', recommended: 100, committed: 80, wave: 'utility_noindex' };
  if (url.startsWith('/compare/') && url !== '/compare/') return { grade: 'A', recommended: 1500, committed: 1000, wave: 'curated_compare' };
  if (url === '/' || url.startsWith('/tools/') || url === '/selector/' || url === '/compare/' || url === '/evidence/') {
    return { grade: 'T', recommended: 500, committed: 300, wave: 'tool_page' };
  }
  if (url === '/brands/' || url === '/clients/') return { grade: 'A', recommended: 600, committed: 300, wave: 'index_hub' };
  if (FEATURED_BRAND_STUDY_SLUGS.some((s) => url === `/brands/${s}/`)) {
    return { grade: 'S', recommended: 4000, committed: 3200, wave: 'brand_study_s' };
  }
  if (url.startsWith('/brands/')) return { grade: 'A', recommended: 800, committed: 500, wave: 'entity_brand' };
  if (url.startsWith('/clients/')) return { grade: 'B', recommended: 500, committed: 300, wave: 'entity_client' };
  if (url === '/ai/' || url === '/resources/' || url === '/software/' || url === '/research/' || url === '/network/') {
    return { grade: 'S+', recommended: 1200, committed: 500, wave: 'kb_hub' };
  }
  return { grade: 'B', recommended: 600, committed: 350, wave: 'kb_category' };
}

function csvEsc(v) {
  const s = v === null || v === undefined ? '' : String(v);
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

const files = walkHtml(DIST).sort();
const manifest = [];
for (const fp of files) {
  const url = htmlPathToUrl(fp);
  if (url === '/404.html') continue;
  const html = fs.readFileSync(fp, 'utf8');
  const title = html.match(/<title>([^<]+)<\/title>/i)?.[1]?.trim() || url;
  const h1 = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i)?.[1]?.replace(/<[^>]+>/g, '').trim() || '';
  const hanChars = extractCleanProseHan(html);
  const spec = classifyPage(url);
  const metCommitted = hanChars >= spec.committed;

  manifest.push({
    url,
    title,
    h1,
    grade: spec.grade,
    wave: spec.wave,
    recommendedHanChars: spec.recommended,
    committedHanChars: spec.committed,
    actualHanChars: hanChars,
    depthStatus: metCommitted ? 'MET' : (spec.wave === 'wave2_expand' ? 'WAVE2_QUEUED' : 'BELOW_TARGET'),
    reviewStatus: 'review-required',
    updatedAt: TODAY,
  });
}

fs.writeFileSync(path.join(ROOT, 'PAGE-DEPTH-MANIFEST.json'), JSON.stringify({ generatedAt: TODAY, totalPages: manifest.length, pages: manifest }, null, 2) + '\n', 'utf8');

const pillars = manifest.filter((m) => m.grade === 'S++' || m.grade === 'S+');
fs.writeFileSync(path.join(ROOT, 'PILLAR-MANIFEST.json'), JSON.stringify({ generatedAt: TODAY, count: pillars.length, pillars }, null, 2) + '\n', 'utf8');

const headers = ['url', 'grade', 'wave', 'recommendedHanChars', 'committedHanChars', 'actualHanChars', 'depthStatus', 'reviewStatus', 'updatedAt'];
const csvBody = [headers.join(','), ...manifest.map((r) => headers.map((h) => csvEsc(r[h])).join(','))].join('\n') + '\n';
fs.writeFileSync(path.join(ROOT, 'CONTENT-PLAN.csv'), csvBody, 'utf8');
fs.writeFileSync(path.join(ROOT, 'CONTENT-STATUS.csv'), csvBody, 'utf8');
fs.writeFileSync(path.join(ROOT, 'CONTENT-QUALITY-REPORT.csv'), csvBody, 'utf8');

const allSpp = manifest.filter((m) => m.wave === 'flagship_s_pp');
const allSp = manifest.filter((m) => m.wave === 'hub_s_plus');
console.log(`Content Han-char count summary (S++ ${allSpp.length}/12, S+ ${allSp.length}/10):`);
let totalFlagshipHan = 0;
for (const f of [...allSpp, ...allSp]) {
  totalFlagshipHan += f.actualHanChars;
  console.log(`  [${f.depthStatus}] ${f.grade.padEnd(3)} ${f.url} => ${f.actualHanChars} pure Han chars (committed >= ${f.committedHanChars})`);
}
console.log(`Total 22-Flagship pure Han chars: ${totalFlagshipHan.toLocaleString()} | Site total pure Han: ${manifest.reduce((s, x) => s + x.actualHanChars, 0).toLocaleString()} | Built pages: ${manifest.length}`);
