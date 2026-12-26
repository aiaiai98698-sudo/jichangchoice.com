# 独立强制工程验收报告 (`ACCEPTANCE.md`)

- **站点**：机场选择 JichangChoice (`https://jichangchoice.com/`)
- **验收日期**：`2026-12-26`
- **验收口径**：严格依据真实工程文件、实际执行命令、退出码与输出证据判定，绝不虚报 `PASS`。

## A–X 分项验收矩阵

| 项 | 验收模块 | 状态 | 真实命令与证据路径 | 备注与遗留说明 |
| :--- | :--- | :--- | :--- | :--- |
| A | 独立 Site DNA | **PASS** | `PROJECT.md`、`SITE-DNA.md`、`SITE-REGISTRY.json`、`CROSS-SITE-AUDIT.md` | 跨站语料比对按隔离策略诚实标 `NOT_RUN` |
| B | 原创 Logo 及选择轨道视觉体系 | **PASS** | `public/brand/logo-mark.svg`、`src/components/ChoiceTrackHero.astro`、`screenshots/home-1440.png` | 零山峰/橙色/纸雕元素 |
| C | 三组 24 专题及功能导航 | **PASS** | `src/components/SiteHeader.astro`、`reports/e2e-report.json` | 桌面常驻 24 真实静态链接，移动抽屉支持触控与 Esc |
| D | 品牌与套餐统一数据库 | **PASS** | `npm run data:validate`、`DATA-STATUS.json`、`data-conflicts.json` | 34 品牌、231 原始价行、4 家历史归档隔离、7 项冲突留档 |
| E | 条件筛选与三态判断算法 | **PASS** | `npm run selector:test`、`tests/selector.test.mjs`、`reports/e2e-report.json` | 30 元剔除 99 年付、100GB 剔除 69GB、3 台在线标待确认 |
| F | 付款周期临界点研究 | **PASS** | `npm run research:recalculate && npm run research:audit`、`research/results/break-even-results.json` | 5 组首批基准样本（4/6/4/6/4 个月）与一次性寿命全部复算通过 |
| G | 全部 13 个消费决策工具 | **PASS** | `npm run test`、`src/pages/tools/*`、`/selector/`、`/compare/`、`/evidence/` | 纯本地运算，不收集订阅与凭据，去商业化完整可用 |
| H | 全部 6 大知识库融合 | **PASS** | `DATA-AUDIT.md`、`entity-aliases.json`、`software-task-map.csv` | 28 客户端 + 45 AI + 48 免费资源 + 40 短剧 + 50 软件任务 |
| I | 关键词资产与规范归属 | **PASS** | `npm run keywords:discover && npm run keywords:cluster && npm run keywords:audit` | **11,105** 候选词 / **1,060** 集群 / 0 URL 冲突 / 0 虚构搜索量（达 V3.0 增长阶段） |
| J | 全站逐页面关键词矩阵 | **PASS** | `npm run pages:matrix && npm run v3:manifests`、`PAGE-KEYWORD-MATRIX.csv`、`PAGE-AUDIT.csv` | 125 构建页全部纳入含升级前后对照的增强矩阵 |
| K | 动态旗舰与深层正文 | **PASS** | `PAGE-DEPTH-MANIFEST.json`、`reports/release-check-report.json` | 12 篇 S++ + 10 篇 S+（合计 **254,474** 纯汉字），125/125 页达标，**48/48** 发布门禁全绿 |
| L | 有效汉字统计 | **PASS** | `npm run content:count`、`CONTENT-STATUS.csv` | 全站 **344,880+** 去重纯汉字，0 页低于承诺阈值 |
| M | 原创信息增量与站内查重 | **PASS** | `npm run content:duplicates`、`CONTENT-FINGERPRINTS.json`、`ORIGINAL-CONTRIBUTIONS.csv` | 0 精确重复页；跨站比对记 `NOT_RUN` |
| N | 研究证据与 24 张实测快照 | **NEEDS_HUMAN_REVIEW** | `data/evidence/evidence.json`、`public/evidence/*.webp` | 24 张实测图完整入库且含异常节点与局限；所有条目保持 `review-required` 待真人放行 |
| O | 实体语义关系 | **PASS** | `entity-relations.json`、`entity-aliases.json` | 345 条实体关系、24 条跨库去重别名 |
| P | 实际 HTML 语义内链 | **PASS** | `npm run links:graph && npm run links:audit`、`INTERNAL-LINK-GRAPH.json` | 126 页、**3,455** 条正文内链、0 死链、0 孤立页、全站最低入链 ≥ 4 |
| Q | 商业推广透明性 | **PASS** | `data/commercial/affiliate-links.json`、`/disclosure/` | 14 启用 / 20 暂停或历史禁用，强制 `nofollow sponsored noopener` 与披露 |
| R | Pagefind 中文全文搜索 | **PASS** | `npm run search:index`、`reports/e2e-report.json` | 索引 124 页 / 27,712 词条；实测中文检索与无结果态均通过 |
| S | 技术 SEO、Schema 与排版 | **PASS** | `npm run seo:audit && npm run content:audit`、`reports/seo-audit-report.json` | 0 未解析 `**`、0 重复 `<h2>`、83/83 FAQPage 逐字对齐、0 缺失图片尺寸 |
| T | 真实浏览器 6 视口测试 | **PASS** | `npm run test:e2e`、`reports/e2e-report.json`、`screenshots/*.png` | 360/390/768/1280/1440/1920px 零横向溢出、零控制台报错、真实 404 |
| U | 每周主动增长更新系统 | **PASS** | `npm run growth:weekly`、`SEARCH-GROWTH-REPORT.md` | 本地安全队列运行通过，GSC/Bing 数据未连接保持 `null` |
| V | 隐私安全与发布门禁 | **PASS** | `npm run privacy:audit && npm run release:check` | 0 本机路径泄露、0 私密目录泄露、**48/48** 门禁通过 |
| W | Apache 静态部署适配 | **NOT_RUN** | `docs/apache-htaccess.example`、`docs/apache-deploy.md` | 配置与回退手册已交付，因无真实线上 Apache 服务器，线上实测诚实标 `NOT_RUN` |
| X | 断点续建与维护能力 | **PASS** | `PROGRESS.md`、`TASKS.md`、`CHANGELOG.md`、`HANDOFF.md` | 完整工程台账与轻量纯净源码包已归档 |

## 明确列出的未运行、阻塞与待真人审核项

1. **`NOT_RUN`**：
   - 跨站正文查重（`airporttop.com`）：严格隔离未访问他站语料。
   - 线上 Apache 实机验证、正式生产部署、Git 远程推送、真实搜索引擎收录/IndexNow 正式提交（`--dry-run` 已验证，正式执行待授权）。
   - 28/90/365 天跨日连续测速趋势：当前无多日连续实测数据，严禁虚构趋势图。
2. **`NEEDS_HUMAN_REVIEW`**：
   - 24 张实测与解锁截图（特别是可信云完整日期复核、光速云 08-19 批次底栏时间复核）。
   - 34 家品牌实时在售状态、优惠码有效期与 `data-conflicts.json` 中的 7 项冲突（可信云/二猫云/Roxi 排位冲突、快狸双 HTTPS、Firefly/云界线多入口）。
   - 全站正文内容与后续 S+ 增量扩展（见 `PAGE-UPGRADE-QUEUE.csv`）的真人复核。
