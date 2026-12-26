#!/usr/bin/env node
/**
 * 真实多视口 Playwright 浏览器端到端验收 (scripts/test-e2e.mjs)
 * 使用系统空闲动态端口 (127.0.0.1:0) 启动本地静态预览服务，测试 6 种屏幕宽度、
 * 零控制台报错、零横向溢出、核心筛选/计算案例、Pagefind 中文搜索与真实 404。
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const ROOT = process.cwd();
const DIST = path.join(ROOT, 'dist');
const SHOTS_DIR = path.join(ROOT, 'screenshots');
fs.mkdirSync(SHOTS_DIR, { recursive: true });

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.wasm': 'application/wasm',
  '.pf_fragment': 'application/octet-stream',
  '.pf_index': 'application/octet-stream',
  '.pf_meta': 'application/octet-stream',
  '.pagefind': 'application/octet-stream',
};

function startStaticServer() {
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
        const p404 = path.join(DIST, '404.html');
        res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(fs.existsSync(p404) ? fs.readFileSync(p404) : 'Not Found');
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

const VIEWPORTS = [
  { name: '360', width: 360, height: 800 },
  { name: '390', width: 390, height: 844 },
  { name: '768', width: 768, height: 1024 },
  { name: '1280', width: 1280, height: 800 },
  { name: '1440', width: 1440, height: 900 },
  { name: '1920', width: 1920, height: 1080 },
];

const { server, baseUrl } = await startStaticServer();
let browser;
const report = { testedAt: new Date().toISOString().slice(0, 10), baseUrl: 'http://127.0.0.1:<ephemeral>', viewports: [], assertions: [], consoleErrors: [], screenshots: [] };

try {
  try {
    browser = await chromium.launch({ channel: 'chrome', headless: true });
  } catch {
    browser = await chromium.launch({ headless: true });
  }

  const context = await browser.newContext();
  const page = await context.newPage();
  page.on('console', (msg) => {
    if (msg.type() === 'error') report.consoleErrors.push(msg.text());
  });
  page.on('pageerror', (err) => {
    report.consoleErrors.push(String(err));
  });

  // 1. 6 视口响应式与溢出检查
  for (const vp of VIEWPORTS) {
    await page.setViewportSize({ width: vp.width, height: vp.height });
    await page.goto(`${baseUrl}/`, { waitUntil: 'networkidle' });
    const metrics = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
      topicLinks: document.querySelectorAll('.topic-link').length,
      h1Text: document.querySelector('h1')?.textContent?.replace(/\s+/g, '') || '',
    }));
    assert.ok(metrics.scrollWidth <= metrics.clientWidth + 1, `Horizontal overflow at ${vp.width}px: ${metrics.scrollWidth} > ${metrics.clientWidth}`);
    assert.equal(metrics.topicLinks, 24, `Expected 24 topic links, got ${metrics.topicLinks}`);
    assert.ok(metrics.h1Text.includes('机场怎么选？先看你的需求。'), `Unexpected H1: ${metrics.h1Text}`);

    if (vp.name === '1440' || vp.name === '390') {
      const shot = `screenshots/home-${vp.name}.png`;
      await page.screenshot({ path: path.join(ROOT, shot), fullPage: false });
      report.screenshots.push(shot);
    }
    report.viewports.push({ viewport: vp.width, overflow: false, topicLinks: metrics.topicLinks });
  }

  // 移动端长文表格零溢出检查（390px 覆盖含 Markdown 表格的核心 S++/S+ 专题）
  for (const mobileRoute of ['/plans/', '/routes/', '/guide/choosing-an-airport/', '/pricing/', '/deals/', '/streaming/', '/subscriptions/']) {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${baseUrl}${mobileRoute}`, { waitUntil: 'networkidle' });
    const mOv = await page.evaluate(() => ({
      sw: document.documentElement.scrollWidth,
      cw: document.documentElement.clientWidth,
    }));
    assert.ok(mOv.sw <= mOv.cw + 1, `Mobile horizontal overflow on ${mobileRoute} at 390px: ${mOv.sw} > ${mOv.cw}`);
  }
  report.assertions.push({ test: 'mobile_390_flagship_tables_zero_overflow', status: 'PASS' });

  // 移动端菜单交互（390px）
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`${baseUrl}/`, { waitUntil: 'networkidle' });
  await page.click('#jc-mobile-nav-btn');
  const expanded = await page.getAttribute('#jc-mobile-nav-btn', 'aria-expanded');
  assert.equal(expanded, 'true', 'Mobile nav should expand on click');
  await page.keyboard.press('Escape');
  const collapsed = await page.getAttribute('#jc-mobile-nav-btn', 'aria-expanded');
  assert.equal(collapsed, 'false', 'Mobile nav should close on Escape');
  report.assertions.push({ test: 'mobile_nav_toggle_and_escape', status: 'PASS' });

  // 2. 条件筛选器核心规则验收（1440px）
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(`${baseUrl}/selector/`, { waitUntil: 'networkidle' });

  // 预算 30 元：光速云 99 元轻量版必须标为 不符合
  await page.fill('#sel-budget', '30');
  await page.fill('#sel-traffic', '50');
  await page.click('#sel-run-btn');
  const gsyLight30 = await page.locator('#sel-tbody tr', { hasText: '轻量版' }).first().textContent();
  assert.ok(gsyLight30?.includes('不符合'), `Expected 轻量版 to be 不符合 at 30元 budget, got: ${gsyLight30}`);
  report.assertions.push({ test: 'selector_budget_30_excludes_99_annual', status: 'PASS' });

  // 月需求 100GB：光速云 69GB 轻量版必须标为 不符合
  await page.fill('#sel-budget', '150');
  await page.fill('#sel-traffic', '100');
  await page.click('#sel-run-btn');
  const gsyLight100 = await page.locator('#sel-tbody tr', { hasText: '轻量版' }).first().textContent();
  assert.ok(gsyLight100?.includes('不符合'), `Expected 轻量版 to be 不符合 at 100GB traffic`);
  report.assertions.push({ test: 'selector_traffic_100_excludes_69gb', status: 'PASS' });

  // 3 台同时在线：出现待确认状态
  await page.click('[data-preset="devices3"]');
  const sumText = await page.locator('#sel-summary').textContent();
  assert.ok(sumText?.includes('待确认'), `Expected 待确认 count when 3 simultaneous devices required`);
  await page.screenshot({ path: path.join(ROOT, 'screenshots/selector-1440.png'), fullPage: false });
  report.screenshots.push('screenshots/selector-1440.png');
  report.assertions.push({ test: 'selector_3_devices_unknown_state', status: 'PASS' });

  // 3. 付款周期临界点计算器验收（含实时 SVG 曲线与 URL 参数同步）
  await page.goto(`${baseUrl}/tools/break-even/`, { waitUntil: 'networkidle' });
  const beHead = await page.locator('#be-headline').textContent();
  assert.ok(beHead?.includes('第 4 个月'), `Expected 第 4 个月 for 25 vs 99, got: ${beHead}`);
  const svgBefore = await page.locator('#be-svg-lines polyline').first().getAttribute('points');
  await page.click('[data-sample="20,109,120,70"]');
  const beTwilight = await page.locator('#be-headline').textContent();
  assert.ok(beTwilight?.includes('第 6 个月'), `Expected 第 6 个月 for 20 vs 109, got: ${beTwilight}`);
  const svgAfter = await page.locator('#be-svg-lines polyline').first().getAttribute('points');
  assert.ok(svgBefore && svgAfter && svgBefore !== svgAfter, 'Break-even SVG chart should redraw on sample switch');
  assert.ok(page.url().includes('m=20') && page.url().includes('y=109'), `URL should sync params, got ${page.url()}`);
  report.assertions.push({ test: 'calculator_break_even_samples_svg_and_url_sync', status: 'PASS' });

  // 3b. 精选双品牌横评页面移动端零溢出验证
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`${baseUrl}/compare/guangsuyun-vs-twilight/`, { waitUntil: 'networkidle' });
  const cmpOv = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
  assert.ok(cmpOv.sw <= cmpOv.cw + 1, `Mobile overflow on comparison page: ${cmpOv.sw} > ${cmpOv.cw}`);
  report.assertions.push({ test: 'curated_comparison_mobile_zero_overflow', status: 'PASS' });

  // 3c. 全局 ⌘K / / 快速搜索弹窗验收
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(`${baseUrl}/`, { waitUntil: 'networkidle' });
  await page.click('#jc-quick-search-open');
  const modalVisible = await page.locator('#jc-search-modal').isVisible();
  assert.equal(modalVisible, true, 'Quick search modal should open');
  await page.fill('#jc-modal-input', '光速云');
  await page.waitForFunction(() => document.querySelectorAll('#jc-modal-results .jc-search-item').length > 0, undefined, { timeout: 10000 });
  await page.keyboard.press('Escape');
  const modalClosed = await page.locator('#jc-search-modal').isHidden();
  assert.equal(modalClosed, true, 'Quick search modal should close on Escape');
  report.assertions.push({ test: 'global_quick_search_modal_and_escape', status: 'PASS' });

  // 3d. 证据库 560px 缩略图 srcset 检查
  await page.goto(`${baseUrl}/evidence/`, { waitUntil: 'networkidle' });
  const thumbCheck = await page.evaluate(() => {
    const imgs = Array.from(document.querySelectorAll('.ev-card img'));
    return { total: imgs.length, withThumb: imgs.filter((i) => (i.getAttribute('srcset') || '').includes('/evidence/thumbs/')).length };
  });
  assert.ok(thumbCheck.total === 24 && thumbCheck.withThumb === 24, `Expected 24 thumbnail srcsets, got ${JSON.stringify(thumbCheck)}`);
  report.assertions.push({ test: 'evidence_thumbnails_srcset_24', status: 'PASS' });

  // 4. 光速云品牌页 & 实测证据图加载检查（逐张滚动进入视口并等待解码）
  await page.goto(`${baseUrl}/brands/guangsuyun/`, { waitUntil: 'networkidle' });
  await page.evaluate(async () => {
    for (const img of Array.from(document.querySelectorAll('img'))) {
      img.loading = 'eager';
      img.scrollIntoView();
      if (!img.complete || img.naturalWidth === 0) {
        await new Promise((res) => {
          img.addEventListener('load', res, { once: true });
          img.addEventListener('error', res, { once: true });
          setTimeout(res, 3000);
        });
      }
    }
    window.scrollTo(0, 0);
  });
  const imgCheck = await page.evaluate(() => {
    const imgs = Array.from(document.querySelectorAll('img'));
    return { total: imgs.length, loaded: imgs.filter((i) => i.complete && i.naturalWidth > 0).length };
  });
  assert.ok(imgCheck.total >= 6 && imgCheck.loaded === imgCheck.total, `Images failed to load on /brands/guangsuyun/: ${JSON.stringify(imgCheck)}`);
  await page.screenshot({ path: path.join(ROOT, 'screenshots/brand-guangsuyun-1440.png'), fullPage: false });
  report.screenshots.push('screenshots/brand-guangsuyun-1440.png');
  report.assertions.push({ test: 'brand_guangsuyun_evidence_images_loaded', status: 'PASS', count: imgCheck.loaded });

  // 5. Pagefind 全文中文搜索验收
  await page.goto(`${baseUrl}/search/`, { waitUntil: 'networkidle' });
  for (const q of ['光速云', '99元年付', 'Clash Verge Rev', '247GB']) {
    await page.fill('#pf-input', q);
    await page.click('#pf-submit');
    await page.waitForFunction(() => document.querySelectorAll('#pf-results article').length > 0, undefined, { timeout: 10000 });
  }
  // 无结果查询
  await page.fill('#pf-input', 'zxq998877nonexistent');
  await page.click('#pf-submit');
  await page.waitForFunction(() => (document.getElementById('pf-status')?.textContent || '').includes('未找到'), undefined, { timeout: 5000 });
  report.assertions.push({ test: 'pagefind_chinese_search_and_empty_state', status: 'PASS' });

  assert.equal(report.consoleErrors.length, 0, `Console errors detected: ${report.consoleErrors.join('; ')}`);

  // 6. 真实 404 状态码验证（在零控制台报错断言之后执行，避免蓄意 404 请求记入 consoleErrors）
  const resp404 = await page.goto(`${baseUrl}/non-existent-route-check/`, { waitUntil: 'networkidle' });
  assert.equal(resp404?.status(), 404, `Expected HTTP 404 for missing route, got ${resp404?.status()}`);
  report.assertions.push({ test: 'real_http_404_response', status: 'PASS' });

  report.status = 'PASS';
  fs.mkdirSync(path.join(ROOT, 'reports'), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'reports', 'e2e-report.json'), JSON.stringify(report, null, 2) + '\n', 'utf8');
  console.log(`Playwright E2E PASS: ${report.viewports.length} viewports, ${report.assertions.length} assertions, 0 console errors, ${report.screenshots.length} screenshots.`);
} finally {
  if (browser) await browser.close();
  server.close();
}
