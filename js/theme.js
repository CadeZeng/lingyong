/* ============================================
   灵涌 MindSpring - 主题系统
   全局色彩变量动态切换 + 字体大小调节
   ============================================ */

const Theme = {
  /**
   * 应用当前主题到 :root
   */
  apply() {
    const settings = state.data.userSettings;
    const themeKey = settings.theme || 'dawn';
    const theme = Store.themes[themeKey] || Store.themes.dawn;
    const root = document.documentElement;

    // 主题色变量
    root.style.setProperty('--color-primary', theme.primary);
    root.style.setProperty('--color-primary-light', theme.primaryLight);
    root.style.setProperty('--color-primary-dark', this.darken(theme.primary, 15));
    root.style.setProperty('--color-primary-glow', this.hexToRgba(theme.primary, 0.3));
    root.style.setProperty('--color-primary-glow-strong', this.hexToRgba(theme.primary, 0.5));
    root.style.setProperty('--color-bg', theme.bg);
    root.style.setProperty('--color-bg-warm', theme.bgWarm);
    root.style.setProperty('--color-text', theme.text);
    root.style.setProperty('--color-mist', theme.mist);

    // 派生色：文字软色/弱色
    const isDark = this.isLight(theme.bg) ? false : true;
    root.style.setProperty('--color-text-soft', isDark ? 'rgba(250,247,244,0.7)' : 'rgba(60,56,52,0.7)');
    root.style.setProperty('--color-text-muted', isDark ? 'rgba(250,247,244,0.45)' : 'rgba(60,56,52,0.45)');
    root.style.setProperty('--color-text-inverse', isDark ? theme.bg : '#FAF7F4');
    root.style.setProperty('--color-mist-light', isDark ? 'rgba(255,255,255,0.06)' : '#F0F3F8');
    root.style.setProperty('--color-mist-dark', isDark ? 'rgba(255,255,255,0.15)' : '#C5CDD9');
    root.style.setProperty('--color-card', isDark ? 'rgba(255,255,255,0.06)' : '#FFFFFF');

    // 字体大小：仅设置 --font-scale 比例，保留 clamp() 响应式特性
    const fontScale = { small: 0.9, medium: 1, large: 1.12 }[settings.fontSize || 'medium'] || 1;
    root.style.setProperty('--font-scale', fontScale);

    // 标记 body 主题类（供特殊样式判断）
    document.body.classList.remove('theme-dark', 'theme-light');
    document.body.classList.add(isDark ? 'theme-dark' : 'theme-light');
  },

  /**
   * 最近一次点击坐标（用于主题切换圆形扩散的起点）
   * 懒初始化：避免模块加载时读取 window
   */
  _lastClick: null,

  /**
   * 记录点击坐标（由主题卡片触发）
   */
  captureClick(e) {
    if (e && typeof e.clientX === 'number') {
      this._lastClick = { x: e.clientX, y: e.clientY };
    }
  },

  /**
   * 切换主题（带季节过渡动效）
   * 关键修复：在 set() 中同步更新 state，避免 pending applyTheme 在快速切换时把已撤销的主题再次写入
   */
  set(themeKey) {
    const prevKey = state.data.userSettings.theme;
    if (prevKey === themeKey) return;

    // 立即更新 state 与持久化，applyTheme 回调只负责视觉过渡
    state.data.userSettings.theme = themeKey;
    state.save();

    // 尊重用户的"减少动效"偏好：直接应用
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.apply();
      return;
    }

    // 取消上一个待执行的 applyTheme，避免覆盖最新选择
    if (this._applyTimer) { clearTimeout(this._applyTimer); this._applyTimer = null; }

    this.playSeasonTransition(themeKey, prevKey);
  },

  /**
   * 季节过渡动效：clip-path 圆形扩散 + 主题粒子
   * @param {string} themeKey 新主题键
   * @param {string} prevKey 旧主题键
   */
  playSeasonTransition(themeKey, prevKey) {
    const origin = this._lastClick || { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const theme = Store.themes[themeKey] || Store.themes.dawn;
    const maxRadius = Math.hypot(
      Math.max(origin.x, window.innerWidth - origin.x),
      Math.max(origin.y, window.innerHeight - origin.y)
    );

    // 清理上一次的 overlay/glow，避免快速切换时累积
    document.querySelectorAll('.theme-transition-overlay, .theme-transition-glow').forEach(el => el.remove());

    // 创建扩散层（新主题色覆盖）
    const overlay = document.createElement('div');
    overlay.className = 'theme-transition-overlay';
    overlay.style.background = theme.bg;
    overlay.style.setProperty('--tx', `${origin.x}px`);
    overlay.style.setProperty('--ty', `${origin.y}px`);
    overlay.style.clipPath = 'circle(0 at var(--tx) var(--ty))';
    document.body.appendChild(overlay);

    // 同时创建一层柔和的暖光（新主题 primary 色）
    const glow = document.createElement('div');
    glow.className = 'theme-transition-glow';
    glow.style.background = `radial-gradient(circle at ${origin.x}px ${origin.y}px, ${theme.primaryLight}, transparent 60%)`;
    glow.style.clipPath = 'circle(0 at var(--tx) var(--ty))';
    glow.style.setProperty('--tx', `${origin.x}px`);
    glow.style.setProperty('--ty', `${origin.y}px`);
    document.body.appendChild(glow);

    // 在中点应用主题变量（state 已在 set() 中更新，这里只调用 this.apply）
    const applyAt = 260;
    this._applyTimer = setTimeout(() => {
      this.apply();
      this._applyTimer = null;
    }, applyAt);

    // 触发扩散动画（标签页隐藏时跳过 rAF，直接走 reduced-motion 路径）
    if (document.hidden) {
      this.apply();
      overlay.remove();
      glow.remove();
      return;
    }
    requestAnimationFrame(() => {
      overlay.style.transition = 'clip-path 600ms cubic-bezier(0.4, 0, 0.2, 1)';
      glow.style.transition = 'clip-path 600ms cubic-bezier(0.4, 0, 0.2, 1)';
      overlay.style.clipPath = `circle(${maxRadius}px at var(--tx) var(--ty))`;
      glow.style.clipPath = `circle(${maxRadius}px at var(--tx) var(--ty))`;
    });

    // 撒出主题粒子（季节符号）
    this.spawnThemeParticles(origin, themeKey);

    // 动画结束后清理
    setTimeout(() => {
      if (!this._applyTimer) {
        this.apply();
      } else {
        clearTimeout(this._applyTimer);
        this._applyTimer = null;
        this.apply();
      }
      overlay.remove();
      glow.remove();
    }, 720);
  },

  /**
   * 主题粒子：从点击点向外迸射的季节符号
   * 直接接收 themeKey 字符串，避免通过对象引用反查
   */
  spawnThemeParticles(origin, themeKey) {
    const theme = Store.themes[themeKey] || Store.themes.dawn;
    // 清理上一次的粒子，避免快速切换时累积
    document.querySelectorAll('.theme-particle').forEach(el => el.remove());
    const particleSets = {
      dawn:   ['✦', '·', '✧'],
      ocean:  ['≈', '·', '◦'],
      forest: ['❧', '·', '✿'],
      night:  ['✦', '·', '✧'],
      autumn: ['❦', '·', '✿'],
    };
    const shapes = particleSets[themeKey] || particleSets.dawn;
    const count = 12;

    for (let i = 0; i < count; i++) {
      const p = document.createElement('span');
      p.className = 'theme-particle';
      p.textContent = shapes[i % shapes.length];
      p.style.color = theme.primary;
      p.style.left = `${origin.x}px`;
      p.style.top = `${origin.y}px`;

      const angle = (i / count) * Math.PI * 2 + Math.random() * 0.3;
      const dist = 60 + Math.random() * 80;
      p.style.setProperty('--dx', `${Math.cos(angle) * dist}px`);
      p.style.setProperty('--dy', `${Math.sin(angle) * dist}px`);
      p.style.setProperty('--rot', `${Math.random() * 360}deg`);
      p.style.setProperty('--delay', `${i * 25}ms`);
      document.body.appendChild(p);
      setTimeout(() => p.remove(), 1200);
    }
  },

  /**
   * 切换字体大小
   */
  setFontSize(size) {
    state.data.userSettings.fontSize = size;
    state.save();
    this.apply();
  },

  /**
   * 颜色加深
   */
  darken(hex, percent) {
    const num = parseInt(hex.replace('#', ''), 16);
    const r = Math.max(0, ((num >> 16) & 0xff) - Math.round(2.55 * percent));
    const g = Math.max(0, ((num >> 8) & 0xff) - Math.round(2.55 * percent));
    const b = Math.max(0, (num & 0xff) - Math.round(2.55 * percent));
    return '#' + ((r << 16) | (g << 8) | b).toString(16).padStart(6, '0');
  },

  /**
   * hex 转 rgba
   */
  hexToRgba(hex, alpha) {
    const num = parseInt(hex.replace('#', ''), 16);
    const r = (num >> 16) & 0xff;
    const g = (num >> 8) & 0xff;
    const b = num & 0xff;
    return `rgba(${r},${g},${b},${alpha})`;
  },

  /**
   * 判断背景是否为浅色
   */
  isLight(hex) {
    const num = parseInt(hex.replace('#', ''), 16);
    const r = (num >> 16) & 0xff;
    const g = (num >> 8) & 0xff;
    const b = num & 0xff;
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return luminance > 0.5;
  },
};

// 启动时立即应用主题
Theme.apply();
