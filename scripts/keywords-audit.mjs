#!/usr/bin/env node
/**
 * 关键词规范归属与冲突审计 (scripts/keywords-audit.mjs)
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const masterPath = path.join(ROOT, 'KEYWORD-MASTER.csv');
if (!fs.existsSync(masterPath)) throw new Error('Run npm run keywords:discover first');

const lines = fs.readFileSync(masterPath, 'utf8').trim().split('\n');
const headers = lines[0].split(',');
const idx = Object.fromEntries(headers.map((h, i) => [h, i]));

const queryToUrl = new Map();
let conflicts = 0;
let fabricatedVolumes = 0;

for (let i = 1; i < lines.length; i++) {
  const cols = lines[i].split(',');
  const nq = cols[idx.normalizedQuery];
  const url = cols[idx.canonicalURL];
  const vol = cols[idx.volume];
  if (vol && vol !== 'null') fabricatedVolumes++;
  if (queryToUrl.has(nq) && queryToUrl.get(nq) !== url) conflicts++;
  else queryToUrl.set(nq, url);
}

const gapRows = [
  'gapId,topic,canonicalURL,priority,reason,recommendedAction',
  'gap-01,品牌深度评测增量,/brands/,P1,全部24核心导航专题已达S++/S+，下一波优先对排名前15活跃品牌补齐深度场景对比,四波品牌深化',
  'gap-02,流媒体实测证据补充,/streaming/,P2,待取得更多授权多日测速与解锁截图后补充横向观测结论,待证据后扩容',
  'gap-03,GSC与Bing真实查询接入,/,P1,连接授权查询数据后优先优化高曝光低点击页面标题与首段答案,接入真实数据后执行',
];
fs.writeFileSync(path.join(ROOT, 'CONTENT-GAP-REPORT.csv'), gapRows.join('\n') + '\n', 'utf8');

const origRows = [
  'contributionId,canonicalURL,type,description,verifiableArtifact',
  'orig-01,/selector/,algorithm,三态必要条件筛选算法（MATCH/MISMATCH/UNKNOWN，零佣金干预）,src/lib/selector-engine.mjs',
  'orig-02,/research/monthly-vs-annual/,research,月付vs年付临界点可复算研究与5组样本基准数据集,research/results/break-even-results.json',
  'orig-03,/tools/one-time-lifespan/,calculator,一次性流量寿命与覆盖单位成本数学模型,src/lib/calculator-engine.mjs',
  'orig-04,/evidence/,evidence,24张实测与流媒体/AI解锁截图全量证据治理与局限披露,data/evidence/evidence.json',
  'orig-05,/guide/choosing-an-airport/,flagship,机场怎么选万字完整消费决策与购前核查方法论,src/content/flagships/choosing-an-airport.md',
  'orig-06,/brands/guangsuyun/,flagship,光速云四档固定套餐与6张实测证据万字深度选购研究,src/content/flagships/guangsuyun-study.md',
];
fs.writeFileSync(path.join(ROOT, 'ORIGINAL-CONTRIBUTIONS.csv'), origRows.join('\n') + '\n', 'utf8');

if (conflicts > 0 || fabricatedVolumes > 0) {
  console.error(`Keywords audit FAILED: conflicts=${conflicts}, fabricatedVolumes=${fabricatedVolumes}`);
  process.exit(1);
}
console.log(`Keywords audit PASS: total=${lines.length - 1}, urlConflicts=0, fabricatedVolumes=0.`);
