#!/usr/bin/env node
/**
 * 构建后处理脚本 (scripts/postbuild.mjs)
 * 动态生成符合 INDEXABLE 开关的 dist/robots.txt、带每页真实 lastmod 的 dist/sitemap.xml、dist/rss.xml，
 * 并校验 Cloudflare Pages _headers 安全响应头。
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const OUT_DIR = process.env.OUT_DIR || 'dist';
const DIST = path.resolve(ROOT, OUT_DIR);
const SITE_URL = 'https://jichangchoice.com';
const INDEXABLE = process.env.INDEXABLE !== 'false';
const TODAY = '2026-12-26';

function walkHtml(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) walkHtml(p, out);
    else if (entry.name.endsWith('.html')) out.push(p);
  }
  return out;
}

function htmlPathToUrlPath(fp) {
  const rel = path.relative(DIST, fp).replace(/\\/g, '/');
  if (rel === 'index.html') return '/';
  if (rel === '404.html') return '/404.html';
  if (rel.endsWith('/index.html')) return '/' + rel.slice(0, -'index.html'.length);
  return '/' + rel;
}

const htmlFiles = walkHtml(DIST).sort();
const sitemapEntries = [];
const rssItems = [];

for (const fp of htmlFiles) {
  const html = fs.readFileSync(fp, 'utf8');
  const urlPath = htmlPathToUrlPath(fp);
  if (urlPath === '/404.html' || urlPath === '/search/' || urlPath === '/404/') continue;
  const robotsMatch = html.match(/<meta\s+name="robots"\s+content="([^"]+)"/i);
  const robots = robotsMatch ? robotsMatch[1].toLowerCase() : '';
  if (robots.includes('noindex')) continue;

  const modMatch = html.match(/<meta\s+name="dateModified"\s+content="(\d{4}-\d{2}-\d{2})"/i);
  const lastmod = modMatch ? modMatch[1] : TODAY;
  const titleMatch = html.match(/<title>([^<]+)<\/title>/i);
  const descMatch = html.match(/<meta\s+name="description"\s+content="([^"]*)"/i);

  sitemapEntries.push({
    loc: `${SITE_URL}${urlPath}`,
    lastmod,
    priority: urlPath === '/' ? '1.0' : urlPath.startsWith('/guide/') || urlPath.startsWith('/research/') ? '0.9' : '0.8',
  });

  if (
    urlPath === '/guide/choosing-an-airport/' ||
    urlPath === '/research/monthly-vs-annual/' ||
    urlPath === '/brands/guangsuyun/' ||
    urlPath === '/beginners/' ||
    urlPath === '/plans/' ||
    urlPath === '/risks/' ||
    urlPath === '/clash/' ||
    urlPath === '/routes/' ||
    urlPath === '/ai-network/'
  ) {
    rssItems.push({
      title: titleMatch ? titleMatch[1] : urlPath,
      link: `${SITE_URL}${urlPath}`,
      description: descMatch ? descMatch[1] : '',
      pubDate: new Date(`${lastmod}T00:00:00Z`).toUTCString(),
    });
  }
}

// 1. robots.txt
const robotsTxt = INDEXABLE
  ? `User-agent: *\nAllow: /\nDisallow: /search/\nSitemap: ${SITE_URL}/sitemap.xml\n`
  : `User-agent: *\nDisallow: /\n`;
fs.writeFileSync(path.join(DIST, 'robots.txt'), robotsTxt, 'utf8');

// 2. sitemap.xml（仅包含允许索引且真实存在的规范 200 页面）
const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapEntries
  .map(
    (u) => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${u.lastmod}</lastmod>
  </url>`,
  )
  .join('\n')}
</urlset>
`;
fs.writeFileSync(path.join(DIST, 'sitemap.xml'), sitemapXml, 'utf8');

// 3. rss.xml
const xmlEsc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const rssXml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>机场选择 JichangChoice 旗舰指南与原创研究</title>
    <link>${SITE_URL}/</link>
    <description>以用户需求、首次预算、流量与付款周期为核心的机场选购与消费决策门户。</description>
    <language>zh-CN</language>
    <lastBuildDate>${new Date(`${TODAY}T00:00:00Z`).toUTCString()}</lastBuildDate>
${rssItems
  .map(
    (it) => `    <item>
      <title>${xmlEsc(it.title)}</title>
      <link>${xmlEsc(it.link)}</link>
      <guid>${xmlEsc(it.link)}</guid>
      <pubDate>${it.pubDate}</pubDate>
      <description>${xmlEsc(it.description)}</description>
    </item>`,
  )
  .join('\n')}
  </channel>
</rss>
`;
fs.writeFileSync(path.join(DIST, 'rss.xml'), rssXml, 'utf8');

// 4. 核查 _headers 不含 X-Robots-Tag: noindex（生产态）
const headersPath = path.join(DIST, '_headers');
if (INDEXABLE && fs.existsSync(headersPath)) {
  const hdr = fs.readFileSync(headersPath, 'utf8');
  if (/X-Robots-Tag\s*:\s*noindex/i.test(hdr)) {
    throw new Error('Production dist/_headers MUST NOT contain X-Robots-Tag: noindex');
  }
}

console.log(`Postbuild complete: indexable=${INDEXABLE}, totalHtml=${htmlFiles.length}, sitemapUrls=${sitemapEntries.length}, rssItems=${rssItems.length}`);
