/* ============================================
   灵涌 MindSpring - 飞书知识库集成（盒子级）
   开启同步 / 完整度评估 / 自动同步 / 状态管理
   ============================================ */

const Feishu = {
  box: null,
  // 多盒子并发防抖：每个盒子独立定时器，避免互相覆盖丢失同步
  _syncTimers: {},

  /**
   * 是否为大赛演示模式
   */
  isCompetition() {
    return typeof IS_COMPETITION_MODE !== 'undefined' && IS_COMPETITION_MODE;
  },

  /**
   * 触发盒子级飞书同步流程
   * @param {string} boxId 盒子ID
   */
  trigger(boxId) {
    this.box = state.data.boxes.find(b => b.id === boxId);
    if (!this.box) return;

    // 大赛模式跳过会员校验
    if (!this.isCompetition()) {
      const plan = state.getPlan();
      if (plan === 'free') {
        this.showToast('飞书同步为会员权益，请升级会员');
        return;
      }
    }

    // 若已开启同步，显示同步管理
    if (this.box.feishuSync && this.box.feishuSync.enabled) {
      this.showSyncManage();
      return;
    }

    // 检查授权
    if (!state.data.userSettings.feishuAuthorized) {
      this.showAuthScreen();
      return;
    }

    // 评估盒子完整度
    this.showBoxCompleteness();
  },

  /**
   * 授权引导
   */
  showAuthScreen() {
    const overlay = this.createOverlay('授权飞书账号');
    overlay.body.innerHTML = `
      <div class="feishu-auth">
        <div class="feishu-auth-icon">🔗</div>
        <div class="feishu-auth-title">连接飞书知识库</div>
        <div class="feishu-auth-desc">
          首次使用需授权飞书账号。<br>
          授权后可将灵感盒子同步为飞书知识库文档，<br>
          盒子内灵感增删改时自动更新。我们仅获取知识库读写权限。
        </div>
        <button class="feishu-auth-btn" id="feishu-auth-btn">
          ${Utils.icon('sparkle', 'icon-sm')}
          <span>授权飞书账号</span>
        </button>
      </div>
    `;
    overlay.body.querySelector('#feishu-auth-btn').addEventListener('click', () => {
      state.data.userSettings.feishuAuthorized = true;
      state.data.userSettings.feishuTenant = '灵涌测试租户';
      state.save();
      this.showToast('授权成功');
      overlay.close();
      setTimeout(() => this.trigger(this.box.id), 300);
    });
  },

  /**
   * 盒子整体完整度评估
   */
  showBoxCompleteness() {
    const result = this.checkBoxCompleteness(this.box);
    const overlay = this.createOverlay('盒子完整度评估');

    const score = result.score;
    let actionHtml = '';
    if (score >= 80) {
      actionHtml = `<button class="feishu-create-btn" id="go-create">进入同步配置</button>`;
    } else if (score >= 50) {
      actionHtml = `
        <div class="completeness-suggestions">
          <div style="font-weight:500; color:var(--color-text); margin-bottom:var(--space-2);">这个盒子还不够丰满，建议补充：</div>
          ${result.suggestions.map(s => `
            <div class="completeness-suggestion-item">
              <span class="completeness-suggestion-dot"></span>
              <span>${s}</span>
            </div>
          `).join('')}
        </div>
        <div style="display:flex; gap:var(--space-2); margin-top:var(--space-4);">
          <button class="extend-action-btn" data-act="extend" style="flex:1;">AI 延展</button>
          <button class="feishu-create-btn" id="go-create" style="flex:1;">仍要同步</button>
        </div>
      `;
    } else {
      actionHtml = `
        <div class="completeness-suggestions">
          <div style="font-weight:500; color:var(--color-text); margin-bottom:var(--space-2);">盒子内容偏少，建议先用 AI 孵化完善：</div>
          ${result.suggestions.map(s => `
            <div class="completeness-suggestion-item">
              <span class="completeness-suggestion-dot"></span>
              <span>${s}</span>
            </div>
          `).join('')}
        </div>
        <div style="display:flex; gap:var(--space-2); margin-top:var(--space-4);">
          <button class="extend-action-btn" data-act="incubate" style="flex:1;">去孵化</button>
          <button class="extend-action-btn" data-act="extend" style="flex:1;">AI 延展</button>
        </div>
      `;
    }

    overlay.body.innerHTML = `
      <div class="completeness-card">
        <div class="completeness-score">${score}<span class="percent">%</span></div>
        <div class="completeness-label">「${Utils.escape(this.box.name)}」完整度</div>
        <div class="completeness-bar">
          <div class="completeness-fill" style="width:${score}%"></div>
        </div>
        <div class="completeness-result">${result.label}</div>
        <div style="font-size:var(--text-xs); color:var(--color-text-muted); margin-top:var(--space-2);">
          盒内 ${result.inspirationCount} 条灵感 · 平均长度 ${result.avgLength} 字
        </div>
        ${actionHtml}
      </div>
    `;

    overlay.body.querySelector('#go-create')?.addEventListener('click', () => {
      overlay.close();
      setTimeout(() => this.showCreateFlow(), 300);
    });
    overlay.body.querySelector('[data-act="extend"]')?.addEventListener('click', () => {
      overlay.close();
      const firstIns = result.inspirations[0];
      if (firstIns) AIExtend.showMenu(firstIns.id);
    });
    overlay.body.querySelector('[data-act="incubate"]')?.addEventListener('click', () => {
      overlay.close();
      const firstIns = result.inspirations[0];
      if (firstIns) Router.go('incubator', firstIns.id);
    });
  },

  /**
   * 盒子完整度评分（聚合所有灵感）
   */
  checkBoxCompleteness(box) {
    const inspirations = box.inspirationIds
      .map(id => state.data.inspirations.find(i => i.id === id))
      .filter(Boolean);

    const inspirationCount = inspirations.length;
    let suggestions = [];

    if (inspirationCount === 0) {
      return { score: 0, label: '盒子为空，请先添加灵感', suggestions: ['盒内暂无灵感，建议先添加或孵化'], inspirationCount: 0, avgLength: 0, inspirations: [] };
    }

    let totalScore = 0;
    inspirations.forEach(ins => {
      totalScore += this.scoreSingle(ins);
    });
    let score = Math.round(totalScore / inspirationCount);

    // 盒子聚合维度加分
    if (inspirationCount >= 3) score += 8;
    if (inspirationCount >= 5) score += 5;

    // 主题一致性（标签交集：所有灵感共享的标签数量）
    let sharedTags = new Set(inspirations[0]?.tags || []);
    for (let i = 1; i < inspirations.length; i++) {
      const currentTags = new Set(inspirations[i].tags || []);
      sharedTags = new Set([...sharedTags].filter(t => currentTags.has(t)));
    }
    const tagOverlap = sharedTags.size > 0;
    if (tagOverlap) score += 5;

    score = Math.min(100, score);
    const avgLength = Math.round(inspirations.reduce((s, i) => s + i.content.length, 0) / inspirationCount);

    if (inspirationCount < 3) suggestions.push('灵感数量偏少，建议补充至 3 条以上');
    if (avgLength < 50) suggestions.push('部分灵感较短，建议用 AI 延展扩充内容');
    if (!tagOverlap) suggestions.push('灵感主题不够聚焦，建议归拢方向');

    let label;
    if (score >= 80) label = '✓ 盒子内容丰满，可以开启同步';
    else if (score >= 50) label = '内容基本完整，仍有提升空间';
    else label = '盒子内容偏少，建议先深度完善';

    return { score, label, suggestions, inspirationCount, avgLength, inspirations };
  },

  /**
   * 单条灵感评分
   */
  scoreSingle(ins) {
    let s = 0;
    if (ins.content.length >= 100) s += 30;
    else if (ins.content.length >= 50) s += 20;
    else s += 5;
    if (/(产品|用户|思考|关于|应该|如何|为什么)/.test(ins.content)) s += 25;
    if (/(可以|建议|需要|应该|能够|实现)/.test(ins.content)) s += 25;
    if (ins.type !== 'text' || ins.mediaUrl) s += 10;
    if (ins.tags.length >= 2) s += 5;
    if (ins.maturityLevel >= 2) s += 5;
    return s;
  },

  /**
   * 同步配置流程
   */
  showCreateFlow() {
    const overlay = this.createOverlay('开启飞书同步');
    const defaultTitle = this.box.name;
    const docContent = this.formatBoxDoc(this.box);

    overlay.body.innerHTML = `
      <div class="feishu-config">
        <div class="feishu-config-title">
          ${Utils.icon('bookmark', 'icon-sm')}
          飞书知识库配置
        </div>
        <div class="feishu-config-field">
          <div class="feishu-config-label">目标知识库</div>
          <select class="feishu-wiki-select" id="wiki-select">
            <option value="wk_main">主知识库 - 产品设计</option>
            <option value="wk_personal">个人灵感库</option>
            <option value="wk_team">团队协作空间</option>
          </select>
        </div>
        <div class="feishu-config-field">
          <div class="feishu-config-label">父级文档（可选）</div>
          <select class="feishu-wiki-select" id="parent-select">
            <option value="">无（根目录）</option>
            <option value="doc_root1">产品思考合集</option>
            <option value="doc_root2">AI 与创作</option>
          </select>
        </div>
        <div class="feishu-config-field">
          <div class="feishu-config-label">文档标题</div>
          <input class="feishu-config-input" id="doc-title" value="${Utils.escape(defaultTitle)}">
        </div>
        <div class="feishu-config-field">
          <div class="feishu-config-label">文档预览（盒子内全部灵感）</div>
          <div class="feishu-preview">${Utils.escape(docContent)}</div>
        </div>
        <div style="font-size:var(--text-xs); color:var(--color-text-muted); margin-bottom:var(--space-3);">
          开启后，盒内灵感新增/删除/修改将自动同步至此文档（防抖 5 秒）
        </div>
        <button class="feishu-create-btn" id="create-btn">开启同步</button>
      </div>
    `;

    overlay.body.querySelector('#create-btn').addEventListener('click', () => {
      const title = overlay.body.querySelector('#doc-title').value.trim() || defaultTitle;
      const wikiId = overlay.body.querySelector('#wiki-select').value;
      overlay.close();
      this.createDoc(title, wikiId, docContent);
    });
  },

  /**
   * 创建飞书文档并开启同步
   */
  createDoc(title, wikiId, content) {
    const overlay = this.createOverlay('创建中...');
    overlay.body.innerHTML = `
      <div class="extend-loading" style="padding:80px 0;">
        <div class="extend-loading-spinner"></div>
        <div class="extend-loading-text">正在飞书创建文档...</div>
      </div>
    `;

    setTimeout(() => {
      const docId = 'doc_' + Date.now().toString(36);
      const docUrl = `https://feishu.example/wiki/${wikiId}/${docId}`;
      this.box.feishuSync = {
        enabled: true,
        wikiId,
        docId,
        docUrl,
        docTitle: title,
        lastSyncAt: new Date().toISOString(),
        contentHash: this.hashContent(content),
        paused: false,
      };
      state.save();

      overlay.body.innerHTML = `
        <div class="feishu-success">
          <div class="feishu-success-icon">${Utils.icon('check', 'icon-lg')}</div>
          <div class="feishu-success-title">已开启盒子同步</div>
          <div class="feishu-success-desc">
            文档标题：${Utils.escape(title)}<br>
            创建时间：${Utils.formatDate(new Date(), 'time')}<br>
            盒内灵感变更将自动同步
          </div>
          <button class="feishu-success-link" id="view-in-feishu">
            ${Utils.icon('arrowRight', 'icon-sm')}
            在飞书中查看
          </button>
        </div>
      `;

      overlay.body.querySelector('#view-in-feishu').addEventListener('click', () => {
        this.showToast('演示模式，跳转飞书需真实接入');
      });

      // 刷新盒子详情页
      if (window.BoxDetailView) {
        setTimeout(() => BoxDetailView.render({ id: this.box.id }), 100);
      }
    }, 1800);
  },

  /**
   * 同步管理页（已开启同步时）
   */
  showSyncManage() {
    const sync = this.box.feishuSync;
    const overlay = this.createOverlay('飞书同步管理');

    overlay.body.innerHTML = `
      <div class="feishu-sync-manage">
        <div class="sync-status-card ${sync.paused ? 'paused' : 'synced'}">
          <div class="sync-status-dot ${sync.paused ? 'gray' : 'green'}"></div>
          <div class="sync-status-text">
            <div class="sync-status-title">${sync.paused ? '同步已暂停' : '已同步至飞书'}</div>
            <div class="sync-status-desc">
              文档：${Utils.escape(sync.docTitle)}<br>
              最后同步：${Utils.formatDate(sync.lastSyncAt, 'full')}
            </div>
          </div>
        </div>

        <div class="sync-actions">
          <button class="sync-action-btn" id="view-feishu-doc">
            ${Utils.icon('arrowRight', 'icon-sm')}
            <span>在飞书中查看</span>
          </button>
          <button class="sync-action-btn" id="manual-sync">
            ${Utils.icon('refresh', 'icon-sm')}
            <span>立即同步</span>
          </button>
          <button class="sync-action-btn" id="pause-sync">
            ${Utils.icon(sync.paused ? 'play' : 'pause', 'icon-sm')}
            <span>${sync.paused ? '恢复同步' : '暂停同步'}</span>
          </button>
          <button class="sync-action-btn danger" id="release-sync">
            ${Utils.icon('close', 'icon-sm')}
            <span>解除同步</span>
          </button>
        </div>

        <div style="font-size:var(--text-xs); color:var(--color-text-muted); margin-top:var(--space-4);">
          · 暂停后飞书文档保留，但不再自动更新<br>
          · 解除同步后，飞书文档保留，盒子不再同步
        </div>
      </div>
    `;

    overlay.body.querySelector('#view-feishu-doc').addEventListener('click', () => {
      this.showToast('演示模式，跳转飞书需真实接入');
    });
    overlay.body.querySelector('#manual-sync').addEventListener('click', () => {
      this.showToast('正在同步...');
      this.syncBox(this.box.id, true);
      setTimeout(() => {
        overlay.close();
        if (window.BoxDetailView) BoxDetailView.render({ id: this.box.id });
      }, 1000);
    });
    overlay.body.querySelector('#pause-sync').addEventListener('click', () => {
      sync.paused = !sync.paused;
      state.save();
      overlay.close();
      this.showToast(sync.paused ? '已暂停同步' : '已恢复同步');
      if (window.BoxDetailView) BoxDetailView.render({ id: this.box.id });
    });
    overlay.body.querySelector('#release-sync').addEventListener('click', () => {
      this.box.feishuSync = { enabled: false, wikiId: null, docId: null, docUrl: null, docTitle: null, lastSyncAt: null, contentHash: null, paused: false };
      state.save();
      overlay.close();
      this.showToast('已解除同步');
      if (window.BoxDetailView) BoxDetailView.render({ id: this.box.id });
    });
  },

  /**
   * 自动同步（防抖 5 秒）
   * 在盒子内灵感增删改时调用
   * 每个盒子维护独立定时器，避免多盒子并发变更时丢失同步
   */
  autoSync(boxId) {
    const box = state.data.boxes.find(b => b.id === boxId);
    if (!box || !box.feishuSync || !box.feishuSync.enabled || box.feishuSync.paused) return;

    if (this._syncTimers[boxId]) clearTimeout(this._syncTimers[boxId]);
    this._syncTimers[boxId] = setTimeout(() => {
      delete this._syncTimers[boxId];
      this.syncBox(boxId, false);
    }, 5000);
  },

  /**
   * 执行同步（模拟）
   */
  syncBox(boxId, manual = false) {
    const box = state.data.boxes.find(b => b.id === boxId);
    if (!box || !box.feishuSync || !box.feishuSync.enabled) return;
    if (box.feishuSync.paused && !manual) return;

    // 模拟同步：更新内容哈希与时间
    const content = this.formatBoxDoc(box);
    box.feishuSync.contentHash = this.hashContent(content);
    box.feishuSync.lastSyncAt = new Date().toISOString();
    state.save();
  },

  /**
   * 格式化盒子文档内容
   */
  formatBoxDoc(box) {
    const inspirations = box.inspirationIds
      .map(id => state.data.inspirations.find(i => i.id === id))
      .filter(Boolean);

    let md = `# ${box.name}\n\n`;
    md += `> 来源：灵涌 MindSpring 灵感盒子\n`;
    md += `> 盒子创建：${Utils.formatDate(box.createdAt, 'full')}\n`;
    if (box.description) md += `> 描述：${box.description}\n`;
    md += `> 灵感数量：${inspirations.length}\n\n`;
    md += `---\n\n`;

    inspirations.forEach((ins, idx) => {
      md += `## ${idx + 1}. ${ins.content.slice(0, 30)}${ins.content.length > 30 ? '...' : ''}\n\n`;
      md += `> 灵感ID：${ins.id}｜创建：${Utils.formatDate(ins.createdAt, 'short')}｜成熟度：${Utils.maturityLabel(ins.maturityLevel)}\n`;
      md += `> 小程序链接：mindspring://inspiration/${ins.id}\n\n`;
      md += `${ins.content}\n\n`;
      if (ins.tags.length) md += `**标签**：${ins.tags.join(' ')}\n\n`;
      md += `---\n\n`;
    });

    md += `*由灵涌 AI 自动排版，最后同步：${Utils.formatDate(new Date(), 'full')}*`;
    return md;
  },

  /**
   * 内容哈希（用于检测更新）
   */
  hashContent(content) {
    let hash = 0;
    for (let i = 0; i < content.length; i++) {
      hash = ((hash << 5) - hash) + content.charCodeAt(i);
      hash |= 0;
    }
    return hash.toString(36);
  },

  /**
   * 获取盒子同步状态徽章 HTML（供盒子详情页使用）
   */
  getBoxSyncBadgeHTML(boxId) {
    const box = state.data.boxes.find(b => b.id === boxId);
    if (!box || !box.feishuSync || !box.feishuSync.enabled) return '';

    const sync = box.feishuSync;
    if (sync.paused) {
      return `<span class="box-sync-badge paused" data-action="manage-feishu">
        <span class="sync-dot gray"></span>
        同步已暂停
      </span>`;
    }
    return `<span class="box-sync-badge synced" data-action="manage-feishu">
      <span class="sync-dot green"></span>
      已同步飞书
    </span>`;
  },

  /**
   * 获取同步状态指示器（详情页顶部）
   */
  getSyncIndicatorHTML(boxId) {
    const box = state.data.boxes.find(b => b.id === boxId);
    if (!box || !box.feishuSync || !box.feishuSync.enabled) {
      return `<div class="sync-indicator unsynced" data-action="sync-feishu">
        <span class="sync-dot gray"></span>
        <span>未同步</span>
      </div>`;
    }
    const sync = box.feishuSync;
    const dotClass = sync.paused ? 'gray' : 'green';
    const label = sync.paused ? '同步已暂停' : '已同步至飞书';
    const timeStr = sync.lastSyncAt ? ` · ${Utils.formatDate(sync.lastSyncAt, 'short')}` : '';
    return `<div class="sync-indicator ${dotClass === 'green' ? 'synced' : 'paused'}" data-action="manage-feishu">
      <span class="sync-dot ${dotClass}"></span>
      <span>${label}${timeStr}</span>
    </div>`;
  },

  /**
   * 创建浮层
   */
  createOverlay(title) {
    const overlay = document.createElement('div');
    overlay.className = 'feishu-overlay';
    overlay.innerHTML = `
      <div class="feishu-header">
        <button class="feishu-back" data-action="close">${Utils.icon('arrowLeft', 'icon')}</button>
        <div class="feishu-title">${title}</div>
        <div style="width:36px"></div>
      </div>
      <div class="feishu-body"></div>
    `;
    const mount = document.getElementById('view-boxdetail') || document.getElementById('app');
    mount.appendChild(overlay);
    setTimeout(() => overlay.classList.add('show'), 10);

    const body = overlay.querySelector('.feishu-body');
    const close = () => {
      overlay.classList.remove('show');
      setTimeout(() => overlay.remove(), 350);
    };
    overlay.querySelector('[data-action="close"]').addEventListener('click', close);
    overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });

    return { overlay, body, close };
  },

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
};
