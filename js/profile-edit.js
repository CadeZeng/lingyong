/* ============================================
   灵涌 MindSpring - 个人资料编辑
   头像 / 昵称 / 手机号 / 微信账号
   ============================================ */

const ProfileEditView = {
  /**
   * 当前编辑状态（用于检测是否有修改）
   */
  dirty: false,
  original: null,

  /**
   * 打开编辑页
   */
  show() {
    const info = state.data.userSettings.userInfo || {};
    this.original = { ...info };
    this.dirty = false;
    this.render(info);
  },

  /**
   * 渲染编辑页（先关闭已有浮层，避免堆叠）
   */
  async render(info) {
    // 关闭已存在的编辑浮层，避免头像/手机号/微信重渲染时堆叠
    document.querySelectorAll('.profile-edit-overlay').forEach(o => {
      o.classList.remove('show');
      setTimeout(() => o.remove(), 350);
    });
    const overlay = await this.createOverlay('编辑资料');
    const phoneMasked = info.phoneNumber
      ? (info.phoneNumber.length >= 7 ? info.phoneNumber.slice(0, 3) + '****' + info.phoneNumber.slice(-4) : '****')
      : null;

    overlay.body.innerHTML = `
      <div class="profile-edit-view">
        <!-- 头像 -->
        <div class="edit-avatar-section">
          <div class="edit-avatar" id="edit-avatar">
            ${info.avatarUrl
              ? `<img src="${Utils.escape(info.avatarUrl)}" alt="头像">`
              : `<div class="edit-avatar-placeholder">${Utils.icon('user', 'icon-lg')}</div>`}
          </div>
          <div class="edit-avatar-tip">点击更换头像</div>
          <input type="file" id="avatar-input" accept="image/*" style="display:none">
        </div>

        <!-- 昵称 -->
        <div class="edit-section">
          <div class="edit-section-label">昵称</div>
          <div class="edit-input-wrap">
            <input class="edit-input" id="edit-nickname"
                   type="text"
                   value="${Utils.escape(info.nickName || '灵感记录者')}"
                   maxlength="20"
                   placeholder="请输入昵称">
            <div class="edit-input-count"><span id="nick-count">${(info.nickName || '灵感记录者').length}</span>/20</div>
          </div>
        </div>

        <!-- 手机号 -->
        <div class="edit-section">
          <div class="edit-section-label">手机号</div>
          <div class="edit-row" id="phone-row" data-action="edit-phone">
            <div class="edit-row-value">
              ${phoneMasked || '未绑定'}
            </div>
            <div class="edit-row-btn">
              ${phoneMasked ? '更换' : '绑定手机号'}
            </div>
          </div>
        </div>

        <!-- 微信账号 -->
        <div class="edit-section">
          <div class="edit-section-label">微信账号</div>
          <div class="edit-wx-card">
            <div class="edit-wx-avatar">
              ${info.wxAvatarUrl
                ? `<img src="${Utils.escape(info.wxAvatarUrl)}" alt="微信头像">`
                : Utils.icon('user', 'icon-sm')}
            </div>
            <div class="edit-wx-info">
              <div class="edit-wx-name">${Utils.escape(info.wxNickName || '未关联微信')}</div>
              <div class="edit-wx-tip">微信账号信息（只读）</div>
            </div>
            ${info.wxOpenId
              ? '<div class="edit-wx-bound">已绑定</div>'
              : '<button class="edit-wx-bind" data-action="bind-wx">关联微信</button>'}
          </div>
        </div>

        <div class="edit-tips">
          · 昵称修改后全局同步<br>
          · 手机号用于账号安全，不会泄露<br>
          · 微信账号信息仅展示，不可编辑
        </div>

        <button class="edit-save-btn" id="edit-save">
          ${Utils.icon('check', 'icon-sm')}
          <span>保存</span>
        </button>
      </div>
    `;

    this.bindEvents(overlay, info);
  },

  /**
   * 绑定事件
   */
  bindEvents(overlay, info) {
    // 头像点击
    const avatarInput = overlay.body.querySelector('#avatar-input');
    overlay.body.querySelector('#edit-avatar').addEventListener('click', () => {
      avatarInput.click();
    });

    avatarInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        info.avatarUrl = ev.target.result;
        this.dirty = true;
        this.render(info);
      };
      reader.readAsDataURL(file);
    });

    // 昵称输入
    const nickInput = overlay.body.querySelector('#edit-nickname');
    const nickCount = overlay.body.querySelector('#nick-count');
    nickInput.addEventListener('input', (e) => {
      const val = e.target.value;
      nickCount.textContent = val.length;
      info.nickName = val;
      this.dirty = true;
    });

    // 手机号编辑
    overlay.body.querySelector('#phone-row').addEventListener('click', () => {
      this.showPhoneEditor(info);
    });

    // 微信绑定
    overlay.body.querySelector('[data-action="bind-wx"]')?.addEventListener('click', () => {
      this.simulateWxBind(info);
    });

    // 保存
    overlay.body.querySelector('#edit-save').addEventListener('click', () => {
      this.save(info, overlay);
    });

    // 返回时检查未保存修改（使用品牌确认弹窗，不用原生 confirm）
    const closeBtn = overlay.overlay.querySelector('[data-action="close"]');
    const originalClose = closeBtn.cloneNode(true);
    closeBtn.parentNode.replaceChild(originalClose, closeBtn);
    originalClose.addEventListener('click', () => {
      if (this.dirty) {
        this.showConfirm('是否放弃修改？', '未保存的内容将丢失', () => {
          overlay.close();
        });
      } else {
        overlay.close();
      }
    });
  },

  /**
   * 品牌确认弹窗（替代原生 confirm）
   */
  showConfirm(title, message, onConfirm) {
    // 移除已有确认弹窗，避免堆叠
    const existing = document.getElementById('profile-edit-confirm-modal');
    if (existing) existing.remove();
    const modal = document.createElement('div');
    modal.className = 'profile-confirm-overlay';
    modal.id = 'profile-edit-confirm-modal';
    modal.innerHTML = `
      <div class="profile-confirm-box">
        <div class="profile-confirm-icon">${Utils.icon('helpCircle', 'icon-lg')}</div>
        <div class="profile-confirm-title">${Utils.escape(title)}</div>
        ${message ? `<div class="profile-confirm-desc">${Utils.escape(message)}</div>` : ''}
        <div class="profile-confirm-actions">
          <button class="profile-confirm-cancel" data-key="cancel">取消</button>
          <button class="profile-confirm-ok" data-key="confirm">放弃修改</button>
        </div>
      </div>
    `;
    const mount = document.getElementById('app') || document.body;
    mount.appendChild(modal);
    setTimeout(() => modal.classList.add('show'), 10);
    const close = () => {
      modal.classList.remove('show');
      setTimeout(() => modal.remove(), 250);
    };
    modal.addEventListener('click', (e) => { if (e.target === modal) close(); });
    modal.querySelector('[data-key="cancel"]').addEventListener('click', close);
    modal.querySelector('[data-key="confirm"]').addEventListener('click', () => {
      close();
      if (typeof onConfirm === 'function') onConfirm();
    });
  },

  /**
   * 手机号编辑
   */
  async showPhoneEditor(info) {
    const overlay = await this.createOverlay(info.phoneNumber ? '更换手机号' : '绑定手机号');
    overlay.body.innerHTML = `
      <div class="phone-edit-view">
        <div class="phone-step" id="phone-step-1">
          <div class="phone-edit-label">输入手机号</div>
          <input class="edit-input" id="phone-input"
                 type="tel" maxlength="11"
                 placeholder="请输入 11 位手机号">
          <div class="phone-edit-label" style="margin-top:var(--space-4);">验证码</div>
          <div class="phone-code-row">
            <input class="edit-input" id="code-input"
                   type="text" maxlength="6"
                   placeholder="6 位验证码">
            <button class="phone-code-btn" id="get-code">获取验证码</button>
          </div>
          <button class="edit-save-btn" id="phone-confirm" style="margin-top:var(--space-6);">
            ${Utils.icon('check', 'icon-sm')}
            <span>验证并绑定</span>
          </button>
          <div class="edit-tips">
            推荐使用微信手机号一键授权（演示版用验证码模拟）
          </div>
        </div>
      </div>
    `;

    // 验证码按钮（模拟倒计时）
    let countdown = 0;
    overlay.body.querySelector('#get-code').addEventListener('click', (e) => {
      const phone = overlay.body.querySelector('#phone-input').value.trim();
      if (!/^1\d{10}$/.test(phone)) {
        this.toast('请输入正确的手机号');
        return;
      }
      const btn = e.target;
      countdown = 60;
      const timer = setInterval(() => {
        countdown--;
        if (countdown <= 0) {
          btn.textContent = '获取验证码';
          btn.disabled = false;
          clearInterval(timer);
        } else {
          btn.textContent = `${countdown}s`;
          btn.disabled = true;
        }
      }, 1000);
      this.toast('验证码已发送（演示模式，任意 6 位数字可通）');
    });

    // 确认绑定
    overlay.body.querySelector('#phone-confirm').addEventListener('click', () => {
      const phone = overlay.body.querySelector('#phone-input').value.trim();
      const code = overlay.body.querySelector('#code-input').value.trim();
      if (!/^1\d{10}$/.test(phone)) {
        this.toast('请输入正确的手机号');
        return;
      }
      if (!/^\d{6}$/.test(code)) {
        this.toast('请输入 6 位数字验证码');
        return;
      }
      info.phoneNumber = phone;
      this.dirty = true;
      overlay.close();
      this.toast('手机号绑定成功');
      // 重新渲染编辑页
      setTimeout(() => this.render(info), 350);
    });
  },

  /**
   * 模拟微信绑定
   */
  simulateWxBind(info) {
    this.toast('正在拉起微信授权...');
    setTimeout(() => {
      info.wxOpenId = 'wx_' + Date.now().toString(36);
      info.wxNickName = info.nickName || '灵感记录者';
      info.wxAvatarUrl = info.avatarUrl || null;
      this.dirty = true;
      this.toast('微信关联成功');
      this.render(info);
    }, 1200);
  },

  /**
   * 保存
   */
  save(info, overlay) {
    const nick = (info.nickName || '').trim();
    if (nick.length < 2) {
      this.toast('昵称至少 2 个字符');
      return;
    }
    if (nick.length > 20) {
      this.toast('昵称不超过 20 个字符');
      return;
    }
    state.data.userSettings.userInfo = {
      nickName: nick,
      avatarUrl: info.avatarUrl,
      phoneNumber: info.phoneNumber,
      wxOpenId: info.wxOpenId,
      wxNickName: info.wxNickName,
      wxAvatarUrl: info.wxAvatarUrl,
    };
    state.save();
    this.dirty = false;
    overlay.close();
    this.toast('保存成功');
    // 刷新个人中心
    setTimeout(() => ProfileView.render(), 350);
    // 全局同步：通知首页、详情页、画布、盒子等视图刷新 userInfo
    window.dispatchEvent(new CustomEvent('userInfo:updated'));
  },

  /**
   * 创建浮层（返回 Promise 以便链式调用）
   */
  createOverlay(title) {
    return new Promise((resolve) => {
      const overlay = document.createElement('div');
      overlay.className = 'profile-edit-overlay';
      overlay.innerHTML = `
        <div class="profile-edit-header">
          <button class="profile-edit-back" data-action="close">${Utils.icon('arrowLeft', 'icon')}</button>
          <div class="profile-edit-title">${title}</div>
          <div style="width:36px"></div>
        </div>
        <div class="profile-edit-body scroll-y"></div>
      `;
      document.getElementById('view-profile').appendChild(overlay);
      setTimeout(() => overlay.classList.add('show'), 10);

      const body = overlay.querySelector('.profile-edit-body');
      const close = () => {
        overlay.classList.remove('show');
        setTimeout(() => overlay.remove(), 350);
      };
      overlay.querySelector('[data-action="close"]').addEventListener('click', () => {
        if (this.dirty) {
          this.showConfirm('是否放弃修改？', '未保存的内容将丢失', () => close());
        } else {
          close();
        }
      });

      resolve({ overlay, body, close });
    });
  },

  /**
   * 提示
   */
  toast(msg) {
    let toast = document.getElementById('profile-edit-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'profile-edit-toast';
      toast.className = 'member-toast';
      document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => toast.classList.remove('show'), 2000);
  },
};
