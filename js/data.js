/* ============================================
   灵涌 MindSpring - Mock 数据与本地存储
   ============================================ */

/**
 * 大赛演示模式开关
 * true  : 所有会员功能默认开放，跳过次数/容量校验
 * false : 商用模式，按会员等级限制功能
 */
const IS_COMPETITION_MODE = true;

const Store = {
  STORAGE_KEY: 'mindspring_data',

  /**
   * 初始 Mock 灵感数据
   */
  seedInspirations: [
    {
      id: 'ins_001',
      type: 'text',
      content: '关于产品定位的思考：灵感不应该被存放，而是被唤醒。产品是灵感的发酵罐，而非仓库。',
      mediaUrl: null,
      tags: ['#产品', '#定位'],
      maturityLevel: 3,
      createdAt: '2026-06-15T09:30:00Z',
      x: 60, y: 80,
    },
    {
      id: 'ins_002',
      type: 'text',
      content: '如果把每个用户的灵感比作种子，那 AI 不是浇水，而是阳光——指引方向，让灵感自己生长。',
      mediaUrl: null,
      tags: ['#AI', '#隐喻'],
      maturityLevel: 2,
      createdAt: '2026-06-18T14:20:00Z',
      x: 240, y: 140,
    },
    {
      id: 'ins_003',
      type: 'voice',
      content: '深夜的灵感总是带着情绪的温度，应该有个地方让它们安静地发酵。',
      mediaUrl: null,
      tags: ['#情绪', '#深夜'],
      maturityLevel: 2,
      createdAt: '2026-06-22T23:45:00Z',
      x: 100, y: 280,
    },
    {
      id: 'ins_004',
      type: 'text',
      content: '用户不愿意写长文章，但愿意说一句话。极简输入是关键，3秒开始记录。',
      mediaUrl: null,
      tags: ['#交互', '#极简'],
      maturityLevel: 3,
      createdAt: '2026-06-25T10:15:00Z',
      x: 280, y: 320,
    },
    {
      id: 'ins_005',
      type: 'text',
      content: '灵感之间的连接，比灵感本身更有价值。画布让连接可视化。',
      mediaUrl: null,
      tags: ['#连接', '#画布'],
      maturityLevel: 1,
      createdAt: '2026-06-28T16:00:00Z',
      x: 160, y: 440,
    },
    {
      id: 'ins_006',
      type: 'image',
      content: '温泉的水雾，让思绪有流动感。界面的温度应该像泡汤一样舒适。',
      mediaUrl: null,
      tags: ['#视觉', '#温度'],
      maturityLevel: 1,
      createdAt: '2026-06-30T08:00:00Z',
      x: 340, y: 480,
    },
    {
      id: 'ins_007',
      type: 'text',
      content: '想写一个关于城市孤独感的故事',
      mediaUrl: null,
      tags: ['#故事', '#孤独'],
      maturityLevel: 1,
      createdAt: '2026-06-30T09:10:00Z',
      x: 200, y: 200,
      isExample: true,
    },
    {
      id: 'ins_008',
      type: 'text',
      content: '咖啡店里听到的一段对话，适合做素材',
      mediaUrl: null,
      tags: ['#素材', '#观察'],
      maturityLevel: 1,
      createdAt: '2026-06-30T09:20:00Z',
      x: 380, y: 240,
      isExample: true,
    },
    {
      id: 'ins_009',
      type: 'text',
      content: '雨天 + 爵士乐 = 某个场景的氛围',
      mediaUrl: null,
      tags: ['#氛围', '#音乐'],
      maturityLevel: 1,
      createdAt: '2026-06-30T09:30:00Z',
      x: 120, y: 360,
      isExample: true,
    },
    {
      id: 'ins_010',
      type: 'text',
      content: '产品名可以试试用动词开头',
      mediaUrl: null,
      tags: ['#产品', '#命名'],
      maturityLevel: 2,
      createdAt: '2026-06-30T09:40:00Z',
      x: 300, y: 380,
      isExample: true,
    },
    {
      id: 'ins_011',
      type: 'text',
      content: '记下：今天看到的彩虹，像打翻的调色盘',
      mediaUrl: null,
      tags: ['#日常', '#色彩'],
      maturityLevel: 1,
      createdAt: '2026-06-30T09:50:00Z',
      x: 220, y: 520,
      isExample: true,
    },
  ],

  /**
   * 灵感盒子种子数据
   * feishuSync: { enabled, wikiId, docId, docUrl, docTitle, lastSyncAt, contentHash, paused }
   */
  seedBoxes: [
    {
      id: 'box_001',
      name: '产品思考',
      color: '#D4A373',
      description: '关于产品定位与体验的长期积累',
      inspirationIds: ['ins_001', 'ins_004'],
      createdAt: '2026-06-16T10:00:00Z',
      updatedAt: '2026-06-28T16:00:00Z',
      feishuSync: { enabled: false, wikiId: null, docId: null, docUrl: null, docTitle: null, lastSyncAt: null, contentHash: null, paused: false },
    },
    {
      id: 'box_002',
      name: 'AI 与创作',
      color: '#B8D4D9',
      description: 'AI 如何辅助创意与表达',
      inspirationIds: ['ins_002'],
      createdAt: '2026-06-19T11:00:00Z',
      updatedAt: '2026-06-22T23:45:00Z',
      feishuSync: { enabled: false, wikiId: null, docId: null, docUrl: null, docTitle: null, lastSyncAt: null, contentHash: null, paused: false },
    },
  ],

  /**
   * 飞书同步状态种子数据
   * syncStatus: null | { wikiId, docId, docUrl, syncedAt }
   */
  seedFeishuSync: {
    ins_001: { wikiId: 'wk_main', docId: 'doc_001', docUrl: 'https://feishu.example/doc/001', syncedAt: '2026-06-20T10:00:00Z' },
  },

  /**
   * 用户设置种子数据
   */
  seedUserSettings: {
    theme: 'dawn',
    fontSize: 'medium',
    memberPlan: 'free',
    feishuAuthorized: false,
    feishuTenant: null,
    dailyExtendCount: 0,
    dailyExtendDate: null,
    onboardingCompleted: false,
    guideShown: {},
    userInfo: {
      nickName: '灵感记录者',
      avatarUrl: null,
      phoneNumber: null,
      wxOpenId: null,
      wxNickName: null,
      wxAvatarUrl: null,
    },
  },

  /**
   * 会员订阅记录种子
   */
  seedSubscriptions: [],

  /**
   * 反馈记录种子
   */
  seedFeedbacks: [],

  /**
   * 初始关联数据
   */
  seedConnections: [
    { id: 'conn_001', sourceId: 'ins_001', targetId: 'ins_002', relationNote: '都关于灵感的本质', createdBy: 'user' },
    { id: 'conn_002', sourceId: 'ins_001', targetId: 'ins_004', relationNote: '定位决定交互', createdBy: 'AI' },
    { id: 'conn_003', sourceId: 'ins_003', targetId: 'ins_006', relationNote: '情绪与温度', createdBy: 'AI' },
  ],

  /**
   * AI 追问模板库
   */
  questionBank: {
    initial: [
      '这个灵感最吸引你的部分是什么？',
      '如果这个灵感变成现实，最先受益的是谁？',
      '你想到这个灵感时，心里是什么感觉？',
      '这个灵感解决了一个什么样的问题？',
    ],
    deepen: [
      '为什么这一点对你来说很重要？',
      '你觉得它和你之前的哪些想法有联系？',
      '如果不做这个，会发生什么？',
      '你能想象它的一个具体场景吗？',
      '有没有什么是阻碍它实现的？',
      '这个想法的边界在哪里？',
    ],
    conclude: [
      '谢谢你分享这些。我会把这些保存下来，让它在合适的时候再次被唤醒。',
      '今天的对话很有温度。让这个灵感先在这里静静发酵吧。',
      '你已经让它从模糊变得更清晰了。它会在这里等你下次回来。',
    ],
  },

  /**
   * 每日灵涌文案池
   */
  dailySparks: [
    { insId: 'ins_001', summary: '灵感不是被存放的，而是被唤醒的。' },
    { insId: 'ins_002', summary: 'AI 是阳光，让灵感自己生长。' },
    { insId: 'ins_003', summary: '深夜的灵感带着情绪的温度。' },
    { insId: 'ins_004', summary: '极简输入是抵达灵感的捷径。' },
    { insId: 'ins_005', summary: '连接，比孤立更有价值。' },
    { insId: 'ins_006', summary: '界面应该有温泉般的温度。' },
  ],

  /**
   * AI 延展模板库（模拟大模型输出）
   */
  extensionTemplates: {
    continue: (content) => [
      `顺着这个思路往下想——它真正打动人的地方，往往不在于"新"，而在于"真"。当用户第一次触碰到它时，那种"被理解"的瞬间，就是产品价值的锚点。\n\n进一步说，这种真实感的来源，是对细节的克制。每一个多余的按钮、每一句炫技的文案，都在稀释它。所以，减法不是策略，是态度。`,
      `如果把它放到更长的时间维度看，它今天的形态只是一个起点。真正有生命力的想法，会在使用中不断被改写、被推翻、被重新发现。\n\n而我们要做的，不是替它定型，而是给它一个可以呼吸的空间——让它能在与用户的对话中，慢慢长成自己该有的样子。`,
      `这背后其实藏着一个更深的判断：工具不该只是效率的放大器，更应是思考的陪伴者。当一个人愿意把模糊的念头交给它时，这份信任本身，就是产品要回应的核心命题。`,
    ],
    styles: {
      formal: (content) => `经分析研判，该观点的核心要义在于：以"唤醒"替代"存放"的产品定位，重构了用户与信息之间的交互范式。从战略层面来看，此举有助于提升用户黏性，降低决策成本，建议在后续迭代中系统化推进。`,
      humorous: (content) => `说人话就是——别把灵感当存款塞进银行，要当种子丢进土里。你浇水它就长，你不理它就……它也长，毕竟野草生命力强嘛。产品要做的事，就是别把土换成水泥。`,
      poetic: (content) => `灵感如晨雾，握紧了便散了，松开来反而润了掌心。它不愿被收进抽屉，只想被一阵风吹向该去的地方。我们造的不是容器，是风口。`,
      concise: (content) => `灵感要被唤醒，而非存放。产品是风口，不是仓库。`,
    },
    mindmap: (content) => ({
      title: content.length > 12 ? content.slice(0, 12) + '...' : content,
      children: [
        { title: '核心理念', children: [
          { title: '唤醒而非存放' },
          { title: '发酵罐思维' },
        ]},
        { title: '用户价值', children: [
          { title: '降低记录门槛' },
          { title: '提供思考陪伴' },
          { title: '建立灵感连接' },
        ]},
        { title: '落地路径', children: [
          { title: '3秒极速捕获' },
          { title: 'AI 苏格拉底追问' },
          { title: '可视化画布整理' },
        ]},
        { title: '风险与边界', children: [
          { title: '避免过度工具化' },
          { title: '保持轻量克制' },
        ]},
      ],
    }),
  },

  /**
   * 会员权益配置
   */
  memberPlans: {
    free:   { name: '免费', cards: 100, boxes: 3,  aiAssociate: '3次/天',  aiIncubate: '1次/天', aiExtend: '3次/天',  canvas: '基础',     feishu: '—',     themes: '默认',     export: 'TXT' },
    spring: { name: '泉眼', cards: '∞',  boxes: 10, aiAssociate: '无限',    aiIncubate: '5次/天', aiExtend: '20次/天', canvas: '大画布',   feishu: '3个',   themes: '5款',     export: 'MD+图片', price: 19 },
    flow:   { name: '涌流', cards: '∞',  boxes: '∞', aiAssociate: '无限',   aiIncubate: '无限',   aiExtend: '无限',   canvas: '无限画布', feishu: '无限',  themes: '全部',     export: '全部+API', price: 39 },
  },

  /**
   * 主题配置
   */
  themes: {
    dawn:    { name: '晨曦微光', emoji: '🌅', primary: '#D8A56E', primaryLight: '#EFD0A6', bg: '#FAF7F4', bgWarm: '#FFF8F0', text: '#2C2A28', mist: '#E0E5EC' },
    ocean:   { name: '深海静谧', emoji: '🌊', primary: '#5B8FB9', primaryLight: '#A4C4D9', bg: '#F0F4F8', bgWarm: '#E8F1F7', text: '#1E2A38', mist: '#D6E0EA' },
    forest:  { name: '森林氧吧', emoji: '🌿', primary: '#7A9B76', primaryLight: '#B5CDB0', bg: '#F5F7F2', bgWarm: '#EFF3EA', text: '#2A3328', mist: '#DDE6D8' },
    night:   { name: '暗夜星辰', emoji: '🌙', primary: '#D4A373', primaryLight: '#E8C9A8', bg: '#1A1A2E', bgWarm: '#25253D', text: '#FAF7F4', mist: '#3A3A52' },
    autumn:  { name: '秋日私语', emoji: '🍂', primary: '#B86347', primaryLight: '#D89B85', bg: '#FBF5F0', bgWarm: '#FBEDE3', text: '#3A2A20', mist: '#E8DDD2' },
  },

  /**
   * FAQ 数据
   */
  faqs: [
    { q: '如何快速记录灵感？', a: '在首页点击"闪电卡"入口，键盘会自动弹出，3秒即可开始记录。支持文字、语音（长按麦克风进入悄悄话模式）、拍照三种方式。' },
    { q: 'AI联想和AI孵化的区别？', a: 'AI联想是系统自动为你找到内容相关的其他灵感，出现在详情页底部；AI孵化则是主动触发的苏格拉底式追问对话，通过3-5轮问答帮你深度挖掘灵感内涵。' },
    { q: '灵感盒子和灵感画布怎么配合使用？', a: '灵感画布的"灵感池"是临时的视觉圈选，用于当前思考；灵感盒子是持久化归档，适合长期知识体系搭建。建议先用画布探索连接，成熟后存入盒子归档。' },
    { q: '如何连接飞书知识库？', a: '在灵感详情页点击飞书图标，首次使用需授权飞书账号。授权后可选择目标知识库，AI会先评估灵感完整度，通过后自动创建结构化文档。此功能为会员权益。' },
    { q: '数据安全与隐私说明', a: '所有灵感数据默认保存在本地，不上传服务器。启用云同步后数据加密传输。我们不会在未经许可情况下访问或分析你的灵感内容。' },
  ],

  /**
   * 更新日志
   */
  changelog: [
    { version: '1.2.0', date: '2026-07-01', notes: ['新增灵感盒子归档系统', '新增AI激发延展功能', '新增飞书知识库集成', '新增主题与外观切换', '新增会员中心'] },
    { version: '1.0.0', date: '2026-06-15', notes: ['闪电卡极速记录', '灵感画布可视化整理', 'AI孵化器深度对话', '每日灵涌回顾'] },
  ],

  /**
   * 内存存储备份（当 localStorage 不可用时使用）
   */
  memoryStore: null,

  /**
   * 加载数据
   */
  load() {
    try {
      const saved = localStorage.getItem(this.STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        // 兼容旧数据：补全新集合
        if (!parsed.boxes) parsed.boxes = [...this.seedBoxes];
        // 补全 boxes 的 feishuSync 字段（向后兼容）
        parsed.boxes.forEach(b => {
          if (!b.feishuSync) {
            b.feishuSync = { enabled: false, wikiId: null, docId: null, docUrl: null, docTitle: null, lastSyncAt: null, contentHash: null, paused: false };
          }
        });
        if (!parsed.feishuSync) parsed.feishuSync = { ...this.seedFeishuSync };
        if (!parsed.userSettings) parsed.userSettings = { ...this.seedUserSettings };
        // 兼容旧数据：补全新增的用户设置字段
        if (parsed.userSettings.onboardingCompleted === undefined) {
          parsed.userSettings.onboardingCompleted = false;
        }
        if (!parsed.userSettings.guideShown) parsed.userSettings.guideShown = {};
        // 补全 userInfo 字段
        if (!parsed.userSettings.userInfo) {
          parsed.userSettings.userInfo = { ...this.seedUserSettings.userInfo };
        }
        // 兼容旧数据：inspirations 中缺少 isExample 字段视为非示例，不影响已有数据
        if (Array.isArray(parsed.inspirations)) {
          parsed.inspirations.forEach(i => {
            if (i.isExample === undefined) i.isExample = false;
          });
        }
        if (!parsed.subscriptions) parsed.subscriptions = [...this.seedSubscriptions];
        if (!parsed.feedbacks) parsed.feedbacks = [...this.seedFeedbacks];
        return parsed;
      }
    } catch (e) {
      console.warn('localStorage 不可用，使用内存存储');
    }
    if (this.memoryStore) return this.memoryStore;
    return {
      inspirations: [...this.seedInspirations],
      connections: [...this.seedConnections],
      aiSessions: [],
      boxes: [...this.seedBoxes],
      feishuSync: { ...this.seedFeishuSync },
      userSettings: { ...this.seedUserSettings },
      subscriptions: [...this.seedSubscriptions],
      feedbacks: [...this.seedFeedbacks],
    };
  },

  /**
   * 保存数据
   */
  save(data) {
    this.memoryStore = data;
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(data));
    } catch (e) {
      console.warn('localStorage 不可用，数据仅保存在内存中');
    }
  },

  /**
   * 重置数据
   */
  reset() {
    this.memoryStore = null;
    try {
      localStorage.removeItem(this.STORAGE_KEY);
    } catch (e) {}
    return this.load();
  },
};

// 全局数据状态
const state = {
  data: Store.load(),
  currentInspirationId: null,
  currentSession: null,
  currentBoxId: null,

  /**
   * 保存当前数据
   */
  save() {
    Store.save(this.data);
  },

  /**
   * 获取当前会员计划（大赛模式下视为涌流会员）
   */
  getPlan() {
    if (typeof IS_COMPETITION_MODE !== 'undefined' && IS_COMPETITION_MODE) return 'flow';
    return this.data.userSettings.memberPlan || 'free';
  },

  /**
   * 检查并消耗 AI 延展次数（返回 true 表示可用）
   * 大赛模式下跳过校验
   */
  consumeExtendQuota() {
    if (typeof IS_COMPETITION_MODE !== 'undefined' && IS_COMPETITION_MODE) return true;
    const today = new Date().toDateString();
    const s = this.data.userSettings;
    if (s.dailyExtendDate !== today) {
      s.dailyExtendDate = today;
      s.dailyExtendCount = 0;
    }
    const plan = Store.memberPlans[this.getPlan()];
    const limit = plan.aiExtend === '无限' ? Infinity : parseInt(plan.aiExtend) || 3;
    if (s.dailyExtendCount >= limit) return false;
    s.dailyExtendCount++;
    this.save();
    return true;
  },

  /**
   * 获取今日剩余延展次数
   * 大赛模式下返回无限
   */
  getExtendRemaining() {
    if (typeof IS_COMPETITION_MODE !== 'undefined' && IS_COMPETITION_MODE) return '∞';
    const today = new Date().toDateString();
    const s = this.data.userSettings;
    if (s.dailyExtendDate !== today) {
      s.dailyExtendDate = today;
      s.dailyExtendCount = 0;
    }
    const plan = Store.memberPlans[this.getPlan()];
    const limit = plan.aiExtend === '无限' ? Infinity : parseInt(plan.aiExtend) || 3;
    return limit === Infinity ? '∞' : Math.max(0, limit - s.dailyExtendCount);
  },

  /* ----- 灵感级飞书同步状态（已废弃，保留注释以备未来需要） -----
   * 当前实现改为盒子级同步（Box.feishuSync），灵感级同步暂未启用。
   * 如需恢复，解开下方注释即可。
   *
  getSyncStatus(insId) {
    return this.data.feishuSync[insId] || null;
  },

  setSyncStatus(insId, status) {
    if (status) {
      this.data.feishuSync[insId] = status;
    } else {
      delete this.data.feishuSync[insId];
    }
    this.save();
  },
  */
};
