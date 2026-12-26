#!/usr/bin/env node
/**
 * 实验室性能与 Core Web Vitals 基准采样 (scripts/perf-audit.mjs)
 * 使用 Playwright 无头 Chromium 对 dist/ 本地静态服务采样 LCP、CLS、FCP、TTFB 与传输体积。
 * 明确标注为实验室本地环境采样，不等同于 CrUX 真实用户字段数据。
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const ROOT = process.cwd();
const DIST = path.join(ROOT, 'dist');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.wasm': 'application/wasm',
};

function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const reqUrl = new URL(req.url || '/', 'http://127.0.0.1');
      let relPath = decodeURIComponent(reqUrl.pathname);
      if (relPath.endsWith('/')) relPath += 'index.html';
      let filePath = path.join(DIST, relPath);
      if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
        filePath = path.join(filePath, 'index.html');
      }
      if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
        res.writeHead(404);
        res.end('Not Found');
        return;
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${addr.port}` });
    });
  });
}

const ROUTES = ['/', '/plans/', '/tools/break-even/', '/evidence/', '/brands/guangsuyun/', '/compare/guangsuyun-vs-twilight/'];
const PROFILES = [
  { name: 'desktop-1440', width: 1440, height: 900 },
  { name: 'mobile-390', width: 390, height: 844 },
];

const { server, baseUrl } = await startServer();
let browser;
const samples = [];

try {
  try {
    browser = await chromium.launch({ channel: 'chrome', headless: true });
  } catch {
    browser = await chromium.launch({ headless: true });
  }

  for (const profile of PROFILES) {
    for (const route of ROUTES) {
      const context = await browser.newContext({ viewport: { width: profile.width, height: profile.height } });
      const page = await context.newPage();

      await page.addInitScript(() => {
        window.__jcPerf = { lcp: null, cls: 0, fcp: null };
        try {
          new PerformanceObserver((list) => {
            for (const entry of list.getEntries()) {
              window.__jcPerf.lcp = entry.startTime;
            }
          }).observe({ type: 'largest-contentful-paint', buffered: true });
          new PerformanceObserver((list) => {
            for (const entry of list.getEntries()) {
              if (!entry.hadRecentInput) window.__jcPerf.cls += entry.value;
            }
          }).observe({ type: 'layout-shift', buffered: true });
          new PerformanceObserver((list) => {
            for (const entry of list.getEntries()) {
              if (entry.name === 'first-contentful-paint') window.__jcPerf.fcp = entry.startTime;
            }
          }).observe({ type: 'paint', buffered: true });
        } catch {}
      });

      const resp = await page.goto(`${baseUrl}${route}`, { waitUntil: 'networkidle' });
      await page.waitForTimeout(350);

      const m = await page.evaluate(() => {
        const nav = performance.getEntriesByType('navigation')[0];
        const res = performance.getEntriesByType('resource');
        let jsBytes = 0, cssBytes = 0, imgBytes = 0, otherBytes = 0;
        for (const r of res) {
          const sz = r.transferSize || r.encodedBodySize || 0;
          if (r.initiatorType === 'script') jsBytes += sz;
          else if (r.initiatorType === 'link' && r.name.includes('.css')) cssBytes += sz;
          else if (r.initiatorType === 'img') imgBytes += sz;
          else otherBytes += sz;
        }
        const docBytes = nav ? (nav.transferSize || nav.encodedBodySize || 0) : 0;
        const p = window.__jcPerf || {};
        return {
          domNodes: document.querySelectorAll('*').length,
          requestCount: res.length + 1,
          docBytes,
          jsBytes,
          cssBytes,
          imgBytes,
          totalBytes: docBytes + jsBytes + cssBytes + imgBytes + otherBytes,
          ttfbMs: nav ? Math.round(nav.responseStart) : null,
          dclMs: nav ? Math.round(nav.domContentLoadedEventEnd) : null,
          loadMs: nav ? Math.round(nav.loadEventEnd) : null,
          fcpMs: p.fcp !== null ? Math.round(p.fcp) : null,
          lcpMs: p.lcp !== null ? Math.round(p.lcp) : null,
          cls: Number((p.cls || 0).toFixed(4)),
          imgCount: document.querySelectorAll('img').length,
        };
      });

      samples.push({ route, profile: profile.name, httpStatus: resp?.status() ?? null, ...m });
      await context.close();
    }
  }

  const maxLcp = Math.max(...samples.map((s) => s.lcpMs ?? 0));
  const maxCls = Math.max(...samples.map((s) => s.cls ?? 0));
  const status = maxLcp <= 2500 && maxCls <= 0.1 ? 'PASS' : 'WARN';
  const report = {
    auditedAt: new Date().toISOString().slice(0, 10),
    measurementType: 'lab_headless_chromium_local',
    disclaimer: '本报告为本地 127.0.0.1 无头 Chromium 实验室采样，不等同于 Google CrUX 真实用户外场数据，未施加移动蜂窝网络节流。',
    thresholds: { lcpMs: 2500, cls: 0.1 },
    summary: { routesTested: ROUTES.length, profilesTested: PROFILES.length, totalSamples: samples.length, maxLcpMs: maxLcp, maxCls, status },
    samples,
  };

  fs.mkdirSync(path.join(ROOT, 'reports'), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'reports', 'perf-audit-report.json'), JSON.stringify(report, null, 2) + '\n', 'utf8');
  console.log('Perf lab audit:', JSON.stringify(report.summary));
  samples.forEach((s) => {
    console.log(`  [${s.profile.padEnd(12)}] ${s.route.padEnd(32)} LCP=${s.lcpMs}ms FCP=${s.fcpMs}ms CLS=${s.cls} req=${s.requestCount} bytes=${(s.totalBytes / 1024).toFixed(1)}KB dom=${s.domNodes}`);
  });
} finally {
  if (browser) await browser.close();
  server.close();
}
