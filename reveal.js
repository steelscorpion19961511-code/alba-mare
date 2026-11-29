// reveal.js — анимация появления секций сайта «Альба-Маре»
// Подключать перед закрывающим тегом body: script src="reveal.js"
// Файл сам находит элементы, спрятанные анимацией (opacity: 0), и проявляет их.
(function () {
  'use strict';

  // Вероятные цели анимации — по именам классов и атрибутам
  var CANDIDATES = '[class*="reveal"], [class*="fade"], [data-reveal], .book-card, .cycle-card, .review-card';

  function isAnimTarget(el) {
    if (!el || el.nodeType !== 1) return false;
    var cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden') return false;
    if (cs.opacity !== '0') return false;
    // цель анимации: заявлен переход по opacity, transform или all
    var tp = (cs.transitionProperty || '') + ',' + (cs.transition || '');
    return tp.indexOf('opacity') !== -1 || tp.indexOf('transform') !== -1 || tp.indexOf('all') !== -1;
  }

  function show(el) {
    // классы — CSS-хук: если стили их знают, анимация проиграется мягко
    el.classList.add('visible');
    el.classList.add('in-view');
    el.classList.add('revealed');
  }

  // Собираем цели: сначала по именам классов…
  var targets = [];
  document.querySelectorAll(CANDIDATES).forEach(function (el) {
    if (isAnimTarget(el)) targets.push(el);
  });

  // …затем полный обход: всё, что спрятано с opacity 0 и подъездом снизу
  // (сдвиг по Y в transform) — это reveal-анимация под любым именем класса
  document.querySelectorAll('main *, section *, article *').forEach(function (el) {
    if (targets.indexOf(el) !== -1) return;
    if (!isAnimTarget(el)) return;
    var t = getComputedStyle(el).transform;
    if (!t || t === 'none') return;
    var open = t.indexOf('(');
    var close = t.lastIndexOf(')');
    if (open === -1 || close === -1 || close <= open) return;
    var nums = t.slice(open + 1, close).split(',');
    if (nums.length < 6) return; // matrix(a,b,c,d,e,f) — нужны шесть чисел
    var shiftY = Math.abs(parseFloat(nums[5])) > 1;
    if (shiftY) targets.push(el);
  });

  if (!targets.length) return;

  function revealInViewport() {
    var line = window.innerHeight * 0.92;
    targets.forEach(function (el) {
      if (el.getBoundingClientRect().top < line) show(el);
    });
  }

  if ('IntersectionObserver' in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          show(en.target);
          observer.unobserve(en.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

    revealInViewport();

    targets.forEach(function (el) {
      if (getComputedStyle(el).opacity === '0') observer.observe(el);
    });
  } else {
    targets.forEach(show);
  }

  // Страховка: если через 2,5 с что-то в зоне видимости всё ещё скрыто —
  // проявляем принудительно: контент важнее анимации
  setTimeout(function () {
    targets.forEach(function (el) {
      if (getComputedStyle(el).opacity !== '0') return;
      var r = el.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0) show(el);
    });
  }, 2500);
})();
