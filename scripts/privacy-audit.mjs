#!/usr/bin/env node
/**
 * 公开产物与源码隐私安全审计 (scripts/privacy-audit.mjs)
 * 扫描 dist/ 及工程源码中是否存在本机绝对路径 (/Users/...)、私钥/API 密钥、私有源目录泄露或订阅凭据。
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const DIST = path.join(ROOT, 'dist');

const FORBIDDEN_PATTERNS = [
  { name: 'macos_abs_path', re: /\/Users\/[A-Za-z0-9_.-]+\// },
  { name: 'windows_abs_path', re: /[A-Z]:\\Users\\[A-Za-z0-9_.-]+\\/ },
  { name: 'private_source_leak', re: /private-source\/kb-txt\// },
  { name: 'raw_private_leak', re: /research\/raw-private\// },
  { name: 'openai_api_key', re: /\bsk-[A-Za-z0-9]{20,}\b/ },
  { name: 'private_key_pem', re: /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/ },
];

const TEXT_EXTS = new Set(['.html', '.xml', '.txt', '.json', '.csv', '.js', '.mjs', '.css', '.svg', '.md', '.astro', '.ts']);

function scanDir(baseDir, label, skipDirs = new Set(), findings = []) {
  if (!fs.existsSync(baseDir)) return findings;
  for (const entry of fs.readdirSync(baseDir, { withFileTypes: true })) {
    if (skipDirs.has(entry.name)) continue;
    const full = path.join(baseDir, entry.name);
    if (entry.isDirectory()) {
      scanDir(full, label, skipDirs, findings);
    } else if (TEXT_EXTS.has(path.extname(entry.name).toLowerCase()) || entry.name === '_headers') {
      const content = fs.readFileSync(full, 'utf8');
      const rel = path.relative(ROOT, full).replace(/\\/g, '/');
      for (const pat of FORBIDDEN_PATTERNS) {
        // 允许 data-import.mjs / DATA-AUDIT.md 等仓库内脚本引用相对路径 private-source/kb-txt/，但绝不允许进入 dist/ 或 public/
        if (label === 'repo' && (pat.name === 'private_source_leak' || pat.name === 'raw_private_leak')) continue;
        // 避免 privacy-audit.mjs 自身正则表达式误报
        if (rel === 'scripts/privacy-audit.mjs') continue;
        if (pat.re.test(content)) {
          findings.push({ scope: label, file: rel, rule: pat.name });
        }
      }
    }
  }
  return findings;
}

const distFindings = scanDir(DIST, 'dist', new Set(['pagefind']));
const repoFindings = scanDir(ROOT, 'repo', new Set(['node_modules', 'dist', '.astro', '.git', 'private-source', 'private-release', 'research']));

// 确保 dist 中没有 private-source 目录
if (fs.existsSync(path.join(DIST, 'private-source'))) {
  distFindings.push({ scope: 'dist', file: 'dist/private-source', rule: 'private_dir_in_dist' });
}

const allFindings = [...distFindings, ...repoFindings];
const report = {
  auditedAt: new Date().toISOString().slice(0, 10),
  distFindingsCount: distFindings.length,
  repoFindingsCount: repoFindings.length,
  status: allFindings.length === 0 ? 'PASS' : 'FAIL',
  findings: allFindings.slice(0, 30),
};

fs.mkdirSync(path.join(ROOT, 'reports'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'reports', 'privacy-audit-report.json'), JSON.stringify(report, null, 2) + '\n', 'utf8');

if (allFindings.length > 0) {
  console.error('Privacy audit FAILED:', JSON.stringify(allFindings, null, 2));
  process.exit(1);
}
console.log('Privacy audit PASS: 0 path leaks, 0 secret leaks, 0 private source leaks in dist/ and repo.');
