# 变更日志 (`CHANGELOG.md`)

## 1.3.0 — 2026-12-26

### 全站技术体验、精选对比与 14 大主力品牌深度研究升级
- **Top 14 主力品牌升级 S 级深度选购研究**：在光速云万字旗舰基础上，新增 `src/content/brand-studies/` 下 14 篇原创品牌深度研究（`暮光加速` 5,377、`飞猫云` 5,082、`可信云` 4,844、`二猫云` 4,842、`隐形人` 4,721、`唯兔云` 4,704、`星岛梦` 4,639、`速界` 4,599、`极连云` 4,561、`大佬云` 4,394、`微风网络` 4,366、`光年梯` 4,327、`快狸` 4,297、`U1S1` 4,062 纯汉字），全部接入吸顶目录与相关横评入口，严守 `0` 明细行、`0` 快照、口径张力与商业冲突边界。全站去重纯 Unicode 汉字升至 **399,056**（相对 v1.2.0 新增 `+54,166` 纯汉字，129/129 达标）。
- **4 个高意图双品牌精选横评页**：新增 `src/lib/brand-comparisons.ts` 与 `/compare/[pair]/`（`guangsuyun-vs-twilight`、`guangsuyun-vs-xingdaomeng`、`jilianyun-vs-guangnianti`、`flycat-vs-breezenet`），含七维对照、场景选型、可复算公式与逐字同步 `FAQPage` JSON-LD，非批量凑页。
- **社交分享与证据加载性能升级**：新增 1200×630 PNG 社交卡片 `public/og/jichangchoice-og.png`（31.0KB）并全站接入 `og:image` / `twitter:image`；生成 24 张 `560px` WebP 缩略图（总体积从 `6.02MB` 降至 `1.79MB`，节省 **70%**），在 `/evidence/`、品牌页与专题页启用 `srcset` + `sizes` 懒加载并保留原图直链。
- **核心工具与全局检索交互升级**：`/tools/break-even/` 新增实时重绘 SVG 成本对比曲线、URL 参数读写同步与一键复制摘要/参数链接；页头新增全局 `⌘K` / `/` 快速中文搜索弹窗（按需懒加载 Pagefind 索引，零首屏 JS 膨胀）。
- **新增三项自动化质量门禁**：`schema:audit`（校验 129 页 `Organization`/`WebSite`/`BreadcrumbList`/`FAQPage`/`Dataset`、0 虚假评分、OG PNG 尺寸）、`preview:test`（独立 `.preview-smoke` 目录验证 `INDEXABLE=false` 全页 `noindex, nofollow` + `Disallow: /` 且不污染 `dist/`）、`perf:audit`（本地 Chromium 实验室采样：max LCP **768ms**、max CLS **0**）。
- **构建与验收规模**：静态页增至 **130** 页（Sitemap **128** 页，Pagefind **128 页 / 73,475 词**），正文自然内链 **3,788** 条（0 死链/0 孤立），`release:check` 升级至 **55/55** 门禁全绿，`test:e2e` **6 视口 + 12 项断言** 0 报错通过。
- 清理旧版归档并生成纯净轻量源码包 `private-release/jichangchoice-v1.3.0-src.zip`。

## 1.2.0 — 2026-12-26

### 全站多级页面 SEO/GEO/AEO 深度升级 V3.0
- **24/24 核心导航专题全面晋升 S++/S+**：在既有 12 篇 S++ 万字旗舰基础上，新增全部 10 篇 S+ 深度专题（`/monthly/`、`/pricing/`、`/deals/`、`/vpn/`、`/reviews/`、`/high-data/`、`/backup/`、`/streaming/`、`/subscriptions/`、`/troubleshooting/`，每篇 7,470–8,358 纯汉字，单段全部 ≤ 280 汉字）；22 篇 S++/S+ 合计 **254,474** 纯汉字，全站去重纯汉字达 **344,880+**（相对 v1.1.1 基线 `+78,700+` 纯汉字）。
- **关键词资产迈入 V3.0 增长阶段**：候选词库从 5,207 组 / 112 集群扩展至 **11,105** 组 / **1,060** 意图集群，保持 **0** URL 冲突与 **0** 虚构搜索量。
- **补齐全部 4 项 V3.0 缺失工程资产**：生成 `PAGE-AUDIT.csv`、`EVIDENCE-REGISTRY.json`、`RESEARCH-MANIFEST.json`、`SEO-AUDIT.md` 及增强版逐页矩阵 `PAGE-KEYWORD-MATRIX.csv`。
- **全站工具与知识库多级增强**：新增 `ToolMethodBox.astro` 统一接入全部 10 个交互工具页，强化 `/ai/`、`/resources/`、`/research/`、`/network/`、`/brands/`、`/clients/` 的方法说明与语义互链；正文自然内链升至 **3,455** 条（最低入链提升至 `4`）。
- **验收门禁升级**：`release:check` 升级至 **48/48** 门禁全绿（覆盖全部 22 篇 S++/S+ 深度硬门禁），全站 **125/125** 构建页全部达标（`0` 页低于阈值），`test:e2e` 6 视口 + 7 篇长文 390px 零溢出全通过。

## 1.1.1 — 2026-12-26

### 全站内容细节与排版专项打磨
- **移动端长文表格零溢出修复**：为 `.prose table` 补齐独立横向滚动、圆角边框、隔行斑马纹与 `tabular-nums`，彻底解决 `/plans/`、`/routes/` 等 7 篇旗舰页共 25 张 Markdown 表格在 390px 移动端的溢出问题（390px 实测从 `1240px` 降至 `390px`，已纳入 `test:e2e` 回归断言）。
- **长文阅读节奏与目录体验优化**：拆解 `multi-device.md`、`monthly-vs-annual.md`、`usage-based.md` 中全部 9 处超 380 汉字的密集段落（复测 `>380 字` 段落数为 `0`）；增强 `.prose h2/h3` 视觉层次、内链柔和下划线与吸顶目录 `.toc-box` 独立滚屏与高亮边框。
- **全站零英文枚举泄露 & 零高重合页对**：将 `/methodology/` 正文可见英文内部枚举词全面中文化（全站复测 `rawEnums = 0`）；为 `/clients/[platform]/` 补充 Windows（Wintun/Defender/WSL2）与 macOS（Apple Silicon/Surge Mac/zsh/iCloud）等平台专属深度实操章节，使全站 124 页高重合对从 `1` 降至 `0`（`highOverlapPairs = 0`）。
- 清理旧版归档并生成纯净轻量源码包 `private-release/jichangchoice-v1.1.1-src.zip`。

## 1.1.0 — 2026-12-26

### 第二波 S++ 万字旗舰全量补齐
- 完成全部剩余 9 篇 S++ 核心专题万字原创正文并接入专题页吸顶目录渲染：`/beginners/`（15,692 字）、`/plans/`（18,799 字）、`/budget/`（13,477 字）、`/multi-device/`（11,754 字）、`/usage-based/`（16,627 字）、`/risks/`（14,570 字）、`/clash/`（14,355 字）、`/routes/`（14,349 字）、`/ai-network/`（12,019 字）。
- 全部 **12/12** S++ 旗舰正文合计 **174,987** 纯 Unicode 汉字，正文内链增至 **3,006** 条（0 死链、0 孤立页），`release:check` 升级为 **34/34** 门禁全绿通过。
- 清理旧版 `v1.0.0` 归档并生成纯净轻量源码包 `private-release/jichangchoice-v1.1.0-src.zip`。

## 1.0.0 — 2026-12-26

### 新增
- 完成机场选择 JichangChoice (`jichangchoice.com`) Astro 5 独立旗舰站点首波全量工程施工。
- 导入全部 10 份授权知识资料：34 家机场品牌（含 4 家历史归档隔离）、231 条原始含价记录、28 款代理客户端、45 款 AI 工具、48 项免费资源、40 款 AI 短剧工具与 50 项软件教程任务。
- 转换并接入全部 24 张实测与流媒体/AI 解锁证据 WebP 资产（保留完整时间戳、后端环境与异常节点）。
- 实现原创“选择轨道”视觉体系、三组 24 专题常驻桌面导航 + 移动端无障碍抽屉、以及完整 19 区首页。
- 实现全部 13 个本地运行的免费消费决策工具与 Pagefind 中文全文检索。
- 完成 3 篇 S++ 万字级旗舰正文（完整选购指南、月付年付临界点研究、光速云深度选购研究）与全部 34 品牌、24 专题、28 客户端独立页面。
- 实现 31 项真实可执行的工程/审计/增长脚本，默认适配 Cloudflare Pages（`.node-version=22`、`public/_headers`、`INDEXABLE !== 'false'`），并交付 Apache 静态部署配置与回退手册。
