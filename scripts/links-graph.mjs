#!/usr/bin/env node
/**
 * 真实静态 HTML 内部链接图谱提取器 (scripts/links-graph.mjs)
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
const existingUrls = new Set();
const urlByFile = new Map();

for (const fp of files) {
  const rel = path.relative(DIST, fp).replace(/\\/g, '/');
  const url = rel === 'index.html' ? '/' : rel === '404.html' ? '/404.html' : '/' + rel.replace(/index\.html$/, '');
  existingUrls.add(url);
  urlByFile.set(fp, url);
}

const edges = [];
const inDegree = Object.fromEntries([...existingUrls].map((u) => [u, 0]));
const brokenLinks = [];

for (const fp of files) {
  const srcUrl = urlByFile.get(fp);
  const rawHtml = fs.readFileSync(fp, 'utf8');
  const html = rawHtml.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ');
  const mainHtml = html.match(/<main[^>]*>([\s\S]*?)<\/main>/i)?.[1] || '';

  for (const m of html.matchAll(/<a\s+[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi)) {
    const rawHref = m[1].trim();
    const anchor = m[2].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim().slice(0, 60);
    if (!rawHref.startsWith('/') || rawHref.startsWith('//')) continue;
    // 跳过静态资源文件链接（如 /evidence/*.webp）
    const cleanPath = rawHref.split('#')[0].split('?')[0];
    if (/\.(webp|png|jpg|svg|xml|txt|js|css|json)$/i.test(cleanPath)) continue;
    const normTarget = cleanPath === '/' ? '/' : cleanPath.endsWith('/') ? cleanPath : `${cleanPath}/`;
    const isInMain = mainHtml.includes(`href="${rawHref}"`);
    const valid = existingUrls.has(normTarget);

    if (!valid) {
      brokenLinks.push({ source: srcUrl, target: rawHref, anchor });
    } else if (normTarget !== srcUrl) {
      inDegree[normTarget] = (inDegree[normTarget] || 0) + 1;
    }

    if (isInMain) {
      edges.push({
        sourceURL: srcUrl,
        targetURL: normTarget,
        anchorText: anchor || '(图形/卡片链接)',
        position: 'main_content',
        valid,
      });
    }
  }
}

const orphans = [...existingUrls].filter((u) => u !== '/' && u !== '/404.html' && (inDegree[u] || 0) === 0);

fs.writeFileSync(
  path.join(ROOT, 'INTERNAL-LINK-GRAPH.json'),
  JSON.stringify(
    {
      generatedAt: '2026-12-26',
      totalPages: existingUrls.size,
      mainContentLinkCount: edges.length,
      brokenLinkCount: brokenLinks.length,
      orphanPageCount: orphans.length,
      orphans,
      brokenLinks,
      inDegree,
      sampleEdges: edges.slice(0, 400),
    },
    null,
    2,
  ) + '\n',
  'utf8',
);

const pillarUrls = ['/', '/guide/choosing-an-airport/', '/research/monthly-vs-annual/', '/brands/guangsuyun/', '/selector/', '/compare/', '/evidence/', '/clients/', '/ai/', '/resources/', '/software/'];
const pillarCsv = [
  'pillarURL,inDegree,status',
  ...pillarUrls.map((u) => `${u},${inDegree[u] || 0},${(inDegree[u] || 0) > 0 || u === '/' ? 'CONNECTED' : 'ISOLATED'}`),
].join('\n') + '\n';
fs.writeFileSync(path.join(ROOT, 'PILLAR-LINK-REPORT.csv'), pillarCsv, 'utf8');

console.log(`Internal link graph built: pages=${existingUrls.size}, mainLinks=${edges.length}, broken=${brokenLinks.length}, orphans=${orphans.length}`);
