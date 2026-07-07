/* ============================================
   灵涌 MindSpring - AI孵化器视图
   苏格拉底式追问，深度孵化灵感
   ============================================ */

const IncubatorView = {
  messages: [],
  round: 0,
  maxRounds: 5,
  inspiration: null,
  sessionEnded: false,
  isTyping: false,
  _timers: [],

  /**
   * 清理所有定时器（路由切换时调用）
   */
  cleanup() {
    if (Array.isArray(this._timers)) this._timers.forEach(t => { clearTimeout(t); clearInterval(t); });
    this._timers = [];
    this.isTyping = false;
  },

  /**
   * 渲染孵化器
   */
  render(params) {
    // 清理上一次的定时器
    this.cleanup();
    const id = params?.id || state.currentInspirationId;
    this.inspiration = state.data.inspirations.find(i => i.id === id) || state.data.inspirations[0];
    this.messages = [];
    this.round = 0;
    this.sessionEnded = false;
    this.isTyping = false;

    if (!this.inspiration) {
      Router.go('home');
      return;
    }

    // 加载已有会话
    const existingSession = state.data.aiSessions.find(s => s.inspirationId === this.inspiration.id);
    if (existingSession) {
      // 深拷贝，避免引用污染持久化数据
      this.messages = (existingSession.messages || []).map(m => ({ ...m }));
      this.round = existingSession.round || Math.floor(this.messages.filter(m => m.role === 'user').length);
      // 恢复 sessionEnded 状态，防止在已结束会话中继续发消息
      this.sessionEnded = (existingSession.status === 'completed');
    }

    const el = document.getElementById('view-incubator');
    el.innerHTML = `
      <div class="incubator-view">
        <div class="incubator-dusk-overlay" id="dusk-overlay"></div>
        <div class="incubator-stars">
          ${Array.from({ length: 8 }, () => '<span class="star"></span>').join('')}
        </div>

        <div class="incubator-header">
          <div class="incubator-top">
            <button class="incubator-back" data-action="back">${Utils.icon('arrowLeft', 'icon')}</button>
            <div class="incubator-title">孵化室</div>
            <button class="incubator-save-btn" data-action="save">先存着</button>
          </div>

          <div class="incubator-hero">
            <div class="incubator-egg lvl-${this.inspiration.maturityLevel || 1}" id="incubator-egg">
              <div class="incubator-egg-glow"></div>
              <div class="incubator-egg-body"></div>
              <div class="incubator-egg-cracks">
                <span class="crack crack-1"></span>
                <span class="crack crack-2"></span>
                <span class="crack crack-3"></span>
              </div>
              <div class="incubator-egg-shine"></div>
              <div class="incubator-egg-ferment">
                <span class="ferment-bubble fb-1"></span>
                <span class="ferment-bubble fb-2"></span>
                <span class="ferment-bubble fb-3"></span>
                <span class="ferment-bubble fb-4"></span>
              </div>
            </div>
            <div class="incubator-progress">
              <div class="thermometer">
                <span class="thermometer-label">成熟度</span>
                <div class="thermometer-track">
                  <div class="thermometer-fill" id="thermometer-fill" style="width:${this.getMaturity()}%"></div>
                </div>
                <span class="thermometer-percent" id="thermometer-percent">${this.getMaturity()}%</span>
              </div>
              <div class="incubator-rounds" id="incubator-rounds">
                ${this.renderRoundsDots()}
              </div>
            </div>
          </div>

          <div class="incubation-card" id="incubation-card">
            <div class="incubation-card-header">
              <span class="incubation-card-label">正在孵化</span>
              <span class="incubation-card-toggle">${Utils.icon('chevronDown', 'icon-sm')}</span>
            </div>
            <div class="incubation-card-content">${Utils.escape(this.inspiration.content)}</div>
          </div>
        </div>

        <div class="chat-stream scroll-y" id="chat-stream"></div>

        <div class="incubator-input-area">
          <div class="incubator-input-wrap">
            <textarea
              class="incubator-input"
              id="incubator-input"
              placeholder="说说你的想法..."
              rows="1"
            ></textarea>
            <button class="incubator-send" id="incubator-send" disabled>
              ${Utils.icon('send', 'icon-sm')}
            </button>
          </div>
        </div>

        <div class="spring-bubbles">
          <span class="bubble"></span>
          <span class="bubble"></span>
          <span class="bubble"></span>
          <span class="bubble"></span>
          <span class="bubble"></span>
        </div>

        <div class="incubator-saved-toast" id="saved-toast">
          <div class="incubator-saved-icon">✓</div>
          <div class="incubator-saved-text">已保存进度</div>
          <div class="incubator-saved-hint">灵感在静静发酵</div>
        </div>
      </div>
    `;

    // 触发"夜幕降临"过渡动效（m3）
    requestAnimationFrame(() => {
      const dusk = document.getElementById('dusk-overlay');
      if (dusk) {
        dusk.classList.add('active');
        setTimeout(() => { dusk.style.pointerEvents = 'none'; }, 700);
      }
    });

    this.bindEvents();
    this.renderMessages();

    // 如果没有消息，启动 AI 提问
    if (this.messages.length === 0) {
      setTimeout(() => this.askAI(), 600);
    }
  },

  /**
   * 获取成熟度
   */
  getMaturity() {
    if (!this.inspiration) return 20;
    return this.inspiration.maturityLevel * 33 + Math.min(this.round * 5, 30);
  },

  /**
   * 渲染轮次进度点（l4：maxRounds 进度指示）
   */
  renderRoundsDots() {
    const dots = Array.from({ length: this.maxRounds }, (_, i) => {
      const done = i < this.round;
      const current = i === this.round && !this.sessionEnded;
      return `<span class="round-dot${done ? ' done' : ''}${current ? ' current' : ''}"></span>`;
    }).join('');
    return `
      <div class="rounds-label">第 ${Math.min(this.round + (this.sessionEnded ? 0 : 1), this.maxRounds)} / ${this.maxRounds} 轮</div>
      <div class="rounds-dots">${dots}</div>
    `;
  },

  /**
   * 刷新轮次进度（l4）
   */
  refreshRounds() {
    const el = document.getElementById('incubator-rounds');
    if (el) el.innerHTML = this.renderRoundsDots();
  },

  /**
   * 绑定事件
   */
  bindEvents() {
    const el = document.getElementById('view-incubator');
    const input = document.getElementById('incubator-input');
    const sendBtn = document.getElementById('incubator-send');

    el.querySelector('[data-action="back"]').addEventListener('click', () => {
      this.saveSession();
      this.cleanup();
      // 使用 Router.back() 让 history 栈正确弹回上一页（detail），
      // 避免 Router.go('detail', id) 重复压栈导致从 detail 返回时又跳回 incubator
      Router.back();
    });

    el.querySelector('[data-action="save"]').addEventListener('click', () => {
      this.saveSession();
      this.showSavedToast();
    });

    // 折叠卡片
    el.querySelector('#incubation-card').addEventListener('click', () => {
      el.querySelector('#incubation-card').classList.toggle('collapsed');
    });

    // 输入
    input.addEventListener('input', () => {
      sendBtn.disabled = input.value.trim().length === 0 || this.sessionEnded || this.isTyping;
      input.style.height = 'auto';
      input.style.height = Math.min(input.scrollHeight, 80) + 'px';
    });

    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        this.sendMessage();
      }
    });

    sendBtn.addEventListener('click', () => this.sendMessage());

    // 自动聚焦
    setTimeout(() => input.focus(), 500);
  },

  /**
   * 渲染消息
   */
  renderMessages() {
    const stream = document.getElementById('chat-stream');
    if (!stream) return;

    stream.innerHTML = this.messages.map(m => this.renderMessage(m)).join('');

    if (this.isTyping) {
      stream.innerHTML += `
        <div class="chat-message ai">
          <div class="chat-avatar">${Utils.icon('sparkle', 'icon-sm')}</div>
          <div class="chat-bubble">
            <div class="typing-indicator">
              <span></span><span></span><span></span>
            </div>
          </div>
        </div>
      `;
    }

    stream.scrollTop = stream.scrollHeight;
  },

  /**
   * 渲染单条消息
   */
  renderMessage(m) {
    if (m.role === 'ai') {
      return `
        <div class="chat-message ai">
          <div class="chat-avatar">${Utils.icon('sparkle', 'icon-sm')}</div>
          <div class="chat-bubble">${Utils.escape(m.content)}</div>
        </div>
      `;
    }
    return `
      <div class="chat-message user">
        <div class="chat-bubble">${Utils.escape(m.content)}</div>
      </div>
    `;
  },

  /**
   * 发送消息
   */
  sendMessage() {
    const input = document.getElementById('incubator-input');
    const text = input.value.trim();
    if (!text || this.sessionEnded || this.isTyping) return;
    // 上限校验：达到 maxRounds 后不允许继续发消息
    if (this.round >= this.maxRounds) {
      this.showToast('本轮孵化已结束，请点击"先存着"退出');
      return;
    }

    this.messages.push({ role: 'user', content: text });
    this.round++;

    input.value = '';
    input.style.height = 'auto';
    const sendBtn = document.getElementById('incubator-send');
    if (sendBtn) sendBtn.disabled = true;

    this.updateMaturity();
    this.renderMessages();
    this.refreshRounds();

    // AI 回复（保存定时器句柄，便于切换页面时清理）
    const t = setTimeout(() => this.askAI(), 800);
    this._timers.push(t);
  },

  /**
   * AI 提问
   */
  askAI() {
    this.isTyping = true;
    this.renderMessages();

    const t = setTimeout(() => {
      const question = this.generateQuestion();
      this.messages.push({ role: 'ai', content: question });
      this.isTyping = false;
      this.renderMessages();

      if (this.round >= this.maxRounds) {
        const t2 = setTimeout(() => this.endSession(), 1500);
        this._timers.push(t2);
      }
    }, 1500 + Math.random() * 800);
    this._timers.push(t);
  },

  /**
   * 生成问题
   */
  generateQuestion() {
    // 第一轮用初始问题
    if (this.round === 0) {
      return Utils.randomItem(Store.questionBank.initial);
    }

    // 最后一轮收束
    if (this.round >= this.maxRounds) {
      return Utils.randomItem(Store.questionBank.conclude);
    }

    // 中间轮次深入
    const lastUserMsg = [...this.messages].reverse().find(m => m.role === 'user');
    if (lastUserMsg && lastUserMsg.content.length < 15) {
      // 用户回复简短，引导多说
      return Utils.randomItem([
        '能再多说一点吗？这一点很有意思。',
        '你说的让我很好奇，背后有什么故事？',
        '听起来还有更多，愿意继续展开吗？',
      ]);
    }

    return Utils.randomItem(Store.questionBank.deepen);
  },

  /**
   * 结束会话
   */
  endSession() {
    this.sessionEnded = true;
    // 提升成熟度并触发金蛋孵化动画
    const prevLevel = this.inspiration.maturityLevel || 1;
    if (this.inspiration.maturityLevel < 3) {
      this.inspiration.maturityLevel++;
    }
    this.updateMaturity();
    this.triggerEggHatch(prevLevel, this.inspiration.maturityLevel);
    this.refreshRounds();
    this.saveSession();

    const input = document.getElementById('incubator-input');
    if (input) {
      input.placeholder = '对话已结束，点击"先存着"退出';
      input.disabled = true;
    }
    const sendBtn = document.getElementById('incubator-send');
    if (sendBtn) sendBtn.disabled = true;

    // L3 灵感孵化结束无动画时，给用户一个完成提示
    if (prevLevel === this.inspiration.maturityLevel) {
      this.showToast('孵化已完成');
    }
  },

  /**
   * 金蛋孵化动画（成熟度提升时触发）
   * L1→L2：裂纹加深；L2→L3：金光迸射
   */
  triggerEggHatch(prevLevel, newLevel) {
    const egg = document.getElementById('incubator-egg');
    if (!egg || prevLevel === newLevel) return;

    // 更新蛋的等级类
    egg.classList.remove(`lvl-${prevLevel}`);
    egg.classList.add(`lvl-${newLevel}`);

    if (newLevel === 3) {
      // L2→L3：金蛋诞生，粒子迸射
      egg.classList.add('hatching');
      this.spawnHatchParticles(egg);
      setTimeout(() => egg.classList.remove('hatching'), 1600);
    } else if (newLevel === 2) {
      // L1→L2：裂纹加深微震动
      egg.classList.add('cracking');
      setTimeout(() => egg.classList.remove('cracking'), 800);
    }
  },

  /**
   * 孵化粒子迸射（L3 诞生时）
   */
  spawnHatchParticles(egg) {
    const rect = egg.getBoundingClientRect();
    const container = egg.parentElement;
    for (let i = 0; i < 8; i++) {
      const p = document.createElement('span');
      p.className = 'incubator-egg-particle';
      const angle = (i / 8) * Math.PI * 2;
      const dist = 40 + Math.random() * 20;
      p.style.setProperty('--dx', `${Math.cos(angle) * dist}px`);
      p.style.setProperty('--dy', `${Math.sin(angle) * dist}px`);
      p.style.setProperty('--delay', `${i * 40}ms`);
      container.appendChild(p);
      setTimeout(() => p.remove(), 1200);
    }
  },

  /**
   * 更新成熟度
   */
  updateMaturity() {
    const maturity = this.getMaturity();
    const fill = document.getElementById('thermometer-fill');
    const percent = document.getElementById('thermometer-percent');
    if (fill) fill.style.width = maturity + '%';
    if (percent) percent.textContent = Math.min(maturity, 100) + '%';
  },

  /**
   * 保存会话（保存 round 与 sessionEnded，便于加载时恢复）
   */
  saveSession() {
    if (this.messages.length === 0) return;

    const existingIdx = state.data.aiSessions.findIndex(s => s.inspirationId === this.inspiration.id);
    const session = {
      id: existingIdx >= 0 ? state.data.aiSessions[existingIdx].id : Utils.uid('sess'),
      inspirationId: this.inspiration.id,
      // 深拷贝 messages，避免外部引用修改污染持久化数据
      messages: this.messages.map(m => ({ ...m })),
      round: this.round,
      status: this.sessionEnded ? 'completed' : 'active',
      createdAt: new Date().toISOString(),
    };

    if (existingIdx >= 0) {
      state.data.aiSessions[existingIdx] = session;
    } else {
      state.data.aiSessions.push(session);
    }
    Store.save(state.data);
  },

  /**
   * 显示保存提示
   */
  showSavedToast() {
    const toast = document.getElementById('saved-toast');
    if (toast) {
      toast.classList.add('show');
      const t = setTimeout(() => {
        toast.classList.remove('show');
        // 使用 Router.back() 避免重复压栈
        Router.back();
      }, 1500);
      this._timers.push(t);
    } else {
      Router.back();
    }
  },

  /**
   * 轻提示 toast
   */
  showToast(msg) {
    const view = document.getElementById('app') || document.body;
    if (!view) return;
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
