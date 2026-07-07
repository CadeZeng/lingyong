/* ============================================
   灵涌 MindSpring - 新用户引导页
   首次进入时全屏展示，3张可滑动引导页
   ============================================ */

const OnboardingView = {
  overlay: null,
  track: null,
  current: 0,
  total: 3,
  startX: 0,
  deltaX: 0,
  isDragging: false,
  animFrame: null,

  /**
   * 引导页数据
   */
  slides: [
    {
      emoji: '⚡',
      title: '极速捕获',
      subtitle: '念头闪过，3秒记下',
      desc: '灵感最怕被打断。闪电卡让你用最短路径，把脑海里的火花稳稳接住。',
      anim: 'lightning',
    },
    {
      emoji: '💧',
      title: '灵感发酵',
      subtitle: 'AI帮你唤醒沉睡的想法',
      desc: '每条灵感都值得被追问。AI 会像苏格拉底一样陪你深挖，让模糊变清晰。',
      anim: 'ripple',
    },
    {
      emoji: '🌳',
      title: '生长成林',
      subtitle: '从碎片到系统，灵感自然生长',
      desc: '画布让灵感相互连接，盒子让它们沉淀成体系。孤立的念头，终会长成森林。',
      anim: 'tree',
    },
  ],

  /**
   * 展示引导页
   */
  show() {
    if (this.overlay) return;
    this.current = 0;
    this.render();
  },

  /**
   * 关闭引导页
   */
  hide() {
    if (!this.overlay) return;
    if (this._resizeHandler) {
      window.removeEventListener('resize', this._resizeHandler);
      this._resizeHandler = null;
    }
    this.overlay.classList.add('onboarding-closing');
    const el = this.overlay;
    this.overlay = null;
    this.track = null;
    setTimeout(() => el.remove(), 450);
  },

  /**
   * 完成引导，记录状态并跳转记录
   */
  complete() {
    state.data.userSettings.onboardingCompleted = true;
    state.save();
    this.hide();
    // 引导用户记录第一条灵感
    setTimeout(() => Router.go('flashcard'), 300);
  },

  /**
   * 渲染覆盖层
   */
  render() {
    const overlay = document.createElement('div');
    overlay.className = 'onboarding-overlay';

    overlay.innerHTML = `
      <div class="onboarding-skip" id="onboarding-skip">跳过</div>
      <div class="onboarding-track-wrap">
        <div class="onboarding-track" id="onboarding-track">
          ${this.slides.map((s, i) => `
            <div class="onboarding-slide" data-index="${i}">
              <div class="onboarding-visual onboarding-anim-${s.anim}">
                ${this.renderVisual(s.anim, s.emoji)}
              </div>
              <div class="onboarding-title serif">${s.title}</div>
              <div class="onboarding-subtitle">${s.subtitle}</div>
              <div class="onboarding-desc">${s.desc}</div>
            </div>
          `).join('')}
        </div>
      </div>
      <div class="onboarding-dots" id="onboarding-dots">
        ${this.slides.map((_, i) => `
          <span class="onboarding-dot ${i === 0 ? 'active' : ''}" data-index="${i}"></span>
        `).join('')}
      </div>
      <div class="onboarding-actions">
        <button class="onboarding-nav onboarding-prev" id="onboarding-prev">${Utils.icon('arrowLeft', 'icon-sm')}</button>
        <button class="onboarding-cta" id="onboarding-cta">开始记录第一条灵感</button>
        <button class="onboarding-nav onboarding-next" id="onboarding-next">${Utils.icon('arrowRight', 'icon-sm')}</button>
      </div>
    `;

    document.body.appendChild(overlay);
    this.overlay = overlay;
    this.track = overlay.querySelector('#onboarding-track');

    // 等待布局完成后再触发入场动画
    requestAnimationFrame(() => overlay.classList.add('onboarding-visible'));

    this.bindEvents();
    this.updateUI();
  },

  /**
   * 渲染每页的视觉动画容器
   */
  renderVisual(anim, emoji) {
    if (anim === 'lightning') {
      return `
        <div class="anim-lightning">
          <div class="lightning-glow"></div>
          <div class="lightning-ring lightning-ring-1"></div>
          <div class="lightning-ring lightning-ring-2"></div>
          <div class="lightning-bolt">${emoji}</div>
          <div class="lightning-spark spark-1">✦</div>
          <div class="lightning-spark spark-2">✦</div>
          <div class="lightning-spark spark-3">✦</div>
        </div>
      `;
    }
    if (anim === 'ripple') {
      return `
        <div class="anim-ripple">
          <div class="ripple-drop">${emoji}</div>
          <div class="ripple-wave ripple-wave-1"></div>
          <div class="ripple-wave ripple-wave-2"></div>
          <div class="ripple-wave ripple-wave-3"></div>
        </div>
      `;
    }
    if (anim === 'tree') {
      return `
        <div class="anim-tree">
          <div class="tree-emoji">${emoji}</div>
          <div class="tree-branch tree-branch-1"></div>
          <div class="tree-branch tree-branch-2"></div>
          <div class="tree-branch tree-branch-3"></div>
          <div class="tree-leaf tree-leaf-1">🍃</div>
          <div class="tree-leaf tree-leaf-2">🍃</div>
          <div class="tree-leaf tree-leaf-3">🍃</div>
        </div>
      `;
    }
    return `<div class="anim-lightning"><div class="lightning-bolt">${emoji}</div></div>`;
  },

  /**
   * 绑定事件（滑动 + 按钮）
   */
  bindEvents() {
    const overlay = this.overlay;
    const track = this.track;

    // 跳过
    overlay.querySelector('#onboarding-skip').addEventListener('click', () => this.complete());

    // CTA 主按钮：非最后一页=翻到下一页，最后一页=完成并跳转闪电卡
    overlay.querySelector('#onboarding-cta').addEventListener('click', () => {
      if (this.current === this.total - 1) {
        this.complete();
      } else {
        this.go(this.current + 1);
      }
    });

    // 前后翻页
    overlay.querySelector('#onboarding-prev').addEventListener('click', () => this.go(this.current - 1));
    overlay.querySelector('#onboarding-next').addEventListener('click', () => this.go(this.current + 1));

    // 圆点点击
    overlay.querySelectorAll('.onboarding-dot').forEach(dot => {
      dot.addEventListener('click', () => this.go(parseInt(dot.dataset.index, 10)));
    });

    // 触摸滑动
    const wrap = overlay.querySelector('.onboarding-track-wrap');
    wrap.addEventListener('touchstart', (e) => this.onTouchStart(e), { passive: true });
    wrap.addEventListener('touchmove', (e) => this.onTouchMove(e), { passive: true });
    wrap.addEventListener('touchend', (e) => this.onTouchEnd(e), { passive: true });

    // 鼠标拖拽（桌面端兼容）
    wrap.addEventListener('mousedown', (e) => this.onMouseDown(e));
    window.addEventListener('mouseup', (e) => this.onMouseUp(e));
    window.addEventListener('mousemove', (e) => this.onMouseMove(e));

    // 设备旋转/窗口尺寸变化时重新计算位移
    this._resizeHandler = () => {
      if (!this.track) return;
      this.track.style.transition = 'none';
      const width = this.track.offsetWidth;
      this.track.style.transform = `translateX(${-this.current * width}px)`;
    };
    window.addEventListener('resize', this._resizeHandler);
  },

  onTouchStart(e) {
    this.isDragging = true;
    this.startX = e.touches[0].clientX;
    this.deltaX = 0;
    if (this.animFrame) cancelAnimationFrame(this.animFrame);
  },

  onTouchMove(e) {
    if (!this.isDragging) return;
    this.deltaX = e.touches[0].clientX - this.startX;
    this.applyTransform();
  },

  onTouchEnd() {
    if (!this.isDragging) return;
    this.isDragging = false;
    this.settle();
  },

  onMouseDown(e) {
    this.isDragging = true;
    this.startX = e.clientX;
    this.deltaX = 0;
    e.preventDefault();
  },

  onMouseMove(e) {
    if (!this.isDragging) return;
    this.deltaX = e.clientX - this.startX;
    this.applyTransform();
  },

  onMouseUp() {
    if (!this.isDragging) return;
    this.isDragging = false;
    this.settle();
  },

  /**
   * 实时应用位移
   * track 宽度 = 容器宽度，每页 100%，位移 = -current * 容器宽度
   */
  applyTransform() {
    if (!this.track) return;
    const width = this.track.offsetWidth;
    const base = -this.current * width;
    this.track.style.transition = 'none';
    this.track.style.transform = `translateX(${base + this.deltaX}px)`;
  },

  /**
   * 松手后归位
   */
  settle() {
    if (!this.track) return;
    this.track.style.transition = '';
    const width = this.track.offsetWidth;
    const threshold = width * 0.2;
    if (this.deltaX < -threshold && this.current < this.total - 1) {
      this.go(this.current + 1);
    } else if (this.deltaX > threshold && this.current > 0) {
      this.go(this.current - 1);
    } else {
      this.go(this.current);
    }
  },

  /**
   * 跳转到指定页
   */
  go(index) {
    this.current = Math.max(0, Math.min(this.total - 1, index));
    if (!this.track) return;
    this.track.style.transition = '';
    const width = this.track.offsetWidth;
    this.track.style.transform = `translateX(${-this.current * width}px)`;
    this.updateUI();
  },

  /**
   * 更新按钮与圆点状态
   */
  updateUI() {
    if (!this.overlay) return;
    this.overlay.querySelectorAll('.onboarding-dot').forEach((dot, i) => {
      dot.classList.toggle('active', i === this.current);
    });
    const prev = this.overlay.querySelector('#onboarding-prev');
    const next = this.overlay.querySelector('#onboarding-next');
    const cta = this.overlay.querySelector('#onboarding-cta');
    if (prev) prev.style.visibility = this.current === 0 ? 'hidden' : 'visible';
    if (next) next.style.visibility = this.current === this.total - 1 ? 'hidden' : 'visible';
    if (cta) {
      cta.classList.toggle('is-final', this.current === this.total - 1);
      cta.textContent = this.current === this.total - 1 ? '开始记录第一条灵感' : '下一步';
    }
  },
};
