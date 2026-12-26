# 跨站与站内原创性审计报告 (`CROSS-SITE-AUDIT.md`)

- **审计站点**：`jichangchoice.com`（机场选择 JichangChoice）
- **最近执行日期**：`2026-12-26`
- **跨站对比状态**：`NOT_RUN`（按授权边界严格隔离于当前工作区，未读取 `airporttop.com` 或其他站点本地正文语料，严禁虚构跨站查重通过率）
- **站内正文指纹与 TF-IDF 相似度审计**：由 `npm run content:duplicates` 实际执行并输出至 `CONTENT-FINGERPRINTS.json` 与 `reports/duplicates-report.json`。

## 差异化约束核查

| 核查项 | JichangChoice 本站实现 | 状态 |
| :--- | :--- | :--- |
| 视觉母题隔离 | 采用“选择轨道”深蓝分岔轨 + 青柠绿选择球，零山峰/橙色/纸雕元素 | PASS |
| 核心意图隔离 | 以条件筛选、首次预算、付款临界点、多设备限制、客户端兼容为主轴，不以单一黑盒排行榜竞争 | PASS |
| 首页与指南去重 | 首页承担即时交互筛选、光速云商业卡与精选入口；`/guide/choosing-an-airport/` 承担万字完整方法与逐项核验论证 | PASS |
| 跨站正文指纹比对 | 未获得 `airporttop.com` 正文语料，算法就绪（支持外部语料目录参数），当前记为 `NOT_RUN` | NOT_RUN |
