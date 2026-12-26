#!/usr/bin/env node
/**
 * 统一事实数据库 Zod 校验器 (scripts/data-validate.mjs)
 */
import fs from 'node:fs';
import path from 'node:path';
import { z } from 'zod';

const ROOT = process.cwd();
const readJson = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8'));

const BrandSchema = z.object({
  entityId: z.string().min(1),
  slug: z.string().regex(/^[a-z0-9-]+$/),
  name: z.string().min(1),
  indexOrder: z.number().int().positive(),
  isHistorical: z.boolean(),
  canonicalUrl: z.string().startsWith('/brands/').endsWith('/'),
  dataStatus: z.enum(['user_supplied', 'vendor_reported', 'historical', 'conflict', 'unknown', 'not_tested', 'verified', 'measured']),
});

const PlanSchema = z.object({
  planId: z.string().min(1),
  brandId: z.string().min(1),
  name: z.string().min(1),
  billingCycle: z.enum(['monthly', 'quarterly', 'semiannual', 'annual', 'one_time', 'free', 'unknown']),
  priceCny: z.number().nonnegative().nullable(),
  monthlyQuotaGb: z.number().nonnegative().nullable(),
  totalQuotaGb: z.number().nonnegative().nullable(),
  isHistorical: z.boolean(),
});

const ClientSchema = z.object({
  clientId: z.string().min(1),
  name: z.string().min(1),
  platforms: z.array(z.string()).min(1),
  canonicalUrl: z.string().startsWith('/clients/').endsWith('/'),
});

const EvidenceSchema = z.object({
  evidenceId: z.string().min(1),
  brandId: z.string().min(1),
  publicPath: z.string().startsWith('/evidence/'),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  dataStatus: z.literal('measured'),
  reviewStatus: z.string().min(1),
});

const brands = z.array(BrandSchema).parse(readJson('data/brands/brands.json'));
const plans = z.array(PlanSchema).parse(readJson('data/plans/plans.json'));
const clients = z.array(ClientSchema).parse(readJson('data/clients/clients.json'));
const evidence = z.array(EvidenceSchema).parse(readJson('data/evidence/evidence.json'));
const aiTools = readJson('data/ai/tools.json');
const resources = readJson('data/resources/resources.json');
const shortDrama = readJson('data/short-drama/tools.json');
const softwareTasks = readJson('data/software/tasks.json');
const aff = readJson('data/commercial/affiliate-links.json');

// 业务不变量断言
const errors = [];
if (brands.length !== 34) errors.push(`Expected 34 brands, got ${brands.length}`);
const slugs = new Set(brands.map((b) => b.slug));
if (slugs.size !== 34) errors.push('Duplicate brand slugs detected');
if (clients.length !== 28) errors.push(`Expected 28 clients, got ${clients.length}`);
if (aiTools.length !== 45) errors.push(`Expected 45 AI tools, got ${aiTools.length}`);
if (resources.length !== 48) errors.push(`Expected 48 free resources, got ${resources.length}`);
if (shortDrama.length !== 40) errors.push(`Expected 40 short-drama tools, got ${shortDrama.length}`);
if (softwareTasks.length !== 50) errors.push(`Expected 50 software tasks, got ${softwareTasks.length}`);
if (evidence.length !== 24) errors.push(`Expected 24 evidence assets, got ${evidence.length}`);

// 历史品牌必须关闭商业入口
for (const link of aff.links) {
  const brand = brands.find((b) => b.slug === link.brandId);
  if (brand?.isHistorical && link.enabled) {
    errors.push(`Historical brand ${brand.slug} must not have enabled affiliate link`);
  }
}

// 证据图片存在性检查（若已生成）
let missingImg = 0;
for (const ev of evidence) {
  const fp = path.join(ROOT, 'public', ev.publicPath.replace(/^\//, ''));
  if (!fs.existsSync(fp)) missingImg++;
}

if (errors.length > 0) {
  console.error('Data validation FAILED:\n - ' + errors.join('\n - '));
  process.exit(1);
}

console.log(
  `Data validation PASS: brands=${brands.length}, plans=${plans.length}, clients=${clients.length}, ai=${aiTools.length}, resources=${resources.length}, shortDrama=${shortDrama.length}, software=${softwareTasks.length}, evidence=${evidence.length} (missingImg=${missingImg})`,
);
