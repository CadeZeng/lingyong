/* ============================================
   灵涌 MindSpring - 帮助与反馈页
   FAQ / 联系客服 / 意见反馈 / 版本信息
   ============================================ */

const HelpView = {
  /**
   * 打开帮助与反馈页
   */
  show() {
    this.render();
  },

  /**
   * 渲染帮助页
   */
  render() {
    const overlay = this.createScreen('帮助与反馈');

    overlay.body.innerHTML = `
      <div class="help-hero">
        <div class="help-hero-icon">${Utils.icon('sparkle', 'icon-lg')}</div>
        <div class="help-hero-title">需要一点帮助？</div>
        <div class="help-hero-desc">这里有一些常被问起的问题<br>也可以直接告诉我们你的想法</div>
      </div>

      <div class="help-section">
        <div class="help-section-title">
          ${Utils.icon('bookmark', 'icon-sm')}
          <span>常见问题</span>
        </div>
        <div class="help-faq-list">
          ${this.renderFAQs()}
        </div>
      </div>

      <div class="help-section">
        <div class="help-section-title">
          ${Utils.icon('user', 'icon-sm')}
          <span>联系客服</span>
        </div>
        <div class="help-contact-card">
          <div class="help-contact-qr">
            <div class="qr-placeholder">
              <div class="qr-pattern"></div>
              <div class="qr-label">客服微信</div>
            </div>
          </div>
          <div class="help-contact-info">
            <div class="help-contact-title">扫码添加客服</div>
            <div class="help-contact-desc">
              工作日 9:00-18:00<br>
              平均响应时间 2 小时
            </div>
            <button class="help-contact-btn" data-action="online-service">
              ${Utils.icon('sparkle', 'icon-sm')}
              <span>在线客服</span>
            </button>
          </div>
        </div>
      </div>

      <div class="help-section">
        <div class="help-section-title">
          ${Utils.icon('edit', 'icon-sm')}
          <span>意见反馈</span>
        </div>
        <div class="help-feedback-card">
          <div class="feedback-type-row">
            ${this.renderFeedbackTypes()}
          </div>
          <div class="feedback-textarea-wrap">
            <textarea class="feedback-textarea" id="feedback-content" placeholder="说说你的想法、建议或遇到的问题..." maxlength="500"></textarea>
            <div class="feedback-counter"><span id="feedback-count">0</span>/500</div>
          </div>
          <div class="feedback-images" id="feedback-images">
            <div class="feedback-image-add" data-action="add-image">
              ${Utils.icon('image', 'icon-sm')}
              <span>添加图片</span>
            </div>
          </div>
          <div class="feedback-contact-input">
            <input type="text" id="feedback-contact" placeholder="联系方式（选填，便于我们回复你）">
          </div>
          <button class="feedback-submit-btn" data-action="submit-feedback">
            ${Utils.icon('send', 'icon-sm')}
            <span>提交反馈</span>
          </button>
        </div>
      </div>

      <div class="help-section">
        <div class="help-section-title">
          ${Utils.icon('clock', 'icon-sm')}
          <span>关于灵涌</span>
        </div>
        <div class="help-about-card">
          <div class="help-about-header">
            <div class="help-about-logo">灵涌</div>
            <div class="help-about-version">
              <div class="version-num">v${Store.changelog[0].version}</div>
              <div class="version-date">${Utils.formatDate(Store.changelog[0].date, 'short')}</div>
            </div>
          </div>
          <div class="help-changelog">
            ${Store.changelog.map(c => `
              <div class="changelog-item">
                <div class="changelog-version">v${c.version} · ${Utils.formatDate(c.date, 'short')}</div>
                <ul class="changelog-list">
                  ${c.notes.map(n => `<li>${n}</li>`).join('')}
                </ul>
              </div>
            `).join('')}
          </div>
        </div>
      </div>

      <div class="help-section">
        <div class="help-links">
          <div class="help-link-item" data-action="user-agreement">
            <div class="help-link-text">用户协议</div>
            <div class="help-link-arrow">${Utils.icon('chevronRight', 'icon-sm')}</div>
          </div>
          <div class="help-link-item" data-action="privacy">
            <div class="help-link-text">隐私政策</div>
            <div class="help-link-arrow">${Utils.icon('chevronRight', 'icon-sm')}</div>
          </div>
          <div class="help-link-item" data-action="open-source">
            <div class="help-link-text">开源许可</div>
            <div class="help-link-arrow">${Utils.icon('chevronRight', 'icon-sm')}</div>
          </div>
        </div>
      </div>

      <div class="help-footer">
        灵涌 MindSpring<br>
        © 2026 · 让灵感静静发酵
      </div>
    `;

    this.bindEvents(overlay);
  },

  /**
   * 渲染 FAQ 折叠面板
   */
  renderFAQs() {
    return Store.faqs.map((f, i) => `
      <div class="faq-item ${i === 0 ? 'open' : ''}" data-faq-idx="${i}">
        <div class="faq-question">
          <span class="faq-q-text">${f.q}</span>
          <span class="faq-arrow">${Utils.icon('chevronDown', 'icon-sm')}</span>
        </div>
        <div class="faq-answer-wrap">
          <div class="faq-answer">${f.a}</div>
        </div>
      </div>
    `).join('');
  },

  /**
   * 渲染反馈类型
   */
  renderFeedbackTypes() {
    const types = [
      { key: 'bug', label: '问题反馈', emoji: '🐛' },
      { key: 'suggestion', label: '功能建议', emoji: '💡' },
      { key: 'other', label: '其他想法', emoji: '✨' },
    ];
    return types.map((t, i) => `
      <div class="feedback-type ${i === 0 ? 'current' : ''}" data-type="${t.key}">
        <span class="feedback-type-emoji">${t.emoji}</span>
        <span>${t.label}</span>
      </div>
    `).join('');
  },

  /**
   * 绑定事件
   */
  bindEvents(overlay) {
    // FAQ 折叠
    overlay.body.querySelectorAll('.faq-item').forEach(item => {
      const q = item.querySelector('.faq-question');
      q.addEventListener('click', () => {
        const isOpen = item.classList.contains('open');
        // 关闭其他
        overlay.body.querySelectorAll('.faq-item').forEach(o => o.classList.remove('open'));
        if (!isOpen) item.classList.add('open');
      });
    });

    // 反馈类型选择
    let currentType = 'bug';
    overlay.body.querySelectorAll('.feedback-type').forEach(t => {
      t.addEventListener('click', () => {
        overlay.body.querySelectorAll('.feedback-type').forEach(o => o.classList.remove('current'));
        t.classList.add('current');
        currentType = t.dataset.type;
      });
    });

    // 字数统计
    const textarea = overlay.body.querySelector('#feedback-content');
    const counter = overlay.body.querySelector('#feedback-count');
    textarea.addEventListener('input', () => {
      counter.textContent = textarea.value.length;
    });

    // 添加图片（演示）
    let imageCount = 0;
    overlay.body.querySelector('[data-action="add-image"]').addEventListener('click', () => {
      if (imageCount >= 3) {
        this.showToast('最多添加 3 张图片');
        return;
      }
      imageCount++;
      const imgWrap = overlay.body.querySelector('#feedback-images');
      const imgItem = document.createElement('div');
      imgItem.className = 'feedback-image-item';
      imgItem.innerHTML = `
        <div class="feedback-image-placeholder">${Utils.icon('image', 'icon-sm')}</div>
        <button class="feedback-image-remove" data-idx="${imageCount}">${Utils.icon('close', 'icon-sm')}</button>
      `;
      imgWrap.insertBefore(imgItem, imgWrap.querySelector('.feedback-image-add'));
      imgItem.querySelector('.feedback-image-remove').addEventListener('click', (e) => {
        e.stopPropagation();
        imgItem.remove();
        // 防止快速双击导致 imageCount 变为负数，从而绕过 3 张上限
        imageCount = Math.max(0, imageCount - 1);
      });
    });

    // 提交反馈
    overlay.body.querySelector('[data-action="submit-feedback"]').addEventListener('click', () => {
      const content = textarea.value.trim();
      if (!content) {
        this.showToast('请填写反馈内容');
        return;
      }
      const contact = overlay.body.querySelector('#feedback-contact').value.trim();
      const fb = {
        id: Utils.uid('fb'),
        type: currentType,
        content,
        images: imageCount,
        contact: contact || '',
        createdAt: new Date().toISOString(),
      };
      // feedbacks 数组防御性初始化，避免 resetData 后未恢复导致崩溃
      if (!Array.isArray(state.data.feedbacks)) state.data.feedbacks = [];
      state.data.feedbacks.unshift(fb);
      state.save();
      this.showToast('感谢你的反馈，我们已收到');
      setTimeout(() => overlay.close(), 800);
    });

    // 在线客服
    overlay.body.querySelector('[data-action="online-service"]').addEventListener('click', () => {
      this.showToast('在线客服功能演示中');
    });

    // 链接项
    overlay.body.querySelectorAll('[data-action="user-agreement"], [data-action="privacy"], [data-action="open-source"]').forEach(item => {
      item.addEventListener('click', () => {
        const labels = {
          'user-agreement': '用户协议',
          'privacy': '隐私政策',
          'open-source': '开源许可',
        };
        this.showToast(`${labels[item.dataset.action]} - 演示中`);
      });
    });
  },

  /**
   * 创建覆盖屏
   */
  createScreen(title) {
    const overlay = document.createElement('div');
    overlay.className = 'help-overlay';
    overlay.innerHTML = `
      <div class="help-header">
        <button class="help-back" data-action="close">${Utils.icon('arrowLeft', 'icon')}</button>
        <div class="help-title">${title}</div>
        <div style="width:36px"></div>
      </div>
      <div class="help-body"></div>
    `;
    document.getElementById('view-profile').appendChild(overlay);
    setTimeout(() => overlay.classList.add('show'), 10);

    const body = overlay.querySelector('.help-body');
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
    let toast = document.getElementById('help-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'help-toast';
      toast.className = 'help-toast';
      document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => toast.classList.remove('show'), 2000);
  },
};
