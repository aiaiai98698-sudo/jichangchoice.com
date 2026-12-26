# 工程任务跟踪清单 (`TASKS.md`)

| taskId | 目标 | 前置依赖 | 核心工程文件 | 执行命令 | 状态 | 剩余 / 阻塞说明 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| T-01 | 导入 10 份授权知识库与 24 张实测图 | 无 | `scripts/data-import.mjs`, `data/*`, `public/evidence/*.webp` | `npm run data:import && npm run data:validate` | DONE | 无 |
| T-02 | 实现三态筛选与消费计算引擎及单元测试 | T-01 | `src/lib/selector-engine.mjs`, `src/lib/calculator-engine.mjs`, `tests/*.test.mjs` | `npm run test` | DONE | 无 |
| T-03 | 原创研究一付款周期临界点复算 | T-02 | `scripts/research-recalculate.mjs`, `scripts/research-audit.mjs` | `npm run research:recalculate && npm run research:audit` | DONE | 无 |
| T-04 | 构建原创选择轨道视觉与 19 区首页 | T-02 | `src/styles/global.css`, `src/pages/index.astro` | `npm run build:production` | DONE | 无 |
| T-05 | 实现全部 13 个交互决策工具与 Pagefind | T-02 | `src/pages/selector/`, `src/pages/compare/`, `src/pages/tools/*`, `src/pages/evidence/`, `src/pages/search/` | `npm run test:e2e` | DONE | 无 |
| T-06 | 全部 12 篇 S++ 万字旗舰正文 | T-01, T-03 | `src/content/flagships/*.md` (12 篇) | `npm run content:count && npm run content:audit` | DONE | 12/12 全部 MET，合计 174,987 纯汉字，0 未解析 `**` / 0 重复 `<h2>` |
| T-07 | 关键词资产、逐页矩阵、内链图谱与每周增长 | T-06 | `scripts/keywords-*.mjs`, `scripts/pages-*.mjs`, `scripts/links-*.mjs`, `scripts/growth-weekly.mjs` | `npm run growth:weekly` | DONE | 5,207 候选词 / 112 集群 / 0 冲突 / 0 死链 / 0 孤立页 |
| T-08 | 6 视口 Playwright 验收与源码轻量包交付 | T-07 | `scripts/test-e2e.mjs`, `ACCEPTANCE.md`, `HANDOFF.md`, `README.md` | `npm run verify && npm run test:e2e` | DONE | 6 视口零溢出零报错通过；跨站查重与线上 Apache 诚实记 `NOT_RUN` |
