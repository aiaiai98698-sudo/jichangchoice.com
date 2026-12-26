#!/usr/bin/env node
/**
 * 全站 JSON-LD 结构化数据与 OG 卡片完整性审计 (scripts/schema-audit.mjs)
 * 检查所有 dist/ HTML：有效 JSON-LD、Organization/WebSite/Page/BreadcrumbList 节点、
 * 零虚假 AggregateRating/Review、FAQPage 完整性与 PNG 1200x630 OG 图声明。
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const DIST = path.join(ROOT, 'dist');
const SITE_URL = 'https://jichangchoice.com';

function walkHtml(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) walkHtml(p, out);
    else if (entry.name.endsWith('.html')) out.push(p);
  }
  return out;
}

const files = walkHtml(DIST).sort();
const errors = [];
const typeCounts = {};
let faqPages = 0;
let faqQuestions = 0;
let datasetPages = 0;

for (const fp of files) {
  const rel = path.relative(DIST, fp).replace(/\\/g, '/');
  if (rel === '404.html') continue;
  const html = fs.readFileSync(fp, 'utf8');

  // OG PNG & Twitter image 校验
  const ogImg = html.match(/<meta\s+property="og:image"\s+content="([^"]+)"/i)?.[1] || '';
  const ogW = html.match(/<meta\s+property="og:image:width"\s+content="([^"]+)"/i)?.[1] || '';
  const ogH = html.match(/<meta\s+property="og:image:height"\s+content="([^"]+)"/i)?.[1] || '';
  const twImg = html.match(/<meta\s+name="twitter:image"\s+content="([^"]+)"/i)?.[1] || '';

  if (ogImg !== `${SITE_URL}/og/jichangchoice-og.png`) errors.push(`${rel}: og:image expected PNG, got "${ogImg}"`);
  if (ogW !== '1200' || ogH !== '630') errors.push(`${rel}: og:image dimensions expected 1200x630, got ${ogW}x${ogH}`);
  if (twImg !== `${SITE_URL}/og/jichangchoice-og.png`) errors.push(`${rel}: twitter:image expected PNG, got "${twImg}"`);

  // JSON-LD 提取与校验
  const blocks = [...html.matchAll(/<script\s+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)];
  if (blocks.length === 0) {
    errors.push(`${rel}: missing JSON-LD script block`);
    continue;
  }

  let hasOrg = false;
  let hasWebSite = false;
  let hasPage = false;
  let hasBreadcrumb = false;

  for (const m of blocks) {
    let parsed;
    try {
      parsed = JSON.parse(m[1]);
    } catch (e) {
      errors.push(`${rel}: invalid JSON-LD (${e.message})`);
      continue;
    }
    if (parsed['@context'] !== 'https://schema.org') {
      errors.push(`${rel}: unexpected @context "${parsed['@context']}"`);
    }
    const nodes = Array.isArray(parsed['@graph']) ? parsed['@graph'] : [parsed];
    for (const node of nodes) {
      const t = node['@type'];
      const types = Array.isArray(t) ? t : [t];
      for (const ty of types) {
        if (!ty) continue;
        typeCounts[ty] = (typeCounts[ty] || 0) + 1;
        if (ty === 'Organization') hasOrg = true;
        if (ty === 'WebSite') hasWebSite = true;
        if (['WebPage', 'CollectionPage', 'Article', 'TechArticle', 'WebApplication'].includes(ty)) hasPage = true;
        if (ty === 'BreadcrumbList') {
          hasBreadcrumb = true;
          if (!Array.isArray(node.itemListElement) || node.itemListElement.length === 0) {
            errors.push(`${rel}: empty BreadcrumbList`);
          }
        }
        if (ty === 'Dataset') datasetPages++;
        if (ty === 'AggregateRating' || ty === 'Rating') {
          errors.push(`${rel}: forbidden fake rating schema type "${ty}"`);
        }
        if (ty === 'FAQPage') {
          faqPages++;
          const ents = node.mainEntity;
          if (!Array.isArray(ents) || ents.length === 0) {
            errors.push(`${rel}: empty FAQPage mainEntity`);
          } else {
            faqQuestions += ents.length;
            for (const q of ents) {
              if (!q?.name || !q?.acceptedAnswer?.text) {
                errors.push(`${rel}: FAQPage item missing name or acceptedAnswer.text`);
              }
            }
          }
        }
      }
      if ('ratingValue' in node || 'aggregateRating' in node) {
        errors.push(`${rel}: forbidden ratingValue/aggregateRating property found`);
      }
    }
  }

  if (!hasOrg) errors.push(`${rel}: missing Organization node`);
  if (!hasWebSite) errors.push(`${rel}: missing WebSite node`);
  if (!hasPage) errors.push(`${rel}: missing page node`);
  if (rel !== 'index.html' && !hasBreadcrumb) errors.push(`${rel}: missing BreadcrumbList on non-home page`);
}

const report = {
  auditedAt: new Date().toISOString().slice(0, 10),
  pagesAudited: files.filter((f) => path.basename(f) !== '404.html').length,
  typeCounts,
  faqPages,
  faqQuestions,
  datasetPages,
  ogPngVerified: errors.filter((e) => e.includes('og:image') || e.includes('twitter:image')).length === 0,
  errorCount: errors.length,
  status: errors.length === 0 ? 'PASS' : 'FAIL',
  errors: errors.slice(0, 30),
};

fs.mkdirSync(path.join(ROOT, 'reports'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'reports', 'schema-audit-report.json'), JSON.stringify(report, null, 2) + '\n', 'utf8');

if (errors.length > 0) {
  console.error('Schema audit FAILED:\n - ' + errors.slice(0, 20).join('\n - '));
  process.exit(1);
}
console.log('Schema audit PASS:', JSON.stringify(report));
