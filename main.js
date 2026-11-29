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

  // 3. Счётчик символов отзыва + жёсткий лимит ввода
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

  // 4. Форма отзыва → Formspree + модалка «Спасибо»
  var form = document.querySelector('.review-form');
  var modal = document.getElementById('thanks-modal');
  function closeThanksModal() {
    if (modal) modal.classList.remove('active');
    if (form) form.reset();
    updateCounter();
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

  // 5. КАРТОЧКИ ОТЗЫВОВ: рендер в #reviews-track из reviews.json
  function escapeHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function renderReviews(list) {
    var track = document.getElementById('reviews-track');
    if (!track) return;
    var html = '';
    for (var i = 0; i < list.length; i++) {
      var r = list[i];
      var icon = r.icon || '📖';
      var author = r.name || r.author || 'Читатель';
      var date = r.date || '';
      var text = r.text || r.message || '';
      html += '<div class="review-card">'
        + '<div class="review-icon">' + escapeHtml(icon) + '</div>'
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
    // Параметр _= Date.now() обходит кэш — свежие отзывы после каждой правки JSON
    fetch('reviews.json?_=' + Date.now(), { cache: 'no-store' })
      .then(function (res) { if (!res.ok) throw new Error('Ответ: ' + res.status); return res.json(); })
      .then(function (data) {
        if (Array.isArray(data) && data.length) renderReviews(data);
        else renderReviews([{ text: 'Отзывы скоро появятся. Станьте первым!', name: '', date: '' }]);
      })
      .catch(function () {
        // Страховка: если reviews.json не загрузился — не оставляем пустоту
        renderReviews([{ text: 'Отзывы скоро появятся. Станьте первым!', name: '', date: '' }]);
      });
  }
  loadReviews();

  // 6. Карусель отзывов (стрелки ❮ ❯)
  window.scrollReviews = function (dir) {
    var track = document.getElementById('reviews-track');
    if (!track) return;
    var card = track.firstElementChild;
    var step = card ? card.getBoundingClientRect().width + 20 : 320;
    track.scrollBy({ left: dir * step, behavior: 'smooth' });
  };

  // 7. Копирование карты + подсказка «Скопировано!»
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
