export interface TopicHubSpec {
  slug: string;
  title: string;
  seoTitle: string;
  description: string;
  groupName: string;
  grade: 'S++' | 'S+';
  primaryKeyword: string;
  secondaryKeywords: string[];
  answerFirst: string;
  sections: Array<{ heading: string; paragraphs: string[]; bullets?: string[] }>;
  dataMode:
    | 'beginners'
    | 'reviews'
    | 'plans'
    | 'pricing'
    | 'deals'
    | 'risks'
    | 'vpn'
    | 'budget'
    | 'monthly'
    | 'one_time'
    | 'high_data'
    | 'multi_device'
    | 'backup'
    | 'ai_network'
    | 'streaming'
    | 'clash'
    | 'subscriptions'
    | 'routes'
    | 'troubleshooting';
  primaryTool: { label: string; href: string };
  secondaryTool: { label: string; href: string };
  faqs: Array<{ q: string; a: string }>;
}

export const TOPIC_HUBS: TopicHubSpec[] = [
  {
    slug: 'beginners',
    title: '新手机场选购专题：第一次买机场如何低成本试错',
    seoTitle: '新手机场推荐与第一次买机场选购指南 - 机场选择 JichangChoice',
    description: '面向第一次购买机场用户的完整入门指南：先装官方客户端、核算首次付款预算与每月流量、识别年付折算误区，用小额月付完成首单验证。',
    groupName: '选购指南',
    grade: 'S++',
    primaryKeyword: '新手机场推荐',
    secondaryKeywords: ['第一次买机场', '新手机场怎么选', '机场试用注意事项'],
    answerFirst: '第一次买机场最稳妥的策略不是追逐最低折合月价，而是把首次现金支出控制在 15–30 元月付区间，先验证当地运营商晚高峰延迟、目标客户端导入流程与实际耗流速度，确认匹配后再考虑年付或一次性流量包。',
    sections: [
      {
        heading: '为什么新手第一单不建议直接买年付？',
        paragraphs: [
          '很多新手看到“年付折合 8.25 元/月”便直接下单，却忽略了三个现实约束：第一，首次实付金额是一次性支付 84–137 元，而非按月支出；第二，入门年付档往往月流量偏小（例如 50GB–70GB/月），一旦后期看高清视频或重度使用 AI 工具，单月超额会立刻陷入被动；第三，不同宽带运营商（电信、联通、移动）与同一机场的兼容性存在差异，未经 1 个月实际运行便预付 12 个月，中途弃用会产生不可逆沉没成本。',
        ],
      },
      {
        heading: '新手购前 4 步最小准备流程',
        paragraphs: ['在付款之前，先完成软件与参数两项基础确认，能直接避开 80% 的首次配置挫败：'],
        bullets: [
          '核对设备系统并下载官方客户端：Windows/macOS 常见为 Clash Verge Rev 或 FlClash，Android 为 v2rayNG/FlClash，iOS 需提前了解 App Store 授权条件。',
          '用月度流量估算器算出含倍率的月需求，避免盲买 50GB 导致月中耗尽。',
          '查看品牌档案中的客户端兼容字段：部分品牌以自研客户端为主，第三方订阅仅限特定档位。',
          '对照 10 项风险清单核查退款政策、同时在线设备数与重置日规则。',
        ],
      },
    ],
    dataMode: 'beginners',
    primaryTool: { label: '打开三态条件筛选器', href: '/selector/?budget=30&traffic=50&cycle=monthly' },
    secondaryTool: { label: '购前 10 项风险检查清单', href: '/tools/risk-check/' },
    faqs: [
      { q: '第一次买机场需要提前买付费 iOS 软件吗？', a: '不一定。若机场提供官方自研客户端，或你使用 Android/Windows/macOS，通常可直接使用免费开源客户端；仅在 iOS 依赖第三方通用订阅时，才需结合 Shadowrocket 等商店授权或免费替代方案提前规划。' },
      { q: '新手每月买多少 GB 流量比较合适？', a: '轻度查资料与 AI 对话通常 30–50GB/月足够；若叠加日常 1080p 视频与多端同步，建议从 100GB–168GB/月的常规月付起步并观察首月统计。' },
    ],
  },
  {
    slug: 'reviews',
    title: '机场评测中心：34 家品牌档案、限制条款与 24 张实测证据',
    seoTitle: '机场评测与品牌深度档案（34 家客观事实核查） - 机场选择',
    description: '基于 231 条原始套餐价格、客户端兼容矩阵与 24 张节点测速/解锁快照的客观机场评测总览，突出适用人群、不适用边界与未核实项。',
    groupName: '选购指南',
    grade: 'S++',
    primaryKeyword: '机场评测',
    secondaryKeywords: ['机场测评', '机场怎么样', '机场实测证据'],
    answerFirst: '机场选择的评测体系不给任何品牌打黑盒总分或虚构五星好评，而是拆解为五个可验证维度：首次实际付款与流量口径、月付年付临界月份、设备与客户端兼容证据、单次实测快照与异常节点保留、以及商业排位与历史归档隔离。',
    sections: [
      {
        heading: '我们如何区分“实测证据”与“品牌资料”？',
        paragraphs: [
          '在全部 34 家品牌档案中，来自原始价格表与产品介绍的带宽、线路（IEPL/IPLC）、协议与解锁描述均清晰标为“资料收录/品牌声明”；只有站内保留原始截图且具备测试时间、工具版本与测试后端的 24 张图片，才会标记为“单次实测快照（measured）”。',
          '即便是单次实测快照，我们也完整保留图中的 0B、超时与失败节点，严禁裁切时间戳或凭单次结果宣称“全年晚高峰满速”。',
        ],
      },
    ],
    dataMode: 'reviews',
    primaryTool: { label: '浏览 24 张实测与解锁证据', href: '/evidence/' },
    secondaryTool: { label: '查看全部 34 家品牌档案', href: '/brands/' },
    faqs: [
      { q: '为什么评测里没有“全网第一名”综合评分榜？', a: '不同用户的预算上限、宽带运营商、流量需求与设备数截然不同。与其用不透明权重排一个所谓第一名，不如让用户通过三态条件筛选器看清每家品牌在自己条件下的符合与冲突项。' },
      { q: '4 家历史归档品牌为什么不参与在售评测比较？', a: '宇宙云、灵动云、浪网与边缘节点在原始资料中已明确标为历史归档，缺少现行运营与报价核验，为保护消费者决策安全，本站将其保留为历史档案并排除出在售对比。' },
    ],
  },
  {
    slug: 'plans',
    title: '机场套餐横向对比：月付、年付、一次性与同价位权益差异',
    seoTitle: '机场套餐对比：月付、年付与一次性总量深度拆解 - 机场选择',
    description: '系统比较月付重置、年付折算与一次性总量三类主流机场套餐结构，揭示同价位下流量额度、设备限制与客户端权益的隐蔽差异。',
    groupName: '选购指南',
    grade: 'S++',
    primaryKeyword: '机场套餐对比',
    secondaryKeywords: ['同价位机场对比', '机场套餐怎么选', '月付年付对比'],
    answerFirst: '比较两档机场套餐时，不能只看标价数字，必须把“实际首付金额、预计使用月份、单月计费流量、是否跨月重置、设备上限及客户端权限”放入同一标尺。例如同样约 25 元/月档，光速云极速版记录为 168GB/月，飞猫云与星岛梦记录为 150GB/月，但彼此的折扣周期、设备条款与年付门槛各不相同。',
    sections: [
      {
        heading: '三类计费结构的本质差异',
        paragraphs: [
          '月付重置型用稍高的月均单价换取极低的试错与退出成本；年付折算型用较高的首次现金预付换取第 4–6 个月之后的长期低价；一次性总量型则彻底取消月度重置，把流量摊入不规律使用周期，但在高频持续使用下往往比常规月付或年付更贵。',
        ],
      },
    ],
    dataMode: 'plans',
    primaryTool: { label: '打开多套餐交互对比器', href: '/compare/' },
    secondaryTool: { label: '阅读付款周期临界点研究', href: '/research/monthly-vs-annual/' },
    faqs: [
      { q: '同样 25 元/月左右，应该只选流量最大的那一档吗？', a: '不应唯流量论。如果你每月实际只需要 50GB，150GB 与 168GB 的多出部分全部属于闲置额度；此时更应优先核对客户端兼容性、多设备在线条款与线路适用性。' },
    ],
  },
  {
    slug: 'pricing',
    title: '机场价格总览：首次实付、折合月价与历史价格隔离',
    seoTitle: '机场价格多少钱？231 条原始套餐价格与折算口径解析 - 机场选择',
    description: '基于 34 家品牌 231 条原始含价记录，厘清首次实际付款、年付折合月均价、实际覆盖单位成本与限时促销历史记录的边界。',
    groupName: '选购指南',
    grade: 'S++',
    primaryKeyword: '机场价格',
    secondaryKeywords: ['机场多少钱一个月', '机场年付价格', '机场流量单价'],
    answerFirst: '从本库 30 家非历史候选品牌看，常规月付主力档集中在 15–27 元/月（覆盖 50GB–200GB/月），年付入门档集中在 84–137 元/年（折合 7–11.4 元/月，月额度多为 50GB–100GB），一次性流量包常见在 99–147 元区间（100GB–247GB 总量）。',
    sections: [
      {
        heading: '看懂三个容易被混淆的价格概念',
        paragraphs: [
          '第一是“首次实付价”，决定你今天必须掏出多少钱；第二是“月均折算价”，仅在用满整个付款周期时成立；第三是“实际覆盖单位成本”，即实际费用除以你真正用掉的有效流量。买 68 元 568GB 套餐却每月只用 40GB，实际有效单价反而高达 1.70 元/GB。',
        ],
      },
    ],
    dataMode: 'pricing',
    primaryTool: { label: '使用首次付款预算计算器', href: '/tools/budget/' },
    secondaryTool: { label: '查询价格与历史活动档案', href: '/tools/price-history/' },
    faqs: [
      { q: '为什么部分低价年付品牌在表里没有显示年付总额？', a: '原始资料仅记录了近似折合月价（例如大佬云约 5.6 元/月）而未提供确切一次性年付总额时，本站严格按数据规范将其实际首付记为未知（null），严禁自行乘以 12 倒推虚假标价。' },
    ],
  },
  {
    slug: 'deals',
    title: '机场优惠码、周期折扣与限时活动核查',
    seoTitle: '机场优惠码与周期折扣条件核查（不虚构活动） - 机场选择',
    description: '集中登记品牌资料中记载的新人优惠码、半年/年付周期折扣与不参与折扣的排除档位，所有未经实时核验的优惠均明确标明核对条件。',
    groupName: '选购指南',
    grade: 'S+',
    primaryKeyword: '机场优惠码',
    secondaryKeywords: ['机场折扣', '光速云优惠码AMM', '机场新人优惠'],
    answerFirst: '使用机场优惠码前必须同时核对四项条件：是否仅限新注册账号首次下单、是否排除特价年付或一次性档位（例如光速云资料注明轻量版 99 元与 147 元一次性不参加折扣）、周期折扣是否可与优惠码叠加、以及到期续费是否恢复原价。',
    sections: [
      {
        heading: '优惠治理原则：绝不编造限时倒计时',
        paragraphs: [
          '本站仅展示原始资料明确记载的优惠代码与周期折扣口径，绝不自行生成邀请码或虚构“仅剩 2 小时”倒计时。限时/限量促销档（如唯兔云节假日特惠款）已与常规价格分离管理，避免误导常态预算。',
        ],
      },
    ],
    dataMode: 'deals',
    primaryTool: { label: '核算无折扣基准临界点', href: '/tools/break-even/' },
    secondaryTool: { label: '查看商业披露与入口状态', href: '/disclosure/' },
    faqs: [
      { q: '光速云新人优惠码 AMM 可以用在 99 元轻量版上吗？', a: '根据原始品牌资料记载，轻量版（99元/年）与致敬斯诺克 147 永久套餐（147元一次性）标注“不打折”，且优惠码适用范围与时效须在结算页实时核实。' },
    ],
  },
  {
    slug: 'risks',
    title: '机场避坑与购买风险全解析：预付、退款与证据核对',
    seoTitle: '机场安全吗？机场避坑与购前风险核查完整指南 - 机场选择',
    description: '从预付沉没成本、年付折算误导、一次性“永久”文案边界、倍率扣量、设备封禁、订阅隐私泄露与历史归档案例出发，建立系统防坑框架。',
    groupName: '选购指南',
    grade: 'S++',
    primaryKeyword: '机场避坑',
    secondaryKeywords: ['机场安全吗', '买机场防跑路', '机场退款风险'],
    answerFirst: '降低机场消费风险的核心不是听信口头承诺，而是用制度化动作压缩敞口：首单不押大额多年付、不将“永久流量”等同于永久运营保证、不向陌生网站粘贴订阅链接、不购买来历不明的共享 Apple ID，并对缺少条款证据的品牌保持“待确认”警惕。',
    sections: [
      {
        heading: '六类高频消费陷阱与对应反制',
        paragraphs: ['本站将常见购后纠纷归纳为六类可提前识别的风险：'],
        bullets: [
          '年付折算误导首付：先看实际付款总额，再用临界点公式判断是否值得预付。',
          '一次性“永久”文字游戏：确认总量上限与有效期条款，不将其当无限流量。',
          '隐蔽高倍率扣量：核对节点标注倍率（1x / 2x / 3x），用倍率计算器提前折算。',
          '多设备与路由器触发风控：资料未写明在线 IP 数时绝不默认可全屋共享。',
          '单次测速截图当长期稳定：警惕只晒峰值速度、裁掉日期和隐藏 0B 节点的宣传图。',
          '不凭单次波动武断定性跑路：区分临时维护、运营商波动与长期失联，保留小额备用方案。',
        ],
      },
    ],
    dataMode: 'risks',
    primaryTool: { label: '打开 10 项购前风险检查清单', href: '/tools/risk-check/' },
    secondaryTool: { label: '查看历史归档与价格冲突', href: '/tools/price-history/' },
    faqs: [
      { q: '怎样最有效地降低遇到机场停运的损失？', a: '把单次预付周期控制在个人可承受的沉没成本内（例如优先月付，或在确认稳定且超过临界月数后再考虑一年期），避免一次性预付两年或三年高额费用。' },
    ],
  },
  {
    slug: 'vpn',
    title: 'VPN 与机场区别：产品形态、客户端门槛与适用人群对比',
    seoTitle: 'VPN 和机场区别是什么？怎么选更适合自己 - 机场选择',
    description: '客观对比传统商业 VPN 与代理订阅机场在传输协议、客户端易用性、付款周期、分流灵活性、隐私边界与适用人群上的核心差异。',
    groupName: '选购指南',
    grade: 'S+',
    primaryKeyword: 'VPN和机场区别',
    secondaryKeywords: ['VPN怎么选', '商业VPN和代理区别'],
    answerFirst: '传统商业 VPN 通常提供官方一键客户端、按设备授权与标准化信用卡/外币订阅，强调开箱即用；代理机场则基于 VLESS/Shadowsocks/Trojan 等协议与自定义分流规则，在精细分流、本地客户端自由度与国内支付方式上更灵活，但需要用户具备基础订阅管理与条款核查能力。',
    sections: [
      {
        heading: '五个维度的客观比较',
        paragraphs: [
          '在客户端门槛上，商业 VPN 多数开箱即用，而机场用户常需在自研客户端与 Clash/Shadowrocket 等第三方软件间做选择；在分流粒度上，基于 Mihomo/sing-box 的规则分流可精细控制国内外网站直连与代理，降低国内应用绕路延迟；在安全认知上，两者均无法代替端到端 HTTPS 加密与良好的账号安全习惯，不应轻信任何绝对匿名或绝对安全承诺。',
        ],
      },
    ],
    dataMode: 'vpn',
    primaryTool: { label: '打开客户端兼容查询', href: '/tools/compatibility/' },
    secondaryTool: { label: '打开条件筛选器', href: '/selector/' },
    faqs: [
      { q: '完全不懂配置的新手是不是只能选传统 VPN？', a: '不一定。部分机场也提供官方自研客户端，或搭配 Clash Verge Rev 等图形界面软件一键导入订阅；关键在于提前确认目标系统能否顺利安装并获取清晰导入指引。' },
    ],
  },
  {
    slug: 'budget',
    title: '低价机场与预算分层核查：5 元、10 元、20 元、100 元怎么买',
    seoTitle: '便宜机场与低价机场分层核查（拒绝折算价误导） - 机场选择',
    description: '按首次实际预算 5 元、10 元、20 元、30 元与 100 元客观分层，辨析“一元机场/一分机场”真实可行性与低价档位常见限制。',
    groupName: '按需选择',
    grade: 'S++',
    primaryKeyword: '低价机场',
    secondaryKeywords: ['便宜机场推荐', '10元机场', '20元机场', '一元机场靠谱吗'],
    answerFirst: '严格按“首次实付金额”分层：本库目前没有可核实的 1 元/1 分常规稳定月付套餐（极低价多为临时体验、限制重重或高拥堵风险）；15–20 元首次实付已可覆盖快狸（15元/50GB）、极连云（18元/100GB）、光年梯（18元/110GB）、唯兔云（19.9元/150GB）、暮光加速（20元/120GB）与 U1S1（20元/120GB）等真实月付档。',
    sections: [
      {
        heading: '关于“一元机场 / 一分机场”的独立核查结论',
        paragraphs: [
          '用户在搜索“一元机场”时，真正需要的是低门槛试错或极低成本备用。然而跨境带宽、专线与 IP 维护存在客观刚性成本，本库当前 34 家品牌中并无可核验的 1 元长期常规月付套餐。遇到宣称极低价的入口时，务必核查其是否为一次性极小流量试用、公网直连高丢包节点或限制多端/审计严格的临时产品。',
        ],
      },
    ],
    dataMode: 'budget',
    primaryTool: { label: '使用首次付款预算计算器', href: '/tools/budget/' },
    secondaryTool: { label: '打开三态条件筛选器', href: '/selector/?budget=20&traffic=50' },
    faqs: [
      { q: '首次预算只有 20 元，能不能买年付 99 元的轻量版？', a: '不能。99 元年付虽折合 8.25 元/月，但首次仍需实付 99 元，在预算 20 元条件下应优先考察 15–20 元常规月付档位。' },
    ],
  },
  {
    slug: 'monthly',
    title: '月付机场推荐与短期使用策略',
    seoTitle: '月付机场推荐：15–27 元主流月付套餐与续费临界点 - 机场选择',
    description: '汇总主流月付机场套餐的首付金额、每月重置流量与客户端兼容条件，结合临界点研究帮你判断短期使用与长期转年付的最佳时机。',
    groupName: '按需选择',
    grade: 'S++',
    primaryKeyword: '月付机场推荐',
    secondaryKeywords: ['按月付费机场', '短期机场推荐', '月付机场对比'],
    answerFirst: '如果你的预计使用时长为 1–3 个月、首次测试某家机场、或每月流量超过 70GB–100GB，月付往往比低额度年付更合理。本库非历史品牌中，15–27 元/月区间集中了绝大多数主力月付档位。',
    sections: [
      {
        heading: '何时坚持月付，何时转入年付？',
        paragraphs: [
          '当月付价格为 25 元、同品牌年付为 99 元（如光速云极速版与轻量版）时，只要预计使用不超过 3 个月（累计 ≤ 75 元），或每月计费流量高于年付档 69GB 上限，坚持月付在成本与体验上都更优。',
        ],
      },
    ],
    dataMode: 'monthly',
    primaryTool: { label: '仅筛选月付套餐', href: '/selector/?budget=30&traffic=50&cycle=monthly' },
    secondaryTool: { label: '计算月付年付临界点', href: '/tools/break-even/' },
    faqs: [
      { q: '月付机场流量用不完可以结转到下个月吗？', a: '绝大多数月付机场采用固定周期重置清零规则（不结转）；如果你每月用量波动极大且常有大量闲置，建议用对比器评估一次性总量套餐。' },
    ],
  },
  {
    slug: 'usage-based',
    title: '不限时机场与一次性流量包选购研究',
    seoTitle: '不限时机场与按量付费一次性流量包选择指南 - 机场选择',
    description: '解析不限时/一次性总量机场套餐的真实使用寿命、有效期核查与适用边界，结合 247GB 与 100GB 典型案例提供可复算寿命计算器。',
    groupName: '按需选择',
    grade: 'S++',
    primaryKeyword: '不限时机场',
    secondaryKeywords: ['按量付费机场', '永久流量机场', '一次性流量机场'],
    answerFirst: '一次性总量套餐的核心价值是“消除每月清零浪费”，最适合每月计费消耗低于 25–40GB 的低频备用用户；一旦每月消耗达到 100GB 以上，例如 147 元 247GB 仅能维持 2.47 个月（折合近 60 元/月），远不如 25 元/月 168GB 常规月付划算。',
    sections: [
      {
        heading: '购买一次性套餐前必须厘清的两条红线',
        paragraphs: [
          '第一，“一次性 247GB”是总流量池，不是每月重置 247GB；第二，商家文案中的“永久/不过期”指流量不按月清零，绝不等同于无限流量或服务商永久运营保证，购前须核查账号长期不活跃是否回收以及是否包含第三方订阅权限。',
        ],
      },
    ],
    dataMode: 'one_time',
    primaryTool: { label: '打开一次性流量寿命计算器', href: '/tools/one-time-lifespan/' },
    secondaryTool: { label: '仅筛选一次性总量套餐', href: '/selector/?budget=200&traffic=30&cycle=one_time' },
    faqs: [
      { q: '光速云 147 元 247GB 一次性套餐每月用 50GB 能用多久？', a: '247 ÷ 50 = 4.94 个月，可完整覆盖 4 个月并剩余 47GB，折合约 29.76 元/月；若连续稳定使用超过 4 个月且月耗在 69GB 以内，99 元年付或 25 元月付经济性更高。' },
    ],
  },
  {
    slug: 'high-data',
    title: '大流量机场选择：300GB、500GB、1TB 真实口径与倍率核查',
    seoTitle: '大流量机场推荐：300GB / 500GB / 1TB 套餐与倍率换算 - 机场选择',
    description: '面向 4K 流媒体、远程素材同步与重度开发下载的大流量机场选购指南，区分月重置与全年总额，严防 GB/GiB 与高倍率扣量缩水。',
    groupName: '按需选择',
    grade: 'S+',
    primaryKeyword: '大流量机场',
    secondaryKeywords: ['500GB机场', '1TB机场', '大流量高性价比机场'],
    answerFirst: '挑选 300GB 以上大流量套餐时，第一要辨别“每月额度”与“365 天全年总额”（例如小明 Cloud 资料记载 365 天 600GB/2000GB 属于全年总流量而非每月流量）；第二要核对常用节点倍率，2x 倍率下的 500GB 实际仅承载 250GB 原始传输。',
    sections: [
      {
        heading: '大流量用户必须核对的三个隐藏约束',
        paragraphs: [
          '除名义 GB 数外，大流量用户应重点核对：单节点峰值带宽是否够用、高倍率节点占比以及长时间大吞吐下载是否触发公平使用限制（FUP）或限速条款。',
        ],
      },
    ],
    dataMode: 'high_data',
    primaryTool: { label: '筛选 ≥ 300GB/月套餐', href: '/selector/?budget=300&traffic=300' },
    secondaryTool: { label: '打开流量倍率计算器', href: '/tools/multiplier/' },
    faqs: [
      { q: '标称 1TB 流量等于 1000GB 还是 1024GB？', a: '不同计费面板在十进制（1000GB）与二进制（1024GiB）换算上存在约 2.4% 差异，且高倍率节点的影响远大于进制差异，建议预算时保留至少 20% 流量余量。' },
    ],
  },
  {
    slug: 'multi-device',
    title: '多设备机场选择：设备数、同时在线 IP 限制与路由器条件',
    seoTitle: '多设备与不限设备机场怎么选？在线 IP 限制核查指南 - 机场选择',
    description: '拆解不限设备安装与同时在线 IP 限制的本质区别，核查手机、电脑、平板多端并发及 OpenWrt 家庭路由器共享条款。',
    groupName: '按需选择',
    grade: 'S++',
    primaryKeyword: '多设备机场',
    secondaryKeywords: ['不限设备机场', '多设备同时在线机场', '路由器机场'],
    answerFirst: '“不限设备安装”不等于“无限人共享账号”。即使部分品牌资料记载不限设备，风控系统仍可能对短时间内跨省/跨运营商的多出口 IP 并发进行拦截；对于原始资料未写明设备上限的品牌，本站一律标记为“待确认”，不自动视为支持多设备。',
    sections: [
      {
        heading: '个人多端 vs 家庭路由器共享的核对差异',
        paragraphs: [
          '个人在手机、笔记本与平板间切换使用时，通常同时活跃的出口 IP 为 1–2 个；若在公司宽带、家庭 Wi-Fi 与手机蜂窝网络同时挂机下载，或通过 OpenWrt 软路由接入全家设备，务必在下单前向客服确认“同时在线 IP 数”及是否允许个人局域网路由器使用。',
        ],
      },
    ],
    dataMode: 'multi_device',
    primaryTool: { label: '打开多设备条件核查器', href: '/tools/devices/' },
    secondaryTool: { label: '按 3 台同时在线筛选', href: '/selector/?budget=100&traffic=50&devices=3' },
    faqs: [
      { q: '机场写着“不限设备”是不是就可以和几个朋友合租一个账号？', a: '极不建议。多数服务条款禁止跨家庭账号共享，多地异网并发登录极易触发风控暂停或封号，且会带来隐私与订阅泄露风险。' },
    ],
  },
  {
    slug: 'backup',
    title: '备用机场推荐与低沉没成本双线策略',
    seoTitle: '备用机场推荐：低频出差与主线应急的性价比组合 - 机场选择',
    description: '围绕远程办公与高频 AI 用户的断网应急需求，对比一次性总量流量包与低价年付作为第二条备用线路的年度持有成本。',
    groupName: '按需选择',
    grade: 'S+',
    primaryKeyword: '备用机场推荐',
    secondaryKeywords: ['备用梯子', '双机场搭配', '出差备用机场'],
    answerFirst: '备用机场的核心指标不是每月有多大流量，而是“主线抖动或维护时能否零等待切换”以及“闲置月份的最低持有成本”。建议主线与备线选择不同品牌与不同客户端配置分组，备线优先考察不限时一次性流量包或低首付入门年付。',
    sections: [
      {
        heading: '如何计算备用线路的真实年化成本？',
        paragraphs: [
          '假设你每年仅在主线异常或出差时消耗 40–80GB 备用流量，购买 99–147 元的一次性 100GB–247GB 流量包可跨年度平滑消化，避免每月付 20 元却 90% 闲置的持续现金流失。',
        ],
      },
    ],
    dataMode: 'backup',
    primaryTool: { label: '测算备用一次性流量寿命', href: '/tools/one-time-lifespan/' },
    secondaryTool: { label: '打开多套餐对比器', href: '/compare/' },
    faqs: [
      { q: '备用机场放在客户端里长期不连会失效吗？', a: '订阅域名可能随时间调整，建议每 1–2 个月手动更新一次备用订阅并抽测 1–2 个节点，确认账号与有效期处于正常状态。' },
    ],
  },
  {
    slug: 'ai-network',
    title: 'AI 机场网络条件指南：ChatGPT、Claude、Gemini 与编程智能体',
    seoTitle: 'AI 机场推荐：ChatGPT / Claude / Gemini 网络与地区条件矩阵 - 机场选择',
    description: '系统区分 AI 工具的网络连接条件、官方支持地区、共享 IP 风控与账号自身资格，提供主流 AI 应用条件核查表与实测证据边界说明。',
    groupName: '按需选择',
    grade: 'S++',
    primaryKeyword: 'AI机场推荐',
    secondaryKeywords: ['ChatGPT机场', 'Claude机场', 'Gemini机场', 'AI编程网络条件'],
    answerFirst: '能否顺畅使用 ChatGPT、Claude、Gemini、Grok、Codex 或 Antigravity 由四个独立环节共同决定：当地到节点的网络延迟与稳定性、出口 IP 所在国家是否在官方支持列表内、出口 IP 的风控清洁度、以及用户自身的账号资格与付费权限。机场仅影响前三项中的网络与出口环节，绝不能替代平台账号合规。',
    sections: [
      {
        heading: '主流 AI 应用的地区与出口关注点',
        paragraphs: [
          '部分 AI 平台对特定地区（例如香港出口）存在访问限制，此时应核对机场是否提供稳定的日本、新加坡、台湾或美国节点，并在客户端规则中将 AI 相关域名定向分流至目标地区节点，避免全局频繁切换 IP 触发风控。',
        ],
      },
    ],
    dataMode: 'ai_network',
    primaryTool: { label: '查看含 OpenAI/Gemini 检测的实测快照', href: '/evidence/' },
    secondaryTool: { label: '浏览 45 款 AI 工具知识库', href: '/ai/' },
    faqs: [
      { q: '为什么连上节点后 ChatGPT 或 Claude 还是报地区限制或风控？', a: '常见原因包括当前分流规则落在了不支持地区节点（如香港）、共享出口 IP 被临时限流，或浏览器缓存了旧地区 Cookie。建议切换支持地区节点并在无痕窗口复测。' },
    ],
  },
  {
    slug: 'streaming',
    title: '流媒体机场网络需求与实测快照解读（Netflix / YouTube / Disney+）',
    seoTitle: '流媒体机场推荐：Netflix / YouTube / Disney+ 带宽与检测边界 - 机场选择',
    description: '客观解析 1080p 与 4K 流媒体的真实吞吐与流量消耗需求，展示站内保留的真实流媒体检测快照，绝不承诺永久解锁或绕过平台付费限制。',
    groupName: '按需选择',
    grade: 'S+',
    primaryKeyword: '流媒体机场推荐',
    secondaryKeywords: ['Netflix机场', 'YouTube 4K机场', 'Disney+流媒体检测'],
    answerFirst: '流畅观看高清流媒体包含两个独立条件：持续吞吐带宽与月流量余量（1080p 约 1.8GB/小时，4K 约 6.5GB/小时），以及目标流媒体平台对当前节点 IP 的区域识别策略。本站仅展示带测试时间的真实检测快照（如光速云与无忧链接实测图），绝不承诺永久解锁或绕过账号地区/付费规则。',
    sections: [
      {
        heading: '看流媒体先算流量，再看区域检测记录',
        paragraphs: [
          '每周观看 10 小时 4K 视频每月即消耗约 280GB 原始流量，远超 69GB/月轻量年付档的承载上限。选择流媒体用途套餐时，先用月度流量估算器算清消耗，再结合单次检测快照了解该品牌在测试当天的表现特征。',
        ],
      },
    ],
    dataMode: 'streaming',
    primaryTool: { label: '估算视频月度流量消耗', href: '/tools/traffic/' },
    secondaryTool: { label: '查看流媒体实测快照证据', href: '/evidence/' },
    faqs: [
      { q: '流媒体检测图显示某节点解锁，是不是买来就一定能看？', a: '不是绝对保证。流媒体平台会动态更新 IP 库与同户/账号地区策略，历史快照仅代表测试当天的节点出口响应。' },
    ],
  },
  {
    slug: 'clash',
    title: 'Clash 专区：Mihomo 内核生态、客户端选型与订阅管理',
    seoTitle: 'Clash 教程与 Clash 机场客户端选型专区（Mihomo 生态） - 机场选择',
    description: '厘清原 Clash 停更后的 Mihomo（Clash.Meta）开源生态，覆盖 Clash Verge Rev、FlClash、Clash Nyanpasu、Clash Mi、Clash Party、Stash 与 OpenClash 选型。',
    groupName: '知识资源',
    grade: 'S++',
    primaryKeyword: 'Clash教程',
    secondaryKeywords: ['Clash客户端下载', 'Clash Verge Rev', 'Clash机场选择'],
    answerFirst: '原 Clash 核心已归档，当前主流生态全面演进至兼容度更高、支持 VLESS/Hysteria2 等新协议的 Mihomo（Clash.Meta）内核。桌面端主流活跃维护软件包括 Clash Verge Rev、FlClash 与 Clash Nyanpasu；Android 端常见 FlClash 与 Clash Meta for Android；iOS 兼容 Clash 配置的代表为 Stash。',
    sections: [
      {
        heading: '选 Clash 生态客户端时如何避坑？',
        paragraphs: [
          '第一，切勿从搜索引擎广告位下载来历不明的“中文破解版”或捆绑木马的安装包，一律核对 GitHub 官方仓库或正规应用商店；第二，确认目标机场是否提供标准 Clash/Mihomo YAML 订阅链接（部分机场仅提供自研客户端或仅特定档位开放第三方订阅）。',
        ],
      },
    ],
    dataMode: 'clash',
    primaryTool: { label: '查询支持 Clash 订阅的机场', href: '/tools/compatibility/' },
    secondaryTool: { label: '查看全部 28 款客户端档案', href: '/clients/' },
    faqs: [
      { q: '旧版 Clash for Windows 还能继续用吗？', a: '旧版已停止官方维护，既缺少安全补丁，也常无法解析较新的 VLESS Reality 或 Hysteria2 订阅字段；建议迁移至官方开源活跃维护的 Clash Verge Rev 或 FlClash。' },
    ],
  },
  {
    slug: 'subscriptions',
    title: '机场订阅教程：格式识别、更新失败处理与链接隐私保护',
    seoTitle: '机场订阅教程：YAML / Base64 / sing-box 格式与隐私安全 - 机场选择',
    description: '讲解机场订阅链接的工作原理、三大主流订阅格式核对、自动更新策略、订阅更新失败排查以及防止订阅链接泄露的安全实践。',
    groupName: '知识资源',
    grade: 'S+',
    primaryKeyword: '机场订阅教程',
    secondaryKeywords: ['机场订阅更新失败', 'Clash订阅格式', '订阅链接安全'],
    answerFirst: '机场订阅链接本质上是一条携带个人身份令牌（Token）的配置文件下载地址，谁拿到完整链接就能消耗你的套餐流量。正常使用须做到：只导入官方客户端、不把订阅粘贴进陌生网页转换器、出现解析失败先核对格式（Clash YAML / Base64 / sing-box JSON）与客户端内核版本。',
    sections: [
      {
        heading: '常见订阅格式与客户端对应关系',
        paragraphs: [
          'Clash Verge Rev / FlClash / Stash / OpenClash 读取标准 YAML 配置文件；v2rayN / v2rayNG / Shadowrocket 常支持 Base64 编码节点列表；sing-box 系列客户端读取结构化 JSON 配置。当机场只提供一种格式时，应优先选用原生兼容该格式的客户端，减少对不可信第三方订阅转换服务的依赖。',
        ],
      },
    ],
    dataMode: 'subscriptions',
    primaryTool: { label: '订阅更新失败故障诊断', href: '/tools/diagnostics/' },
    secondaryTool: { label: '核对客户端订阅格式', href: '/tools/compatibility/' },
    faqs: [
      { q: '怀疑订阅链接不小心泄露了怎么办？', a: '立即登录机场用户面板执行“重置订阅链接 / 重置 UUID”操作，旧链接会立刻失效，随后在自己的全部客户端重新导入新链接即可。' },
    ],
  },
  {
    slug: 'routes',
    title: '线路选择专题：IEPL、IPLC、BGP 中转与直连的证据边界',
    seoTitle: 'IEPL、IPLC、中转与直连区别及机场线路选择指南 - 机场选择',
    description: '客观拆解 IEPL、IPLC、BGP 中转与公网直连的技术定义、成本结构、晚高峰抗波动特征，并明确说明为何单次测速图不能单独证明线路真实属性。',
    groupName: '知识资源',
    grade: 'S++',
    primaryKeyword: 'IEPL和IPLC区别',
    secondaryKeywords: ['IPLC专线机场', '中转和直连区别', '机场线路怎么选'],
    answerFirst: '专线（IEPL/IPLC）通过企业级跨境传输链路绕开公网国际出口拥塞，在晚高峰通常具备更低的抖动与丢包风险，但带宽成本显著高于公网中转和直连；然而线路标签本身由服务商申报，单靠一份普通测速截图无法独立证明真实底层链路，选购时仍需结合预算、实际体验与历史信誉综合核验。',
    sections: [
      {
        heading: '不要把线路名词等同于绝对体验保证',
        paragraphs: [
          '即使是优质专线，若服务商过度超售带宽、入口机房负载打满或落地 IP 质量不佳，晚高峰依然可能出现高延迟或 0B 节点。理性做法是把“线路资料”作为筛选参考维度之一，而非跳过首月验证直接签下多年大额合同的理由。',
        ],
      },
    ],
    dataMode: 'routes',
    primaryTool: { label: '查看 24 张节点实测证据', href: '/evidence/' },
    secondaryTool: { label: '阅读网络技术与协议百科', href: '/network/' },
    faqs: [
      { q: '普通轻度查阅资料与 AI 对话，必须买昂贵的专线机场吗？', a: '未必。若你对晚高峰超低抖动游戏或高频 4K 直播无硬需求，合规中转或高性价比入门档在首月实测流畅即可满足日常办公，不必为用不上的超额规格买单。' },
    ],
  },
  {
    slug: 'troubleshooting',
    title: '故障排查专题：连接不上、节点超时与订阅失败分步诊断',
    seoTitle: '机场连接不上、节点超时与订阅更新失败排查指南 - 机场选择',
    description: '按故障症状建立系统化排查流程：覆盖本机时间同步、端口占用、TUN 权限、DNS 污染、订阅格式不匹配与 AI 地区风控的定位与验证。',
    groupName: '知识资源',
    grade: 'S++',
    primaryKeyword: '机场连接不上',
    secondaryKeywords: ['节点全部超时', 'Clash连不上网', '订阅拉取失败'],
    answerFirst: '遇到“全部节点突然超时”时，先别急着怀疑机场故障，按以下 30 秒高命中顺序自查：1）确认操作系统自动时间同步误差在 5 秒内；2）核对账户流量与有效期是否耗尽；3）关闭其他代理/加速器排查本地端口与系统代理冲突；4）尝试切换运营商网络（Wi-Fi ↔ 5G）定位是否为本地路由阻断。',
    sections: [
      {
        heading: '区分本机环境故障与节点侧故障',
        paragraphs: [
          '如果仅单个地区节点超时而其他地区正常，多半属于单节点临时维护或线路波动，切换同组备用节点即可；如果全部节点均无响应但手机 5G 网络正常，说明问题出在本地电脑的防火墙、系统代理残留、DNS 设置或家庭光猫/路由器环境。',
        ],
      },
    ],
    dataMode: 'troubleshooting',
    primaryTool: { label: '打开交互式故障诊断助手', href: '/tools/diagnostics/' },
    secondaryTool: { label: '查看订阅格式与更新指南', href: '/subscriptions/' },
    faqs: [
      { q: '为什么关闭代理软件后浏览器所有国内网页都打不开了？', a: '通常是因为软件异常退出时未自动清理操作系统的“系统代理（127.0.0.1:7890/7897）”设置。重新打开软件正常关闭代理开关，或在系统网络设置中手动关闭手动代理即可恢复。' },
    ],
  },
];
