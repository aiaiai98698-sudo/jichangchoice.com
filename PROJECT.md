# 机场选择 JichangChoice 工程总纲 (`PROJECT.md`)

- **正式域名**：`jichangchoice.com`
- **规范域名**：`https://jichangchoice.com/`
- **中文品牌**：机场选择
- **英文品牌**：JichangChoice（简称 `JC`）
- **第一商业主推**：光速云（`guangsuyun`，商业排序与客观筛选算法完全隔离）
- **站长联系**：Telegram `@XXFF555333`
- **目标语言与搜索引擎**：简体中文 / Google 与 Bing
- **工程技术栈**：Astro 5 + TypeScript + MDX + Zod + Pagefind + Node 原生测试 + Playwright 多视口验收
- **部署目标**：默认适配 Cloudflare Pages（`.node-version=22`、`public/_headers`、仓库默认 `INDEXABLE !== 'false'`），同时完整交付 Apache 静态部署配置示例（`docs/apache-htaccess.example`）与操作手册（`docs/apache-deploy.md`）。

## 核心定位与用户价值

以用户实际消费需求为起点，而不是以黑盒榜单为起点：让用户在输入**首次付款预算、每月计费流量、预计使用月份、付款周期偏好、同时在线设备数与操作系统/客户端**后，透明看到每档套餐为何**符合（MATCH）**、为何**不符合（MISMATCH）**，以及哪些权益尚缺证据而必须**待确认（UNKNOWN）**。

## 工程边界与治理

1. **商业与客观解耦**：主推光速云可获得第一商业展示位，但不得干预任何三态条件筛选、套餐对比或临界点计算；关闭全局商业开关 `COMMERCIAL_LINKS_ENABLED=false` 后全站数据库、工具与研究保持完整可用。
2. **数据事实溯源**：每条事实标明状态（`user_supplied` / `vendor_reported` / `measured` / `historical` / `conflict` / `unknown` / `not_tested` / `verified`），未知值严格使用 `null`，绝不把未知等同于零或不支持。
3. **跨站隔离与原创性**：本工程严格隔离于当前工作区与授权资料；不访问无关项目；跨站正文重合检查如实标记 `NOT_RUN`，站内查重与指纹审计全部真实执行。
4. **隐私与安全**：`private-source/` 与 `research/raw-private/` 严禁进入 `public/` 或 `dist/`；绝不向仓库写入任何本机绝对路径；所有工具纯前端本地运算，不收集订阅链接、账号密码或节点密钥。
