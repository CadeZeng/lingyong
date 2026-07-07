/* ============================================
   灵涌 MindSpring - 每日灵涌视图
   唤醒沉睡的灵感
   ============================================ */

const DailySparkView = {
  currentIndex: 0,

  /**
   * 渲染
   */
  render() {
    // 基于当日日期生成稳定索引，让"每日"承诺真正落地
    const sparks = Store.dailySparks || [];
    this.currentIndex = sparks.length ? Math.floor(Date.now() / 86400000) % sparks.length : 0;
    const el = document.getElementById('view-dailyspark');
    el.innerHTML = `
      <div class="dailyspark-view">
        <div class="dailyspark-decor">
          <span class="glow"></span>
          <span class="glow"></span>
        </div>

        <div class="dailyspark-header">
          <button class="dailyspark-back" data-action="back">${Utils.icon('arrowLeft', 'icon')}</button>
          <div class="dailyspark-title">每日灵涌</div>
          <div class="dailyspark-date">${Utils.formatDate(new Date(), 'short')}</div>
        </div>

        <div class="dailyspark-main" id="spark-main">
          ${this.renderCard()}
        </div>

        <div class="spark-actions">
          <button class="spark-btn spark-btn-expand" data-action="expand">
            ${Utils.icon('arrowRight', 'icon-sm')}
            <span>展开看看</span>
          </button>
          <button class="spark-btn spark-btn-swap" data-action="swap">
            ${Utils.icon('refresh', 'icon-sm')}
            <span>换一张</span>
          </button>
        </div>

        <div class="dailyspark-hint">让沉睡的灵感再次苏醒</div>
      </div>
    `;

    this.bindEvents();
  },

  /**
   * 渲染卡片
   */
  renderCard() {
    const sparks = Store.dailySparks || [];
    // sparks 为空时返回空状态，避免 sparks[NaN] 抛 TypeError
    if (sparks.length === 0) {
      return Utils.renderEmpty(
        'sparkle',
        '暂无灵感',
        '记录第一个灵感后，每日灵涌会在此回顾'
      );
    }
    const spark = sparks[this.currentIndex % sparks.length];
    if (!spark) {
      return Utils.renderEmpty(
        'sparkle',
        '暂无灵感',
        '记录第一个灵感后，每日灵涌会在此回顾'
      );
    }
    const ins = state.data.inspirations.find(i => i.id === spark.insId);

    if (!ins) {
      return Utils.renderEmpty(
        'sparkle',
        '暂无灵感',
        '记录第一个灵感后，每日灵涌会在此回顾'
      );
    }

    return `
      <div class="spark-card" id="spark-card" data-id="${ins.id}">
        <div class="spark-card-header">
          你曾在
          <span class="spark-card-date">${Utils.formatDate(ins.createdAt, 'short')}</span>
          记下
        </div>
        <div class="spark-quote-mark">"</div>
        <div class="spark-text">${Utils.escape(spark.summary)}</div>
        <div class="spark-meta">
          <span>${Utils.maturityLabel(ins.maturityLevel)}灵感</span>
          <span class="spark-meta-dot"></span>
          <span>${ins.tags[0] || '未分类'}</span>
        </div>
      </div>
    `;
  },

  /**
   * 绑定事件
   */
  bindEvents() {
    const el = document.getElementById('view-dailyspark');

    el.querySelector('[data-action="back"]').addEventListener('click', () => Router.go('home'));

    el.querySelector('[data-action="expand"]').addEventListener('click', (e) => {
      const card = document.getElementById('spark-card');
      if (!card || !card.dataset.id) return;
      Utils.rippleEffect(e, e.currentTarget);
      Router.go('detail', card.dataset.id);
    });

    el.querySelector('[data-action="swap"]').addEventListener('click', (e) => {
      Utils.rippleEffect(e, e.currentTarget);
      this.swap();
    });

    // 卡片本身点击跳转详情（移除 cursor:pointer 但无 click 的不一致）
    const card = document.getElementById('spark-card');
    if (card) {
      card.addEventListener('click', () => {
        const id = card.dataset.id;
        if (id) Router.go('detail', id);
      });
    }
  },

  /**
   * 换一张 - 统一 cardSwap 与 cardFloat 时长为 0.5s
   */
  swap() {
    // 防抖：500ms 动画期间禁止重复点击，避免跳过中间卡片
    if (this.isSwapping) return;
    const card = document.getElementById('spark-card');
    if (!card) return;
    this.isSwapping = true;
    card.classList.add('swapping');

    // 0.5s 后替换内容并触发 cardFloat 入场（与 cardSwap 时长一致）
    setTimeout(() => {
      this.currentIndex++;
      const main = document.getElementById('spark-main');
      if (main) main.innerHTML = this.renderCard();
      const newCard = document.getElementById('spark-card');
      if (newCard) {
        newCard.classList.add('entering');
        // 卡片本身可点击跳转详情
        newCard.addEventListener('click', () => {
          const id = newCard.dataset.id;
          if (id) Router.go('detail', id);
        });
      }
      this.isSwapping = false;
    }, 500);
  },
};
