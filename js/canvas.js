/* ============================================
   灵涌 MindSpring - 灵感画布视图
   无限画布，拖拽卡片，磁吸连线
   ============================================ */

const CanvasView = {
  scale: 1,
  offsetX: 0,
  offsetY: 0,
  isDragging: false,
  dragStart: { x: 0, y: 0 },
  worldStart: { x: 0, y: 0 },
  draggedCard: null,
  cardStart: { x: 0, y: 0 },
  nearPair: null,

  /**
   * 渲染画布
   */
  render() {
    const el = document.getElementById('view-canvas');
    el.innerHTML = `
      <div class="canvas-view">
        <div class="canvas-bg"></div>

        <div class="canvas-topbar">
          <button class="canvas-back" data-action="back">${Utils.icon('arrowLeft', 'icon')}</button>
          <div class="canvas-title serif">灵感画布</div>
          <button class="canvas-add-btn" data-action="add">${Utils.icon('plus', 'icon')}</button>
        </div>

        <div class="canvas-viewport" id="canvas-viewport">
          <div class="canvas-world" id="canvas-world">
            <svg class="canvas-connections" id="canvas-connections"></svg>
            <div id="canvas-cards"></div>
          </div>
        </div>

        <div class="canvas-scale-indicator" id="scale-indicator">${Math.round(this.scale * 100)}%</div>

        <div class="canvas-toolbar">
          <button class="canvas-tool-btn" data-tool="zoomOut" title="缩小">
            ${Utils.icon('zoomOut', 'icon')}
          </button>
          <span class="canvas-zoom-label" id="zoom-label">100%</span>
          <button class="canvas-tool-btn" data-tool="zoomIn" title="放大">
            ${Utils.icon('zoomIn', 'icon')}
          </button>
          <span class="canvas-tool-divider"></span>
          <button class="canvas-tool-btn" data-tool="filter" title="筛选">
            ${Utils.icon('filter', 'icon')}
          </button>
          <button class="canvas-tool-btn" data-tool="pool" title="仅用于视觉分区装饰">
            ${Utils.icon('bookmark', 'icon')}
          </button>
          <button class="canvas-tool-btn" data-tool="reset" title="重置视图">
            ${Utils.icon('refresh', 'icon')}
          </button>
        </div>

        <div id="connection-modal-container"></div>
      </div>
    `;

    this.renderCards();
    this.renderConnections();
    this.bindEvents();

    // 首次进入画布引导
    if (typeof Guide !== 'undefined') Guide.checkCanvas();
  },

  /**
   * 渲染卡片
   */
  renderCards() {
    const container = document.getElementById('canvas-cards');
    if (!container) return;

    if (state.data.inspirations.length === 0) {
      container.innerHTML = Utils.renderEmpty(
        'sparkle',
        '画布空空如也',
        '记录第一个灵感吧'
      );
      return;
    }

    container.innerHTML = state.data.inspirations.map((ins, i) => `
      <div class="canvas-card maturity-${ins.maturityLevel} stagger-item"
           data-id="${ins.id}"
           style="left:${ins.x}px; top:${ins.y}px; animation-delay:${i * 0.06}s">
        <div class="canvas-card-header">
          <span class="canvas-card-type ${ins.type}"></span>
          <span class="canvas-card-time">${Utils.formatDate(ins.createdAt, 'short')}</span>
        </div>
        <div class="canvas-card-content">${Utils.escape(ins.content)}</div>
        ${ins.tags.length ? `
          <div class="canvas-card-tags">
            ${ins.tags.map(t => `<span class="canvas-card-tag">${t}</span>`).join('')}
          </div>
        ` : ''}
      </div>
    `).join('');
  },

  /**
   * 渲染连接线
   */
  renderConnections() {
    const svg = document.getElementById('canvas-connections');
    if (!svg) return;

    const lines = state.data.connections.map(conn => {
      const source = state.data.inspirations.find(i => i.id === conn.sourceId);
      const target = state.data.inspirations.find(i => i.id === conn.targetId);
      if (!source || !target) return '';

      const x1 = source.x + 90;
      const y1 = source.y + 50;
      const x2 = target.x + 90;
      const y2 = target.y + 50;
      const mx = (x1 + x2) / 2;
      const my = (y1 + y2) / 2;

      return `
        <path class="canvas-connection-line"
              d="M ${x1} ${y1} Q ${mx} ${my - 20} ${x2} ${y2}" />
        <text class="canvas-connection-label" x="${mx}" y="${my - 25}">${Utils.escape(conn.relationNote || '')}</text>
      `;
    }).join('');

    svg.innerHTML = lines;
  },

  /**
   * 绑定事件
   */
  bindEvents() {
    const el = document.getElementById('view-canvas');
    const viewport = document.getElementById('canvas-viewport');

    // 顶部按钮
    el.querySelector('[data-action="back"]').addEventListener('click', () => Router.go('home'));
    el.querySelector('[data-action="add"]').addEventListener('click', () => Router.go('flashcard'));

    // 工具栏
    el.querySelectorAll('.canvas-tool-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        Utils.rippleEffect(e, btn);
        const tool = btn.dataset.tool;
        if (tool === 'zoomIn') this.zoom(0.2);
        else if (tool === 'zoomOut') this.zoom(-0.2);
        else if (tool === 'reset') this.resetView();
        else if (tool === 'filter') this.toggleFilter();
        else if (tool === 'pool') this.createPool();
      });
    });

    // 画布平移
    viewport.addEventListener('mousedown', (e) => this.onCanvasDown(e));
    viewport.addEventListener('mousemove', (e) => this.onCanvasMove(e));
    document.addEventListener('mouseup', () => this.onCanvasUp());

    // 触摸事件
    viewport.addEventListener('touchstart', (e) => this.onTouchStart(e), { passive: false });
    viewport.addEventListener('touchmove', (e) => this.onTouchMove(e), { passive: false });
    viewport.addEventListener('touchend', () => this.onCanvasUp());

    // 滚轮缩放
    viewport.addEventListener('wheel', (e) => {
      e.preventDefault();
      this.zoom(e.deltaY > 0 ? -0.1 : 0.1);
    }, { passive: false });

    // 卡片拖拽
    el.querySelectorAll('.canvas-card').forEach(card => {
      card.addEventListener('mousedown', (e) => this.onCardDown(e, card));
      card.addEventListener('click', (e) => {
        if (!this.cardMoved) {
          Router.go('detail', card.dataset.id);
        }
      });
      card.addEventListener('touchstart', (e) => this.onCardTouchStart(e, card), { passive: false });
    });
  },

  cardMoved: false,

  /**
   * 画布按下 - 开始平移
   */
  onCanvasDown(e) {
    if (e.target.closest('.canvas-card')) return;
    this.isDragging = true;
    this.dragStart = { x: e.clientX, y: e.clientY };
    this.worldStart = { x: this.offsetX, y: this.offsetY };
    document.getElementById('canvas-viewport').classList.add('dragging');
  },

  onCanvasMove(e) {
    if (!this.isDragging) return;
    this.offsetX = this.worldStart.x + (e.clientX - this.dragStart.x);
    this.offsetY = this.worldStart.y + (e.clientY - this.dragStart.y);
    this.updateTransform();
  },

  onCanvasUp() {
    this.isDragging = false;
    document.getElementById('canvas-viewport').classList.remove('dragging');
    if (this.draggedCard) {
      this.draggedCard.classList.remove('dragging');
      this.draggedCard = null;
      this.checkMagneticSnap();
    }
    setTimeout(() => { this.cardMoved = false; }, 100);
  },

  /**
   * 触摸开始
   */
  onTouchStart(e) {
    if (e.touches.length === 2) {
      this.pinchStart = {
        dist: Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        ),
        scale: this.scale,
      };
    }
  },

  onTouchMove(e) {
    if (e.touches.length === 2 && this.pinchStart) {
      e.preventDefault();
      const dist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      const newScale = this.pinchStart.scale * (dist / this.pinchStart.dist);
      this.setScale(Math.max(0.5, Math.min(2, newScale)));
    }
  },

  /**
   * 卡片按下
   */
  onCardDown(e, card) {
    e.stopPropagation();
    this.cardMoved = false;
    this.draggedCard = card;
    card.classList.add('dragging');

    const ins = state.data.inspirations.find(i => i.id === card.dataset.id);
    this.cardStart = { x: ins.x, y: ins.y };
    this.dragStart = { x: e.clientX, y: e.clientY };

    const onMove = (ev) => {
      const dx = (ev.clientX - this.dragStart.x) / this.scale;
      const dy = (ev.clientY - this.dragStart.y) / this.scale;
      const newX = this.cardStart.x + dx;
      const newY = this.cardStart.y + dy;

      if (Math.abs(dx) > 3 || Math.abs(dy) > 3) this.cardMoved = true;

      ins.x = newX;
      ins.y = newY;
      card.style.left = newX + 'px';
      card.style.top = newY + 'px';
      this.renderConnections();
      this.detectNearCard(card);
    };

    const onUp = () => {
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onUp);
      card.classList.remove('dragging');
      Store.save(state.data);
      this.checkMagneticSnap();
    };

    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
  },

  onCardTouchStart(e, card) {
    e.stopPropagation();
    const touch = e.touches[0];
    this.cardMoved = false;
    this.draggedCard = card;
    card.classList.add('dragging');

    const ins = state.data.inspirations.find(i => i.id === card.dataset.id);
    this.cardStart = { x: ins.x, y: ins.y };
    this.dragStart = { x: touch.clientX, y: touch.clientY };

    const onMove = (ev) => {
      ev.preventDefault();
      const t = ev.touches[0];
      const dx = (t.clientX - this.dragStart.x) / this.scale;
      const dy = (t.clientY - this.dragStart.y) / this.scale;
      ins.x = this.cardStart.x + dx;
      ins.y = this.cardStart.y + dy;
      card.style.left = ins.x + 'px';
      card.style.top = ins.y + 'px';
      this.renderConnections();
      // 触屏拖拽时也要检测磁吸（与鼠标路径对齐），否则触屏设备无法创建连线
      this.detectNearCard(card);
      if (Math.abs(dx) > 3 || Math.abs(dy) > 3) this.cardMoved = true;
    };

    const onEnd = () => {
      document.removeEventListener('touchmove', onMove);
      document.removeEventListener('touchend', onEnd);
      card.classList.remove('dragging');
      // 松手时检测磁吸（与鼠标路径对齐）
      this.checkMagneticSnap();
      // 清理 draggedCard 标记，避免全局 onCanvasUp 重复处理
      this.draggedCard = null;
      Store.save(state.data);
    };

    document.addEventListener('touchmove', onMove, { passive: false });
    document.addEventListener('touchend', onEnd);
  },

  /**
   * 检测靠近的卡片
   */
  detectNearCard(currentCard) {
    const cards = document.querySelectorAll('.canvas-card');
    let nearest = null;
    let minDist = 140;

    cards.forEach(card => {
      if (card === currentCard) return;
      const dist = Utils.distance(currentCard, card);
      if (dist < minDist) {
        minDist = dist;
        nearest = card;
      }
      card.classList.remove('near');
    });

    if (nearest) {
      nearest.classList.add('near');
      this.nearPair = { source: currentCard.dataset.id, target: nearest.dataset.id };
    } else {
      this.nearPair = null;
    }

    // 更新连线显示磁吸效果
    this.renderConnections();
    if (this.nearPair) {
      this.drawMagneticLine();
    }
  },

  /**
   * 绘制磁吸连线
   */
  drawMagneticLine() {
    const svg = document.getElementById('canvas-connections');
    const source = state.data.inspirations.find(i => i.id === this.nearPair.source);
    const target = state.data.inspirations.find(i => i.id === this.nearPair.target);
    if (!source || !target) return;

    const x1 = source.x + 90;
    const y1 = source.y + 50;
    const x2 = target.x + 90;
    const y2 = target.y + 50;

    const existing = svg.querySelector('.canvas-connection-line.magnetic');
    if (existing) existing.remove();

    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('class', 'canvas-connection-line magnetic');
    path.setAttribute('d', `M ${x1} ${y1} L ${x2} ${y2}`);
    svg.appendChild(path);
  },

  /**
   * 检查磁吸并弹出连接确认
   */
  checkMagneticSnap() {
    document.querySelectorAll('.canvas-card').forEach(c => c.classList.remove('near'));
    const magneticLine = document.querySelector('.canvas-connection-line.magnetic');
    if (magneticLine) magneticLine.remove();

    if (!this.nearPair) return;

    // 检查是否已存在连接
    const exists = state.data.connections.find(c =>
      (c.sourceId === this.nearPair.source && c.targetId === this.nearPair.target) ||
      (c.sourceId === this.nearPair.target && c.targetId === this.nearPair.source)
    );

    if (exists) return;

    this.showConnectionModal(this.nearPair.source, this.nearPair.target);
    this.nearPair = null;
  },

  /**
   * 显示连接确认弹窗
   */
  showConnectionModal(sourceId, targetId) {
    const container = document.getElementById('connection-modal-container');
    container.innerHTML = `
      <div class="connection-modal">
        <div class="connection-modal-title">为这两个灵感添加关系？</div>
        <input class="connection-modal-input" id="conn-relation"
               placeholder="例如：都关于用户体验"
               value="${Utils.randomItem(['都关于灵感本质', '相互关联', '思路延伸'])}">
        <div class="connection-modal-actions">
          <button class="connection-modal-btn cancel" id="conn-cancel">跳过</button>
          <button class="connection-modal-btn confirm" id="conn-confirm">确认连接</button>
        </div>
      </div>
    `;

    document.getElementById('conn-cancel').addEventListener('click', () => {
      container.innerHTML = '';
    });
    document.getElementById('conn-confirm').addEventListener('click', () => {
      const note = document.getElementById('conn-relation').value.trim() || '相互关联';
      state.data.connections.push({
        id: Utils.uid('conn'),
        sourceId,
        targetId,
        relationNote: note,
        createdBy: 'user',
      });
      Store.save(state.data);
      this.renderConnections();
      container.innerHTML = '';
    });
  },

  /**
   * 缩放
   */
  zoom(delta) {
    this.setScale(this.scale + delta);
  },

  setScale(scale) {
    this.scale = Math.max(0.5, Math.min(2, scale));
    this.updateTransform();
    document.getElementById('zoom-label').textContent = Math.round(this.scale * 100) + '%';
    document.getElementById('scale-indicator').textContent = Math.round(this.scale * 100) + '%';
  },

  /**
   * 更新变换
   */
  updateTransform() {
    const world = document.getElementById('canvas-world');
    if (world) {
      world.style.transform = `translate(${this.offsetX}px, ${this.offsetY}px) scale(${this.scale})`;
    }
  },

  /**
   * 重置视图
   */
  resetView() {
    this.scale = 1;
    this.offsetX = 0;
    this.offsetY = 0;
    this.updateTransform();
    document.getElementById('zoom-label').textContent = '100%';
    document.getElementById('scale-indicator').textContent = '100%';
  },

  /**
   * 筛选标签
   */
  toggleFilter() {
    // 简单实现：高亮不同成熟度
    const cards = document.querySelectorAll('.canvas-card');
    const levels = [1, 2, 3];
    const current = parseInt(cards[0]?.dataset.level || 1);
    const next = levels[(levels.indexOf(cards[0]?.style.opacity > 0.9 ? 3 : 1)) % 3];
    // 简化：切换所有卡片可见性以演示
    cards.forEach(c => {
      c.style.transition = 'opacity 0.3s';
      if (c.classList.contains('maturity-1')) {
        c.style.opacity = c.style.opacity === '0.2' ? '' : '0.2';
      }
    });
  },

  /**
   * 创建装饰池（比赛演示模式：仅视觉装饰，不存储数据）
   */
  createPool() {
    // 弹出温和提示，避免用户误以为是真实功能
    if (typeof Guide !== 'undefined') {
      Guide.showTip('canvas_pool', '装饰池仅用于视觉分区，正式版将支持灵感分组功能');
    }
    // 仍然添加装饰元素，保留视觉探索性
    const world = document.getElementById('canvas-world');
    if (!world) return;
    const pool = document.createElement('div');
    pool.className = 'canvas-pool';
    pool.style.cssText = `
      left: 40px;
      top: 60px;
      width: 320px;
      height: 320px;
      border-color: ${Utils.randomItem(['#D4A373', '#B8D4D9', '#D9C5B8'])};
      background: ${Utils.randomItem(['rgba(212,163,115,0.08)', 'rgba(184,212,217,0.08)', 'rgba(217,197,184,0.08)'])};
    `;
    world.appendChild(pool);
  },
};
