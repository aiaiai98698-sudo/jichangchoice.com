#!/usr/bin/env node
/**
 * 关键词意图聚类脚本 (scripts/keywords-cluster.mjs)
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const csv = fs.readFileSync(path.join(ROOT, 'KEYWORD-MASTER.csv'), 'utf8').trim().split('\n');
const headers = csv[0].split(',');
const idx = Object.fromEntries(headers.map((h, i) => [h, i]));

const clusters = new Map();
for (let i = 1; i < csv.length; i++) {
  const cols = csv[i].split(',');
  const cid = cols[idx.clusterId];
  const url = cols[idx.canonicalURL];
  const intent = cols[idx.intent];
  if (!clusters.has(cid)) {
    clusters.set(cid, { clusterId: cid, primaryIntent: intent, canonicalURL: url, keywordCount: 0, sampleQueries: [] });
  }
  const c = clusters.get(cid);
  c.keywordCount++;
  if (c.sampleQueries.length < 5) c.sampleQueries.push(cols[idx.query]);
}

const out = {
  generatedAt: '2026-12-26',
  totalKeywords: csv.length - 1,
  totalClusters: clusters.size,
  clusters: [...clusters.values()].sort((a, b) => b.keywordCount - a.keywordCount),
};

fs.writeFileSync(path.join(ROOT, 'TOPIC-CLUSTERS.json'), JSON.stringify(out, null, 2) + '\n', 'utf8');
console.log(`Keyword clustering PASS: ${out.totalClusters} intent clusters saved to TOPIC-CLUSTERS.json.`);
