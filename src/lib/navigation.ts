export interface NavItem {
  label: string;
  href: string;
  slug: string;
  grade: 'S++' | 'S+' | 'S' | 'A' | 'T';
  primaryKeyword: string;
  summary: string;
}

export interface TopicGroup {
  id: string;
  title: string;
  icon: string;
  items: NavItem[];
}

export const SITE = {
  domain: 'jichangchoice.com',
  origin: 'https://jichangchoice.com',
  brandZh: '机场选择',
  brandEn: 'JichangChoice',
  shortCode: 'JC',
  telegram: '@XXFF555333',
  primaryBrandId: 'guangsuyun',
  updatedAt: '2026-12-26',
  indexable: process.env.INDEXABLE !== 'false',
  commercialLinksEnabled: process.env.COMMERCIAL_LINKS_ENABLED !== 'false',
  verify: {
    google: process.env.SITE_VERIFY_GOOGLE || '',
    bing: process.env.SITE_VERIFY_BING || '',
    baidu: process.env.SITE_VERIFY_BAIDU || '',
    shenma: process.env.SITE_VERIFY_SHENMA || '',
  },
};

export const UTILITY_NAV = [
  { label: '条件筛选', href: '/selector/', desc: '三态必要条件筛选器' },
  { label: '方案对比', href: '/compare/', desc: '多套餐横向成本与额度对比' },
  { label: '流量估算', href: '/tools/traffic/', desc: '按场景核算月计费流量' },
  { label: '兼容查询', href: '/tools/compatibility/', desc: '28款客户端×34品牌兼容矩阵' },
  { label: '全站搜索', href: '/search/', desc: 'Pagefind 中文全文检索' },
];

export const TOPIC_GROUPS: TopicGroup[] = [
  {
    id: 'guide',
    title: '选购指南',
    icon: 'compass',
    items: [
      { label: '机场怎么选', href: '/', slug: 'home', grade: 'S++', primaryKeyword: '机场怎么选', summary: '以需求筛选、预算边界与条件核对为核心的选购入口' },
      { label: '新手机场', href: '/beginners/', slug: 'beginners', grade: 'S++', primaryKeyword: '新手机场推荐', summary: '第一次买机场的试用门槛、首次付款与客户端准备' },
      { label: '机场评测', href: '/reviews/', slug: 'reviews', grade: 'S++', primaryKeyword: '机场评测', summary: '基于真实价格表、限制条款与 24 张实测证据的客观评测' },
      { label: '套餐对比', href: '/plans/', slug: 'plans', grade: 'S++', primaryKeyword: '机场套餐对比', summary: '月付、年付、一次性总量与同价位权益差异拆解' },
      { label: '机场价格', href: '/pricing/', slug: 'pricing', grade: 'S++', primaryKeyword: '机场价格', summary: '区分首次实际付款、年付折算月价与年度总成本' },
      { label: '机场优惠', href: '/deals/', slug: 'deals', grade: 'S+', primaryKeyword: '机场优惠码', summary: '核查新客优惠码、适用周期、不可叠加规则与时效' },
      { label: '机场避坑', href: '/risks/', slug: 'risks', grade: 'S++', primaryKeyword: '机场避坑', summary: '识别预付风险、退款条款、历史归档与证据缺口' },
      { label: 'VPN对比', href: '/vpn/', slug: 'vpn', grade: 'S+', primaryKeyword: 'VPN和机场区别', summary: '客户端门槛、付费周期、协议体系与适用人群比较' },
    ],
  },
  {
    id: 'needs',
    title: '按需选择',
    icon: 'sliders',
    items: [
      { label: '低价机场', href: '/budget/', slug: 'budget', grade: 'S++', primaryKeyword: '低价机场', summary: '5 元、10 元、20 元与 100 元首付预算分层核查' },
      { label: '月付机场', href: '/monthly/', slug: 'monthly', grade: 'S++', primaryKeyword: '月付机场推荐', summary: '短期使用、试错成本与月付年付临界点分析' },
      { label: '不限时机场', href: '/usage-based/', slug: 'usage-based', grade: 'S++', primaryKeyword: '不限时机场', summary: '一次性总量寿命、有效期与低频备用性价比研究' },
      { label: '大流量机场', href: '/high-data/', slug: 'high-data', grade: 'S+', primaryKeyword: '大流量机场', summary: '300GB、500GB、1TB 需求与倍率/单位换算核对' },
      { label: '多设备机场', href: '/multi-device/', slug: 'multi-device', grade: 'S++', primaryKeyword: '多设备机场', summary: '设备数、同时在线 IP 限制、家庭与路由器条件核查' },
      { label: '备用机场', href: '/backup/', slug: 'backup', grade: 'S+', primaryKeyword: '备用机场推荐', summary: '低频出差与主线中断时的低沉没成本备用策略' },
      { label: 'AI机场', href: '/ai-network/', slug: 'ai-network', grade: 'S++', primaryKeyword: 'AI机场推荐', summary: 'ChatGPT、Claude、Gemini、Codex 网络与账号条件矩阵' },
      { label: '流媒体机场', href: '/streaming/', slug: 'streaming', grade: 'S+', primaryKeyword: '流媒体机场推荐', summary: 'Netflix、YouTube、Disney+ 实测快照边界与解锁认知' },
    ],
  },
  {
    id: 'knowledge',
    title: '知识资源',
    icon: 'book',
    items: [
      { label: 'Clash专区', href: '/clash/', slug: 'clash', grade: 'S++', primaryKeyword: 'Clash教程', summary: 'Mihomo 内核演进、桌面/移动客户端选型与 YAML 订阅' },
      { label: '客户端', href: '/clients/', slug: 'clients', grade: 'S++', primaryKeyword: '机场客户端', summary: '28 款代理软件 × 六大平台官方来源与兼容档案' },
      { label: '订阅教程', href: '/subscriptions/', slug: 'subscriptions', grade: 'S+', primaryKeyword: '机场订阅教程', summary: '订阅格式核对、链接隐私保护与更新失败排查' },
      { label: '线路选择', href: '/routes/', slug: 'routes', grade: 'S++', primaryKeyword: 'IEPL和IPLC区别', summary: 'IEPL、IPLC、BGP 中转与直连定义、延迟与证据边界' },
      { label: '故障排查', href: '/troubleshooting/', slug: 'troubleshooting', grade: 'S++', primaryKeyword: '机场连接不上', summary: '按症状、系统时间、DNS、订阅与规则逐层诊断' },
      { label: 'AI工具', href: '/ai/', slug: 'ai', grade: 'S+', primaryKeyword: 'AI工具大全', summary: '45 款 AI 工具与 40 款 AI 短剧工具独立知识库' },
      { label: '免费资源', href: '/resources/', slug: 'resources', grade: 'S+', primaryKeyword: '免费资源', summary: '48 项免费开源与在线资源、许可与免费额度核对' },
      { label: '软件教程', href: '/software/', slug: 'software', grade: 'S+', primaryKeyword: '实用软件教程', summary: '10 大领域 50 项可复现软件实操任务与实验核验' },
    ],
  },
];

export const ALL_24_TOPICS = TOPIC_GROUPS.flatMap((g) => g.items);

export const EXTRA_SECTIONS = [
  { label: '完整选购指南', href: '/guide/choosing-an-airport/' },
  { label: '品牌数据库', href: '/brands/' },
  { label: '原创研究实验室', href: '/research/' },
  { label: '全部决策工具', href: '/tools/' },
  { label: '实测证据库', href: '/evidence/' },
  { label: '网络技术百科', href: '/network/' },
  { label: '研究与筛选方法', href: '/methodology/' },
];

export const FOOTER_LINKS = [
  { label: '选择方法', href: '/methodology/' },
  { label: '商业披露', href: '/disclosure/' },
  { label: '关于本站', href: '/about/' },
  { label: '联系方式', href: '/contact/' },
  { label: '隐私政策', href: '/privacy/' },
  { label: '网站地图', href: '/sitemap/' },
];
