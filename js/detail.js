/* ============================================
   灵涌 MindSpring - 灵感详情视图
   ============================================ */

const DetailView = {
  inspiration: null,

  /**
   * 标签彩色胶囊调色板（暖色系）+ 嗅觉情绪形状
   * in5：每个调色板项对应一种"气味情绪"，附带独特 SVG 形状作为嗅觉暗示
   * 基于标签字符串 hash 值映射到稳定颜色与形状
   */
  tagPalette: [
    {
      bg: 'linear-gradient(135deg, rgba(212,163,115,0.20), rgba(232,201,168,0.12))',
      color: '#8B5A1E',
      shape: '<path d="M2 7 C2 3.5 5 1 5 1 C5 1 8 3.5 8 7 C8 9.2 6.2 11 5 11 C3.8 11 2 9.2 2 7 Z" fill="currentColor" opacity="0.85"/>', // 琥珀·水滴
    },
    {
      bg: 'linear-gradient(135deg, rgba(184,212,217,0.28), rgba(196,224,230,0.14))',
      color: '#5A8A93',
      shape: '<path d="M1 7 Q3 4 5 7 Q7 10 9 7" stroke="currentColor" stroke-width="1.4" fill="none" stroke-linecap="round"/>', // 雾蓝·水波
    },
    {
      bg: 'linear-gradient(135deg, rgba(217,197,184,0.32), rgba(232,219,206,0.18))',
      color: '#8B6F5C',
      shape: '<circle cx="5" cy="6" r="3.2" fill="currentColor" opacity="0.8"/><circle cx="5" cy="6" r="1.2" fill="rgba(255,255,255,0.5)"/>', // 暖陶·圆石
    },
    {
      bg: 'linear-gradient(135deg, rgba(224,180,150,0.24), rgba(244,208,168,0.12))',
      color: '#A56B3A',
      shape: '<g stroke="currentColor" stroke-width="1.3" stroke-linecap="round"><line x1="5" y1="2" x2="5" y2="10"/><line x1="2.5" y1="3.5" x2="2.5" y2="8.5"/><line x1="7.5" y1="3.5" x2="7.5" y2="8.5"/></g>', // 沙金·光束
    },
    {
      bg: 'linear-gradient(135deg, rgba(196,180,160,0.26), rgba(216,200,180,0.12))',
      color: '#7A6A4F',
      shape: '<path d="M5 1 C7 3 7.5 5.5 6 8 C5.5 9 4.5 9 4 8 C2.5 5.5 3 3 5 1 Z" fill="currentColor" opacity="0.75"/><line x1="5" y1="3" x2="5" y2="9" stroke="rgba(255,255,255,0.4)" stroke-width="0.8"/>', // 麻褐·叶
    },
    {
      bg: 'linear-gradient(135deg, rgba(232,201,168,0.28), rgba(212,180,140,0.14))',
      color: '#9C7B45',
      shape: '<g fill="currentColor"><ellipse cx="5" cy="6" rx="1" ry="3" opacity="0.85"/><ellipse cx="2.5" cy="5" rx="0.8" ry="2.4" opacity="0.6" transform="rotate(-25 2.5 5)"/><ellipse cx="7.5" cy="5" rx="0.8" ry="2.4" opacity="0.6" transform="rotate(25 7.5 5)"/></g>', // 麦芽·谷穗
    },
  ],

  /**
   * 渲染详情
   */
  render(params) {
    const id = params?.id || state.currentInspirationId;
    this.inspiration = state.data.inspirations.find(i => i.id === id);

    if (!this.inspiration) {
      Router.go('home');
      return;
    }
    state.currentInspirationId = id;

    const el = document.getElementById('view-detail');
    el.innerHTML = `
      <div class="detail-view">
        <div class="detail-bg"></div>

        <div class="detail-header">
          <button class="detail-back" data-action="back">${Utils.icon('arrowLeft', 'icon')}</button>
          <div class="detail-actions-spacer"></div>
        </div>

        <div class="detail-content scroll-y">
          <div class="detail-meta">
            <div class="detail-meta-info">
              <div class="detail-meta-badges">
                <span class="detail-type-badge ${this.inspiration.type}">
                  ${this.getTypeIcon()}
                  ${this.getTypeName()}
                </span>
                <span class="detail-maturity-badge m${this.inspiration.maturityLevel}">
                  ${Utils.maturityLabel(this.inspiration.maturityLevel)}
                </span>
                ${this.inspiration.isExample ? `<span class="detail-example-badge">示例</span>` : ''}
              </div>
              <span class="detail-time">${Utils.formatDate(this.inspiration.createdAt, 'full')}</span>
            </div>
            ${this.renderThermometer()}
          </div>

          <div class="detail-card maturity-${this.inspiration.maturityLevel}">
            <div class="detail-text">${Utils.escape(this.inspiration.content)}</div>

            ${this.renderMedia()}

            ${this.inspiration.tags.length ? `
              <div class="detail-tags">
                ${this.inspiration.tags.map(t => {
                  const c = this.tagColor(t);
                  return `<span class="detail-tag" style="background:${c.bg};color:${c.color}">
                    <svg class="detail-tag-shape" viewBox="0 0 10 12" aria-hidden="true" focusable="false" style="color:${c.color}">${c.shape}</svg>
                    <span class="detail-tag-text">${Utils.escape(t)}</span>
                  </span>`;
                }).join('')}
              </div>
            ` : ''}
          </div>

          <button class="detail-incubate-btn" data-action="incubate">
            ${Utils.icon('flame', 'icon')}
            <div class="detail-incubate-btn-text">
              <span>孵化这个灵感</span>
              <span class="detail-incubate-btn-sub">通过对话追问，深度发酵</span>
            </div>
          </button>

          ${this.renderRelated()}
        </div>

        <div class="detail-bottom-bar">
          <button class="detail-action-btn" data-action="aiextend" title="AI延展">
            ${Utils.icon('sparkle', 'icon-sm')}
            <span class="detail-action-btn-label">延展</span>
          </button>
          <button class="detail-action-btn" data-action="tobox" title="存入盒子">
            ${Utils.icon('grid', 'icon-sm')}
            <span class="detail-action-btn-label">存盒</span>
          </button>
          <button class="detail-action-btn" data-action="edit" title="编辑">
            ${Utils.icon('edit', 'icon-sm')}
            <span class="detail-action-btn-label">编辑</span>
          </button>
          <button class="detail-action-btn danger" data-action="delete" title="删除">
            ${Utils.icon('trash', 'icon-sm')}
            <span class="detail-action-btn-label">删除</span>
          </button>
        </div>

        <div class="detail-delete-modal" id="delete-modal">
          <div class="detail-delete-box">
            <div class="detail-delete-title">删除这个灵感？</div>
            <div class="detail-delete-desc">删除后无法恢复，灵感将永久消散</div>
            <div class="detail-delete-actions">
              <button class="detail-delete-cancel" id="delete-cancel">取消</button>
              <button class="detail-delete-confirm" id="delete-confirm">确认删除</button>
            </div>
          </div>
        </div>
      </div>
    `;

    this.bindEvents();
  },

  /**
   * 根据标签字符串计算稳定颜色（基于 hash 映射）
   */
  tagColor(tag) {
    let hash = 0;
    for (let i = 0; i < tag.length; i++) {
      hash = (hash * 31 + tag.charCodeAt(i)) | 0;
    }
    return this.tagPalette[Math.abs(hash) % this.tagPalette.length];
  },

  /**
   * 灵感温度计 - 竖向形态
   * 球状底座 + 管状进度 + 刻度 + 热感光晕
   * 液态(萌芽) → 半固态(发酵中) → 固态(成熟)
   */
  renderThermometer() {
    const level = this.inspiration.maturityLevel || 1;
    const steps = ['成熟', '发酵中', '萌芽']; // 自上而下：高 → 低
    return `
      <div class="detail-thermometer lvl-${level}" title="灵感成熟度：${Utils.maturityLabel(level)}">
        <div class="detail-thermometer-scale">
          ${steps.map((label, i) => {
            const stepLevel = 3 - i; // 3, 2, 1
            return `
              <span class="detail-thermometer-tick ${stepLevel <= level ? 'reached' : ''}">
                <span class="detail-thermometer-tick-mark"></span>
                <span class="detail-thermometer-tick-label">${label}</span>
              </span>
            `;
          }).join('')}
        </div>
        <div class="detail-thermometer-body">
          <div class="detail-thermometer-tube">
            <div class="detail-thermometer-fill"></div>
            <div class="detail-thermometer-shine"></div>
          </div>
          <div class="detail-thermometer-bulb">
            <div class="detail-thermometer-bulb-glow"></div>
          </div>
        </div>
      </div>
    `;
  },

  /**
   * 获取类型图标
   */
  getTypeIcon() {
    const icons = { text: '✎', voice: '♪', image: '◉' };
    return icons[this.inspiration.type] || '✎';
  },

  getTypeName() {
    return { text: '文字', voice: '语音', image: '图片' }[this.inspiration.type] || '文字';
  },

  /**
   * 渲染媒体
   */
  renderMedia() {
    if (this.inspiration.type === 'voice') {
      return `
        <div class="detail-media">
          <div class="detail-voice-player">
            <button class="detail-voice-play">${Utils.icon('sparkle', 'icon-sm')}</button>
            <div class="detail-voice-wave">
              ${Array.from({ length: 24 }, () => `<span class="bar" style="height:${Math.random() * 16 + 4}px"></span>`).join('')}
            </div>
            <span class="detail-voice-duration">0:23</span>
          </div>
        </div>
      `;
    }
    if (this.inspiration.type === 'image') {
      return `
        <div class="detail-media">
          <div class="detail-image-placeholder">
            <span>📷 图片附件（演示）</span>
          </div>
        </div>
      `;
    }
    return '';
  },

  /**
   * 渲染关联灵感（横向滚动卡片）
   */
  renderRelated() {
    const connections = state.data.connections.filter(c =>
      c.sourceId === this.inspiration.id || c.targetId === this.inspiration.id
    );

    const relatedIds = connections.map(c =>
      c.sourceId === this.inspiration.id ? c.targetId : c.sourceId
    );

    const related = relatedIds
      .map(id => state.data.inspirations.find(i => i.id === id))
      .filter(Boolean);

    // AI 联想：基于标签相似度推荐
    const aiSuggestions = state.data.inspirations
      .filter(i => i.id !== this.inspiration.id && !relatedIds.includes(i.id))
      .filter(i => i.tags.some(t => this.inspiration.tags.includes(t)))
      .slice(0, 2);

    const allRelated = [...related, ...aiSuggestions];

    if (allRelated.length === 0) return '';

    return `
      <div class="detail-related">
        <div class="detail-section-title">
          ${Utils.icon('sparkle', 'icon-sm')}
          相关联的灵感
        </div>
        <div class="detail-related-scroll">
          ${allRelated.map((ins, i) => {
            // 仅 AI 联想的卡片（后 aiSuggestions.length 张）才打 AI 标
            const isAi = i >= related.length;
            return `
              <div class="detail-related-card${isAi ? ' ai-suggested' : ''}" data-id="${ins.id}">
                <div class="detail-related-content">${Utils.escape(ins.content)}</div>
                <div class="detail-related-meta">
                  <span>${Utils.formatDate(ins.createdAt, 'short')}</span>
                  <span>·</span>
                  <span>${ins.tags[0] || '无标签'}</span>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  },

  /**
   * 绑定事件
   */
  bindEvents() {
    const el = document.getElementById('view-detail');

    el.querySelector('[data-action="back"]').addEventListener('click', () => Router.back());
    el.querySelector('[data-action="edit"]').addEventListener('click', () => this.edit());

    el.querySelector('[data-action="aiextend"]')?.addEventListener('click', () => {
      AIExtend.showMenu(this.inspiration.id);
    });

    el.querySelector('[data-action="tobox"]')?.addEventListener('click', () => {
      BoxPicker.show(this.inspiration.id, () => {
        // 存入后可选刷新盒子计数等
      });
    });

    el.querySelector('[data-action="delete"]').addEventListener('click', () => {
      document.getElementById('delete-modal').classList.add('show');
    });

    document.getElementById('delete-cancel').addEventListener('click', () => {
      document.getElementById('delete-modal').classList.remove('show');
    });

    document.getElementById('delete-confirm').addEventListener('click', () => this.delete());

    el.querySelector('[data-action="incubate"]').addEventListener('click', (e) => {
      Utils.rippleEffect(e, e.currentTarget);
      Router.go('incubator', this.inspiration.id);
    });

    el.querySelectorAll('.detail-related-card').forEach(card => {
      card.addEventListener('click', () => {
        Router.go('detail', card.dataset.id);
      });
    });
  },

  /**
   * 编辑
   */
  edit() {
    if (this.isDeleting) return;
    // 跳转到闪电卡编辑模式，并通过路由参数传递原灵感 id
    Router.go('flashcard', this.inspiration.id);
    // 监听 flashcardReady 事件（事件驱动替代 setTimeout），并保留兜底计时器
    let filled = false;
    const fillContent = () => {
      if (filled) return;
      filled = true;
      const input = document.getElementById('flashcard-input');
      if (input && this.inspiration) {
        input.value = this.inspiration.content;
        // 同步回填原灵感的 type 与 tags
        input.dataset.type = this.inspiration.type || 'text';
        if (window.FlashCardView) {
          FlashCardView.tags = [...(this.inspiration.tags || [])];
          FlashCardView.editingId = this.inspiration.id;
          if (typeof FlashCardView.renderTags === 'function') FlashCardView.renderTags();
        }
        const doneBtn = document.getElementById('flashcard-done');
        if (doneBtn) doneBtn.disabled = false;
      }
      window.removeEventListener('flashcardReady', fillContent);
      clearTimeout(fallbackTimer);
    };
    window.addEventListener('flashcardReady', fillContent);
    // 兜底：极端情况下事件未触发（如视图已渲染），1.5s 后尝试填充
    const fallbackTimer = setTimeout(fillContent, 1500);
  },

  /**
   * 删除（带卡片淡出动效）
   */
  delete() {
    if (this.isDeleting) return;
    this.isDeleting = true;
    const modal = document.getElementById('delete-modal');
    if (modal) modal.classList.remove('show');

    const cardEl = document.querySelector('#view-detail .detail-card');
    if (cardEl) {
      cardEl.classList.add('card-removing');
      setTimeout(() => this._commitDelete(), 300);
    } else {
      this._commitDelete();
    }
  },

  _commitDelete() {
    const idx = state.data.inspirations.findIndex(i => i.id === this.inspiration.id);
    if (idx >= 0) {
      state.data.inspirations.splice(idx, 1);
      // 删除相关连接
      state.data.connections = state.data.connections.filter(c =>
        c.sourceId !== this.inspiration.id && c.targetId !== this.inspiration.id
      );
      // 同步清理所有盒子中的引用，并触发飞书自动同步
      const now = new Date().toISOString();
      state.data.boxes.forEach(b => {
        if (b.inspirationIds && b.inspirationIds.includes(this.inspiration.id)) {
          b.inspirationIds = b.inspirationIds.filter(x => x !== this.inspiration.id);
          b.updatedAt = now;
          if (typeof Feishu !== 'undefined') Feishu.autoSync(b.id);
        }
      });
      // 清理该灵感的飞书同步记录
      if (state.data.feishuSync && state.data.feishuSync[this.inspiration.id]) {
        delete state.data.feishuSync[this.inspiration.id];
      }
      Store.save(state.data);
    }
    Router.go('home');
  },
};
