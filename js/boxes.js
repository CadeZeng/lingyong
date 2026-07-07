/* ============================================
   灵涌 MindSpring - 灵感盒子视图
   系统化归档，持久化层级管理
   ============================================ */

const BOX_COLORS = ['#D4A373', '#E07A5F', '#B8D4D9', '#7A9B76', '#C97B4F', '#A4C4D9', '#D9C5B8', '#8B6F5C', '#C5CDD9', '#E8B591'];

const BoxesView = {
  viewMode: 'grid',
  searchQuery: '',

  /**
   * 渲染盒子列表
   */
  render() {
    const el = document.getElementById('view-boxes');
    el.innerHTML = `
      <div class="boxes-view">
        <div class="boxes-header">
          <button class="boxes-back" data-action="back">${Utils.icon('arrowLeft', 'icon')}</button>
          <div class="boxes-title serif">灵感盒子</div>
          <div class="boxes-view-toggle">
            <button data-view="grid" class="${this.viewMode === 'grid' ? 'active' : ''}">${Utils.icon('grid', 'icon-sm')}</button>
            <button data-view="list" class="${this.viewMode === 'list' ? 'active' : ''}">${Utils.icon('filter', 'icon-sm')}</button>
          </div>
        </div>

        <div class="boxes-search">
          ${Utils.icon('filter', 'icon-sm')}
          <input id="boxes-search-input" placeholder="搜索盒子名称..." value="${this.searchQuery}">
        </div>

        <div class="boxes-list scroll-y" id="boxes-list"></div>

        <button class="boxes-fab" data-action="new">${Utils.icon('plus', 'icon-lg')}</button>
      </div>
    `;

    this.renderList();
    this.bindEvents();
  },

  /**
   * 渲染盒子列表内容
   */
  renderList() {
    const list = document.getElementById('boxes-list');
    if (!list) return;

    let boxes = [...state.data.boxes].sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
    if (this.searchQuery) {
      // 大小写不敏感搜索，提升英文/标签搜索体验
      const q = this.searchQuery.toLowerCase();
      boxes = boxes.filter(b =>
        b.name.toLowerCase().includes(q) ||
        (b.description || '').toLowerCase().includes(q)
      );
    }

    if (boxes.length === 0) {
      list.innerHTML = Utils.renderEmpty(
        'archive',
        this.searchQuery ? '未找到匹配的盒子' : '还没有盒子',
        this.searchQuery ? '换个关键词试试' : '点击右下角创建第一个'
      );
      return;
    }

    const containerClass = this.viewMode === 'grid' ? 'boxes-grid' : 'boxes-list-view';
    list.innerHTML = `<div class="${containerClass}">${boxes.map((b, i) => `
      <div class="box-card stagger-item ripple" style="--box-color:${b.color}; animation-delay:${i * 0.05}s" data-id="${b.id}">
        ${typeof Feishu !== 'undefined' ? Feishu.getBoxSyncBadgeHTML(b.id) : ''}
        <div class="box-card-header">
          <div class="box-card-icon">${Utils.icon('archive', 'icon-sm')}</div>
          <div style="flex:1; min-width:0;">
            <div class="box-card-name">${Utils.escape(b.name)}</div>
            <div class="box-card-desc">${Utils.escape(b.description || '暂无描述')}</div>
          </div>
        </div>
        <div class="box-card-footer">
          <span class="box-card-count">${b.inspirationIds.length} 个灵感</span>
          <span>${Utils.formatDate(b.updatedAt, 'relative')}</span>
        </div>
      </div>
    `).join('')}</div>`;

    list.querySelectorAll('.box-card').forEach(card => {
      card.addEventListener('click', () => {
        state.currentBoxId = card.dataset.id;
        Router.go('boxdetail', card.dataset.id);
      });
      // 长按重命名等
      let pressTimer;
      card.addEventListener('mousedown', () => {
        pressTimer = setTimeout(() => {
          this.showEditor(card.dataset.id);
        }, 600);
      });
      card.addEventListener('mouseup', () => clearTimeout(pressTimer));
      card.addEventListener('mouseleave', () => clearTimeout(pressTimer));
    });
  },

  /**
   * 绑定事件
   */
  bindEvents() {
    const el = document.getElementById('view-boxes');
    el.querySelector('[data-action="back"]').addEventListener('click', () => Router.go('home'));
    el.querySelector('[data-action="new"]').addEventListener('click', () => this.showEditor());

    el.querySelectorAll('.boxes-view-toggle button').forEach(btn => {
      btn.addEventListener('click', () => {
        this.viewMode = btn.dataset.view;
        this.render();
      });
    });

    const searchInput = document.getElementById('boxes-search-input');
    searchInput.addEventListener('input', Utils.debounce((e) => {
      this.searchQuery = e.target.value;
      this.renderList();
    }, 200));
  },

  /**
   * 显示编辑面板（新建或编辑）
   */
  showEditor(boxId = null) {
    const box = boxId ? state.data.boxes.find(b => b.id === boxId) : null;
    const isEdit = !!box;

    const overlay = document.createElement('div');
    overlay.className = 'box-editor-overlay';
    overlay.id = 'box-editor-overlay';
    overlay.innerHTML = `
      <div class="box-editor">
        <div class="box-editor-handle"></div>
        <div class="box-editor-title">${isEdit ? '编辑盒子' : '新建盒子'}</div>
        <div class="box-editor-field">
          <div class="box-editor-label">盒子名称</div>
          <input class="box-editor-input" id="box-name" placeholder="给盒子起个名字" value="${box ? Utils.escape(box.name) : ''}" maxlength="20">
        </div>
        <div class="box-editor-field">
          <div class="box-editor-label">封面颜色</div>
          <div class="box-color-grid" id="box-color-grid">
            ${BOX_COLORS.map((c, i) => `
              <div class="box-color-option ${(!box && i === 0) || (box && box.color === c) ? 'selected' : ''}"
                   data-color="${c}" style="background:${c}"></div>
            `).join('')}
          </div>
        </div>
        <div class="box-editor-field">
          <div class="box-editor-label">盒子描述（选填）</div>
          <textarea class="box-editor-textarea" id="box-desc" placeholder="这个盒子用来装什么..." maxlength="100">${box ? Utils.escape(box.description || '') : ''}</textarea>
        </div>
        <div class="box-editor-actions">
          <button class="box-editor-cancel" id="box-cancel">取消</button>
          <button class="box-editor-confirm" id="box-confirm">${isEdit ? '保存' : '创建'}</button>
        </div>
      </div>
    `;

    const view = document.getElementById('view-boxes');
    view.appendChild(overlay);
    setTimeout(() => overlay.classList.add('show'), 10);

    let selectedColor = box ? box.color : BOX_COLORS[0];
    overlay.querySelectorAll('.box-color-option').forEach(opt => {
      opt.addEventListener('click', () => {
        overlay.querySelectorAll('.box-color-option').forEach(o => o.classList.remove('selected'));
        opt.classList.add('selected');
        selectedColor = opt.dataset.color;
      });
    });

    const close = () => {
      overlay.classList.remove('show');
      setTimeout(() => overlay.remove(), 350);
    };

    overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
    overlay.querySelector('#box-cancel').addEventListener('click', close);
    overlay.querySelector('#box-confirm').addEventListener('click', () => {
      const name = overlay.querySelector('#box-name').value.trim();
      if (!name) {
        this.toast('请输入盒子名称');
        return;
      }
      const desc = overlay.querySelector('#box-desc').value.trim();

      if (isEdit) {
        box.name = name;
        box.color = selectedColor;
        box.description = desc;
        box.updatedAt = new Date().toISOString();
      } else {
        state.data.boxes.push({
          id: Utils.uid('box'),
          name,
          color: selectedColor,
          description: desc,
          inspirationIds: [],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          feishuSync: { enabled: false, wikiId: null, docId: null, docUrl: null, docTitle: null, lastSyncAt: null, contentHash: null, paused: false },
        });
      }
      state.save();
      close();
      this.renderList();
    });

    overlay.querySelector('#box-name').focus();
  },

  /**
   * 轻提示
   */
  toast(msg) {
    const view = document.getElementById('view-boxes') || document.getElementById('view-detail');
    if (!view) return;
    const t = document.createElement('div');
    t.className = 'box-toast';
    t.textContent = msg;
    view.appendChild(t);
    setTimeout(() => t.classList.add('show'), 10);
    setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 350); }, 2000);
  },
};

/**
 * 盒子详情视图
 */
const BoxDetailView = {
  box: null,

  render(params) {
    const id = params?.id || state.currentBoxId;
    this.box = state.data.boxes.find(b => b.id === id);
    if (!this.box) { Router.go('boxes'); return; }
    state.currentBoxId = id;

    const el = document.getElementById('view-boxdetail');
    el.innerHTML = `
      <div class="box-detail-view">
        <div class="box-detail-header">
          <button class="boxes-back" data-action="back">${Utils.icon('arrowLeft', 'icon')}</button>
          <div style="display:flex; gap:8px;">
            <button class="boxes-back" data-action="add-inspiration" title="添加灵感">${Utils.icon('plus', 'icon-sm')}</button>
            <button class="boxes-back" data-action="feishu" title="同步到飞书">${Utils.icon('bookmark', 'icon-sm')}</button>
            <button class="boxes-back" data-action="share" title="分享">${Utils.icon('share', 'icon-sm')}</button>
            <button class="boxes-back" data-action="edit" title="编辑">${Utils.icon('edit', 'icon-sm')}</button>
            <button class="boxes-back" data-action="export" title="导出">${Utils.icon('download', 'icon-sm')}</button>
          </div>
        </div>

        <div class="box-detail-info">
          <div class="box-detail-name" style="color:${this.box.color}">${Utils.escape(this.box.name)}</div>
          ${this.box.description ? `<div style="font-size:var(--text-sm); color:var(--color-text-soft); margin-bottom:var(--space-2);">${Utils.escape(this.box.description)}</div>` : ''}
          <div class="box-detail-meta">
            <span class="box-detail-count">${this.box.inspirationIds.length} 个灵感</span>
            <span>·</span>
            <span>更新于 ${Utils.formatDate(this.box.updatedAt, 'relative')}</span>
          </div>
          ${Feishu.getSyncIndicatorHTML(this.box.id)}
        </div>

        <div class="box-detail-list scroll-y" id="box-detail-list"></div>
      </div>
    `;

    this.renderList();
    this.bindEvents();
  },

  renderList() {
    const list = document.getElementById('box-detail-list');
    if (!list) return;

    const inspirations = this.box.inspirationIds
      .map(id => state.data.inspirations.find(i => i.id === id))
      .filter(Boolean);

    if (inspirations.length === 0) {
      list.innerHTML = Utils.renderEmpty(
        'archive',
        '盒子里还空着',
        '从灵感详情页"存入盒子"',
        '<button class="empty-state-btn" data-action="add-inspiration">添加灵感到本盒子</button>'
      );
      // 绑定按钮事件
      const addBtn = list.querySelector('[data-action="add-inspiration"]');
      if (addBtn) {
        addBtn.addEventListener('click', () => this.showAddInspirationPicker());
      }
      return;
    }

    list.innerHTML = inspirations.map((ins, i) => `
      <div class="box-detail-item stagger-item" data-id="${ins.id}" style="animation-delay:${i * 0.05}s">
        <div class="box-detail-item-content">${Utils.escape(ins.content)}</div>
        <div class="box-detail-item-meta">
          <span>${Utils.formatDate(ins.createdAt, 'short')}</span>
          <span>·</span>
          <span>${ins.tags[0] || '无标签'}</span>
        </div>
        <button class="box-detail-remove" data-id="${ins.id}" title="从盒子移除">${Utils.icon('close', 'icon-sm')}</button>
      </div>
    `).join('');

    list.querySelectorAll('.box-detail-item').forEach(item => {
      item.addEventListener('click', (e) => {
        if (e.target.closest('.box-detail-remove')) return;
        Router.go('detail', item.dataset.id);
      });
    });

    list.querySelectorAll('.box-detail-remove').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const insId = btn.dataset.id;
        this.box.inspirationIds = this.box.inspirationIds.filter(id => id !== insId);
        this.box.updatedAt = new Date().toISOString();
        state.save();
        this.renderList();
        // 更新计数
        const count = document.querySelector('.box-detail-count');
        if (count) count.textContent = `${this.box.inspirationIds.length} 个灵感`;
        // 触发飞书自动同步
        Feishu.autoSync(this.box.id);
      });
    });
  },

  /**
   * 显示添加灵感到本盒子的选择器
   * 列出最近 10 条未归盒的灵感，多选后确认存入
   */
  showAddInspirationPicker() {
    // 已在盒子中的灵感
    const inBox = new Set(this.box.inspirationIds);
    // 候选灵感：未在本盒子中的最近 10 条
    const candidates = state.data.inspirations
      .filter(i => !inBox.has(i.id))
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 10);

    if (candidates.length === 0) {
      // 无可用灵感，提示去记录
      const html = `
        <div class="picker-overlay" id="add-inspiration-overlay">
          <div class="picker-card">
            <div class="picker-title">添加灵感</div>
            <div class="picker-empty">暂无可添加的灵感<br>先去记录新灵感吧</div>
            <div class="picker-actions">
              <button class="picker-btn primary" data-action="go-flashcard">去闪电卡记录</button>
              <button class="picker-btn" data-action="close">关闭</button>
            </div>
          </div>
        </div>
      `;
      this._showPicker(html);
      return;
    }

    const html = `
      <div class="picker-overlay" id="add-inspiration-overlay">
        <div class="picker-card">
          <div class="picker-title">添加灵感到本盒子</div>
          <div class="picker-subtitle">从最近的灵感中选择</div>
          <div class="picker-list scroll-y">
            ${candidates.map(ins => `
              <label class="picker-item" data-id="${ins.id}">
                <input type="checkbox" value="${ins.id}">
                <div class="picker-item-content">${Utils.escape(ins.content)}</div>
                <div class="picker-item-meta">${Utils.formatDate(ins.createdAt, 'short')} · ${ins.tags[0] || '无标签'}</div>
              </label>
            `).join('')}
          </div>
          <div class="picker-actions">
            <button class="picker-btn primary" data-action="confirm">确认添加</button>
            <button class="picker-btn" data-action="close">取消</button>
          </div>
        </div>
      </div>
    `;
    this._showPicker(html, (overlay) => {
      const checked = Array.from(overlay.querySelectorAll('input[type="checkbox"]:checked'))
        .map(c => c.value);
      if (checked.length === 0) {
        // 没选则关闭
        overlay.remove();
        return;
      }
      checked.forEach(id => {
        if (!this.box.inspirationIds.includes(id)) {
          this.box.inspirationIds.push(id);
        }
      });
      this.box.updatedAt = new Date().toISOString();
      state.save();
      this.renderList();
      const count = document.querySelector('.box-detail-count');
      if (count) count.textContent = `${this.box.inspirationIds.length} 个灵感`;
      Feishu.autoSync(this.box.id);
      overlay.remove();
      if (typeof Guide !== 'undefined') {
        Guide.showTip('box_add_' + Date.now(), `已添加 ${checked.length} 个灵感到本盒子`);
      }
    });
  },

  /**
   * 内部：显示 picker 浮层并绑定事件
   * @param {string} html - 浮层 HTML
   * @param {Function} onConfirm - 确认回调（接收 overlay 参数）
   */
  _showPicker(html, onConfirm) {
    // 移除已有的浮层
    const existing = document.getElementById('add-inspiration-overlay');
    if (existing) existing.remove();

    document.body.insertAdjacentHTML('beforeend', html);
    const overlay = document.getElementById('add-inspiration-overlay');

    // 关闭按钮
    overlay.querySelectorAll('[data-action="close"]').forEach(btn => {
      btn.addEventListener('click', () => overlay.remove());
    });

    // 点击遮罩关闭
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) overlay.remove();
    });

    // 跳转闪电卡
    overlay.querySelectorAll('[data-action="go-flashcard"]').forEach(btn => {
      btn.addEventListener('click', () => {
        overlay.remove();
        Router.go('flashcard');
      });
    });

    // 确认按钮
    if (onConfirm) {
      overlay.querySelectorAll('[data-action="confirm"]').forEach(btn => {
        btn.addEventListener('click', () => onConfirm(overlay));
      });
    }
  },

  bindEvents() {
    const el = document.getElementById('view-boxdetail');
    el.querySelector('[data-action="back"]').addEventListener('click', () => Router.go('boxes'));
    el.querySelector('[data-action="add-inspiration"]')?.addEventListener('click', () => {
      this.showAddInspirationPicker();
    });
    el.querySelector('[data-action="edit"]').addEventListener('click', () => {
      // 内联编辑器
      this.showInlineEditor();
    });
    el.querySelector('[data-action="export"]').addEventListener('click', () => this.exportBox());
    el.querySelector('[data-action="share"]').addEventListener('click', () => this.showShare());
    // 飞书同步入口
    el.querySelector('[data-action="feishu"]')?.addEventListener('click', () => {
      Feishu.trigger(this.box.id);
    });
    // 同步状态指示器点击
    el.querySelector('[data-action="sync-feishu"]')?.addEventListener('click', () => {
      Feishu.trigger(this.box.id);
    });
    el.querySelector('[data-action="manage-feishu"]')?.addEventListener('click', () => {
      Feishu.trigger(this.box.id);
    });
  },

  /**
   * 内联编辑器（详情页内）
   */
  showInlineEditor() {
    const self = this;
    const overlay = document.createElement('div');
    overlay.className = 'box-editor-overlay';
    overlay.innerHTML = `
      <div class="box-editor">
        <div class="box-editor-handle"></div>
        <div class="box-editor-title">编辑盒子</div>
        <div class="box-editor-field">
          <div class="box-editor-label">盒子名称</div>
          <input class="box-editor-input" id="bd-name" value="${Utils.escape(this.box.name)}" maxlength="20">
        </div>
        <div class="box-editor-field">
          <div class="box-editor-label">封面颜色</div>
          <div class="box-color-grid" id="bd-color-grid">
            ${BOX_COLORS.map(c => `
              <div class="box-color-option ${this.box.color === c ? 'selected' : ''}" data-color="${c}" style="background:${c}"></div>
            `).join('')}
          </div>
        </div>
        <div class="box-editor-field">
          <div class="box-editor-label">盒子描述（选填）</div>
          <textarea class="box-editor-textarea" id="bd-desc" maxlength="100">${Utils.escape(this.box.description || '')}</textarea>
        </div>
        <div class="box-editor-actions">
          <button class="box-editor-cancel" id="bd-cancel">取消</button>
          <button class="box-editor-confirm" id="bd-confirm">保存</button>
        </div>
      </div>
    `;
    document.getElementById('view-boxdetail').appendChild(overlay);
    setTimeout(() => overlay.classList.add('show'), 10);

    let color = this.box.color;
    overlay.querySelectorAll('.box-color-option').forEach(opt => {
      opt.addEventListener('click', () => {
        overlay.querySelectorAll('.box-color-option').forEach(o => o.classList.remove('selected'));
        opt.classList.add('selected');
        color = opt.dataset.color;
      });
    });

    const close = () => {
      overlay.classList.remove('show');
      setTimeout(() => overlay.remove(), 350);
    };
    overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
    overlay.querySelector('#bd-cancel').addEventListener('click', close);
    overlay.querySelector('#bd-confirm').addEventListener('click', () => {
      self.box.name = overlay.querySelector('#bd-name').value.trim() || self.box.name;
      self.box.color = color;
      self.box.description = overlay.querySelector('#bd-desc').value.trim();
      self.box.updatedAt = new Date().toISOString();
      state.save();
      close();
      self.render({ id: self.box.id });
    });
  },

  /**
   * 轻提示
   */
  showToast(msg) {
    const view = document.getElementById('view-boxdetail') || document.getElementById('app');
    if (!view) return;
    const t = document.createElement('div');
    t.className = 'box-toast';
    t.textContent = msg;
    view.appendChild(t);
    setTimeout(() => t.classList.add('show'), 10);
    setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 350); }, 2000);
  },

  /**
   * 获取盒子里的灵感列表（过滤掉缺失项）
   */
  getInspirations() {
    return this.box.inspirationIds
      .map(id => state.data.inspirations.find(i => i.id === id))
      .filter(Boolean);
  },

  /**
   * 显示分享卡片浮层
   */
  showShare() {
    const userName = '灵感记录者';
    const inspirations = this.getInspirations();
    const createdAt = Utils.formatDate(this.box.createdAt, 'full');

    // 基于 box.id 生成确定性的"小程序码"装饰图案（7x7 网格 + 三个定位角）
    const qrCells = [];
    let seed = 0;
    for (let i = 0; i < this.box.id.length; i++) seed = (seed * 31 + this.box.id.charCodeAt(i)) >>> 0;
    const rng = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
    for (let i = 0; i < 49; i++) qrCells.push(rng() > 0.5 ? 1 : 0);

    // 三个定位角标记（左上、右上、左下）
    const isCorner = (r, c) => (r < 2 && c < 2) || (r < 2 && c >= 5) || (r >= 5 && c < 2);

    const overlay = document.createElement('div');
    overlay.className = 'box-share-overlay';
    overlay.innerHTML = `
      <div class="box-share-header">
        <button class="boxes-back" data-action="close">${Utils.icon('arrowLeft', 'icon')}</button>
        <div class="box-share-title serif">分享</div>
        <div style="width:36px"></div>
      </div>
      <div class="box-share-body scroll-y">
        <div class="box-share-card" id="box-share-card" style="--share-color:${this.box.color}">
          <div class="box-share-cover">
            <div class="box-share-cover-inner">
              <div class="box-share-name serif">${Utils.escape(this.box.name)}</div>
              ${this.box.description ? `<div class="box-share-desc">${Utils.escape(this.box.description)}</div>` : ''}
              <div class="box-share-meta">
                <span>${inspirations.length} 个灵感</span>
                <span>·</span>
                <span>${createdAt}</span>
              </div>
            </div>
          </div>
          <div class="box-share-footer-row">
            <div class="box-share-qr">
              ${qrCells.map((c, idx) => {
                const r = Math.floor(idx / 7);
                const col = idx % 7;
                const corner = isCorner(r, col);
                return `<div class="qr-cell ${(c || corner) ? 'on' : ''} ${corner ? 'corner' : ''}"></div>`;
              }).join('')}
            </div>
            <div class="box-share-brand-area">
              <div class="box-share-brand serif">由 ${Utils.escape(userName)} 的灵涌创建</div>
              <div class="box-share-hint">协作功能即将推出</div>
            </div>
          </div>
          <div class="box-share-bottom">
            <div class="box-share-brand-ms serif">由 灵涌 MindSpring 创建</div>
          </div>
        </div>

        <div class="box-share-readonly-hint">
          ${Utils.icon('bookmark', 'icon-sm')}
          <span>分享后对方可查看（只读）· 显示"由 ${Utils.escape(userName)} 的灵涌创建"</span>
        </div>

        <div class="box-share-actions">
          <button class="box-share-btn primary" data-action="save-image">
            ${Utils.icon('download', 'icon-sm')}
            <span>保存图片</span>
          </button>
          <button class="box-share-btn" data-action="copy-link">
            ${Utils.icon('link', 'icon-sm')}
            <span>复制链接</span>
          </button>
        </div>
      </div>
    `;

    const mount = document.getElementById('view-boxdetail');
    mount.appendChild(overlay);
    setTimeout(() => overlay.classList.add('show'), 10);

    const close = () => {
      overlay.classList.remove('show');
      setTimeout(() => overlay.remove(), 350);
    };
    overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
    overlay.querySelector('[data-action="close"]').addEventListener('click', close);
    overlay.querySelector('[data-action="copy-link"]').addEventListener('click', () => {
      this.showToast('链接已复制');
    });
    overlay.querySelector('[data-action="save-image"]').addEventListener('click', () => {
      this.saveShareCardAsImage();
    });
  },

  /**
   * 用 Canvas 绘制分享卡片为图片并下载（带"灵涌生成"水印）
   */
  saveShareCardAsImage() {
    const boxColor = this.box.color;
    const userName = '灵感记录者';
    const inspirations = this.getInspirations();
    const createdAt = Utils.formatDate(this.box.createdAt, 'full');

    const W = 750, H = 1100;
    const canvas = document.createElement('canvas');
    canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext('2d');

    // 整体背景
    ctx.fillStyle = '#FAF7F4';
    ctx.fillRect(0, 0, W, H);

    // 顶部封面渐变（盒子色 + 略深变体）
    const gradient = ctx.createLinearGradient(0, 0, W, 460);
    gradient.addColorStop(0, this._lightenColor(boxColor, 1.05));
    gradient.addColorStop(1, this._lightenColor(boxColor, 0.82));
    ctx.fillStyle = gradient;
    this._roundRect(ctx, 24, 24, W - 48, 436, 20, 20, 0, 0);
    ctx.fill();

    // 封面文字（白色）
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';

    // 盒子名称（大字，自动换行）
    ctx.font = 'bold 52px "Songti SC", "STSong", "Noto Serif SC", Georgia, serif';
    const nameY = this._drawWrappedText(ctx, this.box.name, 60, 130, W - 120, 64);

    // 描述
    let descY = nameY + 24;
    if (this.box.description) {
      ctx.font = '22px -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif';
      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      descY = this._drawWrappedText(ctx, this.box.description, 60, descY, W - 120, 32, 3);
    }

    // meta 信息
    ctx.font = '20px -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.fillText(`${inspirations.length} 个灵感 · ${createdAt}`, 60, descY + 40);

    // 底部白色区域：装饰性"小程序码"图案
    const bodyY = 500;
    const qrSize = 28, qrGap = 4;
    const qrStartX = 60, qrStartY = bodyY;
    let seed = 0;
    for (let i = 0; i < this.box.id.length; i++) seed = (seed * 31 + this.box.id.charCodeAt(i)) >>> 0;
    const rng = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
    const isCorner = (r, c) => (r < 2 && c < 2) || (r < 2 && c >= 5) || (r >= 5 && c < 2);
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < 7; c++) {
        const on = rng() > 0.5 || isCorner(r, c);
        if (!on) continue;
        ctx.fillStyle = isCorner(r, c) ? boxColor : '#2C2A28';
        ctx.fillRect(qrStartX + c * (qrSize + qrGap), qrStartY + r * (qrSize + qrGap), qrSize, qrSize);
      }
    }

    // 右侧品牌区
    const brandX = qrStartX + 7 * (qrSize + qrGap) + 40;
    ctx.fillStyle = '#2C2A28';
    ctx.font = 'bold 24px "Songti SC", "STSong", Georgia, serif';
    ctx.fillText('由 ' + userName + ' 的', brandX, qrStartY + 30);
    ctx.fillText('灵涌创建', brandX, qrStartY + 64);
    ctx.fillStyle = '#A39E96';
    ctx.font = '18px -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText('协作功能即将推出', brandX, qrStartY + 100);

    // 底部分隔线
    ctx.strokeStyle = '#E0E5EC';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(60, 920);
    ctx.lineTo(W - 60, 920);
    ctx.stroke();

    // 底部品牌
    ctx.fillStyle = '#6B6660';
    ctx.font = '18px "Songti SC", "STSong", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('由 灵涌 MindSpring 创建', W / 2, 970);

    // 水印
    ctx.fillStyle = 'rgba(212, 163, 115, 0.5)';
    ctx.font = '14px -apple-system, "PingFang SC", sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('灵涌生成', W - 30, H - 24);

    // 下载
    canvas.toBlob((blob) => {
      if (!blob) { this.showToast('图片生成失败'); return; }
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${this.box.name}_分享.png`;
      a.click();
      URL.revokeObjectURL(url);
      this.showToast('图片已保存');
    });
  },

  /**
   * 圆角矩形路径（支持单独控制每个角的半径）
   */
  _roundRect(ctx, x, y, w, h, rTL, rTR, rBR, rBL) {
    ctx.beginPath();
    ctx.moveTo(x + rTL, y);
    ctx.lineTo(x + w - rTR, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rTR);
    ctx.lineTo(x + w, y + h - rBR);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rBR, y + h);
    ctx.lineTo(x + rBL, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rBL);
    ctx.lineTo(x, y + rTL);
    ctx.quadraticCurveTo(x, y, x + rTL, y);
    ctx.closePath();
  },

  /**
   * Canvas 文本自动换行绘制，返回下一行的 y 坐标
   */
  _drawWrappedText(ctx, text, x, y, maxWidth, lineHeight, maxLines = 5) {
    const chars = Array.from(text || '');
    let line = '';
    let curY = y;
    let lineCount = 0;
    for (let i = 0; i < chars.length; i++) {
      const test = line + chars[i];
      if (ctx.measureText(test).width > maxWidth && line) {
        lineCount++;
        if (lineCount >= maxLines) {
          while (ctx.measureText(line + '…').width > maxWidth && line) {
            line = line.slice(0, -1);
          }
          ctx.fillText(line + '…', x, curY);
          return curY + lineHeight;
        }
        ctx.fillText(line, x, curY);
        curY += lineHeight;
        line = chars[i];
      } else {
        line = test;
      }
    }
    if (line) ctx.fillText(line, x, curY);
    return curY + lineHeight;
  },

  /**
   * 颜色变亮/变暗辅助
   */
  _lightenColor(hex, factor) {
    const h = hex.replace('#', '');
    const r = parseInt(h.substring(0, 2), 16);
    const g = parseInt(h.substring(2, 4), 16);
    const b = parseInt(h.substring(4, 6), 16);
    const adjust = (v) => Math.max(0, Math.min(255, Math.round(v * factor)));
    return `rgb(${adjust(r)}, ${adjust(g)}, ${adjust(b)})`;
  },

  /**
   * 导出盒子（弹出格式选择面板）
   */
  exportBox() {
    const overlay = document.createElement('div');
    overlay.className = 'box-editor-overlay';
    overlay.innerHTML = `
      <div class="box-editor">
        <div class="box-editor-handle"></div>
        <div class="box-editor-title">导出格式</div>
        <div class="box-export-options">
          <button class="box-export-option" data-format="md">
            <div class="box-export-icon">${Utils.icon('file', 'icon-sm')}</div>
            <div class="box-export-text">
              <div class="box-export-name">Markdown</div>
              <div class="box-export-desc">.md 格式，默认推荐</div>
            </div>
            <div class="box-export-badge">默认</div>
          </button>
          <button class="box-export-option" data-format="txt">
            <div class="box-export-icon">${Utils.icon('file', 'icon-sm')}</div>
            <div class="box-export-text">
              <div class="box-export-name">纯文本 TXT</div>
              <div class="box-export-desc">.txt 格式，通用兼容</div>
            </div>
          </button>
          <button class="box-export-option" data-format="pdf">
            <div class="box-export-icon">${Utils.icon('download', 'icon-sm')}</div>
            <div class="box-export-text">
              <div class="box-export-name">PDF</div>
              <div class="box-export-desc">调用浏览器打印为 PDF</div>
            </div>
          </button>
        </div>
        <div class="box-editor-actions">
          <button class="box-editor-cancel" id="export-cancel">取消</button>
        </div>
      </div>
    `;
    document.getElementById('view-boxdetail').appendChild(overlay);
    setTimeout(() => overlay.classList.add('show'), 10);

    const close = () => {
      overlay.classList.remove('show');
      setTimeout(() => overlay.remove(), 350);
    };
    overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
    overlay.querySelector('#export-cancel').addEventListener('click', close);

    overlay.querySelectorAll('.box-export-option').forEach(btn => {
      btn.addEventListener('click', () => {
        const format = btn.dataset.format;
        close();
        if (format === 'md') this.exportAsMarkdown();
        else if (format === 'txt') this.exportAsTxt();
        else if (format === 'pdf') this.exportAsPdf();
      });
    });
  },

  /**
   * 构造导出元数据
   */
  _buildExportMeta() {
    return {
      inspirations: this.getInspirations(),
      createdAt: Utils.formatDate(this.box.createdAt, 'full'),
      updatedAt: Utils.formatDate(this.box.updatedAt, 'full'),
      count: this.getInspirations().length,
    };
  },

  /**
   * Markdown 导出
   */
  exportAsMarkdown() {
    const { inspirations, createdAt, updatedAt, count } = this._buildExportMeta();
    const lines = [];
    lines.push(`# ${this.box.name}`);
    lines.push('');
    if (this.box.description) {
      lines.push(`> ${this.box.description.replace(/\n/g, ' ')}  `);
      lines.push(`> 创建时间：${createdAt}  `);
      lines.push(`> 更新时间：${updatedAt}  `);
      lines.push(`> 灵感数量：${count} 条`);
    } else {
      lines.push(`> 创建时间：${createdAt}  `);
      lines.push(`> 更新时间：${updatedAt}  `);
      lines.push(`> 灵感数量：${count} 条`);
    }
    lines.push('');
    lines.push('---');
    lines.push('');
    inspirations.forEach((ins, idx) => {
      const title = (ins.content || '').slice(0, 20) || '无标题';
      lines.push(`## ${idx + 1}. ${title}`);
      lines.push(ins.content || '');
      lines.push('');
      lines.push(`**标签**：${(ins.tags && ins.tags.length) ? ins.tags.join(' ') : '无标签'}  `);
      lines.push(`**创建**：${Utils.formatDate(ins.createdAt, 'full')}  `);
      lines.push(`**成熟度**：${Utils.maturityLabel(ins.maturityLevel)}`);
      lines.push('');
      lines.push('---');
      lines.push('');
    });
    const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
    this._downloadBlob(blob, `${this.box.name}.md`);
    this.showToast('已导出 Markdown');
  },

  /**
   * 纯文本 TXT 导出
   */
  exportAsTxt() {
    const { inspirations, createdAt, updatedAt, count } = this._buildExportMeta();
    const divider = '------------------------------------------------------------';
    const lines = [];
    lines.push(this.box.name);
    lines.push('='.repeat(Math.max(20, Math.min(60, this.box.name.length * 2))));
    lines.push('');
    if (this.box.description) {
      lines.push(this.box.description);
      lines.push('');
    }
    lines.push(`创建时间：${createdAt}`);
    lines.push(`更新时间：${updatedAt}`);
    lines.push(`灵感数量：${count} 条`);
    lines.push('');
    lines.push(divider);
    lines.push('');
    inspirations.forEach((ins, idx) => {
      const title = (ins.content || '').slice(0, 20) || '无标题';
      lines.push(`${idx + 1}. ${title}`);
      lines.push('');
      const content = ins.content || '';
      // 长内容按行缩进
      content.split('\n').forEach(l => lines.push(`    ${l}`));
      lines.push('');
      lines.push(`    标签：${(ins.tags && ins.tags.length) ? ins.tags.join(' ') : '无标签'}`);
      lines.push(`    创建：${Utils.formatDate(ins.createdAt, 'full')}`);
      lines.push(`    成熟度：${Utils.maturityLabel(ins.maturityLevel)}`);
      lines.push('');
      lines.push(divider);
      lines.push('');
    });
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    this._downloadBlob(blob, `${this.box.name}.txt`);
    this.showToast('已导出 TXT');
  },

  /**
   * PDF 导出（打开新窗口 + 浏览器打印）
   */
  exportAsPdf() {
    const { inspirations, createdAt, updatedAt, count } = this._buildExportMeta();
    const esc = (s) => Utils.escape(s || '').replace(/\n/g, '<br>');
    const insHtml = inspirations.map((ins, idx) => {
      const title = (ins.content || '').slice(0, 20) || '无标题';
      const tags = (ins.tags && ins.tags.length) ? ins.tags.map(t => esc(t)).join(' ') : '无标签';
      return `
        <article class="ins">
          <h2>${idx + 1}. ${esc(title)}</h2>
          <div class="content">${esc(ins.content)}</div>
          <div class="meta">
            <span><strong>标签：</strong>${tags}</span>
            <span><strong>创建：</strong>${Utils.formatDate(ins.createdAt, 'full')}</span>
            <span><strong>成熟度：</strong>${Utils.maturityLabel(ins.maturityLevel)}</span>
          </div>
        </article>
      `;
    }).join('');

    const html = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <title>${esc(this.box.name)} - 灵涌 MindSpring</title>
  <style>
    * { box-sizing: border-box; }
    body {
      font-family: "Songti SC", "STSong", "Noto Serif SC", Georgia, serif;
      color: #2C2A28;
      background: #FAF7F4;
      margin: 0;
      padding: 40px 48px;
      line-height: 1.7;
    }
    .cover {
      background: linear-gradient(135deg, ${this.box.color}, ${this._lightenColor(this.box.color, 0.78)});
      color: #fff;
      padding: 32px 28px;
      border-radius: 16px;
      margin-bottom: 28px;
    }
    h1 { font-size: 32px; margin: 0 0 12px; }
    .desc { font-size: 15px; opacity: 0.95; margin: 0 0 12px; font-family: -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif; }
    .meta-line { font-size: 13px; opacity: 0.9; font-family: -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif; }
    hr { border: none; border-top: 1px solid #E0E5EC; margin: 24px 0; }
    .ins { margin-bottom: 24px; page-break-inside: avoid; }
    .ins h2 { font-size: 18px; color: ${this.box.color}; margin: 0 0 8px; }
    .ins .content { font-size: 14px; font-family: -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif; margin-bottom: 8px; }
    .ins .meta { font-size: 12px; color: #6B6660; display: flex; flex-wrap: wrap; gap: 16px; font-family: -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif; }
    .footer { margin-top: 32px; text-align: center; font-size: 12px; color: #A39E96; }
    @media print {
      body { background: #fff; padding: 24px; }
      .cover { break-inside: avoid; }
    }
  </style>
</head>
<body>
  <div class="cover">
    <h1>${esc(this.box.name)}</h1>
    ${this.box.description ? `<div class="desc">${esc(this.box.description)}</div>` : ''}
    <div class="meta-line">创建时间：${createdAt} · 更新时间：${updatedAt} · 灵感数量：${count} 条</div>
  </div>
  <hr>
  ${insHtml}
  <div class="footer">由 灵涌 MindSpring 创建 · 灵涌生成</div>
  <script>
    window.onload = function() { setTimeout(function() { window.print(); }, 300); };
  <\/script>
</body>
</html>`;

    const w = window.open('', '_blank');
    if (!w) { this.showToast('请允许弹出窗口'); return; }
    w.document.open();
    w.document.write(html);
    w.document.close();
  },

  /**
   * 触发下载
   */
  _downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  },
};

/**
 * 存入盒子选择器（在详情页调用）
 */
const BoxPicker = {
  selected: new Set(),

  show(inspirationId, onDone) {
    this.selected = new Set();
    this.inspirationId = inspirationId;
    this.onDone = onDone;

    const overlay = document.createElement('div');
    overlay.className = 'box-picker-overlay';
    overlay.id = 'box-picker-overlay';
    overlay.innerHTML = `
      <div class="box-picker">
        <div class="box-picker-title">存入盒子</div>
        <div id="box-picker-list"></div>
        <button class="box-picker-new" id="box-picker-new">
          ${Utils.icon('plus', 'icon-sm')}
          <span>新建盒子</span>
        </button>
        <button class="box-picker-confirm" id="box-picker-confirm">确认存入</button>
      </div>
    `;

    document.getElementById('view-detail').appendChild(overlay);
    setTimeout(() => overlay.classList.add('show'), 10);

    this.renderList(overlay);
    this.bindEvents(overlay);
  },

  renderList(overlay) {
    const list = overlay.querySelector('#box-picker-list');
    // 初始化已选中的盒子（灵感已在的盒子）
    const ins = state.data.inspirations.find(i => i.id === this.inspirationId);

    list.innerHTML = state.data.boxes.map(b => {
      const alreadyIn = b.inspirationIds.includes(this.inspirationId);
      if (alreadyIn) this.selected.add(b.id);
      return `
        <div class="box-picker-option ${alreadyIn ? 'selected' : ''}" data-id="${b.id}">
          <div class="box-picker-color" style="background:${b.color}"></div>
          <div class="box-picker-name">${Utils.escape(b.name)}</div>
          <div class="box-picker-count">${b.inspirationIds.length}</div>
          <div class="box-picker-check">${Utils.icon('check', 'icon-sm')}</div>
        </div>
      `;
    }).join('');

    list.querySelectorAll('.box-picker-option').forEach(opt => {
      opt.addEventListener('click', () => {
        const id = opt.dataset.id;
        if (this.selected.has(id)) {
          this.selected.delete(id);
          opt.classList.remove('selected');
        } else {
          this.selected.add(id);
          opt.classList.add('selected');
        }
      });
    });
  },

  bindEvents(overlay) {
    const close = () => {
      overlay.classList.remove('show');
      setTimeout(() => overlay.remove(), 350);
    };

    overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });

    overlay.querySelector('#box-picker-new').addEventListener('click', () => {
      // 内联新建盒子
      const name = prompt('盒子名称：', '');
      if (!name) return;
      const color = BOX_COLORS[Math.floor(Math.random() * BOX_COLORS.length)];
      const newBox = {
        id: Utils.uid('box'),
        name: name.trim(),
        color,
        description: '',
        inspirationIds: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        feishuSync: { enabled: false, wikiId: null, docId: null, docUrl: null, docTitle: null, lastSyncAt: null, contentHash: null, paused: false },
      };
      state.data.boxes.push(newBox);
      state.save();
      this.renderList(overlay);
    });

    overlay.querySelector('#box-picker-confirm').addEventListener('click', () => {
      // 更新所有盒子
      const changedBoxIds = [];
      state.data.boxes.forEach(b => {
        const should = this.selected.has(b.id);
        const has = b.inspirationIds.includes(this.inspirationId);
        if (should && !has) {
          b.inspirationIds.push(this.inspirationId);
          b.updatedAt = new Date().toISOString();
          changedBoxIds.push(b.id);
        } else if (!should && has) {
          b.inspirationIds = b.inspirationIds.filter(id => id !== this.inspirationId);
          b.updatedAt = new Date().toISOString();
          changedBoxIds.push(b.id);
        }
      });
      state.save();
      // 触发变更盒子的飞书自动同步
      changedBoxIds.forEach(bid => Feishu.autoSync(bid));
      close();
      if (this.onDone) this.onDone();
    });
  },
};
