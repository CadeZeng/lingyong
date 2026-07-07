/* ============================================
   灵涌 MindSpring - 主题与外观选择页
   5种预设主题 + 字体大小调节
   ============================================ */

const ThemeView = {
  /**
   * 打开主题选择页（覆盖层形式）
   */
  show() {
    this.render();
  },

  /**
   * 渲染主题页
   */
  render() {
    const currentTheme = state.data.userSettings.theme || 'dawn';
    const currentFontSize = state.data.userSettings.fontSize || 'medium';

    const overlay = this.createScreen('主题与外观');

    overlay.body.innerHTML = `
      <div class="theme-intro">
        <div class="theme-intro-title">让界面也温暖起来</div>
        <div class="theme-intro-desc">选择一种与你心情共振的色调<br>每一次切换都是一次温泉的呼吸</div>
      </div>

      <div class="theme-section">
        <div class="theme-section-title">
          <span>预设主题</span>
        </div>
        <div class="theme-grid">
          ${this.renderThemes(currentTheme)}
        </div>
      </div>

      <div class="theme-section">
        <div class="theme-section-title">
          <span>字体大小</span>
        </div>
        <div class="theme-fontsize-card">
          <div class="fontsize-options">
            ${this.renderFontSizes(currentFontSize)}
          </div>
          <div class="fontsize-preview" id="fontsize-preview">
            <div class="fontsize-preview-title">灵感是风的形状</div>
            <div class="fontsize-preview-body">让每一个念头都安静地落地，在温泉的雾气里慢慢发酵。</div>
          </div>
        </div>
      </div>

      ${this.isCompetition() ? `
      <div class="theme-section">
        <div class="theme-section-title">
          <span>大赛期间 · 全部主题免费开放</span>
        </div>
      </div>
      ` : `
      <div class="theme-section">
        <div class="theme-section-title">
          <span>会员专属主题</span>
        </div>
        <div class="theme-locked-card">
          <div class="theme-locked-icon">${Utils.icon('crown', 'icon-lg')}</div>
          <div class="theme-locked-text">
            <div class="theme-locked-title">解锁全部主题皮肤</div>
            <div class="theme-locked-desc">升级涌流会员即可使用未来新增的所有主题</div>
          </div>
          <button class="theme-locked-btn" data-action="upgrade">了解会员</button>
        </div>
      </div>
      `}

      <div class="theme-footer">
        灵涌 · 让界面成为思考的一部分
      </div>
    `;

    this.bindEvents(overlay);
  },

  /**
   * 是否为大赛演示模式
   */
  isCompetition() {
    return typeof IS_COMPETITION_MODE !== 'undefined' && IS_COMPETITION_MODE;
  },

  /**
   * 渲染主题卡片网格
   */
  renderThemes(current) {
    const isComp = this.isCompetition();
    const plan = state.getPlan();
    return Object.entries(Store.themes).map(([key, t]) => {
      const isCurrent = key === current;
      // 大赛模式下所有主题解锁
      const locked = isComp ? false : ((key === 'night' || key === 'autumn') && plan === 'free');
      return `
        <div class="theme-card ${isCurrent ? 'current' : ''} ${locked ? 'locked' : ''}"
             data-theme="${key}" ${locked ? 'data-locked="true"' : ''}>
          <div class="theme-card-circle" style="
            background: linear-gradient(135deg, ${t.primaryLight} 0%, ${t.primary} 100%);
            border: 3px solid ${t.bg};
            box-shadow: 0 4px 16px ${this.hexToRgba(t.primary, 0.4)};
          ">
            <div class="theme-card-inner" style="
              background: linear-gradient(180deg, ${t.bgWarm} 0%, ${t.bg} 100%);
            ">
              <div class="theme-card-bar" style="background: ${t.primary}"></div>
              <div class="theme-card-bar short" style="background: ${t.mist}"></div>
            </div>
          </div>
          <div class="theme-card-emoji">${t.emoji}</div>
          <div class="theme-card-name">${t.name}</div>
          ${isCurrent ? `<div class="theme-card-current">${Utils.icon('check', 'icon-sm')} 当前</div>` : ''}
          ${locked ? `<div class="theme-card-lock">${Utils.icon('crown', 'icon-sm')} 会员</div>` : ''}
        </div>
      `;
    }).join('');
  },

  /**
   * 渲染字体大小选项
   */
  renderFontSizes(current) {
    const sizes = [
      { key: 'small', name: '小', sample: 'A', scale: 0.9 },
      { key: 'medium', name: '中', sample: 'A', scale: 1 },
      { key: 'large', name: '大', sample: 'A', scale: 1.12 },
    ];
    return sizes.map(s => `
      <div class="fontsize-option ${s.key === current ? 'current' : ''}" data-size="${s.key}">
        <div class="fontsize-sample" style="font-size: ${20 * s.scale}px">${s.sample}</div>
        <div class="fontsize-name">${s.name}</div>
      </div>
    `).join('');
  },

  /**
   * 绑定事件
   */
  bindEvents(overlay) {
    // 主题切换
    overlay.body.querySelectorAll('.theme-card').forEach(card => {
      card.addEventListener('click', (e) => {
        if (card.dataset.locked === 'true') {
          this.showToast('该主题为会员专属，请升级会员');
          return;
        }
        const themeKey = card.dataset.theme;
        if (card.classList.contains('current')) return; // 已是当前主题
        Theme.captureClick(e);
        Theme.set(themeKey);
        this.showToast(`已切换至「${Store.themes[themeKey].name}」`);
        // 直接更新当前浮层 DOM，避免重建浮层导致旧浮层残留
        overlay.body.querySelectorAll('.theme-card').forEach(c => {
          const isCurrent = c === card;
          c.classList.toggle('current', isCurrent);
          const old = c.querySelector('.theme-card-current');
          if (old) old.remove();
          if (isCurrent) {
            const cur = document.createElement('div');
            cur.className = 'theme-card-current';
            cur.innerHTML = `${Utils.icon('check', 'icon-sm')} 当前`;
            c.appendChild(cur);
          }
        });
      });
    });

    // 字体大小切换
    overlay.body.querySelectorAll('.fontsize-option').forEach(opt => {
      opt.addEventListener('click', () => {
        const size = opt.dataset.size;
        Theme.setFontSize(size);
        // 同步预览区
        overlay.body.querySelectorAll('.fontsize-option').forEach(o => o.classList.remove('current'));
        opt.classList.add('current');
        // 触发预览区文字变化（CSS变量已生效）
        const preview = overlay.body.querySelector('#fontsize-preview');
        preview.style.opacity = '0.5';
        setTimeout(() => preview.style.opacity = '1', 150);
      });
    });

    // 升级入口
    overlay.body.querySelector('[data-action="upgrade"]')?.addEventListener('click', () => {
      overlay.close();
      setTimeout(() => MemberView.show(), 350);
    });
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
   * 创建覆盖屏
   */
  createScreen(title) {
    const overlay = document.createElement('div');
    overlay.className = 'theme-overlay';
    overlay.innerHTML = `
      <div class="theme-header">
        <button class="theme-back" data-action="close">${Utils.icon('arrowLeft', 'icon')}</button>
        <div class="theme-title">${title}</div>
        <div style="width:36px"></div>
      </div>
      <div class="theme-body"></div>
    `;
    document.getElementById('view-profile').appendChild(overlay);
    setTimeout(() => overlay.classList.add('show'), 10);

    const body = overlay.querySelector('.theme-body');
    const close = () => {
      overlay.classList.remove('show');
      setTimeout(() => overlay.remove(), 350);
    };
    overlay.querySelector('[data-action="close"]').addEventListener('click', close);

    return { overlay, body, close };
  },

  /**
   * 显示提示
   */
  showToast(msg) {
    let toast = document.getElementById('theme-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'theme-toast';
      toast.className = 'theme-toast';
      document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => toast.classList.remove('show'), 1800);
  },
};
