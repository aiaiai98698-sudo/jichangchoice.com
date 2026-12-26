#!/usr/bin/env node
/**
 * 内容排版、FAQPage 逐字一致、图片显式尺寸与链接安全审计 (scripts/content-audit.mjs)
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const DIST = path.join(ROOT, 'dist');

function walkHtml(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) walkHtml(p, out);
    else if (entry.name.endsWith('.html')) out.push(p);
  }
  return out;
}

const files = walkHtml(DIST).sort();
const issues = [];
let faqPagesChecked = 0;
let faqMismatches = 0;
let unparsedBoldCount = 0;
let duplicateH2Pages = 0;
let missingImgDims = 0;
let rawIsoDateCount = 0;

for (const fp of files) {
  const rel = path.relative(DIST, fp).replace(/\\/g, '/');
  const html = fs.readFileSync(fp, 'utf8');
  const mainMatch = html.match(/<main[^>]*>([\s\S]*?)<\/main>/i);
  const mainHtml = mainMatch ? mainMatch[1] : html;
  const visibleText = mainHtml
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<pre[\s\S]*?<\/pre>/gi, ' ')
    .replace(/<code[\s\S]*?<\/code>/gi, ' ')
    .replace(/<[^>]+>/g, ' ');

  // 1. 0 未解析 **
  if (/\*\*[^*\n]{1,60}\*\*/.test(visibleText)) {
    unparsedBoldCount++;
    issues.push(`[UNPARSED_BOLD] ${rel}`);
  }

  // 2. 0 同页重复 <h2>
  const h2s = [...mainHtml.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/gi)].map((m) =>
    m[1].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim(),
  );
  const seenH2 = new Set();
  for (const h of h2s) {
    if (seenH2.has(h)) {
      duplicateH2Pages++;
      issues.push(`[DUPLICATE_H2] ${rel}: "${h}"`);
      break;
    }
    seenH2.add(h);
  }

  // 3. 0 原始 ISO T00:00:00.000Z 字符串
  if (/T\d{2}:\d{2}:\d{2}\.\d{3}Z/.test(visibleText)) {
    rawIsoDateCount++;
    issues.push(`[RAW_ISO_DATE] ${rel}`);
  }

  // 4. 所有 <img> 必须具备显式 width 和 height
  for (const img of html.matchAll(/<img\b([^>]*)>/gi)) {
    const attrs = img[1];
    if (!/\bwidth\s*=/i.test(attrs) || !/\bheight\s*=/i.test(attrs)) {
      missingImgDims++;
      issues.push(`[IMG_MISSING_DIM] ${rel}: <img ${attrs.slice(0, 80)}>`);
    }
  }

  // 5. FAQPage JSON-LD 逐字对齐可见 <h3>
  for (const scriptMatch of html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      const parsed = JSON.parse(scriptMatch[1]);
      const nodes = Array.isArray(parsed['@graph']) ? parsed['@graph'] : [parsed];
      const faqNode = nodes.find((n) => n['@type'] === 'FAQPage');
      if (faqNode && Array.isArray(faqNode.mainEntity)) {
        faqPagesChecked++;
        const h3s = new Set(
          [...mainHtml.matchAll(/<h3[^>]*>([\s\S]*?)<\/h3>/gi)].map((m) =>
            m[1].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim(),
          ),
        );
        for (const qObj of faqNode.mainEntity) {
          const qText = String(qObj.name || '').replace(/\s+/g, ' ').trim();
          if (!h3s.has(qText)) {
            faqMismatches++;
            issues.push(`[FAQ_MISMATCH] ${rel}: JSON-LD question not verbatim in visible <h3>: "${qText}"`);
          }
        }
      }
    } catch (e) {
      issues.push(`[INVALID_JSONLD] ${rel}: ${e.message}`);
    }
  }

  // 6. 裸 URL 紧贴中文标点检查
  if (/https?:\/\/[^\s<"']+[，。；、！？）】]/.test(visibleText)) {
    issues.push(`[BARE_URL_CJK] ${rel}`);
  }
}

const summary = {
  auditedPages: files.length,
  unparsedBoldCount,
  duplicateH2Pages,
  missingImgDims,
  rawIsoDateCount,
  faqPagesChecked,
  faqMismatches,
  issueCount: issues.length,
  status: issues.length === 0 ? 'PASS' : 'FAIL',
  issues: issues.slice(0, 50),
};

fs.mkdirSync(path.join(ROOT, 'reports'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'reports', 'content-audit-report.json'), JSON.stringify(summary, null, 2) + '\n', 'utf8');

if (issues.length > 0) {
  console.error('Content audit FAILED:\n - ' + issues.slice(0, 20).join('\n - '));
  process.exit(1);
}
console.log('Content audit PASS:', JSON.stringify(summary));
