#!/usr/bin/env node
/**
 * IndexNow 提交工具 (scripts/indexnow.mjs)
 * 默认 --dry-run 安全模式，绝不未经明确授权主动发往外部搜索引擎接口。
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const args = process.argv.slice(2);
const isDryRun = !args.includes('--execute') || args.includes('--dry-run');
const sitemapPath = path.join(ROOT, 'dist', 'sitemap.xml');

if (!fs.existsSync(sitemapPath)) {
  console.error('dist/sitemap.xml not found. Run npm run build:production first.');
  process.exit(1);
}

const xml = fs.readFileSync(sitemapPath, 'utf8');
const urlList = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const key = process.env.INDEXNOW_KEY || '';

if (isDryRun) {
  console.log(
    JSON.stringify(
      {
        mode: 'dry-run',
        host: 'jichangchoice.com',
        keyConfigured: Boolean(key),
        urlCount: urlList.length,
        sampleUrls: urlList.slice(0, 10),
        note: 'Dry-run only. No external HTTP request sent. Pass --execute with INDEXNOW_KEY only after formal launch authorization.',
      },
      null,
      2,
    ),
  );
  process.exit(0);
}

if (!key) {
  console.error('Refusing to execute IndexNow without INDEXNOW_KEY env variable.');
  process.exit(1);
}

const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({
    host: 'jichangchoice.com',
    key,
    keyLocation: `https://jichangchoice.com/${key}.txt`,
    urlList,
  }),
});
console.log('IndexNow HTTP status:', res.status);
if (!res.ok) process.exit(1);
