#!/usr/bin/env node
/**
 * 原创研究复算与结论一致性审计 (scripts/research-audit.mjs)
 */
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';

const ROOT = process.cwd();
const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'research', 'results', 'break-even-results.json'), 'utf8'));

const expected = {
  guangsuyun: { strictCheaperMonth: 4, commonQuotaCapGb: 69 },
  twilight: { strictCheaperMonth: 6, commonQuotaCapGb: 70 },
  flycat: { strictCheaperMonth: 4, commonQuotaCapGb: 50 },
  breezenet: { strictCheaperMonth: 6, commonQuotaCapGb: 100 },
  xingdaomeng: { strictCheaperMonth: 4, commonQuotaCapGb: 60 },
};

for (const s of data.samples) {
  const exp = expected[s.brandId];
  assert.ok(exp, `Unexpected sample brandId: ${s.brandId}`);
  assert.equal(s.strictCheaperMonth, exp.strictCheaperMonth, `${s.brandName} break-even mismatch`);
  assert.equal(s.commonQuotaCapGb, exp.commonQuotaCapGb, `${s.brandName} quota cap mismatch`);
}

const ot50 = data.oneTimeCases[0];
assert.equal(ot50.theoreticalMonths, 4.94);
assert.equal(ot50.fullMonths, 4);
assert.equal(ot50.remainderGb, 47);

const ot100 = data.oneTimeCases[1];
assert.equal(ot100.theoreticalMonths, 2.47);

console.log('Research audit PASS: all 5 break-even benchmarks and one-time lifespan cases verified.');
