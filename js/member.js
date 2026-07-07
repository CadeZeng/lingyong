/* ============================================
   灵涌 MindSpring - 会员中心
   等级展示 / 权益对比 / 大赛体验模式
   ============================================ */

const MemberView = {
  /**
   * 是否为大赛演示模式
   */
  isCompetition() {
    return typeof IS_COMPETITION_MODE !== 'undefined' && IS_COMPETITION_MODE;
  },

  /**
   * 打开会员中心（覆盖层形式）
   */
  show() {
    this.render();
  },

  /**
   * 渲染会员中心
   */
  render() {
    const plan = state.getPlan();
    const planConfig = Store.memberPlans[plan];
    const isComp = this.isCompetition();

    const overlay = this.createScreen('会员中心');

    if (isComp) {
      this.renderCompetitionMode(overlay, plan);
    } else {
      this.renderCommercialMode(overlay, plan, planConfig);
    }

    this.bindEvents(overlay);
  },

  /**
   * 大赛体验模式渲染
   */
  renderCompetitionMode(overlay, plan) {
    const planConfig = Store.memberPlans[plan];
    overlay.body.innerHTML = `
      <div class="member-competition-hero">
        <div class="member-competition-bg"></div>
        <div class="member-competition-content">
          <div class="member-competition-badge">🏆 大赛体验 · 全功能开放</div>
          <div class="member-competition-title">尽情探索灵涌的全部创造力</div>
          <div class="member-competition-desc">
            比赛期间，所有会员功能免费开放<br>
            AI 延展、飞书同步、无限画布……任你使用
          </div>
        </div>
      </div>

      <div class="member-competition-notice">
        ${Utils.icon('sparkle', 'icon-sm')}
        <span>比赛期间，所有功能免费开放，尽情体验灵涌的全部创造力。</span>
      </div>

      <div class="member-section">
        <div class="member-section-title">
          ${Utils.icon('crown', 'icon-sm')}
          <span>权益对比</span>
        </div>
        <div class="member-comparison-card">
          ${this.renderComparison(plan)}
        </div>
      </div>

      <div class="member-section">
        <div class="member-section-title">
          ${Utils.icon('sparkle', 'icon-sm')}
          <span>会员等级</span>
        </div>
        <div class="member-plans-grid">
          ${this.renderPlanCard('free', plan)}
          ${this.renderPlanCard('spring', plan)}
          ${this.renderPlanCard('flow', plan)}
        </div>
      </div>

      <div class="member-footer">
        灵涌 MindSpring · 大赛演示版<br>
        让灵感自由流动
      </div>
    `;
  },

  /**
   * 商用模式渲染（保留以备后续切换）
   */
  renderCommercialMode(overlay, plan, planConfig) {
    const sub = state.data.subscriptions.find(s => s.status === 'active');
    const endDate = sub ? sub.endDate : null;
    const hasActiveSubscription = !!sub;

    overlay.body.innerHTML = `
      <div class="member-current-plan" data-plan="${plan}">
        <div class="member-plan-bg"></div>
        <div class="member-plan-content">
          <div class="member-plan-badge">${this.planEmoji(plan)} ${planConfig.name}会员</div>
          <div class="member-plan-name">${this.planTitle(plan)}</div>
          <div class="member-plan-expire">
            ${sub ? `订阅有效期至 ${Utils.formatDate(endDate, 'full')}` : (plan === 'free' ? '永久免费 · 升级解锁更多权益' : '尚未订阅')}
          </div>
          ${plan !== 'free' && sub ? `
            <div class="member-plan-meta">
              <span>续费日期：${Utils.formatDate(endDate, 'short')}</span>
              <span class="member-dot">·</span>
              <span>状态：生效中</span>
            </div>
          ` : ''}
        </div>
      </div>

      <div class="member-section">
        <div class="member-section-title">
          ${Utils.icon('crown', 'icon-sm')}
          <span>权益对比</span>
        </div>
        <div class="member-comparison-card">
          ${this.renderComparison(plan)}
        </div>
      </div>

      <div class="member-section">
        <div class="member-section-title">
          ${Utils.icon('sparkle', 'icon-sm')}
          <span>选择套餐</span>
        </div>
        <div class="member-plans-grid">
          ${this.renderPlanCard('free', plan)}
          ${this.renderPlanCard('spring', plan)}
          ${this.renderPlanCard('flow', plan)}
        </div>
      </div>

      <div class="member-section">
        <div class="member-section-title">
          ${Utils.icon('bookmark', 'icon-sm')}
          <span>订阅管理</span>
        </div>
        <div class="member-list">
          <div class="member-list-item" data-action="status">
            <div class="member-list-text">
              <div class="member-list-title">当前订阅状态</div>
              <div class="member-list-desc">${sub ? '已订阅' : '未订阅'}</div>
            </div>
            <div class="member-list-value">${sub ? '生效中' : '—'}</div>
          </div>
          <div class="member-list-item" data-action="renew">
            <div class="member-list-text">
              <div class="member-list-title">续费日期</div>
              <div class="member-list-desc">下一次自动续费时间</div>
            </div>
            <div class="member-list-value">${endDate ? Utils.formatDate(endDate, 'short') : '—'}</div>
          </div>
        </div>
      </div>

      <div class="member-section">
        <div class="member-section-title">
          ${Utils.icon('clock', 'icon-sm')}
          <span>消费记录</span>
        </div>
        <div class="member-records" id="member-records">
          ${this.renderRecords()}
        </div>
      </div>

      <div class="member-footer">
        灵涌会员 · 让灵感自由流动
      </div>
    `;
  },

  /**
   * 渲染权益对比表
   */
  renderComparison(currentPlan) {
    const benefits = [
      { key: 'cards', label: '灵感卡片数' },
      { key: 'boxes', label: '灵感盒子数' },
      { key: 'aiAssociate', label: 'AI联想' },
      { key: 'aiIncubate', label: 'AI孵化追问' },
      { key: 'aiExtend', label: 'AI延展' },
      { key: 'canvas', label: '画布尺寸' },
      { key: 'feishu', label: '飞书知识库' },
      { key: 'themes', label: '主题皮肤' },
      { key: 'export', label: '数据导出' },
    ];

    const planOrder = ['free', 'spring', 'flow'];

    return `
      <div class="comparison-table">
        <div class="comparison-row comparison-header">
          <div class="comparison-cell col-label">权益</div>
          <div class="comparison-cell ${currentPlan === 'free' ? 'current' : ''}">免费</div>
          <div class="comparison-cell ${currentPlan === 'spring' ? 'current' : ''}">泉眼</div>
          <div class="comparison-cell ${currentPlan === 'flow' ? 'current' : ''}">涌流</div>
        </div>
        ${benefits.map(b => `
          <div class="comparison-row">
            <div class="comparison-cell col-label">${b.label}</div>
            ${planOrder.map(p => {
              const val = Store.memberPlans[p][b.key];
              const isCur = p === currentPlan;
              return `<div class="comparison-cell ${isCur ? 'current' : ''}">${this.formatBenefit(val)}</div>`;
            }).join('')}
          </div>
        `).join('')}
      </div>
    `;
  },

  /**
   * 格式化权益值
   */
  formatBenefit(val) {
    if (val === '—' || val === undefined || val === null) return '<span class="benefit-none">—</span>';
    if (val === '∞' || val === '无限') return '<span class="benefit-infinity">∞</span>';
    return Utils.escape(String(val));
  },

  /**
   * 渲染套餐卡片（大赛模式：按钮置灰）
   */
  renderPlanCard(planKey, currentPlan) {
    const plan = Store.memberPlans[planKey];
    const isCurrent = planKey === currentPlan;
    const isComp = this.isCompetition();

    let btnHtml;
    if (isComp) {
      // 大赛模式：所有按钮置灰
      btnHtml = isCurrent
        ? '<button class="member-plan-btn current-btn" disabled>当前等级</button>'
        : '<button class="member-plan-btn competition-btn" disabled>大赛体验版</button>';
    } else {
      const isFree = planKey === 'free';
      const hasActiveSubscription = state.data.subscriptions.some(s => s.status === 'active');
      const hideDowngrade = isFree && !isCurrent && hasActiveSubscription;
      if (isCurrent) {
        btnHtml = '<button class="member-plan-btn current-btn" disabled>当前套餐</button>';
      } else if (hideDowngrade) {
        btnHtml = '<button class="member-plan-btn current-btn" disabled>已订阅付费</button>';
      } else {
        btnHtml = `<button class="member-plan-btn" data-action="upgrade" data-plan="${planKey}">${isFree ? '降级至免费' : '升级订阅'}</button>`;
      }
    }

    return `
      <div class="member-plan-card ${isCurrent ? 'current' : ''} ${planKey === 'spring' ? 'recommend' : ''}" data-plan="${planKey}">
        ${planKey === 'spring' ? '<div class="member-plan-tag">推荐</div>' : ''}
        ${planKey === 'flow' ? '<div class="member-plan-tag flow">最尊享</div>' : ''}
        <div class="member-plan-emoji">${this.planEmoji(planKey)}</div>
        <div class="member-plan-card-name">${plan.name}</div>
        ${!isComp ? `<div class="member-plan-price">
          ${planKey === 'free' ? '免费' : `<span class="price-num">¥${plan.price}</span><span class="price-unit">/月</span>`}
        </div>` : '<div class="member-plan-price"><span class="price-unit">大赛期间免费开放</span></div>'}
        <div class="member-plan-features">
          ${this.planHighlights(planKey)}
        </div>
        ${btnHtml}
      </div>
    `;
  },

  /**
   * 套餐亮点
   */
  planHighlights(planKey) {
    const plan = Store.memberPlans[planKey];
    if (planKey === 'free') {
      return `
        <div class="plan-feature">${this.formatBenefit(plan.cards)} 灵感卡片</div>
        <div class="plan-feature">${plan.boxes} 个盒子</div>
        <div class="plan-feature">${plan.aiExtend} AI 延展</div>
      `;
    }
    if (planKey === 'spring') {
      return `
        <div class="plan-feature">${this.formatBenefit(plan.cards)} 灵感卡片</div>
        <div class="plan-feature">${plan.boxes} 个盒子</div>
        <div class="plan-feature">${plan.aiExtend} AI 延展</div>
        <div class="plan-feature">${plan.feishu} 飞书知识库</div>
      `;
    }
    return `
      <div class="plan-feature">${this.formatBenefit(plan.cards)} 灵感卡片</div>
      <div class="plan-feature">${this.formatBenefit(plan.boxes)} 个盒子</div>
      <div class="plan-feature">无限 AI 全功能</div>
      <div class="plan-feature">${plan.feishu} 飞书知识库</div>
      <div class="plan-feature">${plan.canvas}</div>
    `;
  },

  /**
   * 渲染消费记录（商用模式专用）
   */
  renderRecords() {
    const records = state.data.subscriptions;
    if (!records.length) {
      return `
        <div class="member-records-empty">
          <div class="records-empty-icon">${Utils.icon('clock', 'icon-lg')}</div>
          <div class="records-empty-text">暂无消费记录</div>
        </div>
      `;
    }
    return records.map(r => `
      <div class="record-item">
        <div class="record-info">
          <div class="record-title">${Store.memberPlans[r.planType].name}会员订阅</div>
          <div class="record-date">${Utils.formatDate(r.startDate, 'full')}</div>
        </div>
        <div class="record-amount">¥${Store.memberPlans[r.planType].price || 0}</div>
      </div>
    `).join('');
  },

  /**
   * 会员标识
   */
  planEmoji(plan) {
    return { free: '🌱', spring: '💧', flow: '🌊' }[plan] || '🌱';
  },

  planTitle(plan) {
    return { free: '灵感初芽', spring: '泉眼涌动', flow: '灵感涌流' }[plan] || '灵感初芽';
  },

  /**
   * 绑定事件
   */
  bindEvents(overlay) {
    if (this.isCompetition()) {
      // 大赛模式：点击置灰按钮弹出提示
      overlay.body.querySelectorAll('.competition-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          this.showToast('大赛结束后将上线订阅计划，敬请期待');
        });
      });
      return;
    }

    // 商用模式：升级订阅
    overlay.body.querySelectorAll('[data-action="upgrade"]').forEach(btn => {
      btn.addEventListener('click', () => {
        const targetPlan = btn.dataset.plan;
        this.showUpgradeFlow(targetPlan);
      });
    });

    overlay.body.querySelectorAll('[data-action="status"], [data-action="renew"]').forEach(item => {
      item.addEventListener('click', () => {
        this.showToast('订阅管理演示中');
      });
    });
  },

  /**
   * 升级流程（模拟微信支付，商用模式专用）
   */
  showUpgradeFlow(targetPlan) {
    const plan = Store.memberPlans[targetPlan];
    const overlay = this.createScreen('确认订阅');

    overlay.body.innerHTML = `
      <div class="upgrade-summary">
        <div class="upgrade-emoji">${this.planEmoji(targetPlan)}</div>
        <div class="upgrade-plan-name">${plan.name}会员 · ${this.planTitle(targetPlan)}</div>
        <div class="upgrade-price">
          <span class="price-num">¥${plan.price}</span>
          <span class="price-unit">/月</span>
        </div>
      </div>

      <div class="upgrade-features">
        <div class="upgrade-features-title">本次订阅将解锁</div>
        ${this.planHighlights(targetPlan)}
      </div>

      <div class="upgrade-payment">
        <div class="upgrade-payment-title">支付方式</div>
        <div class="upgrade-payment-method selected">
          <div class="payment-method-icon wechat">💬</div>
          <div class="payment-method-name">微信支付</div>
          <div class="payment-method-check">${Utils.icon('check', 'icon-sm')}</div>
        </div>
        <div class="upgrade-payment-method">
          <div class="payment-method-icon alipay">💙</div>
          <div class="payment-method-name">支付宝</div>
          <div class="payment-method-check"></div>
        </div>
      </div>

      <div class="upgrade-agreement">
        <label class="upgrade-agreement-label">
          <input type="checkbox" id="agree-terms" checked>
          <span>我已阅读并同意《灵涌会员服务协议》《自动续费协议》</span>
        </label>
      </div>

      <button class="upgrade-confirm-btn" id="confirm-pay">
        ${Utils.icon('sparkle', 'icon-sm')}
        <span>确认支付 ¥${plan.price}</span>
      </button>

      <div class="upgrade-tips">
        · 订阅后可随时取消，权益保留至到期<br>
        · 实际支付接口后续接入，此处为模拟流程
      </div>
    `;

    overlay.body.querySelector('#confirm-pay').addEventListener('click', () => {
      if (!overlay.body.querySelector('#agree-terms').checked) {
        this.showToast('请先勾选服务协议');
        return;
      }
      this.processPayment(targetPlan, overlay);
    });

    overlay.body.querySelectorAll('.upgrade-payment-method').forEach(m => {
      m.addEventListener('click', () => {
        overlay.body.querySelectorAll('.upgrade-payment-method').forEach(x => x.classList.remove('selected'));
        overlay.body.querySelectorAll('.payment-method-check').forEach(x => x.innerHTML = '');
        m.classList.add('selected');
        m.querySelector('.payment-method-check').innerHTML = Utils.icon('check', 'icon-sm');
      });
    });
  },

  /**
   * 模拟支付流程
   */
  processPayment(targetPlan, parentOverlay) {
    parentOverlay.close();
    const overlay = this.createScreen('支付中');

    overlay.body.innerHTML = `
      <div class="pay-processing">
        <div class="pay-spinner"></div>
        <div class="pay-status">正在跳转微信支付...</div>
        <div class="pay-tip">请勿关闭页面</div>
      </div>
    `;

    setTimeout(() => {
      overlay.body.innerHTML = `
        <div class="pay-processing">
          <div class="pay-spinner"></div>
          <div class="pay-status">支付确认中...</div>
        </div>
      `;
    }, 900);

    setTimeout(() => {
      const now = new Date();
      const endDate = new Date(now.getTime() + 30 * 86400000);
      const sub = {
        id: Utils.uid('sub'),
        planType: targetPlan,
        startDate: now.toISOString(),
        endDate: endDate.toISOString(),
        status: 'active',
        transactionId: 'wx_' + Date.now(),
      };
      state.data.subscriptions.unshift(sub);
      state.data.userSettings.memberPlan = targetPlan;
      state.save();

      overlay.close();
      this.showToast(`订阅成功！欢迎加入${Store.memberPlans[targetPlan].name}会员`);
      setTimeout(() => this.render(), 200);
    }, 1900);
  },

  /**
   * 创建覆盖屏
   */
  createScreen(title) {
    const overlay = document.createElement('div');
    overlay.className = 'member-overlay';
    overlay.innerHTML = `
      <div class="member-header">
        <button class="member-back" data-action="close">${Utils.icon('arrowLeft', 'icon')}</button>
        <div class="member-title">${title}</div>
        <div style="width:36px"></div>
      </div>
      <div class="member-body"></div>
    `;
    document.getElementById('view-profile').appendChild(overlay);
    setTimeout(() => overlay.classList.add('show'), 10);

    const body = overlay.querySelector('.member-body');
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
    let toast = document.getElementById('member-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'member-toast';
      toast.className = 'member-toast';
      document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => toast.classList.remove('show'), 2000);
  },
};
