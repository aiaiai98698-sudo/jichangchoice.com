#!/usr/bin/env node
/**
 * 内部链接死链与孤立页面强制审计 (scripts/links-audit.mjs)
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const graph = JSON.parse(fs.readFileSync(path.join(ROOT, 'INTERNAL-LINK-GRAPH.json'), 'utf8'));

if (graph.brokenLinkCount > 0) {
  console.error('Broken internal links found:', JSON.stringify(graph.brokenLinks, null, 2));
  process.exit(1);
}
if (graph.orphanPageCount > 0) {
  console.error('Orphan pages found:', JSON.stringify(graph.orphans, null, 2));
  process.exit(1);
}
console.log(`Links audit PASS: 0 broken links, 0 orphan pages across ${graph.totalPages} built pages.`);
