# 工程交接与续建手册 (`HANDOFF.md`)

## 1. 交付物清单

- **完整可运行源码**：当前项目工作区（Astro 5 + TypeScript + 统一事实数据库 + 34 项工程脚本 + 16 项单元测试 + Playwright E2E + Schema/预览隔离/性能采样脚本）。
- **纯净轻量源码包**：`private-release/jichangchoice-v1.3.0-src.zip`（已清理旧包，仅打包源码、数据、公开静态资源与文档，排除 `node_modules/`、`dist/`、`.astro/`、`.git/`、`screenshots/`、`private-release/`；解压后执行 `npm install && npm run build:production` 即可完整还原全部 130 个静态页面与 Pagefind 索引）。
- **私有预览命令**：
  ```bash
  npm run build:preview
  npx astro preview --host 127.0.0.1
  ```

## 2. 上线前真人复核建议顺序

1. 复核 `data-conflicts.json` 中 7 项资料冲突及 `data/commercial/affiliate-links.json` 中 20 家暂停/历史入口状态。
2. 复核 `data/evidence/evidence.json` 中的 24 张测速/解锁图（尤其是可信云日期与光速云 08-19 批次），确认后可将对应 `reviewStatus` 更新为 `approved`。
3. 如部署至 **Cloudflare Pages**：直接推送仓库并设置构建命令 `npm run build:production`、输出目录 `dist`（自动匹配 Node 22）；如需部署至 **Apache 静态主机**，将 `dist/` 上传并复制 `docs/apache-htaccess.example` 为 `.htaccess`。
4. 若需推送包含图片资源的大体积 GitHub 仓库，建议使用：
   ```bash
   git -c http.postBuffer=524288000 -c http.version=HTTP/1.1 push -u origin main
   ```

## 3. 后续持续迭代指引

全部 12 篇核心 S++ 万字旗舰正文已完成交付（总计 174,987 纯 Unicode 汉字）。后续可按 `PAGE-UPGRADE-QUEUE.csv` 与接入 GSC/Bing 后的真实搜索表现，增量扩展 S+ 专题（`/monthly/`、`/pricing/`、`/streaming/`、`/troubleshooting/` 等）与重点品牌深度评测，并在每次更新后运行 `npm run verify && npm run test:e2e`。
