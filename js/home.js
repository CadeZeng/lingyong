/* ============================================
   灵涌 MindSpring - 首页视图
   ============================================ */

const HomeView = {
  /**
   * 是否已完成首次加载
   */
  loaded: false,

  /**
   * 渲染首页
   */
  render() {
    const el = document.getElementById('view-home');
    const recent = [...state.data.inspirations]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 5);

    el.innerHTML = `
      <div class="home-view">
        <div class="home-decorations">
          <span class="dot"></span>
          <span class="dot"></span>
          <span class="dot"></span>
        </div>

        <div class="home-header">
          <div class="home-brand">
            <div class="home-brand-mark">${Utils.icon('sparkle', 'icon')}</div>
            <div>
              <div class="home-brand-name">灵涌</div>
              <div class="home-greeting">让灵感静静发酵</div>
            </div>
          </div>
          <div class="home-date">${Utils.formatDate(new Date(), 'full')}</div>
        </div>

        <div class="flashcard-entry ripple" data-action="flashcard">
          <div class="flashcard-entry-bg"></div>
          <div class="flashcard-entry-content">
            <div class="flashcard-entry-title">闪电卡</div>
            <div class="flashcard-entry-subtitle">3 秒开始记录，5 秒完成保存</div>
            <div class="flashcard-entry-cta">
              ${Utils.icon('plus', 'icon-sm')}
              <span>记下现在的念头</span>
            </div>
          </div>
        </div>

        <div class="home-nav-grid">
          <div class="nav-card canvas ripple" data-action="canvas">
            <div class="nav-card-icon">${Utils.icon('grid', 'icon')}</div>
            <div class="nav-card-title">灵感画布</div>
            <div class="nav-card-desc">让灵感相互连接</div>
          </div>
          <div class="nav-card dailyspark ripple" data-action="dailyspark">
            <div class="nav-card-icon">${Utils.icon('flame', 'icon')}</div>
            <div class="nav-card-title">每日灵涌</div>
            <div class="nav-card-desc">唤醒沉睡的念头</div>
          </div>
          <div class="nav-card boxes ripple" data-action="boxes">
            <div class="nav-card-icon">${Utils.icon('archive', 'icon')}</div>
            <div class="nav-card-title">灵感盒子</div>
            <div class="nav-card-desc">长期归档与体系</div>
          </div>
          <div class="nav-card profile ripple" data-action="profile">
            <div class="nav-card-icon">${Utils.icon('user', 'icon')}</div>
            <div class="nav-card-title">个人中心</div>
            <div class="nav-card-desc">统计与设置</div>
          </div>
        </div>

        <div class="home-section">
          <div class="home-section-header">
            <div class="home-section-title">灵感河流</div>
            <div class="home-section-more" data-action="canvas">全部 →</div>
          </div>
          <div class="home-river" id="home-list">
            ${this.loaded ? this.renderList(recent) : Utils.SkeletonList(5)}
          </div>
        </div>
      </div>
    `;

    this.bindEvents();

    // 首次加载时模拟异步加载效果（让骨架屏有完整的呼吸感）
    if (!this.loaded) {
      setTimeout(() => {
        this.loaded = true;
        const listEl = document.getElementById('home-list');
        if (listEl) {
          listEl.innerHTML = this.renderList(recent);
          this.bindListEvents();
        }
      }, 1200);
    } else {
      this.bindListEvents();
    }

    // 首次功能引导检查
    if (typeof Guide !== 'undefined') Guide.checkHome();
  },

  /**
   * 渲染灵感列表
   */
  renderList(inspirations) {
    if (!inspirations.length) {
      return Utils.renderEmpty(
        'sparkle',
        '还没有灵感',
        '点击闪电卡开始记录'
      );
    }
    return inspirations.map((ins, i) => `
      <div class="home-river-card stagger-item ripple" data-id="${ins.id}" style="animation-delay: ${i * 0.1}s">
        <div class="home-river-card-header">
          <span class="home-inspiration-type ${ins.type}"></span>
          <span class="home-river-card-time">${Utils.formatDate(ins.createdAt, 'relative')}</span>
          <span class="home-inspiration-maturity m${ins.maturityLevel}">${Utils.maturityLabel(ins.maturityLevel)}</span>
        </div>
        <div class="home-river-card-content">${Utils.escape(ins.content)}</div>
        ${ins.tags.length ? `
          <div class="home-river-card-tags">
            ${ins.tags.slice(0, 2).map(t => `<span class="tag">${t}</span>`).join('')}
          </div>
        ` : ''}
        <div class="home-river-card-ripple"></div>
      </div>
    `).join('');
  },

  /**
   * 绑定顶部元素事件（导航卡片等）
   */
  bindEvents() {
    const el = document.getElementById('view-home');
    el.querySelectorAll('[data-action]').forEach(node => {
      node.addEventListener('click', (e) => {
        Utils.rippleEffect(e, node);
        const action = node.dataset.action;
        if (action) Router.go(action);
      });
    });
    // 移除这里的 bindListEvents 调用，统一由 render() 末尾根据列表是否就绪调用，
    // 避免每个 .home-river-card 上挂多个独立 click 监听器，导致 ripple 重复出现
  },

  /**
   * 绑定灵感列表项事件
   */
  bindListEvents() {
    const el = document.getElementById('view-home');
    if (!el) return;
    el.querySelectorAll('.home-river-card').forEach(node => {
      node.addEventListener('click', (e) => {
        Utils.rippleEffect(e, node);
        Router.go('detail', node.dataset.id);
      });
    });
  },
};
