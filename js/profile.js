/* ============================================
   灵涌 MindSpring - 个人中心视图
   ============================================ */

const ProfileView = {
  /**
   * 是否为大赛演示模式
   */
  isCompetition() {
    return typeof IS_COMPETITION_MODE !== 'undefined' && IS_COMPETITION_MODE;
  },

  /**
   * 渲染个人中心
   */
  render() {
    const ins = state.data.inspirations;
    const total = ins.length;
    const mature = ins.filter(i => i.maturityLevel === 3).length;
    const connections = state.data.connections.length;
    const themeName = Store.themes[state.data.userSettings.theme || 'dawn'].name;
    const userInfo = state.data.userSettings.userInfo || {};
    const nickName = userInfo.nickName || '灵感记录者';
    const avatarUrl = userInfo.avatarUrl || null;
    const phoneMasked = userInfo.phoneNumber
      ? userInfo.phoneNumber.slice(0, 3) + '****' + userInfo.phoneNumber.slice(-4)
      : '点击绑定手机号';

    const el = document.getElementById('view-profile');
    el.innerHTML = `
      <div class="profile-view scroll-y">
        <div class="profile-hero">
          <button class="profile-back-btn" data-action="back" aria-label="返回">${Utils.icon('arrowLeft', 'icon')}</button>
          <div class="profile-card ripple" data-action="edit-profile">
            <div class="profile-card-wave"></div>
            <div class="profile-card-avatar">
              ${avatarUrl
                ? `<img src="${Utils.escape(avatarUrl)}" alt="头像">`
                : Utils.icon('user', 'icon-lg')}
              <div class="profile-card-camera">${Utils.icon('camera', 'icon-xs')}</div>
            </div>
            <div class="profile-card-info">
              <div class="profile-card-name">
                <span class="profile-card-nick">${Utils.escape(nickName)}</span>
                <span class="profile-card-pencil">${Utils.icon('edit', 'icon-xs')}</span>
              </div>
              <div class="profile-card-phone">${phoneMasked}</div>
            </div>
            <div class="profile-card-arrow">${Utils.icon('chevronRight', 'icon-sm')}</div>
          </div>
        </div>

        <div class="profile-stats">
          <div class="profile-stat-card">
            <div class="profile-stat-value primary">${total}</div>
            <div class="profile-stat-label">灵感总数</div>
          </div>
          <div class="profile-stat-card">
            <div class="profile-stat-value">${mature}</div>
            <div class="profile-stat-label">成熟金蛋</div>
          </div>
          <div class="profile-stat-card">
            <div class="profile-stat-value">${connections}</div>
            <div class="profile-stat-label">灵感连接</div>
          </div>
        </div>

        <div class="profile-section">
          <div class="profile-section-title">
            ${Utils.icon('trending', 'icon-sm')}
            灵感温度曲线
          </div>
          <div class="profile-chart-card">
            <div class="profile-chart" id="profile-chart">
              ${this.renderChart(ins)}
            </div>
            <div class="profile-chart-labels">
              <span>周一</span><span>周二</span><span>周三</span>
              <span>周四</span><span>周五</span><span>周六</span><span>周日</span>
            </div>
          </div>
        </div>

        <div class="profile-section">
          <div class="profile-section-title">
            ${Utils.icon('clock', 'icon-sm')}
            高产时段
          </div>
          <div class="profile-peak-hours">
            <span class="profile-peak-hour active">深夜 23:00</span>
            <span class="profile-peak-hour active">清晨 09:00</span>
            <span class="profile-peak-hour">午后 14:00</span>
            <span class="profile-peak-hour">傍晚 18:00</span>
          </div>
        </div>

        <div class="profile-section">
          <div class="profile-section-title">
            ${Utils.icon('sparkle', 'icon-sm')}
            个性化
          </div>
          <div class="profile-list">
            <div class="profile-list-item" data-action="theme">
              <div class="profile-list-icon primary">${Utils.icon('sparkle', 'icon-sm')}</div>
              <div class="profile-list-text">
                <div class="profile-list-title">主题与外观</div>
                <div class="profile-list-desc">当前：${themeName}</div>
              </div>
              <div class="profile-list-arrow">${Utils.icon('chevronRight', 'icon-sm')}</div>
            </div>
            <div class="profile-list-item" data-action="boxes">
              <div class="profile-list-icon primary">${Utils.icon('archive', 'icon-sm')}</div>
              <div class="profile-list-text">
                <div class="profile-list-title">灵感盒子</div>
                <div class="profile-list-desc">${state.data.boxes.length} 个盒子 · 持久归档</div>
              </div>
              <div class="profile-list-arrow">${Utils.icon('chevronRight', 'icon-sm')}</div>
            </div>
          </div>
        </div>

        <div class="profile-section">
          <div class="profile-section-title">
            ${Utils.icon('bookmark', 'icon-sm')}
            数据与设置
          </div>
          <div class="profile-list">
            <div class="profile-list-item" data-action="export-md">
              <div class="profile-list-icon primary">${Utils.icon('download', 'icon-sm')}</div>
              <div class="profile-list-text">
                <div class="profile-list-title">导出为 Markdown</div>
                <div class="profile-list-desc">.md 格式，包含所有灵感</div>
              </div>
              <div class="profile-list-arrow">${Utils.icon('chevronRight', 'icon-sm')}</div>
            </div>
            <div class="profile-list-item" data-action="export-txt">
              <div class="profile-list-icon primary">${Utils.icon('download', 'icon-sm')}</div>
              <div class="profile-list-text">
                <div class="profile-list-title">导出为纯文本</div>
                <div class="profile-list-desc">.txt 格式，简洁清晰</div>
              </div>
              <div class="profile-list-arrow">${Utils.icon('chevronRight', 'icon-sm')}</div>
            </div>
            <div class="profile-list-item" data-action="help">
              <div class="profile-list-icon">${Utils.icon('sparkle', 'icon-sm')}</div>
              <div class="profile-list-text">
                <div class="profile-list-title">帮助与反馈</div>
                <div class="profile-list-desc">常见问题 / 联系客服 / 反馈建议</div>
              </div>
              <div class="profile-list-arrow">${Utils.icon('chevronRight', 'icon-sm')}</div>
            </div>
            <div class="profile-list-item" data-action="about">
              <div class="profile-list-icon">${Utils.icon('bookmark', 'icon-sm')}</div>
              <div class="profile-list-text">
                <div class="profile-list-title">设置</div>
                <div class="profile-list-desc">关于、隐私政策、用户协议</div>
              </div>
              <div class="profile-list-arrow">${Utils.icon('chevronRight', 'icon-sm')}</div>
            </div>
            <div class="profile-list-item" data-action="reset">
              <div class="profile-list-icon">${Utils.icon('refresh', 'icon-sm')}</div>
              <div class="profile-list-text">
                <div class="profile-list-title">重置数据</div>
                <div class="profile-list-desc">恢复到示例灵感</div>
              </div>
              <div class="profile-list-arrow">${Utils.icon('chevronRight', 'icon-sm')}</div>
            </div>
          </div>
        </div>

        <div class="profile-footer">
          灵涌 MindSpring · v${Store.changelog[0].version}<br>
          让灵感静静发酵
        </div>

        <div class="export-toast" id="export-toast">已生成导出文件</div>
      </div>
    `;

    this.bindEvents();
  },

  /**
   * 渲染温度曲线（基于真实近 7 日灵感数据，不再使用模拟假数据）
   */
  renderChart(inspirations) {
    const days = 7;
    const counts = Array(days).fill(0);
    const now = new Date();

    inspirations.forEach(ins => {
      const d = new Date(ins.createdAt);
      // 用 Math.round 替代 Math.floor，缓解夏令时切换日一天 23/25 小时导致的偏移
      const diff = Math.round((now - d) / 86400000);
      if (diff >= 0 && diff < days) {
        counts[days - 1 - diff]++;
      }
    });

    const max = Math.max(...counts, 1);

    return counts.map((count, i) => {
      const height = (count / max) * 80 + 10;
      const isToday = i === days - 1;
      return `
        <div class="profile-chart-bar ${isToday ? 'today' : ''}"
             style="height:${height}px"
             title="${count} 个灵感"></div>
      `;
    }).join('');
  },

  /**
   * 绑定事件
   */
  bindEvents() {
    const el = document.getElementById('view-profile');

    el.querySelectorAll('[data-action]').forEach(node => {
      node.addEventListener('click', () => {
        const action = node.dataset.action;
        if (action === 'export-md') this.exportData('md');
        else if (action === 'export-txt') this.exportData('txt');
        else if (action === 'reset') this.resetData();
        else if (action === 'edit-profile') ProfileEditView.show();
        else if (action === 'about') this.showAbout();
        else if (action === 'theme') ThemeView.show();
        else if (action === 'help') HelpView.show();
        else if (action === 'boxes') Router.go('boxes');
        else if (action === 'back') Router.back();
      });
    });
  },

  /**
   * 关于/设置页
   */
  showAbout() {
    ProfileEditView.createOverlay('设置').then(overlay => {
      overlay.body.innerHTML = `
        <div class="about-section">
          <div class="about-logo">灵涌</div>
          <div class="about-version">MindSpring v${Store.changelog[0].version}</div>
          <div class="about-slogan">让每一个念头都有归处</div>
        </div>
        <div class="profile-list">
          <div class="profile-list-item" data-link="privacy">
            <div class="profile-list-icon">${Utils.icon('bookmark', 'icon-sm')}</div>
            <div class="profile-list-text">
              <div class="profile-list-title">隐私政策</div>
            </div>
            <div class="profile-list-arrow">${Utils.icon('chevronRight', 'icon-sm')}</div>
          </div>
          <div class="profile-list-item" data-link="terms">
            <div class="profile-list-icon">${Utils.icon('bookmark', 'icon-sm')}</div>
            <div class="profile-list-text">
              <div class="profile-list-title">用户协议</div>
            </div>
            <div class="profile-list-arrow">${Utils.icon('chevronRight', 'icon-sm')}</div>
          </div>
        </div>
        <div class="about-changelog">
          <div class="about-changelog-title">更新日志</div>
          ${Store.changelog.map(c => `
            <div class="changelog-item">
              <div class="changelog-ver">v${c.version} · ${c.date}</div>
              <ul class="changelog-notes">
                ${c.notes.map(n => `<li>${n}</li>`).join('')}
              </ul>
            </div>
          `).join('')}
        </div>
      `;
      overlay.body.querySelectorAll('[data-link]').forEach(item => {
        item.addEventListener('click', () => {
          this.toast(item.querySelector('.profile-list-title').textContent + '（演示版）');
        });
      });
    });
  },

  toast(msg) {
    const t = document.getElementById('export-toast');
    if (t) {
      t.textContent = msg;
      t.classList.add('show');
      setTimeout(() => t.classList.remove('show'), 2000);
    }
  },

  /**
   * 导出数据
   */
  exportData(format) {
    const ins = state.data.inspirations;
    let content = '';
    let mime = '';
    let ext = '';

    if (format === 'md') {
      mime = 'text/markdown';
      ext = 'md';
      content = '# 灵涌灵感集\n\n';
      content += `> 导出于 ${Utils.formatDate(new Date(), 'full')}\n\n`;
      content += `共 ${ins.length} 个灵感\n\n---\n\n`;
      ins.forEach((i, idx) => {
        content += `## ${idx + 1}. ${i.tags[0] || '灵感'}\n\n`;
        content += `**${Utils.maturityLabel(i.maturityLevel)}** · ${Utils.formatDate(i.createdAt, 'full')}\n\n`;
        content += `${i.content}\n\n`;
        if (i.tags.length) content += `标签：${i.tags.join(' ')}\n\n`;
        content += '---\n\n';
      });
    } else {
      mime = 'text/plain';
      ext = 'txt';
      content = '灵涌灵感集\n';
      content += `导出于 ${Utils.formatDate(new Date(), 'full')}\n`;
      content += `共 ${ins.length} 个灵感\n`;
      content += '================================\n\n';
      ins.forEach((i, idx) => {
        content += `${idx + 1}. [${Utils.maturityLabel(i.maturityLevel)}] ${i.content}\n`;
        content += `   时间：${Utils.formatDate(i.createdAt, 'full')}\n`;
        if (i.tags.length) content += `   标签：${i.tags.join(' ')}\n`;
        content += '\n';
      });
    }

    const blob = new Blob([content], { type: `${mime};charset=utf-8` });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `灵涌灵感集_${Utils.formatDate(new Date(), 'short')}.${ext}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    const toast = document.getElementById('export-toast');
    if (!toast) {
      this.toast(`已导出 ${ins.length} 个灵感为 .${ext}`);
      return;
    }
    toast.textContent = `已导出 ${ins.length} 个灵感为 .${ext}`;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 2000);
  },

  /**
   * 重置数据（使用品牌弹窗替代原生 confirm）
   */
  resetData() {
    this.showConfirm(
      '重置为示例数据？',
      '所有自定义灵感将丢失，且无法恢复',
      () => {
        state.data = Store.reset();
        this.render();
        this.toast('已恢复为示例数据');
      }
    );
  },

  /**
   * 品牌确认弹窗（替代原生 confirm）
   * @param {string} title - 标题
   * @param {string} message - 描述
   * @param {Function} onConfirm - 确认回调
   */
  showConfirm(title, message, onConfirm) {
    // 移除已有弹窗
    const existing = document.getElementById('profile-confirm-modal');
    if (existing) existing.remove();

    const modal = document.createElement('div');
    modal.className = 'profile-confirm-overlay';
    modal.id = 'profile-confirm-modal';
    modal.innerHTML = `
      <div class="profile-confirm-box">
        <div class="profile-confirm-icon">${Utils.icon('refresh', 'icon-lg')}</div>
        <div class="profile-confirm-title">${Utils.escape(title)}</div>
        ${message ? `<div class="profile-confirm-desc">${Utils.escape(message)}</div>` : ''}
        <div class="profile-confirm-actions">
          <button class="profile-confirm-cancel" data-key="cancel">取消</button>
          <button class="profile-confirm-ok" data-key="confirm">确认重置</button>
        </div>
      </div>
    `;
    const mount = document.getElementById('app') || document.body;
    mount.appendChild(modal);
    setTimeout(() => modal.classList.add('show'), 10);

    const close = (key) => {
      modal.classList.remove('show');
      setTimeout(() => modal.remove(), 250);
      if (key === 'confirm' && typeof onConfirm === 'function') onConfirm();
    };
    modal.addEventListener('click', (e) => { if (e.target === modal) close('cancel'); });
    modal.querySelectorAll('[data-key]').forEach(btn => {
      btn.addEventListener('click', () => close(btn.dataset.key));
    });
  },
};
