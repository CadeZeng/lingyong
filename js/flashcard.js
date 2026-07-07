/* ============================================
   灵涌 MindSpring - 闪电卡视图
   3 秒开始记录，5 秒完成保存
   ============================================ */

const FlashCardView = {
  tags: [],
  isRecording: false,
  isWhisper: false,
  isSaving: false,
  editingId: null,
  recordTimer: null,
  whisperTimer: null,

  /**
   * 清理所有定时器与录音状态
   */
  _cleanup() {
    clearInterval(this.recordTimer);
    clearTimeout(this.whisperTimer);
    this.recordTimer = null;
    this.whisperTimer = null;
    this.isRecording = false;
    this.isWhisper = false;
  },

  /**
   * 渲染闪电卡
   */
  render(params) {
    // 清理上一次的定时器
    this._cleanup();
    this.tags = [];
    this.isRecording = false;
    this.isWhisper = false;
    this.isSaving = false;
    // 接收路由参数中的原灵感 id（编辑模式）
    this.editingId = (typeof params === 'string') ? params : (params && params.id) || null;

    const el = document.getElementById('view-flashcard');
    el.innerHTML = `
      <div class="flashcard-view">
        <div class="flashcard-mist">
          <span class="particle"></span>
          <span class="particle"></span>
          <span class="particle"></span>
          <span class="particle"></span>
        </div>

        <button class="flashcard-close" data-action="close">
          ${Utils.icon('arrowLeft', 'icon')}
        </button>
        <div class="flashcard-timestamp">${Utils.formatDate(new Date(), 'time')}</div>

        <div class="flashcard-main">
          <div class="flashcard-title" id="flashcard-title">闪电卡</div>
          <textarea
            class="flashcard-input"
            id="flashcard-input"
            placeholder="刚刚冒出来什么念头？"
            autofocus
          ></textarea>
          <div class="flashcard-tags-area" id="flashcard-tags"></div>
        </div>

        <div class="flashcard-toolbar">
          <div class="flashcard-tools">
            <button class="flashcard-tool" id="tool-mic" data-tool="mic" title="语音输入">
              ${Utils.icon('mic', 'icon')}
            </button>
            <button class="flashcard-tool" id="tool-camera" data-tool="camera" title="拍照">
              ${Utils.icon('camera', 'icon')}
            </button>
            <button class="flashcard-tool" id="tool-tag" data-tool="tag" title="添加标签">
              ${Utils.icon('tag', 'icon')}
            </button>
          </div>
          <button class="flashcard-done" id="flashcard-done" disabled>
            ${Utils.icon('check', 'icon-sm')}
            <span>完成</span>
          </button>
        </div>

        <!-- 语音输入浮层 -->
        <div class="voice-overlay" id="voice-overlay">
          <button class="voice-cancel" id="voice-cancel" aria-label="取消录音">${Utils.icon('close', 'icon-sm')}</button>
          <div class="voice-wave" id="voice-wave"></div>
          <div class="voice-text" id="voice-text">正在聆听...</div>
          <div class="voice-hint" id="voice-hint">点击下方按钮停止</div>
          <div class="voice-demo-tag">🎤 比赛演示版 · 语音识别为模拟数据</div>
          <button class="voice-stop" id="voice-stop">停止录音</button>
        </div>

        <!-- 相机浮层 -->
        <div class="camera-overlay" id="camera-overlay">
          <div class="camera-viewfinder">
            <div class="camera-frame">
              <div class="camera-frame-text">相机取景框</div>
              <div class="camera-demo-tag">📷 比赛演示模式 · 拍照将提取模拟文字</div>
            </div>
          </div>
          <div class="camera-controls">
            <span class="camera-cancel" id="camera-cancel">取消</span>
            <div class="camera-shutter" id="camera-shutter"></div>
            <span style="width:40px"></span>
          </div>
        </div>

        <!-- 保存成功提示 -->
        <div class="save-toast" id="save-toast">
          <div class="save-toast-icon">✓</div>
          <div>灵感已保存<br><span style="font-size:12px;opacity:0.7">让它静静发酵</span></div>
        </div>
      </div>
    `;

    this.bindEvents();

    // 同步聚焦输入框，避免 setTimeout 延迟导致 iOS 键盘弹起失败
    const input = document.getElementById('flashcard-input');
    if (input) {
      try { input.focus(); } catch (e) {}
    }

    // 触发 flashcardReady 自定义事件（用于 detail.js 编辑场景）
    window.dispatchEvent(new CustomEvent('flashcardReady'));

    // 首次进入闪电卡的引导
    if (typeof Guide !== 'undefined') Guide.checkFlashcard();
  },

  /**
   * 绑定事件
   */
  bindEvents() {
    const el = document.getElementById('view-flashcard');

    // 关闭
    el.querySelector('[data-action="close"]').addEventListener('click', () => {
      this._cleanup();
      this.editingId = null;
      Router.go('home');
    });

    // 输入监听
    const input = document.getElementById('flashcard-input');
    const doneBtn = document.getElementById('flashcard-done');
    input.addEventListener('input', () => {
      doneBtn.disabled = input.value.trim().length === 0 && this.tags.length === 0;
    });

    // 完成保存
    doneBtn.addEventListener('click', (e) => {
      Utils.rippleEffect(e, doneBtn);
      this.save();
    });

    // 工具按钮
    el.querySelectorAll('.flashcard-tool').forEach(btn => {
      btn.addEventListener('click', (e) => {
        Utils.rippleEffect(e, btn);
        // 工具激活态：清除其他工具的 active，给当前工具加 active
        el.querySelectorAll('.flashcard-tool').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const tool = btn.dataset.tool;
        if (tool === 'mic') this.startVoice();
        else if (tool === 'camera') this.openCamera();
        else if (tool === 'tag') this.addTag();
      });

      // 长按麦克风进入悄悄话模式
      if (btn.dataset.tool === 'mic') {
        let pressTimer;
        btn.addEventListener('mousedown', () => {
          pressTimer = setTimeout(() => this.startWhisper(), 600);
        });
        btn.addEventListener('mouseup', () => clearTimeout(pressTimer));
        btn.addEventListener('mouseleave', () => clearTimeout(pressTimer));
        btn.addEventListener('touchstart', () => {
          pressTimer = setTimeout(() => this.startWhisper(), 600);
        });
        btn.addEventListener('touchend', () => clearTimeout(pressTimer));
      }
    });

    // 语音浮层
    document.getElementById('voice-stop').addEventListener('click', () => this.stopVoice());
    document.getElementById('voice-cancel').addEventListener('click', () => this.cancelVoice());

    // 相机
    document.getElementById('camera-cancel').addEventListener('click', () => this.closeCamera());
    document.getElementById('camera-shutter').addEventListener('click', () => this.capturePhoto());
  },

  /**
   * 添加标签
   */
  addTag() {
    const tagsArea = document.getElementById('flashcard-tags');
    const existing = tagsArea.querySelector('.flashcard-tag-input');
    if (existing) {
      existing.focus();
      return;
    }
    const input = document.createElement('input');
    input.className = 'flashcard-tag-input';
    input.placeholder = '# 输入标签';
    input.style.width = '100px';
    tagsArea.appendChild(input);
    input.focus();

    const finish = () => {
      if (cancelled) return;
      const val = input.value.trim();
      if (val) {
        const tagText = val.startsWith('#') ? val : '#' + val;
        if (!this.tags.includes(tagText)) {
          this.tags.push(tagText);
          this.renderTags();
        }
      }
      input.remove();
    };
    let cancelled = false;

    input.addEventListener('blur', finish);
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ',') {
        e.preventDefault();
        finish();
      }
      if (e.key === 'Escape') {
        cancelled = true;
        input.remove();
      }
    });
  },

  /**
   * 渲染标签
   */
  renderTags() {
    const area = document.getElementById('flashcard-tags');
    area.innerHTML = this.tags.map((t, i) => `
      <span class="flashcard-tag-chip">
        ${t}
        <span class="remove" data-idx="${i}">×</span>
      </span>
    `).join('');

    area.querySelectorAll('.remove').forEach(btn => {
      btn.addEventListener('click', () => {
        this.tags.splice(parseInt(btn.dataset.idx), 1);
        this.renderTags();
      });
    });

    const doneBtn = document.getElementById('flashcard-done');
    const input = document.getElementById('flashcard-input');
    doneBtn.disabled = input.value.trim().length === 0 && this.tags.length === 0;
  },

  /**
   * 开始语音输入
   */
  startVoice() {
    // 防止 whisperTimer 触发的 startVoice 与 click 触发的重复
    if (this.isRecording) return;
    this.isRecording = true;
    const overlay = document.getElementById('voice-overlay');
    const wave = document.getElementById('voice-wave');

    // 生成波形条
    wave.innerHTML = Array.from({ length: 30 }, () =>
      `<span class="bar" style="height:${Math.random() * 40 + 10}px;animation-delay:${Math.random() * 0.5}s"></span>`
    ).join('');

    overlay.classList.add('active');

    // 模拟语音识别
    const phrases = [
      '正在聆听你的声音...',
      '识别中，请慢慢说',
      '捕捉到了一些思绪',
    ];
    let idx = 0;
    const textEl = document.getElementById('voice-text');
    this.recordTimer = setInterval(() => {
      textEl.textContent = phrases[idx % phrases.length];
      idx++;
    }, 1500);
  },

  /**
   * 悄悄话模式
   */
  startWhisper() {
    this.isWhisper = true;
    const el = document.getElementById('view-flashcard');

    // 移除已有提示
    const existing = el.querySelector('.whisper-mode');
    if (existing) existing.remove();

    const whisper = document.createElement('div');
    whisper.className = 'whisper-mode';
    whisper.innerHTML = `${Utils.icon('wind', 'icon-sm')} 你说，只有风知道`;
    el.querySelector('.flashcard-view').appendChild(whisper);

    // 高亮麦克风
    document.getElementById('tool-mic').classList.add('recording');

    // 3秒后自动开始模拟录音
    this.whisperTimer = setTimeout(() => {
      this.startVoice();
    }, 800);
  },

  /**
   * 停止语音输入
   */
  stopVoice() {
    if (!this.isRecording) return;
    this.isRecording = false;
    clearInterval(this.recordTimer);

    const overlay = document.getElementById('voice-overlay');
    overlay.classList.remove('active');

    // 移除悄悄话提示
    const whisper = document.querySelector('.whisper-mode');
    if (whisper) whisper.remove();

    document.getElementById('tool-mic').classList.remove('recording');

    // 模拟识别结果填入输入框
    const recognized = Utils.randomItem([
      '深夜的灵感带着温度，应该让它有地方栖息',
      '产品不是仓库，是让灵感生长的土壤',
      '极简不是少做，而是只做对的事',
    ]);
    const input = document.getElementById('flashcard-input');
    const current = input.value.trim();
    input.value = current ? `${current}\n${recognized}` : recognized;

    document.getElementById('flashcard-done').disabled = false;

    // 显示语音类型标记
    input.dataset.type = 'voice';
  },

  /**
   * 取消语音录音（不填入任何文本）
   */
  cancelVoice() {
    if (!this.isRecording) return;
    this.isRecording = false;
    clearInterval(this.recordTimer);

    const overlay = document.getElementById('voice-overlay');
    overlay.classList.remove('active');

    const whisper = document.querySelector('.whisper-mode');
    if (whisper) whisper.remove();

    document.getElementById('tool-mic').classList.remove('recording');
  },

  /**
   * 打开相机
   */
  openCamera() {
    document.getElementById('camera-overlay').classList.add('active');
  },

  /**
   * 关闭相机
   */
  closeCamera() {
    document.getElementById('camera-overlay').classList.remove('active');
  },

  /**
   * 拍照
   */
  capturePhoto() {
    this.closeCamera();
    // 模拟 OCR 提取文字
    const extracted = Utils.randomItem([
      '从图片中提取：让界面有呼吸感',
      '从图片中提取：连接比存储更重要',
      '从图片中提取：温度藏在细节里',
    ]);
    const input = document.getElementById('flashcard-input');
    const current = input.value.trim();
    input.value = current ? `${current}\n${extracted}` : extracted;
    input.dataset.type = 'image';
    document.getElementById('flashcard-done').disabled = false;
  },

  /**
   * 保存灵感
   */
  save() {
    // 防抖：防止重复点击创建重复灵感
    if (this.isSaving) return;
    const input = document.getElementById('flashcard-input');
    const content = input.value.trim();
    if (!content && this.tags.length === 0) return;
    this.isSaving = true;
    const doneBtn = document.getElementById('flashcard-done');
    if (doneBtn) doneBtn.disabled = true;

    const type = input.dataset.type || 'text';

    if (this.editingId) {
      // 编辑模式：更新原灵感（保留 maturityLevel/x/y/createdAt 等字段）
      const idx = state.data.inspirations.findIndex(i => i.id === this.editingId);
      if (idx >= 0) {
        const old = state.data.inspirations[idx];
        state.data.inspirations[idx] = {
          ...old,
          content,
          type,
          tags: [...this.tags],
        };
        Store.save(state.data);
        // 触发包含该灵感的盒子的飞书自动同步
        if (typeof Feishu !== 'undefined') {
          state.data.boxes.forEach(b => {
            if (b.inspirationIds && b.inspirationIds.includes(this.editingId)) {
              Feishu.autoSync(b.id);
            }
          });
        }
      }
    } else {
      // 创建模式
      const inspiration = {
        id: Utils.uid('ins'),
        type,
        content,
        mediaUrl: null,
        tags: [...this.tags],
        maturityLevel: 1,
        createdAt: new Date().toISOString(),
        x: Math.random() * 300 + 40,
        y: Math.random() * 400 + 60,
      };
      state.data.inspirations.unshift(inspiration);
      Store.save(state.data);
    }

    // 显示保存成功
    const toast = document.getElementById('save-toast');
    toast.classList.add('show');

    setTimeout(() => {
      toast.classList.remove('show');
      this._cleanup();
      this.editingId = null;
      this.isSaving = false;
      Router.go('home');
    }, 1200);
  },
};
