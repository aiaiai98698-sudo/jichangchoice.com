<div align="center">
  <img src="public/brand/logo-mark.svg" alt="机场选择 JichangChoice Logo" width="76" height="76" />
  <h1>机场选择 · JichangChoice</h1>
  <p><strong>机场怎么选？先看你的需求。核对预算、流量和设备，看懂每个选择。</strong></p>
  <p>以用户实际需求、首次付款现金上限、计费流量口径、付款周期临界点与客户端兼容条件为核心的独立消费决策知识门户</p>

  <p>
    <a href="https://jichangchoice.com/"><img src="https://img.shields.io/badge/Domain-jichangchoice.com-224BEE?style=flat-square" alt="Domain jichangchoice.com" /></a>
    <img src="https://img.shields.io/badge/Framework-Astro%205%20%2B%20TypeScript-FF5D01?style=flat-square" alt="Astro 5 + TypeScript" />
    <img src="https://img.shields.io/badge/Node-%3E%3D20%20(.node--version%2022)-339933?style=flat-square" alt="Node >=20" />
    <img src="https://img.shields.io/badge/Indexable-true%20(default)-147D57?style=flat-square" alt="Indexable true" />
    <img src="https://img.shields.io/badge/Search-Pagefind%20zh--CN-1537C8?style=flat-square" alt="Pagefind Chinese Search" />
    <img src="https://img.shields.io/badge/Release%20Gates-55%2F55%20PASS-CAFF66?style=flat-square&labelColor=10223E" alt="Release Gates 55/55 PASS" />
  </p>

  <br />
  <img src="public/og/jichangchoice-og.png" alt="机场选择 JichangChoice 选择轨道视觉预览" width="760" />
</div>

---

## 核心定位与设计原则

- **独立 Site DNA（选择轨道 Choice Track）**：采用工业级钴蓝 `#224BEE`、青柠绿 `#CAFF66` 与深蓝研究实验室 `#10223E` 视觉语言；**商业推荐位（第一主推光速云）与客观筛选算法彻底隔离**。
- **三态必要条件引擎**：严格输出 **符合条件（`MATCH`）**、**不符合（`MISMATCH`）**、**待确认（`UNKNOWN`）**；未知参数绝不默认判定为支持或零，关闭全部商业外链（`COMMERCIAL_LINKS_ENABLED=false`）后，全站工具与研究完整可用。
- **可复算、可追溯、克制展示**：所有价格对比、月付年付临界点 `floor(Y ÷ M) + 1`、一次性流量寿命与倍率扣量均由纯前端/Node 脚本实算输出；表格与证据卡片统一以一句简洁的数据口径说明代替重复角标噪声。
- **生产收录默认开启**：仓库默认 `INDEXABLE !== 'false'`，正式构建自动输出 `index, follow`、`Allow: /` 与真实逐页 `lastmod` 的 `sitemap.xml`；仅私有预览传入 `INDEXABLE=false` 时切换为全页 `noindex, nofollow` 与 `Disallow: /`。

---

## 工程规模与实测验收（v1.3.0）

| 维度 | 实测交付规模 | 校验状态 |
| :--- | ---: | :--- |
| 静态 HTML 页面总数 | **130** 页（Sitemap 规范收录 **128** 页，`/404.html` 与 `/search/` 始终 `noindex`） | `PASS` |
| 全站去重纯 Unicode 汉字 | **400,285** 字（全部 **129/129** 构建页达标，`0` 页低于阈值） | `MET` |
| 核心导航专题矩阵（3 组 24 专题） | **12 篇 S++**（11,754–18,799 字）+ **10 篇 S+**（7,470–8,358 字）合计 **254,670** 字 | `MET` |
| 机场品牌档案与深度研究 | **34** 家（30 现行 + 4 历史归档隔离；含光速云 S++ 与 **14 家 S 级品牌深度研究**） | `PASS` |
| 精选双品牌深度横评 | **4** 页（七维对照、数学推导与逐字同步 `FAQPage`，非批量拼凑） | `PASS` |
| 原始价格行 / 规范套餐 | **231** 条原始记录 / **231** 条规范套餐（缺失字段 `null` 显式登记） | `PASS` |
| 实测与解锁证据快照 | **24** 张原图 WebP（6.02MB）+ **24** 张 `560px` 缩略图 `srcset`（1.79MB，体积省 **70%**） | `measured` |
| 扩展知识库实体 | **28** 客户端 · **45** AI 工具 · **48** 免费资源 · **40** AI 短剧 · **50** 软件任务 | `PASS` |
| 本地消费决策交互工具 | **13** 个（含实时 SVG 临界点曲线、URL 参数同步、全局 `⌘K`/`/` 懒加载搜索） | `PASS` |
| 关键词资产 / 语义内链 | **11,105** 候选词 / **1,060** 意图集群（未知指标严格 `null`）· **3,788** 条正文内链（`0` 死链/`0` 孤立） | `PASS` |
| 全文中文搜索（Pagefind） | **128** 页 / **73,492** 词（按需懒加载，零首屏 JS 膨胀） | `PASS` |
| Schema / 内容 / 隐私审计 | `129` 页 JSON-LD（`87` 页 `FAQPage` / `330` 问答、0 虚假评分）、`0` 未解析 `**`、`0` 泄露 | `PASS` |
| 隔离预览 `noindex` 验证 | `.preview-smoke` 独立验证 `INDEXABLE=false`：**130/130** `noindex, nofollow` + `Disallow: /` | `PASS` |
| 实验室性能采样（本地 Chromium） | max LCP **768ms**（≤2500ms）· max CLS **0**（≤0.1），不等同于 CrUX 外场数据 | `PASS` |
| 单元测试 / E2E / 发布门禁 | 单测 **16/16** · Playwright **6 视口 + 12 断言** · `release:check` **55/55 PASS** | `PASS` |

---

## 系统架构

```mermaid
flowchart LR
  subgraph Data["统一事实数据库 (data/ & research/)"]
    B["brands.json (34)"]
    P["plans.json (231)"]
    E["evidence.json (24)"]
    K["clients / ai / resources / software"]
  end

  subgraph Core["独立计算与渲染层 (src/)"]
    SE["selector-engine.mjs\n三态 MATCH / MISMATCH / UNKNOWN"]
    CE["calculator-engine.mjs\n临界点 / 寿命 / 倍率 / 覆盖成本"]
    A["Astro 5 Static SSG\n130 Pages + MDX 深度研究"]
  end

  subgraph Quality["构建后处理与质量门禁 (scripts/)"]
    PB["postbuild.mjs\nrobots.txt / sitemap.xml / rss.xml"]
    PF["Pagefind zh-CN\n128 页 / 73,492 词"]
    AU["verify / schema / privacy / perf / E2E\n55/55 Gates PASS"]
  end

  subgraph Deploy["部署目标"]
    CF["Cloudflare Pages\nNode 22 + _headers"]
    AP["Apache 静态托管\n.htaccess + WASM MIME"]
  end

  Data --> SE
  Data --> CE
  Data --> A
  SE --> A
  CE --> A
  A --> PB --> PF --> AU --> Deploy
```

---

## 目录结构

```text
.
├── src/
│   ├── components/         # 页头(三组24专题 + ⌘K 快速搜索)、ChoiceTrackHero、HomeSelectorBar、GuangsuyunShowcase
│   ├── content/
│   │   ├── flagships/      # 12 篇 S++ 万字旗舰 + 10 篇 S+ 深度专题正文
│   │   └── brand-studies/  # 14 篇主力品牌 S 级深度选购研究正文
│   ├── layouts/            # BaseLayout（统一 @graph Schema、PNG OG 卡片、多平台验证钩子）
│   ├── lib/                # 三态筛选引擎、消费计算引擎、精选双品牌横评数据、导航与数据加载器
│   ├── pages/              # 首页、24 专题、34 品牌、28 客户端、13 工具、4 横评、证据库、搜索与治理页
│   └── styles/             # Choice Track 视觉令牌、长文排版与移动端滚动表格样式
├── data/                   # 公开结构化事实数据库 JSON（不含原始私有源文本）
├── research/               # 临界点复算结果与研究方法（raw-private/ 已加入 .gitignore）
├── public/                 # _headers、robots.txt、logo、1200×630 OG PNG、24 原图 WebP + 24 张 560px 缩略图
├── scripts/                # 34 项真实构建、校验、审计、性能采样、增长维护与 Playwright E2E 脚本
├── tests/                  # Node 原生单元测试（selector / comparison / calculator）
├── docs/                   # Apache .htaccess 参考配置与部署/回退手册
├── reports/                # 自动化审计报告 JSON（SEO / Schema / 内容 / 隐私 / 预览 / 性能 / E2E）
├── .node-version           # 固定 Cloudflare Pages 使用 Node 22
└── astro.config.mjs        # INDEXABLE !== 'false' 生产收录默认开关
```

---

## 快速开始与常用命令

运行环境要求：`Node.js >= 20`（仓库已配置 `.node-version` 为 `22`）。

```bash
# 1. 安装依赖
npm install

# 2. 本地开发预览（仅监听 127.0.0.1）
npm run dev

# 3. 生产构建（默认 INDEXABLE=true，生成 index,follow + sitemap.xml + Pagefind）
npm run build:production

# 4. 隔离态私有预览验证（临时目录验证 noindex,nofollow，不污染 dist/）
npm run preview:test

# 5. 全量自动化验收（数据/单测/复算/构建/字数/排版/查重/关键词/内链/SEO/Schema/隐私/发布门禁）
npm run verify

# 6. 6 视口真实浏览器 Playwright E2E 与本地实验室 CWV 采样
npm run test:e2e
npm run perf:audit

# 7. 每周增长报告与 IndexNow 安全预演（默认 --dry-run）
npm run growth:weekly && npm run indexnow:dry
```

---

## 部署指南

### 1. Cloudflare Pages（推荐，零配置开箱即用）

连接 GitHub 仓库后，Cloudflare Pages 会自动读取 `.node-version`（Node 22）与 `package.json` 的 `"engines": { "node": ">=20" }`：

| 配置项 | 值 |
| :--- | :--- |
| Framework preset | `Astro`（或 `None`） |
| Build command | `npm run build:production`（或 `npm run build`） |
| Build output directory | `dist` |
| Production indexing | 默认开启（无需手动设置 `INDEXABLE`；如需临时屏蔽预览环境，仅在该环境设置 `INDEXABLE=false`） |

`public/_headers` 会随构建自动输出至 `dist/_headers`，包含安全响应头（`X-Content-Type-Options: nosniff`、`X-Frame-Options: SAMEORIGIN`、`Referrer-Policy`、`Permissions-Policy`）、`/robots.txt` 短缓存、`/sitemap.xml` 与 `/rss.xml` 零缓存、静态资源与证据图长效缓存，且**绝不包含 `X-Robots-Tag: noindex`**。

### 2. Apache 静态主机

将 `dist/` 内容上传至站点根目录，并将 [docs/apache-htaccess.example](docs/apache-htaccess.example) 复制为 `.htaccess`（详细说明与回退方案见 [docs/apache-deploy.md](docs/apache-deploy.md)）。

### 3. 可选环境变量（零占位符设计）

- **搜索引擎站长验证**：`SITE_VERIFY_GOOGLE`、`SITE_VERIFY_BING`、`SITE_VERIFY_BAIDU`、`SITE_VERIFY_SHENMA`（未设置时不输出对应 `<meta>` 标签）。
- **商业外链总开关**：`COMMERCIAL_LINKS_ENABLED=false` 可一键禁用全部推广跳转链接，全站数据库与 13 个交互工具仍完整可用。
- **预览屏蔽开关**：`INDEXABLE=false` 仅用于临时测试环境切换 `noindex, nofollow`。

---

## 透明披露与已知待办边界

- **未虚构数据**：无实时抓价的套餐标为原始资料整理；无图像快照的 13 个现行品牌明确标为暂无快照；所有未知搜索量/GSC/Bing 指标严格为 `null`；跨站正文比对与在线 Apache 实测未执行处如实标注。
- **商业透明**：本站不冒充任何品牌官方网站，推广入口使用 `rel="nofollow sponsored noopener"` 并附佣金披露；争议排位与异常链接品牌均保持暂停复核。
- **隐私安全**：`.gitignore` 已严格排除 `private-source/`、`research/raw-private/`、`private-release/` 与 `.env*`，公开仓库不含任何原始私有文档、密钥或本机路径。
- **联系方式**：站长 Telegram `@XXFF555333` · 规范域名 [jichangchoice.com](https://jichangchoice.com/)
