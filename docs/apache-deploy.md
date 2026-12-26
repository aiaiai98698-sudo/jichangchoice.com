# Apache 静态部署与回退指南

> 本项目默认支持 Cloudflare Pages 零配置部署（仓库根目录 `.node-version` 与 `public/_headers`），同时完全兼容传统 Apache 2.4 静态主机。因当前无真实线上 Apache 服务器，Apache 线上实测状态记为 `NOT_RUN`。

## 1. 构建静态产物

```bash
npm install
npm run build:production
```

构建完成后，全部静态文件位于 `dist/` 目录（包含 `index.html`、`404.html`、`robots.txt`、`sitemap.xml`、`_headers` 及 `pagefind/` 全文索引与 `.wasm` 文件）。

## 2. Apache 环境前置检查清单

- `AllowOverride All`（使 `.htaccess` 生效）
- 已启用模块：`mod_rewrite`、`mod_headers`、`mod_mime`、`mod_expires`、`mod_deflate`
- SSL 证书已签发给 `jichangchoice.com` 与 `www.jichangchoice.com`
- `application/wasm` MIME 生效（否则 Pagefind 浏览器端检索会失败）

## 3. 部署步骤

1. 备份线上当前目录至 `backup-YYYYMMDD/`。
2. 将 `dist/` 内全部文件同步至 Apache DocumentRoot（注意不要上传 `private-source/` 或 `research/raw-private/`）。
3. 复制 `docs/apache-htaccess.example` 为 DocumentRoot 下的 `.htaccess`。
4. 逐项验证：
   - `GET https://jichangchoice.com/` → `200 OK`
   - `GET https://jichangchoice.com/brands/guangsuyun/` → `200 OK`（直接刷新深层路径不报 404）
   - `GET https://jichangchoice.com/this-page-does-not-exist/` → `404 Not Found`（绝非 `200 OK`）
   - `GET https://jichangchoice.com/robots.txt` → 含 `Sitemap: https://jichangchoice.com/sitemap.xml`
   - `GET https://jichangchoice.com/pagefind/pagefind.js` → `200 OK`，且 `.wasm` 返回 `application/wasm`

## 4. 快速回退方案

若上线后发现配置或路由异常，立即将 DocumentRoot 切换回 `backup-YYYYMMDD/` 备份目录，并清除 CDN/浏览器缓存。
