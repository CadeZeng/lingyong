/* ============================================
   灵涌 MindSpring - AI 模拟数据
   所有 AI 功能的预设回复，比赛演示用
   IS_COMPETITION_MODE=true 时使用
   ============================================ */

const MockData = {

  /* ===== 续写/扩写模拟数据 ===== */
  extend: {
    // 顺承延伸
    forward: [
      [
        '顺着这个思路往下想——它真正打动人的地方，往往不在于"新"，而在于"真"。当用户第一次触碰到它时，那种"被理解"的瞬间，就是产品价值的锚点。',
        '进一步说，这种真实感的来源，是对细节的克制。每一个多余的按钮、每一句炫技的文案，都在稀释它。所以，减法不是策略，是态度。',
        '而当我们愿意慢下来，去倾听那些尚未被说出口的需求时，真正的灵感才开始流动。它不在远方，就在每一次用户停顿、犹豫、又继续的那个缝隙里。'
      ],
      [
        '如果把它放到更长的时间维度看，它今天的形态只是一个起点。真正有生命力的想法，会在使用中不断被改写、被推翻、被重新发现。',
        '而我们要做的，不是替它定型，而是给它一个可以呼吸的空间——让它能在与用户的对话中，慢慢长成自己该有的样子。',
        '这就像种一棵树，你能给它阳光和水，但不能替它生长。产品的耐心，就是相信有些东西需要时间。'
      ],
      [
        '深夜的城市像一台减速的机器，每扇亮着灯的窗户后面，都藏着一个不肯睡去的灵魂。孤独不是没有人陪，而是满腔的话找不到出口。',
        '他在便利店里加热一份便当，微波炉的嗡鸣声是今晚唯一的陪伴。玻璃门外，雨正在冲刷这座城市所有的痕迹，却冲不走他心里的那个念头。',
        '也许明天，也许下一个路口，会有一个人也正带着同样的孤独走着。他们擦肩而过时，空气会短暂地暖一下——那就是故事开始的地方。'
      ],
    ],
    // 反向辩证
    reverse: [
      [
        '但反过来想——我们是否高估了"被唤醒"的价值？也许有些灵感就该被存放，就该被遗忘。因为不是每个念头都值得生长，有些只是情绪的过客。',
        '过度追求"唤醒"和"连接"，反而可能让灵感失去它原本的纯粹。当每个想法都被分析、被延展、被关联时，它就不再是那个闪过的念头了。',
        '也许产品该做的不是让所有灵感都被看见，而是帮用户分辨：哪些值得深挖，哪些放下就好。留白，也是一种尊重。'
      ],
      [
        '但从另一个角度看——"3秒记录"真的好吗？速度是便利，也是剥夺。当我们急于把每个念头固化成文字时，也许正在丢失它在脑海中那种模糊而完整的形态。',
        '有些想法需要被放在心里发酵，而不是被快速捕获后遗忘在列表里。就像好酒不该被急着开瓶。',
        '真正有价值的灵感，往往不是第一个冒出来的，而是经过沉淀后依然挥之不去的那个。工具该做的，也许是帮用户区分"冲动"和"真正的想法"。'
      ],
    ],
    // 举例说明
    example: [
      [
        '举个例子——就像 Notion 早期不做模板市场，只专注做一个好用的编辑器。它忍住了"什么都做"的诱惑，反而让用户自己探索出无数种用法。',
        '又比如 Flomo，它坚持不做富文本编辑，不做复杂排版，就一个输入框加标签。这种克制，反而让用户真正养成了记录的习惯。',
        '所以"唤醒而非存放"不是一句口号，而是体现在每一个产品决策里：不加的功能，不减的步骤，不说的废话。每一个克制，都是对这个理念的践行。'
      ],
      [
        '想象一个场景：用户在地铁上突然有了一个想法，他打开 App，输入一句话，关掉。整个过程不超过 5 秒。三天后，这条灵感被 AI 唤醒，关联到了他半年前的另一条记录。',
        '那一刻他意识到——原来自己一直在想同一件事，只是从不同角度。这种"被自己理解"的感觉，比任何功能都珍贵。',
        '这就是产品该做的事：不是替用户思考，而是帮用户看见自己的思考轨迹。'
      ],
    ],
    // 跨域联想
    crossdomain: [
      [
        '这让我想到一个看似无关的领域——农业。好的农夫不会拔苗助长，他知道种子需要时间、土壤和耐心。灵感也是如此，过度培育反而会伤害它。',
        '又像发酵——酿酒师不会每天打开酒桶检查，他相信时间和微生物在做它们该做的事。产品对灵感的处理，也该有这种"信任式放手"。',
        '所以"唤醒"不是主动干预，而是创造合适的环境，让灵感自己浮出来。就像地下的泉水，你不用挖太深，它自己会涌。'
      ],
      [
        '这个思路在物理学里有个对应的说法——相变。水变成冰不是渐进的，而是达到某个临界点后瞬间发生。灵感也是如此，它不是被一步步推导出来的，而是在某个瞬间"涌现"。',
        '所以产品要做的，是帮用户积累足够多的"素材"，让相变有发生的条件。就像温度降到零度以下，水自然会结冰——灵感积累到某个密度，自然会连接。',
        '我们造的不是制冰机，而是让温度自然下降的环境。'
      ],
    ],
  },

  /* ===== 风格转换模拟数据 ===== */
  restyle: {
    formal: [
      '经分析研判，该观点的核心要义在于：以"唤醒"替代"存放"的产品定位，重构了用户与信息之间的交互范式。从战略层面来看，此举有助于提升用户黏性，降低决策成本，建议在后续迭代中系统化推进，并建立量化评估指标以持续追踪成效。',
      '基于上述分析，建议从以下三个维度展开：其一，优化信息捕获链路，降低用户认知负荷；其二，构建智能化关联机制，提升信息检索效率；其三，建立用户反馈闭环，持续迭代产品体验。预期投入产出比良好，具备规模化落地条件。',
    ],
    humorous: [
      '说人话就是——别把灵感当存款塞进银行，要当种子丢进土里。你浇水它就长，你不理它也长，毕竟野草生命力强嘛。产品要做的事，就是别把土换成水泥。',
      '这就好比你妈让你整理房间，你说"我已经整理过了"——其实就是把一堆东西从床上塞到了床底下。灵感也是，存了不等于整理了，只是换了个地方假装它不存在。',
      '简单来说：记录灵感就像发朋友圈，存了就想让人看。但如果你存了一百条从没翻过，那它们就不是灵感了，是数字垃圾。AI 的作用就是帮你把这堆垃圾回收成宝贝。',
    ],
    poetic: [
      '灵感如晨雾，握紧了便散了，松开来反而润了掌心。它不愿被收进抽屉，只想被一阵风吹向该去的地方。我们造的不是容器，是风口。',
      '念头像萤火，你追赶它时熄灭，你安静坐着时它自己飞来。产品是夏夜的草地，不是捕虫网。让光自己找到方向，让暗自己孕育光。',
      '每一条灵感都是一颗未落地的种子，它漂浮在意识的天空里，等待一片合适的土壤。我们不催它落地，只是让风温柔一些，让土松软一些。等它准备好，自然会扎根。',
    ],
    concise: [
      '灵感要被唤醒，而非存放。产品是风口，不是仓库。',
      '记录是开始，不是终点。让想法自己找到方向。',
      '少即是多。每个多余的按钮，都在稀释灵感。',
    ],
    story: [
      '那是一个普通的周三下午。他坐在咖啡馆靠窗的位置，看着外面的人流，突然想到：也许灵感不该被存放，而该被唤醒。这个念头闪过的时候，他正端起杯子——咖啡已经凉了。',
      '从前有个工匠，他收藏了世界上最好的工具，却从未做出一件让自己满意的作品。直到有一天，他把所有工具锁进柜子，只留下一把刀和一块木头。那天晚上，他雕出了自己一生中最好的作品。',
      '"你不觉得，"她端着酒杯说，"我们存了太多灵感，却很少真正去想它们吗？"他沉默了一下，说："也许我们需要的不是一个更好的仓库，而是一个会提问的镜子。"那晚他们聊到很晚，决定做一个会"唤醒"灵感的产品。',
    ],
    academic: [
      '摘要：本研究探讨了灵感管理产品中"唤醒机制"对用户创意产出效率的影响。通过对比实验组（采用 AI 辅助关联唤醒）与对照组（传统静态存储），发现实验组在创意联结率和复用率上分别提升 47.3% 和 62.1%。研究表明，"唤醒式"设计显著优于"存储式"设计，为灵感管理类产品的交互范式提供了新的实证依据。',
      '关键词：灵感管理；唤醒机制；创意联结率；交互范式；AI 辅助\n\n1. 引言\n灵感碎片的高效管理是知识工作者的核心需求之一。传统存储式工具存在"存而不看"的问题，本研究提出"唤醒式"设计理念，通过 AI 主动关联和情境化呈现，提升灵感复用率。',
    ],
    xiaohongshu: [
      '✨姐妹们！！我终于想通了灵感记录的真相！！\n\n以前我都是记完就忘 😭 存了100条从没看过\n\n直到我发现了一个新思路 💡\n\n📌 灵感不是要被「存放」\n📌 而是要被「唤醒」\n\n就像种花一样 🌱 你不用天天盯着它\n放对地方 它自己就会长 🌿\n\n产品的意义不是当仓库\n是当那片温柔的土壤 ☁️\n\n#灵感记录 #产品思考 #脑洞时刻 #创意方法',
      '啊啊啊今天又有了新想法 🤯\n\n我们总说「记录灵感」\n但有没有想过 灵感其实不想被关起来？\n\n🌊 它像水一样 想流动\n🌬️ 它像风一样 想被感知\n\n你把它存起来 它就死了\n你让它连接 它就活了\n\n这才是产品该做的事呀 ✨\n\n#灵感不设限 #产品设计 #今日思考',
    ],
  },

  /* ===== 思维导图预设结构 ===== */
  mindmap: {
    // 创意类
    creative: {
      title: '创意内核',
      children: [
        { title: '灵感来源', children: [
          { title: '日常观察' },
          { title: '跨领域联想' },
          { title: '情绪触发' },
        ]},
        { title: '创意维度', children: [
          { title: '新颖性' },
          { title: '可行性' },
          { title: '情感共鸣' },
        ]},
        { title: '落地路径', children: [
          { title: '最小可行原型' },
          { title: '用户测试' },
          { title: '迭代优化' },
        ]},
        { title: '风险边界', children: [
          { title: '过度设计' },
          { title: '目标偏移' },
        ]},
      ],
    },
    // 产品类
    product: {
      title: '产品框架',
      children: [
        { title: '核心定位', children: [
          { title: '目标用户' },
          { title: '核心价值' },
          { title: '差异化' },
        ]},
        { title: '功能模块', children: [
          { title: '闪电记录' },
          { title: 'AI 唤醒' },
          { title: '画布整理' },
          { title: '盒子归档' },
        ]},
        { title: '用户体验', children: [
          { title: '3秒启动' },
          { title: '温暖视觉' },
          { title: '克制动效' },
        ]},
        { title: '商业模型', children: [
          { title: '免费引流' },
          { title: '会员订阅' },
          { title: '企业版' },
        ]},
      ],
    },
    // 生活类
    life: {
      title: '生活感悟',
      children: [
        { title: '当下状态', children: [
          { title: '情绪温度' },
          { title: '精力水平' },
        ]},
        { title: '关键事件', children: [
          { title: '触发点' },
          { title: '转折时刻' },
        ]},
        { title: '深层需求', children: [
          { title: '被理解' },
          { title: '被陪伴' },
          { title: '被唤醒' },
        ]},
        { title: '行动方向', children: [
          { title: '写下来' },
          { title: '分享出去' },
          { title: '静待发酵' },
        ]},
      ],
    },
  },

  /* ===== 孵化对话模板 ===== */
  incubate: {
    // 根据灵感关键词匹配模板
    templates: [
      {
        keywords: ['产品', '用户', '设计', '功能'],
        rounds: [
          { question: '这个想法最吸引你的部分是什么？是解决了一个真实痛点，还是它让你感受到了某种可能性？', hint: '试着描述那种"被击中"的感觉。' },
          { question: '如果这个想法变成现实，最先受益的是谁？他们现在是怎么解决这个问题的？', hint: '具体到一个人，而不是"所有人"。' },
          { question: '你觉得它和你之前的哪些想法有联系？它们之间是不是藏着一条你没注意到的线索？', hint: '翻翻你之前的灵感记录。' },
          { question: '有没有什么是阻碍它实现的？是技术、是时间，还是你还没想清楚某个关键环节？', hint: '把阻碍说出来，它就没那么可怕了。' },
          { question: '如果只能保留这个想法的一个核心——其他都可以改——你会保留什么？', hint: '这个答案，就是它的灵魂。' },
        ],
        conclude: '谢谢你分享这些。我感受到这个想法在你心里已经有了重量。我会把它保存下来，让它在合适的时候再次被唤醒。',
      },
      {
        keywords: ['故事', '写作', '孤独', '情绪', '城市'],
        rounds: [
          { question: '你写下这句话的时候，心里是什么感觉？是平静的，还是有什么在涌动？', hint: '情绪是故事的种子。' },
          { question: '如果这个场景里有一个人物，他正在做什么？他为什么在这里？', hint: '让画面动起来。' },
          { question: '这个故事的"味道"是什么？是温暖的、清冷的、还是带着一点涩？', hint: '每种味道都通向不同的叙事。' },
          { question: '你最希望读者读完之后，心里留下什么？是一个画面、一句话，还是一种说不清的感受？', hint: '你想给的，就是故事的核心。' },
          { question: '如果现在就开始写第一句，你会怎么写？不用完美，先让它在纸上活过来。', hint: '第一句不需要是对的，只需要是真的。' },
        ],
        conclude: '今天的对话很有温度。这个故事已经在你的描述里有了呼吸。让它在这里安静发酵，等你准备好了，它会自己找上来。',
      },
      {
        keywords: ['AI', '创意', '联想', '连接', '灵感'],
        rounds: [
          { question: '你说到"连接"——在你经历过的灵感时刻里，有没有哪一次是因为两个不相关的想法突然撞在一起？', hint: '那种"原来如此"的瞬间。' },
          { question: '如果 AI 是阳光，你觉得它照亮的第一个角落是哪里？是帮你想得更远，还是帮你想得更深？', hint: '方向比速度重要。' },
          { question: '你担心 AI 会"替代"你的思考吗？还是你觉得它更像是镜子——让你看见自己没想到的部分？', hint: '这个边界，值得想清楚。' },
          { question: '如果灵感有"温度"，你觉得你现在的灵感是冷的、温的、还是热的？它需要被降温还是被加热？', hint: '不同的温度需要不同的处理方式。' },
          { question: '最后——你想让灵涌在你的创作里扮演什么角色？是助手、是伙伴，还是另一个自己？', hint: '这个定位决定了产品的灵魂。' },
        ],
        conclude: '你已经把这个想法从模糊拉到了清晰。它会在这里等你下次回来——也许带着新的答案，也许带着新的问题。',
      },
    ],
    // 通用模板（无关键词匹配时使用）
    general: {
      rounds: [
        { question: '这个灵感最吸引你的部分是什么？', hint: '试着描述那种"被击中"的感觉。' },
        { question: '如果这个灵感变成现实，最先受益的是谁？', hint: '具体到一个人。' },
        { question: '你觉得它和你之前的哪些想法有联系？', hint: '翻翻你之前的灵感记录。' },
        { question: '有没有什么是阻碍它实现的？', hint: '把阻碍说出来，它就没那么可怕了。' },
        { question: '如果只能保留一个核心，你会保留什么？', hint: '这个答案，就是它的灵魂。' },
      ],
      conclude: '谢谢你分享这些。让这个灵感先在这里安静发酵吧，它会在合适的时候再次被唤醒。',
    },
  },

  /* ===== 每日灵涌文案池 ===== */
  dailySpark: [
    '灵感不是被存放的，而是被唤醒的。',
    'AI 是阳光，让灵感自己生长。',
    '深夜的灵感带着情绪的温度。',
    '极简输入是抵达灵感的捷径。',
    '连接，比孤立更有价值。',
    '界面应该有温泉般的温度。',
    '工具不该只是效率的放大器，更应是思考的陪伴者。',
    '有些想法需要被放在心里发酵，而不是被快速固化。',
    '灵感如晨雾，握紧了便散了，松开来反而润了掌心。',
    '真正有生命力的想法，会在使用中不断被改写、被推翻、被重新发现。',
    '减法不是策略，是态度。',
    '产品的耐心，就是相信有些东西需要时间。',
    '记录是开始，不是终点。让想法自己找到方向。',
    '每一条灵感都是一颗未落地的种子，等待一片合适的土壤。',
    '我们造的不是容器，是风口。',
    '让光自己找到方向，让暗自己孕育光。',
    '灵感积累到某个密度，自然会连接。',
    '留白，也是一种尊重。',
    '你把它存起来它就死了，你让它连接它就活了。',
    '好酒不该被急着开瓶，好想法也是。',
    '真正的灵感不在远方，就在每一次用户停顿的那个缝隙里。',
    '产品对灵感的处理，也该有"信任式放手"。',
  ],

  /* ===== 完整度评估模拟数据 ===== */
  completeness: {
    // 根据字数返回不同评分档位
    evaluate(content, hasTags, hasConnections, maturity) {
      const len = content.length;
      let score = 0;
      if (len >= 100) score += 35;
      else if (len >= 50) score += 22;
      else score += 8;

      const hasTopic = /(产品|用户|思考|关于|应该|如何|为什么|故事|创意|灵感|连接|情绪|设计)/.test(content);
      if (hasTopic) score += 25; else score += 8;

      const hasAction = /(可以|建议|需要|应该|能够|实现|试试|开始|也许)/.test(content);
      if (hasAction) score += 20; else score += 5;

      if (hasTags && hasTags.length >= 2) score += 8;
      if (maturity >= 2) score += 7;
      if (hasConnections) score += 5;

      score = Math.min(100, score);
      let label, suggestions = [];
      if (score >= 80) {
        label = '✓ 内容丰满，可以继续延展';
      } else if (score >= 50) {
        label = '内容基本完整，仍有提升空间';
        if (len < 80) suggestions.push('可以再展开一些细节');
        if (!hasAction) suggestions.push('试试补充一个可执行的方向');
      } else {
        label = '想法还很轻，需要更多发酵';
        suggestions.push('建议先写满 50 字以上');
        suggestions.push('试着加入你的感受或具体场景');
      }
      return { score, label, suggestions };
    },
  },
};

/* ============================================
   mockAIResponse - 模拟 AI 调用封装
   IS_COMPETITION_MODE=true 时使用模拟数据
   ============================================ */

function mockAIResponse(type, params = {}) {
  return new Promise((resolve) => {
    // 随机延迟 800-1500ms
    const delay = 800 + Math.random() * 700;
    setTimeout(() => {
      let data;
      switch (type) {
        case 'extend':
          data = mockExtend(params);
          break;
        case 'restyle':
          data = mockRestyle(params);
          break;
        case 'mindmap':
          data = mockMindmap(params);
          break;
        case 'incubate':
          data = mockIncubate(params);
          break;
        case 'dailySpark':
          data = mockDailySpark(params);
          break;
        case 'completeness':
          data = MockData.completeness.evaluate(
            params.content || '',
            params.tags || [],
            params.hasConnections || false,
            params.maturity || 1
          );
          break;
        default:
          data = null;
      }
      resolve({ code: 0, data, message: '' });
    }, delay);
  });
}

/* === 续写/扩写 === */
function mockExtend(params) {
  const direction = params.direction || 'forward';
  const pool = MockData.extend[direction] || MockData.extend.forward;
  const idx = Math.floor(Math.random() * pool.length);
  return {
    segments: pool[idx],
    direction,
    label: { forward: '顺承延伸', reverse: '反向辩证', example: '举例说明', crossdomain: '跨域联想' }[direction],
  };
}

/* === 风格转换 === */
function mockRestyle(params) {
  const style = params.style || 'formal';
  const pool = MockData.restyle[style] || MockData.restyle.formal;
  const idx = Math.floor(Math.random() * pool.length);
  return {
    text: pool[idx],
    style,
    styleLabel: {
      formal: '商务报告', humorous: '脱口秀', poetic: '散文诗', concise: '黄金摘要',
      story: '故事化', academic: '学术论文', xiaohongshu: '小红书体', custom: '自定义',
    }[style] || style,
  };
}

/* === 思维导图 === */
function mockMindmap(params) {
  const content = params.content || '';
  const category = matchMindmapCategory(content);
  const template = MockData.mindmap[category];
  // 用灵感内容替换根标题
  return {
    ...template,
    title: content.length > 12 ? content.slice(0, 12) + '...' : content,
    category,
    originalContent: content,
  };
}

function matchMindmapCategory(content) {
  if (/(产品|用户|功能|设计|市场|商业|会员|订阅)/.test(content)) return 'product';
  if (/(故事|写作|孤独|情绪|生活|感悟|咖啡|城市|雨天)/.test(content)) return 'life';
  return 'creative';
}

/* === 孵化对话 === */
function mockIncubate(params) {
  const content = params.content || '';
  const round = params.round || 0;

  // 匹配模板
  let template = MockData.incubate.general;
  for (const t of MockData.incubate.templates) {
    if (t.keywords.some(k => content.includes(k))) {
      template = t;
      break;
    }
  }

  const rounds = template.rounds;
  const isLast = round >= rounds.length - 1;

  if (isLast) {
    return {
      question: template.conclude,
      isConclude: true,
      round: round + 1,
    };
  }

  return {
    question: rounds[round].question,
    hint: rounds[round].hint,
    round: round + 1,
    isConclude: false,
  };
}

/* === 每日灵涌 === */
function mockDailySpark(params) {
  const idx = Math.floor(Math.random() * MockData.dailySpark.length);
  // 避免重复
  const lastIdx = params.lastIdx;
  let finalIdx = idx;
  if (lastIdx !== undefined && idx === lastIdx) {
    finalIdx = (idx + 1) % MockData.dailySpark.length;
  }
  return {
    text: MockData.dailySpark[finalIdx],
    idx: finalIdx,
  };
}
