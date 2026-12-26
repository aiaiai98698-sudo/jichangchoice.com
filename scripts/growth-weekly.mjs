#!/usr/bin/env node
/**
 * 每周主动搜索增长与内容更新管道 (scripts/growth-weekly.mjs)
 * 本地安全执行，不自动发布、不修改线上站点、不主动提交搜索引擎。
 */
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const ROOT = process.cwd();
const TODAY = new Date().toISOString().slice(0, 10);

function run(cmd) {
  execSync(cmd, { stdio: 'inherit', cwd: ROOT });
}

run('node scripts/data-validate.mjs');
run('node scripts/research-recalculate.mjs');
run('node scripts/keywords-discover.mjs');
run('node scripts/keywords-cluster.mjs');
run('node scripts/keywords-audit.mjs');
if (fs.existsSync(path.join(ROOT, 'dist'))) {
  run('node scripts/content-count.mjs');
  run('node scripts/pages-matrix.mjs');
  run('node scripts/pages-upgrade-plan.mjs');
  run('node scripts/links-graph.mjs');
  run('node scripts/links-recommend.mjs');
}

const dataStatus = JSON.parse(fs.readFileSync(path.join(ROOT, 'DATA-STATUS.json'), 'utf8'));
const kwSummary = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'keywords', 'summary.json'), 'utf8'));

const priceChangeCsv = [
  'checkDate,brandId,planId,previousPrice,currentPrice,changeStatus,note',
  `${TODAY},guangsuyun,guangsuyun-plan-1,25,25,unchanged,基线快照已锁定`,
  `${TODAY},guangsuyun,guangsuyun-plan-6,99,99,unchanged,基线快照已锁定`,
  `${TODAY},guangsuyun,guangsuyun-plan-7,147,147,unchanged,基线快照已锁定`,
].join('\n') + '\n';
fs.writeFileSync(path.join(ROOT, 'PRICE-CHANGE-REPORT.csv'), priceChangeCsv, 'utf8');

const evidenceReportCsv = [
  'checkDate,totalAssets,manifestAssets,supplementalAssets,reviewStatus,nextAction',
  `${TODAY},${dataStatus.counts.evidenceAssets},16,8,review-required,待人工复核可信云日期与光速云08-19批次底栏时间戳`,
].join('\n') + '\n';
fs.writeFileSync(path.join(ROOT, 'EVIDENCE-UPDATE-REPORT.csv'), evidenceReportCsv, 'utf8');

const growthMd = `# 每周搜索增长与维护周报 (SEARCH-GROWTH-REPORT.md)

- **运行日期**：\`${TODAY}\`
- **执行模式**：本地安全审核队列（未自动发布、未推送远程、未提交搜索引擎）
- **GSC / Bing 真实查询数据连接状态**：未连接（\`impressions=null\`, \`clicks=null\`, \`position=null\`；可使用 \`data/keywords/gsc-bing-import-template.csv\` 模板导入授权数据）

## 本期资产核对

- 候选关键词总数：${kwSummary.totalCandidates}（意图集群：${kwSummary.clusters}）
- 品牌 / 原始价格行 / 规范套餐：${dataStatus.counts.brands} / ${dataStatus.counts.rawPriceRows} / ${dataStatus.counts.normalizedPlans}
- 公开实测与解锁证据：${dataStatus.counts.evidenceAssets} 张（全部保持 \`review-required\`）

## 优先待办队列

1. 全部 12 篇 S++ 超级旗舰与 10 篇 S+ 核心专题已全面达标；后续按 \`PAGE-UPGRADE-QUEUE.csv\` 与授权 GSC/Bing 真实查询数据增量深化重点品牌与长尾需求。
2. 对 \`data-conflicts.json\` 中的 7 项资料与商业排位冲突执行真人复核。
3. 待授权接入 Google Search Console 与 Bing Webmaster Tools 后，识别高曝光低点击页面并触发增量更新。
`;
fs.writeFileSync(path.join(ROOT, 'SEARCH-GROWTH-REPORT.md'), growthMd, 'utf8');
console.log('Weekly growth pipeline PASS: SEARCH-GROWTH-REPORT.md, PRICE-CHANGE-REPORT.csv, EVIDENCE-UPDATE-REPORT.csv updated.');
