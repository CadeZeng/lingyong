## 1. 架构设计

本项目为纯前端 HTML 演示应用，模拟微信小程序"灵涌"的完整交互体验。采用单页应用(SPA)架构，通过视图切换模拟多页面导航，所有数据使用本地 Mock 数据。

```mermaid
flowchart TD
    "前端展示层 HTML/CSS/JS" --> "视图路由管理"
    "视图路由管理" --> "闪电卡视图"
    "视图路由管理" --> "灵感画布视图"
    "视图路由管理" --> "AI孵化器视图"
    "视图路由管理" --> "每日灵涌视图"
    "视图路由管理" --> "灵感详情视图"
    "视图路由管理" --> "个人中心视图"
    "闪电卡视图" --> "本地数据存储 MockData"
    "灵感画布视图" --> "本地数据存储 MockData"
    "AI孵化器视图" --> "AI模拟对话引擎"
    "每日灵涌视图" --> "本地数据存储 MockData"
    "AI模拟对话引擎" --> "预设追问模板"
```

## 2. 技术说明

- **前端**：原生 HTML5 + CSS3 + 原生 JavaScript (ES6+)
- **样式方案**：CSS 自定义变量(CSS Variables) + Flexbox/Grid 布局
- **字体**：Google Fonts 引入 Noto Serif SC (衬线标题) + 系统无衬线正文
- **图标**：内联 SVG 图标，线性圆角风格
- **动画**：CSS Transitions/Animations + requestAnimationFrame
- **数据存储**：localStorage 持久化 + 内存 Mock 数据
- **AI 模拟**：预设苏格拉底式追问模板，根据关键词匹配回复
- **无构建工具**：直接浏览器打开即可运行，无需 npm/构建步骤

## 3. 路由定义

| 路由 | 视图名称 | 用途 |
|-------|---------|---------|
| #flashcard | 闪电卡 | 极速捕获灵感入口 |
| #canvas | 灵感画布 | 可视化整理无限画布 |
| #incubator | AI孵化器 | 深度对话孵化 |
| #dailyspark | 每日灵涌 | 回顾历史灵感 |
| #detail | 灵感详情 | 查看灵感完整内容 |
| #profile | 个人中心 | 统计与设置 |
| #home (默认) | 首页 | 应用主入口与导航 |

## 4. 数据模型 (Mock)

### 4.1 数据模型定义

```mermaid
erDiagram
    INSPIRATION ||--o{ CONNECTION : "源灵感"
    INSPIRATION ||--o{ CONNECTION : "目标灵感"
    INSPIRATION ||--o{ AI_SESSION : "孵化对话"
    INSPIRATION {
        string id PK
        string type "text/voice/image"
        string content "灵感内容"
        string mediaUrl "媒体地址"
        array tags "标签数组"
        int maturityLevel "1液态 2半固态 3固态"
        datetime createdAt "创建时间"
    }
    CONNECTION {
        string id PK
        string sourceId FK
        string targetId FK
        string relationNote "关系说明"
        string createdBy "AI/user"
    }
    AI_SESSION {
        string id PK
        string inspirationId FK
        array messages "消息数组"
        string status "active/completed"
        datetime createdAt
    }
```

### 4.2 数据定义

```javascript
// 灵感记录
const inspiration = {
  id: 'ins_001',
  type: 'text', // text | voice | image
  content: '关于产品定位的思考...',
  mediaUrl: null,
  tags: ['#产品', '#定位'],
  maturityLevel: 1, // 1液态 2半固态 3固态
  createdAt: '2026-07-01T10:30:00Z'
};

// 灵感关联
const connection = {
  id: 'conn_001',
  sourceId: 'ins_001',
  targetId: 'ins_002',
  relationNote: '都是关于用户体验',
  createdBy: 'user' // AI | user
};

// AI 孵化会话
const aiSession = {
  id: 'sess_001',
  inspirationId: 'ins_001',
  messages: [
    { role: 'ai', content: '这个灵感最吸引你的部分是什么？' },
    { role: 'user', content: '是它解决了一个真实痛点...' }
  ],
  status: 'active', // active | completed
  createdAt: '2026-07-01T11:00:00Z'
};
```

## 5. 关键技术实现

### 5.1 灵感画布拖拽与磁吸

- 使用原生 `mousedown/mousemove/mouseup` 与 `touchstart/touchmove/touchend` 事件
- 卡片位置存储为 `{x, y}` 坐标，通过 `transform: translate()` 移动
- 磁吸检测：计算卡片间距离，小于阈值时触发虚线连线动画
- 双指缩放：监听 `gesturechange` 事件(移动端) 或 `wheel` 事件(桌面端)

### 5.2 AI 苏格拉底式追问模拟

预设追问模板库，根据用户回复内容匹配关键词选择下一问：
- 初始问：基于灵感内容生成开放性提问
- 深入问：针对用户回复提取关键词，引导深入思考
- 收束问：3-5轮后温和结束，总结对话

### 5.3 视图切换动画

- 水波扩散过渡：使用 CSS `clip-path: circle()` 配合 `transition` 实现
- 卡片出现错落：`animation-delay` 递增延迟
- 缓入缓出：`cubic-bezier(0.4, 0, 0.2, 1)`

### 5.4 卡片成熟度视觉变化

```css
/* 液态 - 原始 */
.maturity-1 { opacity: 0.7; filter: blur(0.5px); }

/* 半固态 - 补充中 */
.maturity-2 { opacity: 1; box-shadow: 0 0 20px rgba(212,163,115,0.3); }

/* 固态 - 成熟金蛋 */
.maturity-3 { border: 2px solid #D4A373; box-shadow: 0 0 30px rgba(212,163,115,0.5); }
```

## 6. 文件结构

```
灵涌/
├── index.html              # 主入口，包含所有视图容器
├── css/
│   ├── variables.css       # CSS 变量定义(颜色/字体/间距)
│   ├── base.css            # 基础重置与公共样式
│   ├── flashcard.css       # 闪电卡样式
│   ├── canvas.css          # 灵感画布样式
│   ├── incubator.css       # AI孵化器样式
│   ├── dailyspark.css      # 每日灵涌样式
│   ├── detail.css          # 灵感详情样式
│   └── profile.css         # 个人中心样式
├── js/
│   ├── app.js              # 主应用入口与路由
│   ├── router.js           # 视图路由管理
│   ├── data.js             # Mock 数据与本地存储
│   ├── flashcard.js        # 闪电卡逻辑
│   ├── canvas.js           # 画布拖拽与磁吸逻辑
│   ├── incubator.js        # AI 对话模拟
│   ├── dailyspark.js       # 每日灵涌逻辑
│   └── utils.js            # 工具函数
└── .trae/
    └── documents/          # 项目文档
```
