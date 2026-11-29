/**
 * NUOVO Espresso Plus - 统一音频接口 (编号命名)
 * ==========================================================
 * ⚠️ 不使用任何浏览器语音合成 (无 SpeechSynthesis / SpeechSynthesisUtterance)。
 * 所有发音通过预录 mp3 文件，路径按「单元 + 类型 + 编号」命名：
 *
 *   audio/vol1/u{单元两位}/{类型}-{编号}.mp3
 *   例: audio/vol1/u01/vocab-001.mp3
 *       audio/vol1/u03/dialog-012.mp3
 *       audio/vol1/u00/gram-001.mp3
 *
 * 页面元素用 data-audio="u01-vocab-001" 绑定。
 * 上传对应 mp3 后点击即自动生效；未上传显示「🔇 音频待上传」提示。
 *
 * 兼容：保留 speak(text, voice) 旧签名（把文本哈希成稳定编号），
 *       供 still-using-onclick 的模板片段调用；但底层仍走 mp3 文件，不用 TTS。
 */
(function (global) {
  'use strict';

  var CONFIG = {
    root: '../audio/',
    volume: 'vol1',
    ext: 'mp3'
  };

  var state = { audio: null, currentEl: null, missCache: {} };

  function pad(n, len) {
    var s = String(n);
    while (s.length < (len || 3)) s = '0' + s;
    return s;
  }

  /** 由文本生成稳定编号（同一文本恒定），兼容旧 speak(text) 调用 */
  function textToNum(text) {
    var h = 0, s = String(text).trim().toLowerCase();
    for (var i = 0; i < s.length; i++) h = ((h << 5) - h + s.charCodeAt(i)) | 0;
    return pad((Math.abs(h) % 999) + 1, 3);
  }

  /** 文本 → 类型（用于旧签名） */
  function typeOf(text) {
    var w = String(text).trim().split(/\s+/);
    return w.length === 1 ? 'vocab' : (w.length <= 5 ? 'phrase' : 'dialog');
  }

  /** 音频 ID → 文件路径 */
  function idToPath(audioId) {
    var norm = String(audioId).replace(/_/g, '-');
    var p = norm.split('-');
    if (p.length < 3) return null;
    var unit = p[0].replace(/^u/i, '');
    var type = p[1];
    var num = p.slice(2).join('-');
    return CONFIG.root + CONFIG.volume + '/u' + pad(unit, 2) + '/' + type + '-' + pad(num, 3) + '.' + CONFIG.ext;
  }

  function setActive(el, on) {
    if (!el) return;
    if (on) el.classList.add('speaking');
    else el.classList.remove('speaking');
  }

  function showStatus(msg, kind) {
    var bar = document.getElementById('audio-status');
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'audio-status';
      bar.className = 'audio-status';
      document.body.appendChild(bar);
    }
    bar.textContent = msg;
    bar.className = 'audio-status show ' + (kind || '');
    clearTimeout(bar._t);
    bar._t = setTimeout(function () { bar.className = 'audio-status'; }, 2200);
  }

  function stop() {
    if (state.audio) { try { state.audio.pause(); } catch (e) {} state.audio.currentTime = 0; }
    setActive(state.currentEl, false);
    state.currentEl = null;
  }

  function play(audioId, el) {
    if (!audioId) return;
    var path = idToPath(audioId);
    if (!path) { showStatus('⚠️ 音频 ID 无效：' + audioId, 'warn'); return; }
    if (state.missCache[audioId]) {
      showStatus('🔇 音频待上传 · ' + audioId, 'miss');
      return;
    }
    stop();
    var audio = new Audio();
    audio.preload = 'auto';
    state.audio = audio;
    state.currentEl = el || null;
    setActive(el, true);

    audio.addEventListener('error', function () {
      state.missCache[audioId] = true;
      setActive(el, false);
      showStatus('🔇 音频待上传 · ' + audioId, 'miss');
    });
    audio.addEventListener('ended', function () { setActive(el, false); });

    audio.src = path;
    var pr = audio.play();
    if (pr && typeof pr.catch === 'function') pr.catch(function () { setActive(el, false); });
  }

  function bind(root) {
    var scope = root || document;
    var nodes = scope.querySelectorAll('[data-audio]');
    for (var i = 0; i < nodes.length; i++) {
      (function (node) {
        if (node.getAttribute('data-audio-bound')) return;
        node.setAttribute('data-audio-bound', '1');
        node.addEventListener('click', function (e) {
          e.preventDefault(); e.stopPropagation();
          play(node.getAttribute('data-audio'), node);
        });
      })(nodes[i]);
    }
  }

  /** 旧签名兼容：speak(text) / speak(text,'male') → 转编号后播放 */
  function speak(text, voice) {
    var num = textToNum(text);
    var type = typeOf(text);
    // 用 u00 作为「按文本回退」的通用桶；如页面已绑定 data-audio 则优先用之
    play('u00-' + type + '-' + num, null);
  }

  global.NEAudio = {
    CONFIG: CONFIG, play: play, stop: stop, bind: bind,
    idToPath: idToPath, textToNum: textToNum, speak: speak
  };
  global.speak = speak;
  global.playAudio = play;
  global.stopAudio = stop;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { bind(document); });
  } else {
    bind(document);
  }
})(window);
