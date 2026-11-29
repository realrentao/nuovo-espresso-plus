/**
 * Nuovo Espresso Plus — 通用交互脚本
 * 注意：发音功能全部由 audio.js 提供，本文件不含任何语音合成代码。
 */
(function () {
  'use strict';

  /* ---------- 折叠区块 ---------- */
  window.toggleSection = function (header) {
    if (!header) return;
    var body = header.nextElementSibling;
    header.classList.toggle('collapsed');
    if (body && body.classList.contains('section-body')) {
      body.classList.toggle('hidden');
    }
  };

  /* ---------- 练习：选择题 ---------- */
  window.checkAnswer = function (btn) {
    var ex = btn.closest('.exercise');
    if (!ex) return;
    var selected = ex.querySelector('input[type="radio"]:checked');
    var feedback = ex.querySelector('.feedback');
    if (!selected) {
      if (feedback) {
        feedback.textContent = '请先选择一个答案。';
        feedback.className = 'feedback show wrong';
      }
      return;
    }
    var correct = selected.getAttribute('data-correct') === 'true';
    var labels = ex.querySelectorAll('.options label');
    for (var i = 0; i < labels.length; i++) {
      labels[i].classList.remove('correct', 'wrong');
    }
    selected.closest('label').classList.add(correct ? 'correct' : 'wrong');
    if (feedback) {
      feedback.textContent = correct ? '✅ 正确！' : '❌ 不正确，再想想。';
      feedback.className = 'feedback show ' + (correct ? 'correct' : 'wrong');
    }
  };

  /* ---------- 练习：填空 ---------- */
  window.checkBlank = function (input, answer) {
    if (!input) return;
    var val = String(input.value || '').trim().toLowerCase();
    var ok = val === String(answer).trim().toLowerCase();
    input.classList.remove('correct', 'wrong');
    input.classList.add(ok ? 'correct' : 'wrong');
    return ok;
  };

  /* ---------- 闪卡 ---------- */
  window.flipCard = function (card) {
    if (card) card.classList.toggle('flipped');
  };

  window.initFlashcards = function (deckId) {
    var deck = document.getElementById(deckId || 'flashcard-deck');
    if (!deck) return;
    var cards = deck.querySelectorAll('.flashcard');
    if (!cards.length) return;
    var idx = 0;
    function render() {
      for (var i = 0; i < cards.length; i++) {
        cards[i].style.display = (i === idx) ? '' : 'none';
        cards[i].classList.remove('flipped');
      }
      var counter = deck.parentNode.querySelector('.flashcard-counter');
      if (counter) counter.textContent = (idx + 1) + ' / ' + cards.length;
    }
    window.flashcardNext = function () {
      idx = (idx + 1) % cards.length; render();
    };
    window.flashcardPrev = function () {
      idx = (idx - 1 + cards.length) % cards.length; render();
    };
    render();
  };

  /* ---------- 搜索（页面内高亮） ---------- */
  window.initSearch = function () {
    var input = document.getElementById('global-search');
    if (!input) return;
    input.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter') return;
      var q = input.value.trim();
      if (!q) return;
      var url = '../search.html?q=' + encodeURIComponent(q);
      window.location.href = url;
    });
  };

  /* ---------- 滚动进度条 ---------- */
  window.initProgress = function () {
    var bar = document.getElementById('scroll-progress');
    if (!bar) return;
    function update() {
      var h = document.documentElement;
      var max = h.scrollHeight - h.clientHeight;
      var pct = max > 0 ? (h.scrollTop / max) * 100 : 0;
      bar.style.width = pct + '%';
    }
    window.addEventListener('scroll', update, { passive: true });
    update();
  };

  /* ---------- 移动端菜单 ---------- */
  window.initMobileMenu = function () {
    var btn = document.querySelector('.mobile-menu-toggle');
    var links = document.querySelector('.nav-links');
    if (!btn || !links) return;
    btn.addEventListener('click', function () {
      links.classList.toggle('mobile-open');
    });
  };

  document.addEventListener('DOMContentLoaded', function () {
    initProgress();
    initMobileMenu();
    initSearch();

    // 初始化页面中所有闪卡组
    var decks = document.querySelectorAll('[data-flashcard-deck]');
    for (var i = 0; i < decks.length; i++) {
      initFlashcards(decks[i].id);
    }
  });
})();
