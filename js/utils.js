/* ============================================
   灵涌 MindSpring - 工具函数
   ============================================ */

const Utils = {
  /**
   * 生成唯一 ID
   */
  uid(prefix = 'ins') {
    return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
  },

  /**
   * 格式化日期为中文友好格式
   */
  formatDate(date, mode = 'full') {
    const d = new Date(date);
    const months = ['一月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '十一月', '十二月'];
    const monthsEn = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    if (mode === 'full') {
      return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`;
    }
    if (mode === 'short') {
      return `${d.getMonth() + 1}月${d.getDate()}日`;
    }
    if (mode === 'time') {
      const h = String(d.getHours()).padStart(2, '0');
      const m = String(d.getMinutes()).padStart(2, '0');
      return `${h}:${m}`;
    }
    if (mode === 'relative') {
      const now = new Date();
      const diff = (now - d) / 1000;
      if (diff < 60) return '刚刚';
      if (diff < 3600) return `${Math.floor(diff / 60)}分钟前`;
      if (diff < 86400) return `${Math.floor(diff / 3600)}小时前`;
      if (diff < 604800) return `${Math.floor(diff / 86400)}天前`;
      return this.formatDate(date, 'short');
    }
    return '';
  },

  /**
   * 创建 SVG 图标元素
   */
  icon(name, className = 'icon') {
    const icons = {
      mic: '<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="22"/>',
      camera: '<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>',
      tag: '<path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/>',
      check: '<polyline points="20 6 9 17 4 12"/>',
      arrowLeft: '<line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/>',
      arrowRight: '<line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>',
      plus: '<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>',
      send: '<line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>',
      grid: '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>',
      user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
      sparkle: '<path d="M12 3l1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5z"/><path d="M19 3v4M21 5h-4M5 17v4M7 19H3"/>',
      flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
      edit: '<path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>',
      trash: '<polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
      zoomIn: '<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/>',
      zoomOut: '<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="8" y1="11" x2="14" y2="11"/>',
      filter: '<polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/>',
      refresh: '<polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>',
      close: '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
      download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
      chevronDown: '<polyline points="6 9 12 15 18 9"/>',
      chevronRight: '<polyline points="9 18 15 12 9 6"/>',
      bookmark: '<path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>',
      archive: '<rect x="2" y="3" width="20" height="5" rx="1"/><polyline points="21 8 21 21 3 21 3 8"/><line x1="10" y1="12" x2="14" y2="12"/>',
      clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
      trending: '<polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/>',
      crown: '<path d="M2 4l5 5 5-6 5 6 5-5-2 14H4z"/>',
      wind: '<path d="M9.59 4.59A2 2 0 1 1 11 8H2m10.59 11.41A2 2 0 1 0 14 16H2m15.73-8.27A2.5 2.5 0 1 1 19.5 12H2"/>',
      image: '<rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/>',
      share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>',
      link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
      file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/>',
    };
    const cls = className === 'icon' ? 'icon' : `icon ${className}`;
    return `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${icons[name] || ''}</svg>`;
  },

  /**
   * HTML 转义
   */
  escape(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  },

  /**
   * 节流函数
   */
  throttle(fn, wait = 100) {
    let last = 0;
    return function (...args) {
      const now = Date.now();
      if (now - last >= wait) {
        last = now;
        fn.apply(this, args);
      }
    };
  },

  /**
   * 防抖函数
   */
  debounce(fn, wait = 300) {
    let timer;
    return function (...args) {
      clearTimeout(timer);
      timer = setTimeout(() => fn.apply(this, args), wait);
    };
  },

  /**
   * 触发水波涟漪动画
   */
  rippleEffect(e, element) {
    const ripple = document.createElement('span');
    const rect = element.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const x = (e.clientX || rect.left + rect.width / 2) - rect.left - size / 2;
    const y = (e.clientY || rect.top + rect.height / 2) - rect.top - size / 2;

    ripple.style.cssText = `
      position: absolute;
      width: ${size}px;
      height: ${size}px;
      left: ${x}px;
      top: ${y}px;
      border-radius: 50%;
      background: rgba(255,255,255,0.4);
      transform: scale(0);
      animation: rippleExpand 0.6s ease-out;
      pointer-events: none;
    `;
    element.appendChild(ripple);
    setTimeout(() => ripple.remove(), 600);
  },

  /**
   * 根据成熟度获取描述
   */
  maturityLabel(level) {
    return { 1: '液态', 2: '半固态', 3: '固态' }[level] || '液态';
  },

  /**
   * 随机选择
   */
  randomItem(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  },

  /**
   * 计算 DOM 元素距离
   */
  distance(el1, el2) {
    const r1 = el1.getBoundingClientRect();
    const r2 = el2.getBoundingClientRect();
    const cx1 = r1.left + r1.width / 2;
    const cy1 = r1.top + r1.height / 2;
    const cx2 = r2.left + r2.width / 2;
    const cy2 = r2.top + r2.height / 2;
    return Math.hypot(cx1 - cx2, cy1 - cy2);
  },

  /**
   * 生成骨架屏 HTML（灵感列表加载占位）
   * @param {number} count - 占位卡片数量
   * @returns {string} 骨架屏 HTML 字符串
   */
  SkeletonList(count = 3) {
    const card = () => `
      <div class="skeleton-card" style="padding: var(--space-4); margin-bottom: var(--space-3); box-shadow: var(--shadow-card);">
        <div class="skeleton-line" style="width: 38%; height: 10px; margin-bottom: var(--space-3);"></div>
        <div class="skeleton-line" style="width: 100%; height: 12px; margin-bottom: var(--space-2);"></div>
        <div class="skeleton-line" style="width: 82%; height: 12px; margin-bottom: var(--space-3);"></div>
        <div class="skeleton-line" style="width: 28%; height: 10px;"></div>
      </div>
    `;
    return Array.from({ length: count }, card).join('');
  },

  /**
   * 渲染统一的空状态 HTML
   * @param {string} icon - emoji 或 svg 字符串
   * @param {string} title - 标题
   * @param {string} desc - 描述（可选）
   * @param {string} actionHtml - 可选按钮 HTML
   * @returns {string} 空状态 HTML
   */
  /**
   * 统一空状态渲染
   * icon 可传入：SVG 图标名（如 'archive'/'sparkle'）或 emoji 字符（如 '📦'）
   * 推荐使用 SVG 图标名以保持视觉统一
   */
  renderEmpty(icon, title, desc = '', actionHtml = '') {
    // 判断是否为 SVG 图标名（字母数字组合，非 emoji）
    const isIconName = typeof icon === 'string' && /^[a-zA-Z]+$/.test(icon);
    const iconHtml = isIconName ? Utils.icon(icon, 'icon-lg') : icon;
    return `
      <div class="empty-state">
        <div class="empty-state-icon">${iconHtml}</div>
        <div class="empty-state-title">${Utils.escape(title)}</div>
        ${desc ? `<div class="empty-state-desc">${Utils.escape(desc)}</div>` : ''}
        ${actionHtml ? `<div class="empty-state-action">${actionHtml}</div>` : ''}
      </div>
    `;
  },
};

// 注入水波动画 keyframes
const style = document.createElement('style');
style.textContent = `
  @keyframes rippleExpand {
    to { transform: scale(2.5); opacity: 0; }
  }
`;
document.head.appendChild(style);
