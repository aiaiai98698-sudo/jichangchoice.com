#!/usr/bin/env node
/**
 * 页面深度升级队列生成器 (scripts/pages-upgrade-plan.mjs)
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const depth = JSON.parse(fs.readFileSync(path.join(ROOT, 'PAGE-DEPTH-MANIFEST.json'), 'utf8'));

const queue = depth.pages
  .filter((p) => p.depthStatus !== 'MET')
  .map((p, i) => ({
    queueRank: i + 1,
    canonicalURL: p.url,
    grade: p.grade,
    currentHanChars: p.actualHanChars,
    targetHanChars: p.committedHanChars,
    gapHanChars: Math.max(0, p.committedHanChars - p.actualHanChars),
    priority: p.wave === 'wave2_expand' ? 'P1_WAVE2_FLAGSHIP' : 'P2_OPTIMIZE',
    status: 'queued',
  }));

const headers = ['queueRank', 'canonicalURL', 'grade', 'currentHanChars', 'targetHanChars', 'gapHanChars', 'priority', 'status'];
const csv = [headers.join(','), ...queue.map((r) => headers.map((h) => r[h]).join(','))].join('\n') + '\n';
fs.writeFileSync(path.join(ROOT, 'PAGE-UPGRADE-QUEUE.csv'), csv, 'utf8');
console.log(`Upgrade plan generated: ${queue.length} pages queued in PAGE-UPGRADE-QUEUE.csv.`);
