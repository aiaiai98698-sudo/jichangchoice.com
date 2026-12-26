# 统一事实数据库导入审计报告 (DATA-AUDIT.md)

- **生成日期**：`2026-12-26`
- **资料根目录**：`private-source/kb-txt/`（共 10 份 UTF-8 原始文本）与 `research/raw-private/`
- **公开隔离**：原始文本与未公开说明均未进入 `public/` 或 `dist/`；24 张实测证据图经无损数值转换输出至 `public/evidence/`。

## 导入规模核对表

| 数据域 | 实际导入数量 | 说明 |
| :--- | ---: | :--- |
| 机场品牌实体 | 34 | 含 4 家历史归档品牌（宇宙云、灵动云、浪网、边缘节点），已从在售比较隔离 |
| 原始含价表格记录 | 231 | 逐行保留来源行号与原文，未擅自覆盖 |
| 规范化套餐实体 | 231 | 缺失价格/流量/设备限制严格置为 `null`，不倒推 |
| 品牌候选关键词 / 问答 | 816 / 204 | 仅作选题与 AEO 储备，非真实搜索量 |
| 代理客户端档案 | 28 | 覆盖 Windows / Android / iOS / macOS / Linux / OpenWrt 六大平台 |
| AI 工具档案 | 45 | 含跨库别名映射，避免与短剧库重复统计 |
| 免费资源档案 | 48 | 保留免费类型、官方入口与使用限制 |
| AI 短剧与漫剧工具档案 | 40 | 共用主实体通过 `entity-aliases.json` 去重 |
| 软件教程任务卡 | 50 | 任务与主实体分离，映射至 `software-task-map.csv` |
| 公开实测与解锁证据图 | 24 | 16 张 2026-08-11 manifest 测速图 + 微风/无忧链接 3 张 + 光速云 5 张 |
| 商业推广入口（启用 / 待审禁用） | 14 / 20 | 冲突、异常双 HTTPS 与历史品牌默认禁用 |
| 数据冲突登记 / 缺失字段记录 | 7 / 110 | 见 `data-conflicts.json` 与 `missing-fields.csv` |

## 核心冲突处理摘要

- **conflict-plans-guangsuyun**（`plan_catalog_scope_difference`）：主推专属资料《主推光速云品牌信息.txt》提供固定 4 档（极速/定制/轻量/147一次性），综合清单 V2.2 另含 3 档（流光34元/量子68元/无界138元）。首页与推荐卡固定展示专属 4 档，额外 3 档独立归入待核验记录。
- **conflict-url-kuaili**（`malformed_url_and_reset_cycle`）：快狸原始资料含双 HTTPS 错误链接（仅内部追溯），且 120 元年付 30GB 重置周期未明确、第三方订阅仅限一次性套餐。
- **conflict-order-ermaoyun**（`commercial_position_conflict`）：二猫云 在 V2.2 品牌总索引顺序（第 15 位）与详细档案序号（第 14 位 / 重点商业推荐）存在商业展示位置冲突，保留原始索引顺序并标注待复核。
- **conflict-order-roxi**（`commercial_position_conflict`）：Roxi 在 V2.2 品牌总索引顺序（第 16 位）与详细档案序号（第 15 位 / 重点商业推荐）存在商业展示位置冲突，保留原始索引顺序并标注待复核。
- **conflict-multiurl-firefly**（`multiple_affiliate_urls`）：Firefly 存在多个原始入口候选，未人工确认前默认禁用推广跳转。
- **conflict-order-kexinyun**（`commercial_position_conflict`）：可信云 在 V2.2 品牌总索引顺序（第 6 位）与详细档案序号（第 23 位 / 其他收录）存在商业展示位置冲突，保留原始索引顺序并标注待复核。
- **conflict-multiurl-yunjiexian**（`multiple_affiliate_urls`）：云界线 存在多个原始入口候选，未人工确认前默认禁用推广跳转。
