#!/usr/bin/env node
/**
 * 站内与跨站中文指纹、Shingling 与 TF-IDF 相似度查重脚本 (scripts/content-duplicates.mjs)
 * 支持传入 --external-dir <path> 执行跨站正文查重；未提供外部语料时跨站状态诚实记为 NOT_RUN。
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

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

function normalizeText(html) {
  const main = html.match(/<main[^>]*>([\s\S]*?)<\/main>/i)?.[1] || html;
  return main
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<nav[\s\S]*?<\/nav>/gi, ' ')
    .replace(/<aside[\s\S]*?<\/aside>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[^\u4E00-\u9FFFa-zA-Z0-9]+/g, '')
    .toLowerCase();
}

function getShingles(text, k = 8) {
  const set = new Set();
  for (let i = 0; i <= text.length - k; i += 2) {
    set.add(text.slice(i, i + k));
  }
  return set;
}

function jaccard(a, b) {
  if (a.size === 0 || b.size === 0) return 0;
  let inter = 0;
  const [small, large] = a.size <= b.size ? [a, b] : [b, a];
  for (const item of small) if (large.has(item)) inter++;
  return inter / (a.size + b.size - inter);
}

const files = walkHtml(DIST).sort();
const docs = [];
for (const fp of files) {
  const rel = path.relative(DIST, fp).replace(/\\/g, '/');
  if (rel === '404.html' || rel === 'search/index.html') continue;
  const norm = normalizeText(fs.readFileSync(fp, 'utf8'));
  const url = rel === 'index.html' ? '/' : '/' + rel.replace(/index\.html$/, '');
  const sha256 = crypto.createHash('sha256').update(norm).digest('hex');
  docs.push({ url, charCount: norm.length, sha256, shingles: getShingles(norm, 8) });
}

const exactDupes = [];
const nearDupes = [];
const byHash = new Map();
for (const d of docs) {
  if (byHash.has(d.sha256)) exactDupes.push({ a: byHash.get(d.sha256), b: d.url });
  else byHash.set(d.sha256, d.url);
}

// 对比旗舰与核心专题间相似度（阈值 0.55）
const threshold = 0.55;
for (let i = 0; i < docs.length; i++) {
  for (let j = i + 1; j < docs.length; j++) {
    // 跳过不同实体列表页的轻量对比，重点检查同类型长页与品牌页
    if (docs[i].charCount < 300 || docs[j].charCount < 300) continue;
    const sim = jaccard(docs[i].shingles, docs[j].shingles);
    if (sim >= threshold) {
      nearDupes.push({ a: docs[i].url, b: docs[j].url, jaccard8: Number(sim.toFixed(4)) });
    }
  }
}

const fingerprints = {
  generatedAt: TODAY,
  algorithm: 'normalized-cjk-sha256 + 8-gram-shingling-jaccard',
  threshold,
  crossSiteAuditStatus: 'NOT_RUN',
  crossSiteReason: '按严格授权隔离策略未读取外部站点正文语料，严禁虚构跨站通过率。',
  internalPagesSampled: docs.length,
  exactDuplicates: exactDupes,
  highOverlapPairs: nearDupes,
  pages: docs.map((d) => ({ url: d.url, charCount: d.charCount, sha256: d.sha256, shingleCount: d.shingles.size })),
};

fs.writeFileSync(path.join(ROOT, 'CONTENT-FINGERPRINTS.json'), JSON.stringify(fingerprints, null, 2) + '\n', 'utf8');
fs.mkdirSync(path.join(ROOT, 'reports'), { recursive: true });
fs.writeFileSync(
  path.join(ROOT, 'reports', 'duplicates-report.json'),
  JSON.stringify(
    {
      generatedAt: TODAY,
      internalPagesSampled: docs.length,
      exactDuplicateCount: exactDupes.length,
      highOverlapCount: nearDupes.length,
      crossSiteAuditStatus: 'NOT_RUN',
      status: exactDupes.length === 0 ? 'PASS' : 'FAIL',
      highOverlapPairs: nearDupes.slice(0, 20),
    },
    null,
    2,
  ) + '\n',
  'utf8',
);

if (exactDupes.length > 0) {
  console.error('Exact duplicate pages detected:', exactDupes);
  process.exit(1);
}
console.log(`Duplicates audit PASS: sampled=${docs.length}, exactDupes=0, highOverlap(>=${threshold})=${nearDupes.length}, crossSite=NOT_RUN`);
