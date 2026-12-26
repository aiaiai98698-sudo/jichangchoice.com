#!/usr/bin/env node
/**
 * 语义内链机会推荐与审计 (scripts/links-recommend.mjs & links-audit.mjs)
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const graph = JSON.parse(fs.readFileSync(path.join(ROOT, 'INTERNAL-LINK-GRAPH.json'), 'utf8'));

const lowIn = Object.entries(graph.inDegree)
  .filter(([u]) => u !== '/' && u !== '/404.html')
  .sort((a, b) => a[1] - b[1])
  .slice(0, 25);

const rows = [
  'targetURL,currentInDegree,recommendedFrom,reason',
  ...lowIn.map(([u, deg]) => `${u},${deg},/guide/choosing-an-airport/,"增强语义互链深度与核心支柱可达性"`),
];
fs.writeFileSync(path.join(ROOT, 'INTERNAL-LINK-OPPORTUNITIES.csv'), rows.join('\n') + '\n', 'utf8');
console.log(`Link recommendations generated: ${lowIn.length} opportunities saved to INTERNAL-LINK-OPPORTUNITIES.csv.`);
