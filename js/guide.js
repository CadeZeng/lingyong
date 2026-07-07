/* ============================================
   灵涌 MindSpring - 首次功能引导
   轻量气泡提示，3秒自动消失
   ============================================ */

const Guide = {
  activeTip: null,
  dismissTimer: null,

  /**
   * 显示轻提示气泡
   * @param {string} key 提示唯一标识，用于去重
   * @param {string} message 提示文案
   */
  showTip(key, message) {
    // 已展示过则不再提示
    if (this.isShown(key)) return;

    // 关闭已有提示
    this.dismissTip();

    const tip = document.createElement('div');
    tip.className = 'guide-tip';
    tip.setAttribute('role', 'status');
    tip.innerHTML = `
      <span class="guide-tip-icon">✦</span>
      <span class="guide-tip-text">${Utils.escape(message)}</span>
      <span class="guide-tip-close">${Utils.icon('close', 'icon-sm')}</span>
    `;
    document.body.appendChild(tip);
    this.activeTip = tip;

    // 触发入场动画
    requestAnimationFrame(() => tip.classList.add('show'));

    // 点击关闭
    tip.querySelector('.guide-tip-close').addEventListener('click', () => {
      this.markShown(key);
      this.dismissTip();
    });

    // 3 秒后自动消失
    clearTimeout(this.dismissTimer);
    this.dismissTimer = setTimeout(() => {
      this.markShown(key);
      this.dismissTip();
    }, 3000);
  },

  /**
   * 关闭当前提示
   */
  dismissTip() {
    clearTimeout(this.dismissTimer);
    if (this.activeTip) {
      const tip = this.activeTip;
      tip.classList.remove('show');
      this.activeTip = null;
      setTimeout(() => {
        if (tip.parentNode) tip.remove();
      }, 300);
    }
  },

  /**
   * 判断某引导是否已展示
   */
  isShown(key) {
    const shown = state.data.userSettings.guideShown || {};
    return !!shown[key];
  },

  /**
   * 标记引导已展示并持久化
   */
  markShown(key) {
    if (!state.data.userSettings.guideShown) {
      state.data.userSettings.guideShown = {};
    }
    state.data.userSettings.guideShown[key] = true;
    state.save();
  },

  /**
   * 首页渲染后的引导检查
   * - 灵感数 == 1：提示长按延展
   * - 灵感数 == 5：提示创建盒子
   */
  checkHome() {
    const count = state.data.inspirations.length;
    if (count === 1 && !this.isShown('extended1')) {
      setTimeout(() => {
        this.showTip('extended1', '试试长按灵感卡片，用AI帮你延展');
      }, 600);
    } else if (count === 5 && !this.isShown('extended5')) {
      setTimeout(() => {
        this.showTip('extended5', '灵感多起来了，要不要创建一个盒子来整理？');
      }, 600);
    }
  },

  /**
   * 首次进入画布的引导
   */
  checkCanvas() {
    if (!this.isShown('canvas')) {
      setTimeout(() => {
        this.showTip('canvas', '双指缩放，长按拖拽连线');
      }, 800);
    }
  },

  /**
   * 首次进入闪电卡的引导
   * 依次展示 3 个气泡：麦克风 / 相机 / 标签
   */
  checkFlashcard() {
    if (this.isShown('flashcard')) return;

    const steps = [
      {
        selector: '#tool-mic',
        text: '长按麦克风，进入悄悄话模式',
        position: 'top',
      },
      {
        selector: '#tool-camera',
        text: '拍照提取文字，捕捉瞬间灵感',
        position: 'top',
      },
      {
        selector: '#tool-tag',
        text: '输入 # 快速添加标签',
        position: 'top',
      },
    ];

    let idx = 0;
    const showNext = () => {
      if (idx >= steps.length) {
        this.markShown('flashcard');
        return;
      }
      const step = steps[idx++];
      const target = document.querySelector(step.selector);
      if (!target) {
        showNext();
        return;
      }
      this.showSpotlightTip(target, step.text, step.position, showNext);
    };

    setTimeout(showNext, 600);
  },

  /**
   * 显示定位到具体元素的气泡引导
   * @param {Element} target 目标元素
   * @param {string} message 提示文案
   * @param {string} position top / bottom / left / right
   * @param {Function} onComplete 当前气泡关闭后的回调
   */
  showSpotlightTip(target, message, position, onComplete) {
    // 关闭已有提示
    this.dismissTip();

    const rect = target.getBoundingClientRect();
    const tip = document.createElement('div');
    tip.className = 'guide-tip guide-tip-spotlight';
    tip.setAttribute('role', 'dialog');
    tip.innerHTML = `
      <span class="guide-tip-icon">✦</span>
      <span class="guide-tip-text">${Utils.escape(message)}</span>
      <button class="guide-tip-next">知道了</button>
    `;
    document.body.appendChild(tip);
    this.activeTip = tip;

    // 根据位置定位
    const tipRect = tip.getBoundingClientRect();
    let top, left;
    switch (position) {
      case 'top':
        top = rect.top - tipRect.height - 12;
        left = rect.left + rect.width / 2 - tipRect.width / 2;
        break;
      case 'bottom':
        top = rect.bottom + 12;
        left = rect.left + rect.width / 2 - tipRect.width / 2;
        break;
      default:
        top = rect.top - tipRect.height - 12;
        left = rect.left + rect.width / 2 - tipRect.width / 2;
    }
    // 边界保护
    const appWidth = Math.min(375, window.innerWidth);
    const appLeft = (window.innerWidth - appWidth) / 2;
    left = Math.max(appLeft + 16, Math.min(left, appLeft + appWidth - tipRect.width - 16));
    top = Math.max(80, top);

    tip.style.left = left + 'px';
    tip.style.top = top + 'px';
    tip.style.transform = 'none';
    tip.style.bottom = 'auto';

    // 触发入场动画
    requestAnimationFrame(() => tip.classList.add('show'));

    // 高亮目标元素
    target.classList.add('guide-spotlight-target');
    const onDismiss = () => {
      target.classList.remove('guide-spotlight-target');
      this.dismissTip();
      if (typeof onComplete === 'function') onComplete();
    };

    tip.querySelector('.guide-tip-next').addEventListener('click', onDismiss);

    // 6 秒自动跳到下一个
    clearTimeout(this.dismissTimer);
    this.dismissTimer = setTimeout(onDismiss, 6000);
  },
};

