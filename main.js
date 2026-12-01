// main.js — интерактив страниц «Альба-Маре»
(function () {
  // 1. AOS: проявление секций
  function initAOS() {
    if (window.AOS && typeof window.AOS.init === 'function') {
      window.AOS.init({ once: true, duration: 700, offset: 80 });
    }
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAOS);
  } else initAOS();

  // 2. Кнопка «Наверх»
  var topBtn = document.getElementById('scrollToTopBtn');
  if (topBtn) {
    var onScroll = function () { topBtn.classList.toggle('show', window.scrollY > 300); };
    window.addEventListener('scroll', onScroll); onScroll();
    topBtn.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
  }

  // 3. ЗВЁЗДОЧКИ: делегирование — работает при любой разметке
  var selectedRating = 0;
  function getRatingInput() {
    return document.getElementById('rating-value') || document.querySelector('input[name="rating"]');
  }
  function getStars() {
    var box = document.querySelector('.star-rating');
    return box ? box.querySelectorAll('.star') : [];
  }
  function paintStars(n, cls) {
    var stars = getStars();
    for (var i = 0; i < stars.length; i++) stars[i].classList.toggle(cls, (i + 1) <= n);
  }

  document.addEventListener('mouseover', function (e) {
    var s = e.target.closest ? e.target.closest('.star-rating .star') : null;
    if (!s) return;
    var all = Array.prototype.slice.call(getStars());
    paintStars(all.indexOf(s) + 1, 'hover');
  });
  document.addEventListener('mouseout', function (e) {
    if (e.target.closest && e.target.closest('.star-rating')) paintStars(0, 'hover');
  });
  document.addEventListener('click', function (e) {
    var s = e.target.closest ? e.target.closest('.star-rating .star') : null;
    if (!s) return;
    var all = Array.prototype.slice.call(getStars());
    var n = all.indexOf(s) + 1;
    selectedRating = n;
    var input = getRatingInput();
    if (input) input.value = '★'.repeat(n) + ' (' + n + ' из 5)';
    paintStars(n, 'active');
  });

  function resetStars() {
    selectedRating = 0;
    var input = getRatingInput();
    if (input) input.value = '';
    paintStars(0, 'active');
  }

  // 4. Счётчик символов + лимит ввода
  var msg = document.getElementById('review-message');
  var counter = document.getElementById('char-counter');
  var MAX_LEN = 1000;
  if (msg) msg.maxLength = MAX_LEN;
  function updateCounter() {
    if (!msg || !counter) return;
    var len = msg.value.length;
    counter.textContent = len + ' / ' + MAX_LEN;
    counter.classList.toggle('limit-near', len >= 800 && len < MAX_LEN);
    counter.classList.toggle('limit-reached', len >= MAX_LEN);
  }
  if (msg) msg.addEventListener('input', updateCounter);
  updateCounter();

// 5. ВЫПАДАЮЩАЯ ПАНЕЛЬ СМАЙЛИКОВ: вставка в позицию курсора
  var EMOJIS = [
    // Эмоции читателя
    '😊', '😍', '🥰', '😂', '😮', '😢', '😭', '🤩', '😱', '🥺',
    // Символы книги
    '🔥', '❄️', '🌊', '💙', '🎸', '🎵', '⚓️', '🕯️', '📜', '⚔️', '🐚', '🌫️',
    // Кухня и таверна
    '☕️', '🥘', '🐟', '🍺', '🍯', '🥧', '🍎', '🍇', '🍒', '🍑',
    // Растительность
    '🌿', '🌲', '🌾', '🍀', '🌴', '🌺', '🌵', '🌻', '🌹', '🌷'
  ];
  var popup = document.getElementById('emoji-popup');
  var toggle = document.getElementById('emoji-toggle');
  if (popup && toggle) {
    EMOJIS.forEach(function (em) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'emoji-btn';
      b.textContent = em;
      b.title = 'Вставить в текст';
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        var el = document.getElementById('review-message');
        if (!el) return;
        var start = el.selectionStart || el.value.length;
        var end = el.selectionEnd || start;
        if (el.value.length + em.length > MAX_LEN) return; // лимит не ломаем
        el.value = el.value.slice(0, start) + em + el.value.slice(end);
        var np = start + em.length;
        el.setSelectionRange(np, np);
        el.focus();
        updateCounter();
        popup.classList.remove('open'); // выбрали — панель закрывается
      });
      popup.appendChild(b);
    });

    toggle.addEventListener('click', function (e) {
      e.stopPropagation();
      popup.classList.toggle('open');
    });
    document.addEventListener('click', function (e) {
      if (!popup.contains(e.target) && e.target !== toggle) popup.classList.remove('open');
    });
  }

  // 6. Форма отзыва → Formspree + модалка «Спасибо»
  var form = document.querySelector('.review-form');
  var modal = document.getElementById('thanks-modal');
  function closeThanksModal() {
    if (modal) modal.classList.remove('active');
    if (form) form.reset();
    updateCounter();
    resetStars();
    if (popup) popup.classList.remove('open');
  }
  window.closeThanksModal = closeThanksModal;

  if (modal) {
    modal.addEventListener('click', function (e) {
      if (e.target.classList.contains('thanks-modal-overlay')) closeThanksModal();
    });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeThanksModal();
  });

  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!selectedRating) {
        alert('Пожалуйста, выберите оценку — нажмите на звёздочки.');
        return;
      }
      var btn = form.querySelector('button[type="submit"]');
      if (btn) { btn.disabled = true; btn.textContent = 'Отправка...'; }
      fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { 'Accept': 'application/json' }
      }).then(function (res) {
        if (!res.ok) throw new Error('Ответ: ' + res.status);
        closeThanksModal();
        if (modal) modal.classList.add('active');
      }).catch(function () {
        alert('Не удалось отправить отзыв. Попробуйте позже.');
      }).finally(function () {
        if (btn) { btn.disabled = false; btn.textContent = 'Отправить отзыв'; }
      });
    });
  }

  // 7. КАРТОЧКИ ОТЗЫВОВ: рендер из reviews.json
  function escapeHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function starsHtml(rating) {
    var n = Math.max(0, Math.min(5, Math.round(Number(rating) || 0)));
    if (!n) return '<div class="review-icon">📖</div>';
    var s = '';
    for (var i = 1; i <= 5; i++) s += '<span class="star' + (i <= n ? ' filled' : '') + '">★</span>';
    return '<div class="review-stars">' + s + '</div>';
  }

  function renderReviews(list) {
    var track = document.getElementById('reviews-track');
    if (!track) return;
    var html = '';
    for (var i = 0; i < list.length; i++) {
      var r = list[i];
      var author = r.name || r.author || 'Читатель';
      var date = r.date || '';
      var text = r.text || r.message || '';
      html += '<div class="review-card">'
        + starsHtml(r.rating)
        + '<p class="review-text">«' + escapeHtml(text) + '»</p>'
        + '<div class="review-author"><span>' + escapeHtml(author) + '</span>'
        + (date ? '<small>' + escapeHtml(date) + '</small>' : '')
        + '</div>'
        + '</div>';
    }
    track.innerHTML = html;
  }

  function loadReviews() {
    var track = document.getElementById('reviews-track');
    if (!track) return;
    fetch('reviews.json?_=' + Date.now(), { cache: 'no-store' })
      .then(function (res) { if (!res.ok) throw new Error('Ответ: ' + res.status); return res.json(); })
      .then(function (data) {
        if (Array.isArray(data) && data.length) renderReviews(data);
        else renderReviews([{ text: 'Отзывы скоро появятся. Станьте первым!', name: '', date: '' }]);
      })
      .catch(function () {
        renderReviews([{ text: 'Отзывы скоро появятся. Станьте первым!', name: '', date: '' }]);
      });
  }
  loadReviews();

  // 8. Карусель отзывов (стрелки ❮ ❯)
  window.scrollReviews = function (dir) {
    var track = document.getElementById('reviews-track');
    if (!track) return;
    var card = track.firstElementChild;
    var step = card ? card.getBoundingClientRect().width + 20 : 320;
    track.scrollBy({ left: dir * step, behavior: 'smooth' });
  };

  // 9. Копирование карты + подсказка «Скопировано!»
  function showTooltip(box) {
    if (!box) return;
    var tip = box.querySelector('.copy-tooltip');
    if (tip) { tip.classList.add('show'); setTimeout(function () { tip.classList.remove('show'); }, 1800); }
  }
  window.copyText = function (text, e) {
    var box = (e && e.currentTarget) || document.querySelector('.copy-box');
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); } catch (err) {}
      document.body.removeChild(ta); showTooltip(box);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { showTooltip(box); }, fallback);
    } else fallback();
  }
})();

  // 10. КНОПКА «ПРОДОЛЖИТЬ ЧТЕНИЕ» на главной
  (function () {
      var btn = document.getElementById('resume-reading-btn');
      if (!btn) return;
      var BOOKS = {
          1: { listFile: 'chapters/book1/list.json', progressKey: 'alba-mare-progress-1' },
          2: { listFile: 'chapters/book2/list.json', progressKey: 'alba-mare-progress-2' },
          3: { listFile: 'chapters/book3/list.json', progressKey: 'alba-mare-progress-3' }
      };
      var bookNum = parseInt(localStorage.getItem('alba-mare-current-book') || '1');
      if (!(bookNum in BOOKS)) bookNum = 1;
      var saved = parseInt(localStorage.getItem(BOOKS[bookNum].progressKey) || '0');
      if (!(saved > 0)) return;   // новичок — оставляем «Читать первую книгу»

      fetch(BOOKS[bookNum].listFile)
          .then(function (r) { return r.ok ? r.json() : null; })
          .then(function (data) {
              if (!Array.isArray(data)) return;
              var chapters = data.filter(function (ch) {
                  var f = String(ch.file || '').toLowerCase();
                  var id = String(ch.id || '').toLowerCase();
                  return f.indexOf('_en') === -1 && id.indexOf('_en') === -1;
              });
              if (saved >= chapters.length) saved = chapters.length - 1;
              var ch = chapters[saved];
              if (!ch) return;
              var title = String(ch.title || '').replace(/^(Глава|Chapter)\s*\d+\.?\s*/i, '');
              btn.textContent = 'Продолжить: глава ' + (saved + 1) + ' — «' + title + '»';
              btn.href = 'reader.html?chapter=' + saved;
          })
          .catch(function () { /* без сети остаётся обычная кнопка */ });
  })();
