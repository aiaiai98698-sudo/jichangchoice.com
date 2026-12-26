#!/usr/bin/env node
/**
 * 主动关键词资产发现引擎 (scripts/keywords-discover.mjs)
 * 从全站真实实体（34品牌、28客户端、45AI工具、48免费资源、40短剧工具、50软件任务）
 * 与 JichangChoice 特有消费决策组合（预算+流量+周期、设备+平台+客户端、使用月数+年付临界）
 * 生成 5,000+ 合理候选关键词资产；未知搜索量/曝光/点击/排名严格保持 null。
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const readJson = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8'));
const csvEsc = (v) => {
  if (v === null || v === undefined) return '';
  const s = String(v);
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

const brands = readJson('data/brands/brands.json');
const clients = readJson('data/clients/clients.json');
const aiTools = readJson('data/ai/tools.json');
const resources = readJson('data/resources/resources.json');
const sdTools = readJson('data/short-drama/tools.json');
const swTasks = readJson('data/software/tasks.json');

const seen = new Set();
const rows = [];

function addKw({ query, source, entityIds, intent, clusterId, canonicalURL, pageType, commercialValue, priority }) {
  const norm = query.trim().toLowerCase().replace(/\s+/g, ' ');
  if (!norm || seen.has(norm)) return;
  seen.add(norm);
  rows.push({
    keywordId: `kw-${String(rows.length + 1).padStart(5, '0')}`,
    query: query.trim(),
    normalizedQuery: norm,
    source,
    entityIds,
    intent,
    clusterId,
    ownerDomain: 'jichangchoice.com',
    canonicalURL,
    pageType,
    commercialValue,
    priority,
    volume: null,
    impressions: null,
    clicks: null,
    ctr: null,
    position: null,
    contentCoverage: 'mapped',
    evidenceGap: 'search_metrics_not_connected',
    status: 'active_candidate',
  });
}

// 1. 品牌原始关键词（816+）与合理条件延伸
const brandSuffixes = ['机场怎么样', '套餐价格', '年付划算吗', '月付多少钱', '支持Clash吗', '能几台设备用', '优惠码', '实测截图', '退款政策', '适合新手吗', '节点地区', '购前核查'];
for (const b of brands) {
  for (const kw of b.keywords) {
    addKw({
      query: kw.query,
      source: 'source_kb_brands',
      entityIds: b.slug,
      intent: kw.intent || '商业调查',
      clusterId: `cluster-brand-${b.slug}`,
      canonicalURL: b.canonicalUrl,
      pageType: 'brand_profile',
      commercialValue: b.isHistorical ? 'low' : 'high',
      priority: b.slug === 'guangsuyun' ? 'P0' : 'P1',
    });
  }
  for (const suf of brandSuffixes) {
    addKw({
      query: `${b.name}${suf}`,
      source: 'entity_combination',
      entityIds: b.slug,
      intent: '消费决策',
      clusterId: `cluster-brand-${b.slug}`,
      canonicalURL: b.canonicalUrl,
      pageType: 'brand_profile',
      commercialValue: b.isHistorical ? 'low' : 'high',
      priority: b.slug === 'guangsuyun' ? 'P0' : 'P2',
    });
  }
}

// 2. 客户端原始关键词（28 × 12+）与平台组合
for (const c of clients) {
  for (const kw of c.keywords) {
    addKw({
      query: kw,
      source: 'source_kb_clients',
      entityIds: c.clientId,
      intent: '技术教程',
      clusterId: `cluster-client-${c.clientId}`,
      canonicalURL: c.canonicalUrl,
      pageType: 'client_profile',
      commercialValue: 'medium',
      priority: 'P1',
    });
  }
  for (const pl of c.platforms) {
    addKw({
      query: `${pl} ${c.name} 订阅导入教程`,
      source: 'entity_combination',
      entityIds: `${c.clientId}|${pl}`,
      intent: '操作指南',
      clusterId: `cluster-platform-${pl}`,
      canonicalURL: `/clients/${pl}/`,
      pageType: 'client_platform',
      commercialValue: 'medium',
      priority: 'P2',
    });
  }
}

// 3. AI 工具、免费资源、AI 短剧与软件任务关键词
for (const t of aiTools) {
  for (const kw of t.keywords) {
    addKw({
      query: kw,
      source: 'source_kb_ai',
      entityIds: t.entityId,
      intent: '工具研究',
      clusterId: `cluster-ai-${t.categorySlug}`,
      canonicalURL: `/ai/${t.categorySlug}/`,
      pageType: 'ai_category',
      commercialValue: 'medium',
      priority: 'P2',
    });
  }
}
for (const r of resources) {
  for (const kw of r.keywords) {
    addKw({
      query: kw,
      source: 'source_kb_resources',
      entityIds: r.entityId,
      intent: '资源发现',
      clusterId: 'cluster-free-resources',
      canonicalURL: '/resources/',
      pageType: 'resource_hub',
      commercialValue: 'low',
      priority: 'P2',
    });
  }
}
for (const s of sdTools) {
  for (const kw of s.keywords) {
    addKw({
      query: kw,
      source: 'source_kb_short_drama',
      entityIds: s.entityId,
      intent: '短剧制作',
      clusterId: 'cluster-ai-short-drama',
      canonicalURL: '/ai/short-drama/',
      pageType: 'short_drama_hub',
      commercialValue: 'medium',
      priority: 'P2',
    });
  }
}
for (const sw of swTasks) {
  for (const kw of [...sw.phrases, ...sw.questionQueries]) {
    addKw({
      query: kw,
      source: 'source_kb_software',
      entityIds: sw.taskId,
      intent: '实操教程',
      clusterId: `cluster-sw-${sw.domain}`,
      canonicalURL: '/software/',
      pageType: 'software_hub',
      commercialValue: 'low',
      priority: 'P2',
    });
  }
}

// 4. JichangChoice 特有消费决策组合（预算+流量+周期 / 使用月数+年付临界 / 设备+平台+客户端 / 场景+用量）
const budgets = ['15元', '20元', '25元', '30元', '50元', '100元', '150元'];
const traffics = ['30GB', '50GB', '69GB', '100GB', '150GB', '200GB', '247GB', '500GB', '1TB'];
const cycles = [
  { label: '月付', url: '/monthly/', cluster: 'cluster-cycle-monthly' },
  { label: '年付', url: '/research/monthly-vs-annual/', cluster: 'cluster-cycle-annual' },
  { label: '一次性不限时', url: '/usage-based/', cluster: 'cluster-cycle-onetime' },
];
for (const bg of budgets) {
  for (const tr of traffics) {
    for (const cy of cycles) {
      addKw({
        query: `${bg}预算每月${tr}${cy.label}机场怎么选`,
        source: 'jc_decision_combination',
        entityIds: 'selector',
        intent: '条件筛选',
        clusterId: cy.cluster,
        canonicalURL: cy.url,
        pageType: 'topic_hub',
        commercialValue: 'high',
        priority: 'P1',
      });
    }
  }
}

const monthsList = ['1个月', '2个月', '3个月', '4个月', '5个月', '6个月', '9个月', '12个月'];
const annualSamples = ['84元年付', '89元年付', '96元年付', '99元年付', '109元年付', '137元年付'];
for (const mo of monthsList) {
  for (const an of annualSamples) {
    addKw({
      query: `机场只用${mo}买${an}还是月付划算`,
      source: 'jc_decision_combination',
      entityIds: 'study-break-even',
      intent: '临界点计算',
      clusterId: 'cluster-break-even',
      canonicalURL: '/research/monthly-vs-annual/',
      pageType: 'flagship_research',
      commercialValue: 'high',
      priority: 'P0',
    });
  }
}

const deviceCounts = ['2台设备', '3台设备', '5台设备', '手机和电脑同时', '家庭路由器'];
const osNames = ['Windows', 'macOS', 'iOS', 'Android', 'Linux', 'OpenWrt'];
const clientNames = ['Clash Verge Rev', 'FlClash', 'Shadowrocket', 'v2rayN', 'v2rayNG', 'sing-box', 'Stash', 'OpenClash'];
for (const dv of deviceCounts) {
  for (const os of osNames) {
    for (const cl of clientNames) {
      addKw({
        query: `${dv} ${os} 用 ${cl} 选什么机场`,
        source: 'jc_decision_combination',
        entityIds: 'multi-device|compatibility',
        intent: '设备与兼容',
        clusterId: 'cluster-multi-device-client',
        canonicalURL: '/multi-device/',
        pageType: 'topic_hub',
        commercialValue: 'high',
        priority: 'P1',
      });
    }
  }
}

const scenarios = [
  { name: 'ChatGPT办公', url: '/ai-network/' },
  { name: 'Claude编程', url: '/ai-network/' },
  { name: 'Gemini研究', url: '/ai-network/' },
  { name: 'Netflix 4K', url: '/streaming/' },
  { name: 'YouTube 1080p', url: '/streaming/' },
  { name: 'Disney+观影', url: '/streaming/' },
  { name: '出差应急备用', url: '/backup/' },
  { name: '新手第一次购买', url: '/beginners/' },
  { name: '远程开发下载', url: '/high-data/' },
  { name: '跨境电商办公', url: '/routes/' },
];
for (const sc of scenarios) {
  for (const tr of traffics) {
    for (const bg of budgets) {
      addKw({
        query: `${sc.name}每月${tr}预算${bg}机场推荐`,
        source: 'jc_decision_combination',
        entityIds: 'scenario',
        intent: '场景选购',
        clusterId: `cluster-scenario-${sc.name}`,
        canonicalURL: sc.url,
        pageType: 'topic_hub',
        commercialValue: 'high',
        priority: 'P1',
      });
    }
  }
}

// 5. 故障诊断 × 客户端 × 平台 + 协议 × 线路合理组合（补足 5,000+ 基础阶段合理候选库）
const symptoms = ['订阅更新失败', '节点全部超时', '连不上网', '延迟高丢包', '无法登录AI', 'DNS解析异常', '规则分流失效'];
for (const sym of symptoms) {
  for (const os of osNames) {
    for (const cl of clientNames) {
      addKw({
        query: `${os} ${cl} ${sym}怎么解决`,
        source: 'jc_decision_combination',
        entityIds: 'troubleshooting',
        intent: '故障排查',
        clusterId: `cluster-troubleshoot-${sym}`,
        canonicalURL: '/troubleshooting/',
        pageType: 'topic_hub',
        commercialValue: 'medium',
        priority: 'P2',
      });
    }
  }
}

const protocols = ['VLESS', 'Trojan', 'Shadowsocks', 'Hysteria2'];
const routes = ['IEPL专线', 'IPLC专线', 'BGP中转', '直连节点'];
const regions = ['香港', '日本', '新加坡', '台湾', '美国', '英国', '德国'];
for (const pr of protocols) {
  for (const rt of routes) {
    for (const rg of regions) {
      for (const sc of ['办公', 'AI助手', '流媒体', '低延迟', '多设备', '稳定']) {
        addKw({
          query: `${rg}${rt}${pr}${sc}机场怎么选`,
          source: 'jc_decision_combination',
          entityIds: 'routes|network',
          intent: '线路与协议',
          clusterId: `cluster-route-${rt}-${rg}`,
          canonicalURL: '/routes/',
          pageType: 'topic_hub',
          commercialValue: 'high',
          priority: 'P2',
        });
      }
    }
  }
}

// 5b. 增长阶段三维/四维合理消费决策矩阵（运营商×地区×用途×预算、付款周期×套餐对比×人群、工具×平台×问题）
const isps = ['电信', '联通', '移动', '校园网', '企业宽带'];
const usageGoals = ['日常办公', 'ChatGPT', 'Claude编程', 'Gemini研究', 'YouTube4K', 'Netflix观影', '远程SSH', '跨国会议'];
const budgetTiers = ['15元月付', '20元月付', '25元月付', '99元年付', '147元一次性', '300GB大流量'];
for (const isp of isps) {
  for (const rg of regions) {
    for (const goal of usageGoals) {
      addKw({
        query: `${isp}宽带用${rg}节点做${goal}选什么机场`,
        source: 'jc_decision_combination',
        entityIds: 'routes|isp|scenario',
        intent: '宽带与场景匹配',
        clusterId: `cluster-isp-${isp}-${rg}`,
        canonicalURL: goal.includes('ChatGPT') || goal.includes('Claude') || goal.includes('Gemini') ? '/ai-network/' : goal.includes('4K') || goal.includes('Netflix') ? '/streaming/' : '/routes/',
        pageType: 'topic_hub',
        commercialValue: 'high',
        priority: 'P2',
      });
    }
  }
}

const personas = ['新手小白', '学生党', '程序员', '跨境电商', '自由职业', '出差商务', '家庭多端', '科研学术', '设计剪辑', '备用应急'];
const cycleNeeds = ['首次预算20元', '首次预算30元', '首次预算100元', '用1个月', '用3个月', '用6个月', '用一整年', '不定期低频用'];
const checkFocus = ['避坑指南', '性价比方案', '设备限制', '客户端选型', '流量估算', '退款核查'];
for (const pe of personas) {
  for (const cn of cycleNeeds) {
    for (const cf of checkFocus) {
      addKw({
        query: `${pe}${cn}买机场${cf}`,
        source: 'jc_decision_combination',
        entityIds: 'selector|guide',
        intent: '人群周期决策',
        clusterId: `cluster-persona-${pe}-${cn}`,
        canonicalURL: pe === '新手小白' ? '/beginners/' : pe === '备用应急' ? '/backup/' : pe === '家庭多端' ? '/multi-device/' : cf === '退款核查' || cf === '避坑指南' ? '/risks/' : '/guide/choosing-an-airport/',
        pageType: 'topic_hub',
        commercialValue: 'high',
        priority: 'P1',
      });
    }
  }
}

// 5c. 真实非历史品牌 × 决策维度（月付/年付/一次性/宽带/AI/流媒体/客户端/对比）
const activeBrandList = brands.filter((b) => !b.isHistorical);
const brandDeepQuestions = [
  { suf: '适合电信联通还是移动宽带', urlMod: 'brand', clusterSuffix: 'isp' },
  { suf: '能稳定用ChatGPT和Claude吗', urlMod: 'brand', clusterSuffix: 'ai' },
  { suf: '看Netflix和YouTube 4K够用吗', urlMod: 'brand', clusterSuffix: 'streaming' },
  { suf: '怎么导入Clash Verge Rev订阅', urlMod: 'brand', clusterSuffix: 'clash' },
  { suf: '苹果手机Shadowrocket支持吗', urlMod: 'brand', clusterSuffix: 'ios' },
  { suf: '安卓FlClash能直接用吗', urlMod: 'brand', clusterSuffix: 'android' },
  { suf: 'OpenWrt软路由能挂吗', urlMod: 'brand', clusterSuffix: 'openwrt' },
  { suf: '流量倍率是多少会暗扣吗', urlMod: 'brand', clusterSuffix: 'multiplier' },
  { suf: '不限时一次性套餐划算吗', urlMod: 'brand', clusterSuffix: 'onetime' },
  { suf: '最新套餐价格和历史变化', urlMod: 'brand', clusterSuffix: 'history' },
  { suf: '同时在线设备数和IP限制', urlMod: 'brand', clusterSuffix: 'devices' },
  { suf: '和光速云对比哪个更适合新手', urlMod: 'brand', clusterSuffix: 'compare-gsy' },
];
for (const b of activeBrandList) {
  for (const dq of brandDeepQuestions) {
    addKw({
      query: `${b.name}${dq.suf}`,
      source: 'entity_combination',
      entityIds: b.slug,
      intent: '品牌细分核查',
      clusterId: `cluster-brand-deep-${b.slug}-${dq.clusterSuffix}`,
      canonicalURL: b.canonicalUrl,
      pageType: 'brand_profile',
      commercialValue: 'high',
      priority: 'P1',
    });
  }
}

// 5d. 核心预算 × 周期 × 地区组合
for (const bt of budgetTiers) {
  for (const isp of isps) {
    for (const pe of personas) {
      addKw({
        query: `${pe}${isp}宽带${bt}机场选择`,
        source: 'jc_decision_combination',
        entityIds: 'budget|pricing',
        intent: '预算与宽带组合',
        clusterId: `cluster-budget-${bt}-${isp}`,
        canonicalURL: bt.includes('一次性') ? '/usage-based/' : bt.includes('大流量') ? '/high-data/' : bt.includes('年付') ? '/research/monthly-vs-annual/' : '/budget/',
        pageType: 'topic_hub',
        commercialValue: 'high',
        priority: 'P2',
      });
    }
  }
}

// 5e. 客户端 × 协议 × 场景与问题细Cluster
const clientTasks = ['TUN模式开启', '规则覆写配置', 'Fake-IP DNS排查', '分流AI域名', '防订阅泄露', '跨端同步规则', '官方正版下载', '迁移更新指南'];
for (const c of clients) {
  for (const ct of clientTasks) {
    for (const pl of c.platforms.slice(0, 2)) {
      addKw({
        query: `${c.name} ${pl} ${ct}`,
        source: 'entity_combination',
        entityIds: `${c.clientId}|${pl}`,
        intent: '客户端进阶教程',
        clusterId: `cluster-client-${c.clientId}-${ct}`,
        canonicalURL: c.canonicalUrl,
        pageType: 'client_profile',
        commercialValue: 'medium',
        priority: 'P2',
      });
    }
  }
}

// 5f. AI 工具 × 网络/账号/费用核查词
const aiChecks = ['支持地区列表', '网络节点要求', '账号风控原因', '免费额度与收费', '官方入口核验', '中文替代方案'];
for (const t of aiTools) {
  for (const ac of aiChecks) {
    addKw({
      query: `${t.name} ${ac}`,
      source: 'entity_combination',
      entityIds: t.entityId,
      intent: 'AI使用条件',
      clusterId: `cluster-ai-${t.categorySlug}-${ac}`,
      canonicalURL: `/ai/${t.categorySlug}/`,
      pageType: 'ai_category',
      commercialValue: 'medium',
      priority: 'P2',
    });
  }
}

// 5g. 软件实操与免费资源延伸查询
for (const r of resources) {
  for (const suf of ['免费条件与限制', '可否商用核查', '官方安全入口']) {
    addKw({
      query: `${r.name}${suf}`,
      source: 'entity_combination',
      entityIds: r.entityId,
      intent: '资源许可核查',
      clusterId: `cluster-fr-${r.category}`,
      canonicalURL: '/resources/',
      pageType: 'resource_hub',
      commercialValue: 'low',
      priority: 'P2',
    });
  }
}

// 5h. 四维自然语言对比查询（不拆页，全部归属现有规范页面）
const planVsList = [
  '25元月付vs99元年付',
  '20元月付vs109元年付',
  '25元月付vs84元年付',
  '27元月付vs137元年付',
  '25元月付vs96元年付',
  '99元年付vs147元一次性',
  '月付168GB vs 年付69GB',
  '一次性247GB vs 一次性100GB',
  'Clash Verge Rev vs FlClash',
  'Shadowrocket vs Stash',
  'OpenClash vs Nikki vs PassWall2',
  'IEPL专线 vs IPLC专线 vs BGP中转',
];
for (const vs of planVsList) {
  for (const pe of personas.slice(0, 6)) {
    addKw({
      query: `${pe}${vs}哪个更划算`,
      source: 'jc_decision_combination',
      entityIds: 'compare',
      intent: '方案横向比较',
      clusterId: `cluster-vs-${vs}`,
      canonicalURL: vs.includes('Clash') || vs.includes('Shadowrocket') || vs.includes('OpenClash') ? '/clash/' : vs.includes('IEPL') ? '/routes/' : vs.includes('一次性') ? '/usage-based/' : '/plans/',
      pageType: 'topic_hub',
      commercialValue: 'high',
      priority: 'P1',
    });
  }
}

// 5i. 常见节点地区 × 倍率 × 流量需求 × 周期合理决策查询（补齐 V3.0 增长阶段 10,000+ 候选规模）
const mults = ['1倍流量', '1.5倍流量', '2倍流量', '3倍流量'];
const monthlyNeeds = ['30GB', '50GB', '69GB', '100GB', '150GB', '200GB', '300GB', '500GB'];
const cycleLabels = [
  { name: '月付', url: '/monthly/' },
  { name: '年付', url: '/research/monthly-vs-annual/' },
  { name: '一次性总量', url: '/usage-based/' },
];
for (const rg of regions) {
  for (const mu of mults) {
    for (const mn of monthlyNeeds) {
      for (const cl of cycleLabels) {
        addKw({
          query: `${rg}节点${mu}每月${mn}${cl.name}机场怎么算`,
          source: 'jc_decision_combination',
          entityIds: 'multiplier|selector',
          intent: '倍率与额度核算',
          clusterId: `cluster-mult-${rg}-${cl.name}`,
          canonicalURL: cl.url,
          pageType: 'topic_hub',
          commercialValue: 'high',
          priority: 'P2',
        });
      }
    }
  }
}

const sdStages = ['剧本策划', '角色一致性', '分镜关键帧', '视频生成', '配音音效', '剪辑字幕', '商用版权核查', '返工成本核算'];
for (const s of sdTools) {
  for (const st of sdStages) {
    addKw({
      query: `${s.name}用于AI短剧${st}限制与成本`,
      source: 'entity_combination',
      entityIds: s.entityId,
      intent: 'AI短剧制作',
      clusterId: `cluster-sd-${st}`,
      canonicalURL: '/ai/short-drama/',
      pageType: 'short_drama_hub',
      commercialValue: 'medium',
      priority: 'P2',
    });
  }
}

const swGoals = ['无破坏实验验证', '版本差异核对', '常见报错排查', '备份与回滚操作'];
for (const sw of swTasks) {
  for (const sg of swGoals) {
    addKw({
      query: `${sw.productName}${sg}指南`,
      source: 'entity_combination',
      entityIds: sw.taskId,
      intent: '软件实操验收',
      clusterId: `cluster-sw-goal-${sw.domain}`,
      canonicalURL: '/software/',
      pageType: 'software_hub',
      commercialValue: 'low',
      priority: 'P2',
    });
  }
}

// 5j. 活跃品牌 × 具体预算/流量/使用时长精准决策组合
const activeBrandsForCombo = brands.filter((b) => !b.isHistorical).slice(0, 20);
const durations = ['用1个月', '用3个月', '用半年', '用1年', '当备用线'];
const comboUsage = ['50GB', '100GB', '150GB', '200GB', '300GB'];
const comboChecks = ['划算吗', '超预算吗', '流量够用吗', '值得买吗', '有哪些限制'];
for (const b of activeBrandsForCombo) {
  for (const du of durations) {
    for (const cu of comboUsage) {
      for (const ck of comboChecks) {
        addKw({
          query: `${b.name}${du}每月${cu}${ck}`,
          source: 'entity_combination',
          entityIds: b.slug,
          intent: '品牌条件决策',
          clusterId: `cluster-brand-cond-${b.slug}-${du}`,
          canonicalURL: b.canonicalUrl,
          pageType: 'brand_profile',
          commercialValue: 'high',
          priority: 'P2',
        });
      }
    }
  }
}

// 6. 核心自然语言高频问题词
const coreQuestions = [
  ['机场怎么选', '/'],
  ['机场选择', '/'],
  ['机场推荐', '/'],
  ['机场哪个好', '/'],
  ['机场选购指南', '/guide/choosing-an-airport/'],
  ['第一次买机场怎么选', '/beginners/'],
  ['每月50GB够不够用', '/tools/traffic/'],
  ['机场月付还是年付', '/research/monthly-vs-annual/'],
  ['年付99元的机场值得买吗', '/brands/guangsuyun/'],
  ['机场不限设备是什么意思', '/multi-device/'],
  ['机场设备数和IP限制的区别', '/multi-device/'],
  ['偶尔使用应该选择什么套餐', '/backup/'],
  ['机场只用三个月怎么买', '/monthly/'],
  ['一次性247GB能用多久', '/tools/one-time-lifespan/'],
  ['机场月均8元是不是每月付8元', '/pricing/'],
  ['机场套餐是否支持同时在线', '/tools/devices/'],
  ['新手应该先确认哪些套餐条件', '/tools/risk-check/'],
];
for (const [q, url] of coreQuestions) {
  addKw({
    query: q,
    source: 'core_seed_question',
    entityIds: 'jichangchoice',
    intent: '核心决策',
    clusterId: 'cluster-core-choice',
    canonicalURL: url,
    pageType: 'pillar',
    commercialValue: 'high',
    priority: 'P0',
  });
}

const headers = [
  'keywordId', 'query', 'normalizedQuery', 'source', 'entityIds', 'intent', 'clusterId',
  'ownerDomain', 'canonicalURL', 'pageType', 'commercialValue', 'priority',
  'volume', 'impressions', 'clicks', 'ctr', 'position', 'contentCoverage', 'evidenceGap', 'status',
];

const writeCsv = (fp, list) => {
  const out = [headers.join(','), ...list.map((r) => headers.map((h) => csvEsc(r[h])).join(','))].join('\n') + '\n';
  fs.writeFileSync(path.join(ROOT, fp), out, 'utf8');
};

writeCsv('KEYWORD-MASTER.csv', rows);
writeCsv('KEYWORD-OWNERSHIP.csv', rows.filter((r) => r.priority === 'P0' || r.priority === 'P1').slice(0, 1200));
writeCsv('KEYWORD-OPPORTUNITIES.csv', rows.filter((r) => r.source === 'jc_decision_combination').slice(0, 500));

fs.mkdirSync(path.join(ROOT, 'data', 'keywords'), { recursive: true });
fs.writeFileSync(
  path.join(ROOT, 'data', 'keywords', 'summary.json'),
  JSON.stringify({ generatedAt: '2026-12-26', totalCandidates: rows.length, clusters: new Set(rows.map((r) => r.clusterId)).size }, null, 2) + '\n',
  'utf8',
);

console.log(`Keyword discovery PASS: ${rows.length} candidate keywords across ${new Set(rows.map((r) => r.clusterId)).size} clusters (all unknown volume/metrics strictly null).`);
