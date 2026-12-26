# 架构与工程决策记录 (`DECISIONS.md`)

## ADR-001：框架选型（Astro 5 静态输出 + 按需轻量交互）
- **背景**：本站兼具大量静态深度长文（SEO/GEO/AEO）与 13 个高频交互消费决策工具。
- **决策**：采用 Astro 5 静态站点输出（`output: 'static'`、`trailingSlash: 'always'`），核心文案与数据表在无 JS 环境下完整可读；交互工具使用零框架冗余的模块化原生 TypeScript/ESM 客户端脚本按需水合，最大化首屏 LCP 与 INP 性能。

## ADR-002：收录开关与双部署托管（Cloudflare Pages 优先 + Apache 完整交付）
- **决策**：遵循仓库默认上线规范，通过 `process.env.INDEXABLE !== 'false'` 控制全站收录状态：
  - `npm run build` / `npm run build:production` 默认输出 `index, follow`、合法 `sitemap.xml` 与允许抓取的 `robots.txt`（`404.html` 与 `/search/` 始终输出 `noindex, nofollow` 且不入 Sitemap）。
  - `npm run build:preview` 注入 `INDEXABLE=false` 输出私有预览 `noindex, nofollow`。
  - 默认输出 Cloudflare Pages 所需的 `.node-version`（`22`）与 `public/_headers`（安全响应头与缓存策略，绝不含 `X-Robots-Tag: noindex`）；同时提供 `docs/apache-htaccess.example` 与 `docs/apache-deploy.md` 供 Apache 静态主机直接使用。

## ADR-003：全量 24 张实测与解锁截图证据入库规范
- **决策**：全部 24 张授权原始图片（16 张 2026-08-11 manifest 测速图 + 微风 2026-07-19 测速图 + 无忧链接 2026-07-18 测速/流媒体解锁图 2 张 + 光速云 5 张三网/VLESS 测速与解锁图）均转换输出为无改写数值的清晰展示 WebP 存入 `public/evidence/`，原样保留尺寸比例与显式 `width`/`height`，强制附带测试时间、工具/后端环境、局限声明及单张审核状态徽标（`待真人复核`）。

## ADR-004：推广链接分层启用与全局解耦开关
- **决策**：启用 V4.0 第 06–07 节明确给出且格式无冲突的主推及清晰品牌推广入口，强制携带 `target="_blank" rel="nofollow sponsored noopener"` 及明确佣金披露；将冲突、格式异常或历史品牌（如快狸原始双 HTTPS、Firefly/云界线多入口冲突、4 家历史停运/归档品牌）标记为 `pending_review` / `disabled`；全局内置 `COMMERCIAL_LINKS_ENABLED` 开关验证关闭商业外链后全部研究与工具完整可用。

## ADR-005：内容深度分波推进与透明台账
- **决策**：首波交付完整 Astro 旗舰骨架、全部 34 品牌档案、24 个专题页、13 个交互工具、6 大知识库统一数据库、全部 31 项工程脚本与浏览器验收，并首先攻克 3 篇核心万字级 S++ 旗舰内容（`/guide/choosing-an-airport/`、`/research/monthly-vs-annual/`、`/brands/guangsuyun/`）；其余 9 篇 S++/S+ 专题在首波具备扎实独立正文并在 `CONTENT-STATUS.csv` 与 `PAGE-UPGRADE-QUEUE.csv` 中诚实追踪后续万字扩容计划。

## ADR-006：严格隔离与跨站审计边界
- **决策**：所有读写严格限定在当前项目工作区与指定两份授权资料包内，不写入任何本机绝对路径；站内重复检测全量运行，跨站对比记为 `NOT_RUN` 并保留可复用 CLI 接口。
