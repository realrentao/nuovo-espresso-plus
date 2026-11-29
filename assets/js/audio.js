/**
 * ============================================================
 *  Nuovo Espresso Plus — 统一音频接口 (Unified Audio Interface)
 * ============================================================
 *
 *  ⚠️ 本系统【不使用】任何浏览器内置语音合成
 *     (无 SpeechSynthesis / SpeechSynthesisUtterance)。
 *
 *  所有发音都通过加载预先录制的音频文件实现：
 *      audio/vol{卷号}/u{单元号}/{类型}-{编号}.mp3
 *
 *  例如：
 *      audio/vol1/u01/vocab-001.mp3   → 第1册 第1单元 第1个词汇
 *      audio/vol1/u03/dialog-012.mp3  → 第1册 第3单元 第12句对话
 *      audio/vol1/u05/gram-003.mp3    → 第1册 第5单元 第3条语法例句
 *
 *  页面元素通过 data-audio 属性绑定音频 ID：
 *      <span class="it speak" data-audio="u01-vocab-001">ciao</span>
 *
 *  上传对应 mp3 文件后，点击即自动生效，无需改动任何页面代码。
 */

(function (global) {
  'use strict';

  /* ---------- 配置 ---------- */
  var CONFIG = {
    // 音频根目录（相对于 volume-1/ 下的页面）
    root: '../audio/',
    // 当前册：vol1 = 第一册
    volume: 'vol1',
    // 音频格式
    ext: 'mp3',
    // 是否启用调试日志
    debug: false
  };

  /* ---------- 状态 ---------- */
  var state = {
    audio: null,        // 当前 Audio 对象
    currentId: null,    // 当前音频 ID
    currentEl: null,    // 当前高亮元素
    missCache: {},      // 缺失文件缓存，避免反复 404
    playingAll: false,
    queue: [],
    queueIndex: 0
  };

  /* ---------- 工具 ---------- */
  function pad(n, len) {
    var s = String(n);
    while (s.length < (len || 3)) { s = '0' + s; }
    return s;
  }

  /**
   * 解析音频 ID → 文件路径
   * 支持格式：u01-vocab-001 / u03-dialog-012 / u05-gram-003
   */
  function idToPath(audioId) {
    // 兼容旧的 u01_vocab_001 格式
    var normalized = String(audioId).replace(/_/g, '-');
    var parts = normalized.split('-');
    if (parts.length < 3) {
      if (CONFIG.debug) console.warn('[audio] 非法 ID:', audioId);
      return null;
    }
    var unit = parts[0].replace(/^u/i, '');       // "01"
    var type = parts[1];                          // "vocab"
    var num  = parts.slice(2).join('-');          // "001"
    return CONFIG.root + CONFIG.volume + '/u' + pad(unit, 2) + '/' + type + '-' + pad(num, 3) + '.' + CONFIG.ext;
  }

  /**
   * 由文本生成稳定音频 ID（供动态内容使用）
   * 约定：同一文本在同一单元始终得到同一编号，便于批量命名。
   */
  function textToId(unit, type, text) {
    var h = 0;
    var s = String(text).trim().toLowerCase();
    for (var i = 0; i < s.length; i++) {
      h = ((h << 5) - h + s.charCodeAt(i)) | 0;
    }
    // 映射到 001–999，冲突概率极低；实际以 data-audio 显式编号为准
    var num = (Math.abs(h) % 999) + 1;
    return 'u' + pad(unit, 2) + '-' + type + '-' + pad(num, 3);
  }

  /* ---------- 视觉反馈 ---------- */
  function setActive(el, on) {
    if (!el) return;
    if (on) {
      el.classList.add('speaking');
    } else {
      el.classList.remove('speaking');
    }
  }

  function showStatus(msg, kind) {
    var bar = document.getElementById('audio-status');
    if (!bar) return;
    bar.textContent = msg;
    bar.className = 'audio-status show ' + (kind || '');
    if (window.clearTimeout) clearTimeout(bar._timer);
    bar._timer = window.setTimeout(function () {
      bar.className = 'audio-status';
    }, 2200);
  }

  /* ---------- 核心播放 ---------- */
  function stop() {
    if (state.audio) {
      try { state.audio.pause(); } catch (e) {}
      state.audio.currentTime = 0;
    }
    setActive(state.currentEl, false);
    state.currentEl = null;
    state.currentId = null;
    state.playingAll = false;
  }

  function play(audioId, el) {
    if (!audioId) return;

    var path = idToPath(audioId);
    if (!path) { showStatus('⚠️ 音频 ID 无效：' + audioId, 'warn'); return; }

    // 已知缺失的文件直接提示，不再请求
    if (state.missCache[audioId]) {
      showStatus('🔇 音频待上传 · ' + audioId, 'miss');
      flash(el);
      return;
    }

    stop();

    var audio = new Audio();
    audio.preload = 'auto';
    state.audio = audio;
    state.currentId = audioId;
    state.currentEl = el || null;
    setActive(el, true);

    audio.addEventListener('error', function () {
      state.missCache[audioId] = true;
      setActive(el, false);
      showStatus('🔇 音频待上传 · ' + audioId, 'miss');
      flash(el);
    });

    audio.addEventListener('ended', function () {
      setActive(el, false);
      if (state.playingAll) {
        state.queueIndex++;
        playNextInQueue();
      }
    });

    audio.src = path;
    var p = audio.play();
    if (p && typeof p.catch === 'function') {
      p.catch(function () {
        // 多数情况是文件不存在（404），error 事件会接管提示
        setActive(el, false);
      });
    }
    if (CONFIG.debug) console.log('[audio] play', path);
  }

  function flash(el) {
    if (!el) return;
    el.classList.add('audio-miss');
    window.setTimeout(function () { el.classList.remove('audio-miss'); }, 600);
  }

  /* ---------- 批量播放（预留） ---------- */
  function playNextInQueue() {
    if (!state.playingAll) return;
    if (state.queueIndex >= state.queue.length) {
      state.playingAll = false;
      showStatus('✅ 本页播放完毕', 'ok');
      return;
    }
    var item = state.queue[state.queueIndex];
    play(item.id, item.el);
  }

  function playAll(selector) {
    var nodes = document.querySelectorAll(selector || '[data-audio]');
    if (!nodes.length) { showStatus('本页暂无可播放音频', 'warn'); return; }
    state.queue = [];
    for (var i = 0; i < nodes.length; i++) {
      state.queue.push({ id: nodes[i].getAttribute('data-audio'), el: nodes[i] });
    }
    state.queueIndex = 0;
    state.playingAll = true;
    playNextInQueue();
  }

  /* ---------- 自动绑定 ---------- */
  function bind(root) {
    var scope = root || document;
    var nodes = scope.querySelectorAll('[data-audio]');
    for (var i = 0; i < nodes.length; i++) {
      (function (node) {
        if (node.getAttribute('data-audio-bound')) return;
        node.setAttribute('data-audio-bound', '1');
        node.addEventListener('click', function (e) {
          e.preventDefault();
          e.stopPropagation();
          play(node.getAttribute('data-audio'), node);
        });
      })(nodes[i]);
    }
  }

  /* ---------- 暴露接口 ---------- */
  global.NEAudio = {
    CONFIG: CONFIG,
    play: play,
    stop: stop,
    bind: bind,
    playAll: playAll,
    idToPath: idToPath,
    textToId: textToId,
    /** 供页面内 onclick 直接调用 */
    speak: function (audioId, el) { play(audioId, el); }
  };

  // 全局便捷函数（保持与旧页面 onclick="speak(...)" 兼容）
  global.speak = global.NEAudio.speak;
  global.playAudio = global.NEAudio.speak;
  global.stopAudio = stop;

  // DOM 就绪后自动绑定
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { bind(document); });
  } else {
    bind(document);
  }

})(window);
