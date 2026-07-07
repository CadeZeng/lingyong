/* ============================================
   灵涌 MindSpring - AI激发延展视图
   续写/扩写、更换风格、生成思维导图
   数据来源：mockAIResponse(type, params)
   ============================================ */

const AIExtend = {
  inspiration: null,
  mode: null,        // continue | style | mindmap
  result: null,
  typingTimer: null,
  timers: [],
  lastRestyleStyle: null,
  lastRestyleCustom: '',

  /** 大赛模式判断（跳过次数限制） */
  isCompetitionMode() {
    return typeof IS_COMPETITION_MODE !== 'undefined' && IS_COMPETITION_MODE;
  },

  /**
   * 创建结果浮层（统一入口，挂载到 #app）
   * 返回 overlay 元素，内部含 #extend-result-body 与 #extend-result-footer
   */
  createOverlay(title, opts = {}) {
    const existing = document.getElementById('extend-result-overlay');
    if (existing) existing.remove();
    this.clearTimers();

    const overlay = document.createElement('div');
    overlay.className = 'extend-result-overlay';
    overlay.id = 'extend-result-overlay';
    overlay.innerHTML = `
      <div class="extend-result-header">
        <button class="extend-result-back" data-action="close">${Utils.icon('arrowLeft', 'icon')}</button>
        <div class="extend-result-title">${Utils.escape(title)}</div>
        <div class="extend-result-badge">${Utils.escape(opts.badge || 'AI 生成')}</div>
      </div>
      <div class="extend-result-body" id="extend-result-body"></div>
      <div class="extend-result-footer" id="extend-result-footer"></div>
    `;
    const mount = document.getElementById('app') || document.body;
    mount.appendChild(overlay);
    setTimeout(() => overlay.classList.add('show'), 10);

    overlay.querySelector('[data-action="close"]').addEventListener('click', () => this.closeOverlay(overlay));
    return overlay;
  },

  closeOverlay(overlay) {
    this.clearTimers();
    if (!overlay) return;
    overlay.classList.remove('show');
    setTimeout(() => overlay.remove(), 350);
  },

  closeAllOverlays() {
    this.clearTimers();
    const mount = document.getElementById('app') || document.body;
    if (!mount) return;
    mount.querySelectorAll('.extend-result-overlay, .extend-choice-overlay, .extend-menu-overlay').forEach(o => {
      o.classList.remove('show');
      setTimeout(() => o.remove(), 350);
    });
  },

  /** 清除所有打字机定时器（同时清理 setTimeout 与 setInterval） */
  clearTimers() {
    if (Array.isArray(this.timers)) this.timers.forEach(t => { clearTimeout(t); clearInterval(t); });
    this.timers = [];
    if (this.typingTimer) { clearInterval(this.typingTimer); this.typingTimer = null; }
  },

  /* ===== 入口：底部菜单 ===== */
  showMenu(inspirationId) {
    this.inspiration = state.data.inspirations.find(i => i.id === inspirationId);
    if (!this.inspiration) return;

    const isComp = this.isCompetitionMode();
    let remaining = null;
    if (!isComp) {
      remaining = state.getExtendRemaining();
      if (remaining === 0) {
        this.showToast('今日延展次数已用完，升级会员解锁更多');
        return;
      }
    }

    const overlay = document.createElement('div');
    overlay.className = 'extend-menu-overlay';
    overlay.id = 'extend-menu-overlay';
    overlay.innerHTML = `
      <div class="extend-menu">
        <div class="extend-menu-handle"></div>
        <div class="extend-menu-title">AI 激发延展</div>
        ${isComp
          ? `<div class="extend-menu-sub">大赛模式 · 无限延展</div>`
          : `<div class="extend-menu-sub">今日剩余 <span class="extend-menu-count">${remaining}</span> 次</div>`}
        <div class="extend-options">
          <div class="extend-option" data-mode="continue">
            <div class="extend-option-icon">📝</div>
            <div class="extend-option-text">
              <div class="extend-option-name">续写/扩写</div>
              <div class="extend-option-desc">AI 基于灵感内容延展 3 段</div>
            </div>
            <div class="extend-option-arrow">${Utils.icon('chevronRight', 'icon-sm')}</div>
          </div>
          <div class="extend-option" data-mode="style">
            <div class="extend-option-icon">🎭</div>
            <div class="extend-option-text">
              <div class="extend-option-name">更换风格</div>
              <div class="extend-option-desc">改写为正式/幽默/诗意等风格</div>
            </div>
            <div class="extend-option-arrow">${Utils.icon('chevronRight', 'icon-sm')}</div>
          </div>
          <div class="extend-option" data-mode="mindmap">
            <div class="extend-option-icon">🧠</div>
            <div class="extend-option-text">
              <div class="extend-option-name">生成思维导图</div>
              <div class="extend-option-desc">提取关键观点，生成层级结构</div>
            </div>
            <div class="extend-option-arrow">${Utils.icon('chevronRight', 'icon-sm')}</div>
          </div>
        </div>
      </div>
    `;
    document.getElementById('view-detail').appendChild(overlay);
    setTimeout(() => overlay.classList.add('show'), 10);

    const close = () => {
      overlay.classList.remove('show');
      setTimeout(() => overlay.remove(), 350);
    };
    overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
    overlay.querySelectorAll('.extend-option').forEach(opt => {
      opt.addEventListener('click', () => {
        close();
        setTimeout(() => this.startExtend(opt.dataset.mode), 200);
      });
    });
  },

  startExtend(mode) {
    if (!this.isCompetitionMode()) {
      if (!state.consumeExtendQuota()) {
        this.showToast('今日延展次数已用完');
        return;
      }
    }
    this.mode = mode;
    this.result = null;
    this.clearTimers();
    if (mode === 'mindmap') this.showMindmapFlow();
    else if (mode === 'style') this.showStylePicker();
    else this.showDirectionPicker();
  },

  /* ===== 续写/扩写：方向选择 ===== */
  showDirectionPicker() {
    const overlay = this.createOverlay('选择延展方向');
    const body = overlay.querySelector('#extend-result-body');
    const directions = [
      { key: 'forward',     icon: '➡️', name: '顺承延伸', desc: '按原文逻辑自然展开' },
      { key: 'reverse',     icon: '🔄', name: '反向辩证', desc: '从对立面展开论述' },
      { key: 'example',     icon: '💡', name: '举例说明', desc: '用具体场景或案例展开' },
      { key: 'crossdomain', icon: '🌌', name: '跨域联想', desc: '关联到其他领域的类比' },
    ];
    body.innerHTML = `
      <div class="extend-direction-intro">选择一个延展方向，AI 将生成 3 段内容，每段可独立采纳</div>
      <div class="extend-direction-list">
        ${directions.map(d => `
          <div class="extend-direction-item" data-dir="${d.key}">
            <div class="extend-direction-icon">${d.icon}</div>
            <div class="extend-direction-info">
              <div class="extend-direction-name">${d.name}</div>
              <div class="extend-direction-desc">${d.desc}</div>
            </div>
            <div class="extend-direction-arrow">${Utils.icon('chevronRight', 'icon-sm')}</div>
          </div>
        `).join('')}
      </div>
    `;
    body.querySelectorAll('.extend-direction-item').forEach(item => {
      item.addEventListener('click', () => {
        const dir = item.dataset.dir;
        this.closeOverlay(overlay);
        setTimeout(() => this.generateContinue(dir), 250);
      });
    });
  },

  async generateContinue(direction) {
    this.result = null;
    const overlay = this.createOverlay('续写/扩写');
    const body = overlay.querySelector('#extend-result-body');
    body.innerHTML = this.renderLoading('灵感正在涌来...');

    try {
      const res = await mockAIResponse('extend', { direction });
      if (!res || res.code !== 0 || !res.data || !Array.isArray(res.data.segments)) {
        throw new Error('bad response');
      }
      this.result = res.data;
      this.renderContinueResult(res.data, overlay);
    } catch (e) {
      this.showToast('生成失败，请重试');
      this.closeOverlay(overlay);
    }
  },

  renderContinueResult(data, overlay) {
    const body = overlay.querySelector('#extend-result-body');
    const footer = overlay.querySelector('#extend-result-footer');
    body.innerHTML = `
      <div class="extend-original">
        <div class="extend-original-label" id="original-toggle">
          <span>原始内容</span>
          <span class="extend-original-toggle-icon">${Utils.icon('chevronDown', 'icon-sm')}</span>
        </div>
        <div class="extend-original-text">${Utils.escape(this.inspiration.content)}</div>
      </div>
      <div class="extend-segments-label">
        <span class="ai-tag">AI 生成</span>
        <span>${Utils.escape(data.label)} · 共 ${data.segments.length} 段</span>
      </div>
      <div class="extend-segments" id="extend-segments"></div>
    `;
    footer.style.display = 'none';
    footer.innerHTML = this.renderRating();

    body.querySelector('#original-toggle').addEventListener('click', () => {
      body.querySelector('.extend-original').classList.toggle('expanded');
    });
    this.bindRating(footer);

    const segContainer = body.querySelector('#extend-segments');
    data.segments.forEach((seg, idx) => {
      const card = document.createElement('div');
      card.className = 'extend-segment-card';
      card.innerHTML = `
        <div class="extend-segment-index">第 ${idx + 1} 段</div>
        <div class="extend-segment-text" data-idx="${idx}"></div>
        <div class="extend-segment-actions" style="display:none;">
          <button class="extend-seg-btn adopt" data-act="adopt" data-idx="${idx}">采纳</button>
          <button class="extend-seg-btn delete" data-act="delete" data-idx="${idx}">删除</button>
        </div>
      `;
      segContainer.appendChild(card);
    });

    segContainer.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-act]');
      if (!btn || !segContainer.contains(btn)) return;
      const idx = parseInt(btn.dataset.idx, 10);
      if (btn.dataset.act === 'adopt') {
        this.handleAdopt(idx);
      } else if (btn.dataset.act === 'delete') {
        const card = btn.closest('.extend-segment-card');
        if (card) {
          card.classList.add('removing');
          setTimeout(() => card.remove(), 200);
        }
      }
    });

    let doneCount = 0;
    const total = data.segments.length;
    data.segments.forEach((seg, idx) => {
      // 将延迟启动 typewriter 的 setTimeout 也加入 timers，避免关闭浮层后定时器仍触发
      const t = setTimeout(() => {
        const target = segContainer.querySelector(`.extend-segment-text[data-idx="${idx}"]`);
        if (!target) return;
        const card = target.closest('.extend-segment-card');
        const actions = card.querySelector('.extend-segment-actions');
        this.typewriter(target, seg, () => {
          if (actions) actions.style.display = 'flex';
          doneCount++;
          if (doneCount >= total) footer.style.display = 'block';
        });
      }, idx * 400);
      this.timers.push(t);
    });
  },

  handleAdopt(idx) {
    if (!this.result || !this.result.segments) return;
    const seg = this.result.segments[idx];
    if (!seg) return;
    this.showChoiceModal('采纳这段内容', [
      { key: 'append', label: '追加到原文', desc: '将内容追加到原灵感末尾' },
      { key: 'branch', label: '创建分支灵感', desc: '生成新灵感并关联原灵感' },
    ], (key) => {
      if (key === 'append') {
        // 追加会修改原灵感，二次确认避免误操作
        this.showConfirm('确定要追加到原文吗？', '此操作将修改原灵感内容，无法撤销。', () => {
          this.inspiration.content = (this.inspiration.content || '') + '\n\n' + seg;
          // 每条灵感仅提升一次 maturityLevel，避免反复采纳刷等级
          if (!this._adoptedSet) this._adoptedSet = new Set();
          if (!this._adoptedSet.has(idx)) {
            this.inspiration.maturityLevel = Math.min(3, (this.inspiration.maturityLevel || 1) + 1);
            this._adoptedSet.add(idx);
          }
          state.save();
          this.showToast('已追加到原文');
          this.closeAllOverlays();
          if (window.Views && Views.detail) Views.detail.render({ id: this.inspiration.id });
        });
      } else if (key === 'branch') {
        // 分支创建不修改原灵感，无需二次确认
        const newIns = {
          id: Utils.uid('ins'),
          type: 'text',
          content: seg,
          mediaUrl: null,
          tags: [...(this.inspiration.tags || []), '#延展'],
          maturityLevel: 1,
          createdAt: new Date().toISOString(),
          x: Math.random() * 300 + 40,
          y: Math.random() * 400 + 60,
        };
        state.data.inspirations.unshift(newIns);
        state.data.connections.push({
          id: Utils.uid('conn'),
          sourceId: this.inspiration.id,
          targetId: newIns.id,
          relationNote: 'AI延展生成',
          createdBy: 'AI',
        });
        state.save();
        this.showToast('已创建分支灵感并关联');
        this.closeAllOverlays();
      }
    });
  },

  /** 二次确认弹窗（用于不可撤销操作） */
  showConfirm(title, message, onConfirm) {
    const modal = document.createElement('div');
    modal.className = 'extend-choice-overlay';
    modal.innerHTML = `
      <div class="extend-choice-modal">
        <div class="extend-choice-title">${Utils.escape(title)}</div>
        ${message ? `<div class="extend-choice-desc" style="text-align:center; padding:0 var(--space-4) var(--space-3);">${Utils.escape(message)}</div>` : ''}
        <div class="extend-choice-list">
          <div class="extend-choice-item" data-key="confirm">
            <div class="extend-choice-label">确定</div>
          </div>
        </div>
        <button class="extend-choice-cancel" data-key="">取消</button>
      </div>
    `;
    const mount = document.getElementById('app') || document.body;
    mount.appendChild(modal);
    setTimeout(() => modal.classList.add('show'), 10);
    const close = (key) => {
      modal.classList.remove('show');
      setTimeout(() => modal.remove(), 250);
      if (key === 'confirm' && onConfirm) onConfirm();
    };
    modal.addEventListener('click', (e) => { if (e.target === modal) close(''); });
    modal.querySelectorAll('[data-key]').forEach(el => {
      el.addEventListener('click', () => close(el.dataset.key));
    });
  },

  /* ===== 更换风格 ===== */
  showStylePicker() {
    const overlay = this.createOverlay('选择风格');
    const body = overlay.querySelector('#extend-result-body');
    const styles = [
      { key: 'formal',      emoji: '📊', name: '更正式',   desc: '商务报告' },
      { key: 'humorous',    emoji: '😄', name: '更幽默',   desc: '脱口秀' },
      { key: 'poetic',      emoji: '🌸', name: '更诗意',   desc: '散文诗' },
      { key: 'concise',     emoji: '✂️', name: '更简洁',   desc: '黄金摘要' },
      { key: 'story',       emoji: '📖', name: '故事化',   desc: '场景叙事' },
      { key: 'academic',    emoji: '🎓', name: '学术化',   desc: '学术论文' },
      { key: 'xiaohongshu', emoji: '📕', name: '小红书体', desc: '种草文风' },
      { key: 'custom',      emoji: '✨', name: '自定义',   desc: '描述你想要的风格' },
    ];
    body.innerHTML = `
      <div class="extend-direction-intro">选择目标风格，AI 将基于原文改写</div>
      <div class="extend-style-grid">
        ${styles.map(s => `
          <div class="extend-style-option" data-style="${s.key}">
            <div class="extend-style-emoji">${s.emoji}</div>
            <div class="extend-style-name">${s.name}</div>
            <div class="extend-style-desc">${s.desc}</div>
          </div>
        `).join('')}
      </div>
      <div class="extend-style-custom" id="custom-style-wrap" style="display:none;">
        <input class="extend-style-input" id="custom-style-input" placeholder="描述你想要的风格，如：武侠风、文言文...">
      </div>
      <div class="extend-style-confirm">
        <button class="extend-action-primary" id="style-confirm" disabled>生成改写</button>
      </div>
    `;

    let selectedStyle = null;
    const confirmBtn = body.querySelector('#style-confirm');
    const customWrap = body.querySelector('#custom-style-wrap');

    body.querySelectorAll('.extend-style-option').forEach(opt => {
      opt.addEventListener('click', () => {
        body.querySelectorAll('.extend-style-option').forEach(o => o.classList.remove('selected'));
        opt.classList.add('selected');
        selectedStyle = opt.dataset.style;
        if (selectedStyle === 'custom') {
          customWrap.style.display = 'block';
          body.querySelector('#custom-style-input').focus();
        } else {
          customWrap.style.display = 'none';
        }
        confirmBtn.disabled = false;
      });
    });

    confirmBtn.addEventListener('click', () => {
      if (!selectedStyle) return;
      const customDesc = selectedStyle === 'custom'
        ? body.querySelector('#custom-style-input').value.trim()
        : '';
      if (selectedStyle === 'custom' && !customDesc) {
        this.showToast('请描述你想要的风格');
        return;
      }
      this.closeOverlay(overlay);
      setTimeout(() => this.generateRestyle(selectedStyle, customDesc), 250);
    });
  },

  async generateRestyle(style, customDesc) {
    this.lastRestyleStyle = style;
    this.lastRestyleCustom = customDesc || '';
    this.result = null;
    const overlay = this.createOverlay('风格改写');
    const body = overlay.querySelector('#extend-result-body');
    body.innerHTML = this.renderLoading('灵感正在涌来...');

    try {
      const res = await mockAIResponse('restyle', { style, customDesc: this.lastRestyleCustom });
      if (!res || res.code !== 0 || !res.data || !res.data.text) {
        throw new Error('bad response');
      }
      this.result = res.data;
      this.renderRestyleResult(res.data, overlay);
    } catch (e) {
      this.showToast('生成失败，请重试');
      this.closeOverlay(overlay);
    }
  },

  renderRestyleResult(data, overlay) {
    const body = overlay.querySelector('#extend-result-body');
    const footer = overlay.querySelector('#extend-result-footer');
    body.innerHTML = `
      <div class="extend-restyle-original">
        <div class="extend-restyle-section-label">原文</div>
        <div class="extend-restyle-text">${Utils.escape(this.inspiration.content)}</div>
      </div>
      <div class="extend-restyle-ai">
        <div class="extend-restyle-section-label">
          <span class="ai-tag">AI 生成</span>
          <span>${Utils.escape(data.styleLabel)} 风格</span>
        </div>
        <div class="extend-restyle-text" id="generated-text"></div>
      </div>
    `;
    footer.style.display = 'none';
    footer.innerHTML = `
      <div class="extend-actions">
        <div class="extend-actions-row">
          <button class="extend-action-btn" data-act="regenerate">${Utils.icon('refresh', 'icon-sm')} 重新生成</button>
          <button class="extend-action-btn" data-act="edit">${Utils.icon('edit', 'icon-sm')} 编辑结果</button>
        </div>
        <button class="extend-action-primary" data-act="append">插入到原文</button>
        <button class="extend-action-btn" data-act="save-new">${Utils.icon('plus', 'icon-sm')} 单独保存为新灵感</button>
        ${this.renderRating()}
      </div>
    `;
    this.typewriter(body.querySelector('#generated-text'), data.text, () => {
      footer.style.display = 'block';
    });
    footer.querySelectorAll('[data-act]').forEach(btn => {
      btn.addEventListener('click', () => this.handleRestyleAction(btn.dataset.act, overlay));
    });
    this.bindRating(footer);
  },

  handleRestyleAction(act, overlay) {
    if (act === 'regenerate') {
      this.closeOverlay(overlay);
      setTimeout(() => this.generateRestyle(this.lastRestyleStyle, this.lastRestyleCustom), 250);
    } else if (act === 'edit') {
      const target = overlay.querySelector('#generated-text');
      if (target) {
        target.contentEditable = 'true';
        target.focus();
        this.showToast('可直接编辑内容');
      }
    } else if (act === 'append') {
      if (!this.result || !this.result.text) return;
      // 从 DOM 读取最新内容（用户可能已编辑），避免丢失编辑结果
      const target = overlay.querySelector('#generated-text');
      const finalText = target ? target.textContent : this.result.text;
      // 二次确认：append 修改原灵感，与续写保持一致
      this.showConfirm('确定要插入到原文吗？', '此操作将修改原灵感内容，无法撤销。', () => {
        this.inspiration.content = (this.inspiration.content || '') + '\n\n' + finalText;
        // 仅在未采纳过时提升 maturityLevel，避免重复刷等级
        if (!this._adoptedRestyle) {
          this.inspiration.maturityLevel = Math.min(3, (this.inspiration.maturityLevel || 1) + 1);
          this._adoptedRestyle = true;
        }
        state.save();
        this.showToast('已插入到原文');
        this.closeOverlay(overlay);
        if (window.Views && Views.detail) Views.detail.render({ id: this.inspiration.id });
      });
    } else if (act === 'save-new') {
      if (!this.result || !this.result.text) return;
      const newIns = {
        id: Utils.uid('ins'),
        type: 'text',
        content: this.result.text,
        mediaUrl: null,
        tags: [...(this.inspiration.tags || []), '#延展'],
        maturityLevel: 1,
        createdAt: new Date().toISOString(),
        x: Math.random() * 300 + 40,
        y: Math.random() * 400 + 60,
      };
      state.data.inspirations.unshift(newIns);
      state.data.connections.push({
        id: Utils.uid('conn'),
        sourceId: this.inspiration.id,
        targetId: newIns.id,
        relationNote: 'AI延展生成',
        createdBy: 'AI',
      });
      state.save();
      this.showToast('已保存为新灵感并关联');
      this.closeOverlay(overlay);
    }
  },

  /* ===== 思维导图 ===== */
  async showMindmapFlow() {
    this.result = null;
    const overlay = this.createOverlay('思维导图', { badge: 'AI 生成' });
    const body = overlay.querySelector('#extend-result-body');
    const footer = overlay.querySelector('#extend-result-footer');
    body.innerHTML = this.renderLoading('灵感正在涌来...');
    footer.style.display = 'none';
    footer.innerHTML = `
      <div class="extend-actions">
        <div class="extend-actions-row">
          <button class="extend-action-btn" data-act="image">${Utils.icon('image', 'icon-sm')} 保存为图片</button>
          <button class="extend-action-btn" data-act="outline">${Utils.icon('download', 'icon-sm')} 转为大纲</button>
          <button class="extend-action-btn" data-act="tocanvas">${Utils.icon('grid', 'icon-sm')} 导出画布</button>
        </div>
        ${this.renderRating()}
      </div>
    `;

    try {
      const res = await mockAIResponse('mindmap', { content: this.inspiration.content });
      if (!res || res.code !== 0 || !res.data) throw new Error('bad response');
      this.result = res.data;
      body.innerHTML = `<div class="mindmap-container" id="mindmap-container"></div>`;
      this.renderMindmap(res.data, overlay);
      footer.style.display = 'block';
      footer.querySelectorAll('[data-act]').forEach(btn => {
        btn.addEventListener('click', () => {
          const tree = this.collectMindmapTree(overlay.querySelector('#mindmap-container'));
          const act = btn.dataset.act;
          if (act === 'image') this.exportMindmapImage(tree);
          else if (act === 'outline') this.exportOutline(tree);
          else if (act === 'tocanvas') this.exportToCanvas(tree);
        });
      });
      this.bindRating(footer);
    } catch (e) {
      this.showToast('生成失败，请重试');
      this.closeOverlay(overlay);
    }
  },

  renderMindmap(node, overlay) {
    const container = overlay.querySelector('#mindmap-container');
    container.innerHTML = this.renderNode(node, true);
    this.bindMindmapEvents(container);
  },

  renderNode(node, isRoot = false) {
    const hasChildren = node.children && node.children.length > 0;
    return `
      <div class="mindmap-node ${isRoot ? 'mindmap-node-root' : ''}">
        <div class="mindmap-node-content">
          <span class="mindmap-node-toggle ${hasChildren ? '' : 'hidden'}">${Utils.icon('chevronDown', 'icon-sm')}</span>
          <span class="mindmap-node-title">${Utils.escape(node.title || '')}</span>
          <div class="mindmap-node-actions">
            <button class="mindmap-node-action" data-act="add" title="添加子节点">${Utils.icon('plus', 'icon-sm')}</button>
            ${!isRoot ? `<button class="mindmap-node-action" data-act="del" title="删除节点">${Utils.icon('close', 'icon-sm')}</button>` : ''}
          </div>
        </div>
        ${hasChildren ? `<div class="mindmap-children">${node.children.map(c => this.renderNode(c)).join('')}</div>` : ''}
      </div>
    `;
  },

  bindMindmapEvents(scopeEl) {
    // 折叠/展开
    scopeEl.querySelectorAll('.mindmap-node-toggle').forEach(t => {
      if (t.dataset.bound) return;
      t.dataset.bound = '1';
      t.addEventListener('click', (e) => {
        e.stopPropagation();
        const node = t.closest('.mindmap-node');
        const children = node.querySelector(':scope > .mindmap-children');
        if (children) {
          children.classList.toggle('collapsed');
          t.classList.toggle('rotated');
        }
      });
    });

    // 双击编辑标题
    scopeEl.querySelectorAll('.mindmap-node-title').forEach(t => {
      if (t.dataset.bound) return;
      t.dataset.bound = '1';
      t.addEventListener('dblclick', (e) => {
        e.stopPropagation();
        t.contentEditable = 'true';
        t.focus();
        const range = document.createRange();
        range.selectNodeContents(t);
        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
        t.closest('.mindmap-node-content').classList.add('editing');
      });
      t.addEventListener('blur', () => {
        t.contentEditable = 'false';
        t.closest('.mindmap-node-content').classList.remove('editing');
      });
      t.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') { e.preventDefault(); t.blur(); }
      });
    });

    // 添加子节点
    scopeEl.querySelectorAll('[data-act="add"]').forEach(btn => {
      if (btn.dataset.bound) return;
      btn.dataset.bound = '1';
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const node = btn.closest('.mindmap-node');
        let children = node.querySelector(':scope > .mindmap-children');
        if (!children) {
          children = document.createElement('div');
          children.className = 'mindmap-children';
          node.appendChild(children);
          const toggle = node.querySelector(':scope > .mindmap-node-content > .mindmap-node-toggle');
          if (toggle) toggle.classList.remove('hidden');
        }
        const tmp = document.createElement('div');
        tmp.innerHTML = this.renderNode({ title: '新节点' });
        const newNode = tmp.firstElementChild;
        children.appendChild(newNode);
        this.bindMindmapEvents(newNode);
        const titleEl = newNode.querySelector('.mindmap-node-title');
        if (titleEl) {
          titleEl.contentEditable = 'true';
          titleEl.focus();
          titleEl.closest('.mindmap-node-content').classList.add('editing');
        }
      });
    });

    // 删除节点
    scopeEl.querySelectorAll('[data-act="del"]').forEach(btn => {
      if (btn.dataset.bound) return;
      btn.dataset.bound = '1';
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const node = btn.closest('.mindmap-node');
        node.remove();
      });
    });
  },

  /** 从 DOM 收集当前思维导图树（反映用户编辑） */
  collectMindmapTree(container) {
    if (!container) return this.result;
    const root = container.querySelector(':scope > .mindmap-node') || container.querySelector('.mindmap-node');
    if (!root) return this.result;
    return this.nodeFromDom(root);
  },

  nodeFromDom(el) {
    const titleEl = el.querySelector(':scope > .mindmap-node-content > .mindmap-node-title');
    const title = titleEl ? titleEl.textContent.trim() : '';
    const childrenWrap = el.querySelector(':scope > .mindmap-children');
    const children = [];
    if (childrenWrap) {
      childrenWrap.querySelectorAll(':scope > .mindmap-node').forEach(child => {
        children.push(this.nodeFromDom(child));
      });
    }
    return { title, children };
  },

  /** 保存为图片（canvas 简化版，加水印"灵涌生成"） */
  exportMindmapImage(node) {
    const lines = [];
    const walk = (n, depth) => {
      lines.push({ depth, title: n.title || '' });
      if (n.children) n.children.forEach(c => walk(c, depth + 1));
    };
    walk(node, 0);
    if (!lines.length) { this.showToast('没有内容可导出'); return; }

    const padding = 48;
    const lineH = 32;
    const indent = 28;
    const maxDepth = lines.reduce((m, l) => Math.max(m, l.depth), 0);
    const maxTitleLen = lines.reduce((m, l) => Math.max(m, l.title.length), 0);
    const width = Math.max(640, padding * 2 + maxDepth * indent + maxTitleLen * 16 + 100);
    const height = padding * 2 + lines.length * lineH + 48;

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');

    // 背景（暖色渐变）
    const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
    bgGrad.addColorStop(0, '#FFFCF7');
    bgGrad.addColorStop(1, '#F5EDE2');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // 顶部标题
    ctx.fillStyle = '#2C2A26';
    ctx.font = '600 18px Georgia, serif';
    ctx.fillText('思维导图', padding, padding - 6);
    // 副标题分隔线
    ctx.strokeStyle = 'rgba(212, 163, 115, 0.3)';
    ctx.beginPath();
    ctx.moveTo(padding, padding + 4);
    ctx.lineTo(width - padding, padding + 4);
    ctx.stroke();

    // 节点
    lines.forEach((l, i) => {
      const x = padding + l.depth * indent;
      const y = padding + 28 + i * lineH;
      // 缩进引导线（更柔和）
      if (l.depth > 0) {
        ctx.strokeStyle = 'rgba(184, 134, 90, 0.35)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x - indent + 8, y - lineH / 2);
        ctx.lineTo(x - 6, y - lineH / 2);
        ctx.stroke();
      }
      // 节点圆点（按深度变色）
      const dotColor = l.depth === 0 ? '#D8A56E' : l.depth === 1 ? '#C97B4F' : '#B8A98E';
      ctx.fillStyle = dotColor;
      ctx.beginPath();
      ctx.arc(x + 3, y - 4, l.depth === 0 ? 4 : 3, 0, Math.PI * 2);
      ctx.fill();
      // 根节点加光晕
      if (l.depth === 0) {
        ctx.fillStyle = 'rgba(216, 165, 110, 0.2)';
        ctx.beginPath();
        ctx.arc(x + 3, y - 4, 8, 0, Math.PI * 2);
        ctx.fill();
      }
      // 文本（根节点更醒目）
      ctx.fillStyle = l.depth === 0 ? '#2C2A26' : '#4A463E';
      ctx.font = l.depth === 0 ? '600 16px Georgia, serif' : '14px sans-serif';
      ctx.fillText(l.title, x + 14, y);
    });

    // 水印
    ctx.fillStyle = 'rgba(184, 134, 90, 0.5)';
    ctx.font = '12px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('灵涌生成', width - padding, height - 18);
    ctx.textAlign = 'left';

    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = '思维导图.png';
    a.click();
    this.showToast('已保存为图片');
  },

  /** 转为大纲（Markdown 层级文本，Blob 下载） */
  exportOutline(node) {
    let text = '# 思维导图大纲\n\n';
    const walk = (n, depth) => {
      text += '  '.repeat(depth) + '- ' + (n.title || '') + '\n';
      if (n.children) n.children.forEach(c => walk(c, depth + 1));
    };
    walk(node, 0);
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = '思维导图大纲.md';
    a.click();
    URL.revokeObjectURL(url);
    this.showToast('已导出大纲');
  },

  /** 导出到灵感画布（每个叶子节点创建一条新灵感） */
  exportToCanvas(node) {
    const newInspirations = [];
    const walk = (n) => {
      const hasChildren = n.children && n.children.length > 0;
      if (!hasChildren) {
        newInspirations.push({
          id: Utils.uid('ins'),
          type: 'text',
          content: n.title || '',
          mediaUrl: null,
          tags: ['#思维导图'],
          maturityLevel: 1,
          createdAt: new Date().toISOString(),
          x: Math.random() * 350 + 20,
          y: Math.random() * 450 + 40,
        });
      } else {
        n.children.forEach(c => walk(c));
      }
    };
    walk(node);
    if (!newInspirations.length) {
      this.showToast('没有叶子节点可导出');
      return;
    }
    newInspirations.forEach(ins => state.data.inspirations.unshift(ins));
    state.save();
    this.showToast(`已导出 ${newInspirations.length} 个叶子节点到画布`);
    setTimeout(() => { if (window.Router) Router.go('canvas'); }, 900);
  },

  /* ===== 通用工具 ===== */

  /** 水波纹加载动画 */
  renderLoading(text) {
    return `
      <div class="extend-ripple-loading">
        <div class="extend-ripple"><span></span><span></span><span></span></div>
        <div class="extend-ripple-text">${Utils.escape(text)}</div>
      </div>
    `;
  },

  renderRating() {
    return `
      <div class="extend-rating">
        <span>这次结果有用吗？</span>
        <button class="extend-rating-btn useful" data-rate="useful">👍 有用</button>
        <button class="extend-rating-btn useless" data-rate="useless">👎 无用</button>
      </div>
    `;
  },

  bindRating(scope) {
    if (!scope) return;
    scope.querySelectorAll('.extend-rating-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        scope.querySelectorAll('.extend-rating-btn').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        this.showToast('感谢反馈');
      });
    });
  },

  /** 通用选择弹窗 */
  showChoiceModal(title, options, callback) {
    const modal = document.createElement('div');
    modal.className = 'extend-choice-overlay';
    modal.innerHTML = `
      <div class="extend-choice-modal">
        <div class="extend-choice-title">${Utils.escape(title)}</div>
        <div class="extend-choice-list">
          ${options.map(o => `
            <div class="extend-choice-item" data-key="${Utils.escape(o.key)}">
              <div class="extend-choice-label">${Utils.escape(o.label)}</div>
              ${o.desc ? `<div class="extend-choice-desc">${Utils.escape(o.desc)}</div>` : ''}
            </div>
          `).join('')}
        </div>
        <button class="extend-choice-cancel" data-key="">取消</button>
      </div>
    `;
    const mount = document.getElementById('app') || document.body;
    mount.appendChild(modal);
    setTimeout(() => modal.classList.add('show'), 10);
    const close = (key) => {
      modal.classList.remove('show');
      setTimeout(() => modal.remove(), 250);
      if (key && callback) callback(key);
    };
    modal.addEventListener('click', (e) => { if (e.target === modal) close(''); });
    modal.querySelectorAll('[data-key]').forEach(el => {
      el.addEventListener('click', () => close(el.dataset.key));
    });
  },

  /** 打字机效果（30ms/字符） */
  typewriter(target, text, onDone) {
    if (!target) return;
    target.innerHTML = '<span class="cursor"></span>';
    let i = 0;
    const timer = setInterval(() => {
      if (i >= text.length) {
        clearInterval(timer);
        const idx = this.timers.indexOf(timer);
        if (idx >= 0) this.timers.splice(idx, 1);
        target.innerHTML = Utils.escape(text);
        if (onDone) onDone();
        return;
      }
      target.innerHTML = Utils.escape(text.slice(0, i + 1)) + '<span class="cursor"></span>';
      i++;
    }, 30);
    this.timers.push(timer);
    this.typingTimer = timer;
    return timer;
  },

  showToast(msg) {
    const view = document.getElementById('app') || document.body;
    if (!view) return;
    // 去重：移除已有 toast，避免堆叠
    const old = view.querySelector('.box-toast');
    if (old) old.remove();
    const t = document.createElement('div');
    t.className = 'box-toast';
    t.textContent = msg;
    view.appendChild(t);
    setTimeout(() => t.classList.add('show'), 10);
    setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 350); }, 2000);
  },
};
