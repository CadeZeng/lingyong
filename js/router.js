/* ============================================
   灵涌 MindSpring - 视图路由管理
   ============================================ */

const Router = {
  currentView: 'home',
  views: ['home', 'flashcard', 'canvas', 'incubator', 'dailyspark', 'detail', 'profile', 'boxes', 'boxdetail'],
  // 简易页面栈：用于 Router.back() 时回退到上一个视图
  history: ['home'],
  params: {},

  /**
   * 初始化路由
   */
  init() {
    window.addEventListener('hashchange', () => this.handle());
    this.handle();
  },

  /**
   * 解析当前 hash
   */
  parseHash() {
    const hash = window.location.hash.slice(1) || 'home';
    const [view, ...rest] = hash.split('/');
    this.params = { id: rest[0] };
    return this.views.includes(view) ? view : 'home';
  },

  /**
   * 处理路由变化
   */
  handle() {
    const view = this.parseHash();

    // 记录页面栈（避免重复记录同一视图）
    if (view !== this.currentView) {
      this.history.push(view);
      // 限制栈深度，避免无限增长
      if (this.history.length > 30) this.history.shift();
    }

    const prevEl = document.getElementById(`view-${this.currentView}`);
    const nextEl = document.getElementById(`view-${view}`);

    if (prevEl) {
      prevEl.classList.remove('active', 'entering', 'leaving');
    }

    if (nextEl) {
      nextEl.classList.add('active', 'entering');
      setTimeout(() => nextEl.classList.remove('entering'), 600);
    }

    // 触发对应视图的渲染
    try {
      if (typeof Views !== 'undefined' && Views[view] && typeof Views[view].render === 'function') {
        Views[view].render(this.params);
      }
    } catch (e) {
      console.error('视图渲染失败:', view, e);
    }

    this.currentView = view;
  },

  /**
   * 导航到指定视图
   */
  go(view, id = null) {
    const hash = id ? `${view}/${id}` : view;
    window.location.hash = hash;
  },

  /**
   * 返回上一页
   * - 优先从 history 栈弹出
   * - 栈底或栈空时回首页
   */
  back() {
    if (this.history.length > 1) {
      this.history.pop(); // 弹出当前视图
      const prev = this.history.pop(); // 取出上一个视图
      if (prev) {
        this.go(prev);
        return;
      }
    }
    this.go('home');
  },
};
