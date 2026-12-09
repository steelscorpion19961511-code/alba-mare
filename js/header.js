// header.js — общая шапка сайта «Альба-Маре»
// Единый файл: встроенные стили + логика (тема, меню, активные ссылки)

(function () {
  var html = document.documentElement;
  var body = document.body;

  // Мгновенное применение темы — до построения шапки и отрисовки
  function applyThemeClass(dark) {
    html.classList.toggle('dark-mode', dark);
    if (body) body.classList.toggle('dark-mode', dark);
  }
  applyThemeClass(localStorage.getItem('alba-mare-theme') === 'dark');

  // === ВСТРОЕННЫЕ СТИЛИ ===
  var cssId = 'alba-mare-header-css';
  if (!document.getElementById(cssId)) {
    var style = document.createElement('style');
    style.id = cssId;
    style.textContent = `
/* ---------- Шапка: плавающая карточка ---------- */
#site-header {
  position: sticky;
  top: 0;                     /* было 10px — убираем зазор сверху */
  z-index: 1000;
  display: flex;
  align-items: center;
  gap: 14px;
  margin: 0 14px;             /* было 10px 14px — убираем верхний отступ */
  padding: 8px 20px;
  border-radius: 0 0 16px 16px; /* скругляем только низ, верх прилипает к краю */
  background: rgba(252, 250, 245, .82);
  -webkit-backdrop-filter: blur(12px);
  backdrop-filter: blur(12px);
  border: 1px solid rgba(212, 175, 55, .25);
  border-top: none;           /* верхняя граница не нужна — прилипает к краю */
  box-shadow: 0 4px 18px rgba(20, 60, 70, .10);
  transition: padding .3s, box-shadow .3s, background .3s, border-radius .3s;
}
.dark-mode #site-header {
  background: rgba(13, 28, 40, .82);
  border-color: rgba(194, 154, 91, .22);
  box-shadow: 0 4px 18px rgba(0, 0, 0, .35);
}
#site-header.scrolled {
  padding: 5px 18px;
  background: rgba(252, 250, 245, .94);
  box-shadow: 0 8px 26px rgba(20, 60, 70, .16);
  border-radius: 0 0 14px 14px;
}
.dark-mode #site-header.scrolled {
  background: rgba(13, 28, 40, .94);
  box-shadow: 0 8px 26px rgba(0, 0, 0, .5);
}
/* линия-прибой под нижним краем */
#site-header::after {
  content: '';
  position: absolute;
  left: 16px;
  right: 16px;
  bottom: -1px;
  height: 2px;
  border-radius: 2px;
  background: linear-gradient(90deg,
    rgba(212, 175, 55, 0), rgba(212, 175, 55, .55) 30%,
    rgba(42, 127, 143, .55) 70%, rgba(42, 127, 143, 0));
  pointer-events: none;
}

/* компенсация overflow-x у body — иначе sticky ломается.
   Применяем к html с фолбэком для старых Safari. */
html { overflow-x: clip; }
@supports not (overflow: clip) {
  html { overflow-x: hidden; }
}

/* ---------- Логотип ---------- */
.logo { display: inline-flex; align-items: center; text-decoration: none; flex-shrink: 0; }
.logo-img {
  height: 34px;
  width: auto;
  max-width: 220px;
  object-fit: contain;
  display: block;
  transition: transform .3s;
}
.logo:hover .logo-img { transform: translateY(-2px); }
.dark-mode .logo-img { filter: brightness(1.6); }
.logo-text {
  font-family: 'Cormorant Garamond', serif;
  font-weight: 600;
  font-size: 22px;
  color: var(--accent-sea, #2a7f8f);
  letter-spacing: 1px;
}
.dark-mode .logo-text { color: var(--accent-sand, #c29a5b); }

/* искорка после логотипа */
.logo-spark {
  color: var(--support-gold, #d4af37);
  font-size: 11px;
  line-height: 1;
  opacity: .5;
  animation: spark-breathe 5s ease-in-out infinite;
  user-select: none;
}
@keyframes spark-breathe {
  0%, 100% { opacity: .5; }
  50%      { opacity: .9; }
}

/* ---------- Бейдж 16+ ---------- */
.age-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 2px 10px;
  border: 1px solid rgba(212, 175, 55, .5);
  border-radius: 999px;
  font-family: 'Cinzel', 'Montserrat', sans-serif;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 1px;
  color: var(--support-gold, #d4af37);
  background: rgba(212, 175, 55, .06);
  cursor: help;
  user-select: none;
  transition: border-color .3s, color .3s, background .3s;
  flex-shrink: 0;
}
.age-badge:hover {
  border-color: rgba(212, 175, 55, .9);
  color: #e8c25c;
  background: rgba(212, 175, 55, .12);
}
.dark-mode .age-badge {
  color: var(--accent-sand, #c29a5b);
  border-color: rgba(194, 154, 91, .45);
  background: rgba(194, 154, 91, .07);
}
.dark-mode .age-badge:hover {
  border-color: rgba(194, 154, 91, .9);
  color: #d8b877;
}

/* ---------- Правая часть ---------- */
.nav-right { display: flex; align-items: center; gap: 14px; margin-left: auto; }

/* перегородка между меню и темой */
.hdr-divider {
  width: 1px;
  height: 22px;
  background: linear-gradient(180deg,
    rgba(212, 175, 55, 0), rgba(212, 175, 55, .5), rgba(212, 175, 55, 0));
  flex-shrink: 0;
}

/* ---------- Меню ---------- */
#main-nav { display: flex; align-items: center; gap: 6px; }
#main-nav a {
  padding: 5px 11px;
  border-radius: 999px;
  font-family: 'Montserrat', sans-serif;
  font-size: 13.5px;
  text-decoration: none;
  color: var(--text-main, #2b3238);
  transition: background .25s, color .25s;
}
#main-nav a:hover {
  color: var(--accent-sea, #2a7f8f);
  background: rgba(42, 127, 143, .08);
}
#main-nav a.active {
  color: var(--accent-sea, #2a7f8f);
  background: rgba(42, 127, 143, .1);
}
#main-nav a.support-link {
  color: var(--support-gold, #d4af37);
  border: 1px solid rgba(212, 175, 55, .45);
  margin-left: 4px;
}
#main-nav a.support-link:hover,
#main-nav a.support-link.active {
  color: #fff;
  background: linear-gradient(160deg, rgba(212, 175, 55, .9), rgba(176, 141, 32, .9));
  border-color: transparent;
}

/* ---------- Переключатель темы ---------- */
.theme-toggle {
  position: relative;
  width: 54px;
  height: 26px;
  padding: 0;
  border: 1px solid var(--border-color, #dcd3c0);
  border-radius: 999px;
  background: rgba(255, 255, 255, .6);
  cursor: pointer;
  flex-shrink: 0;
  transition: border-color .3s, box-shadow .3s;
}
.theme-toggle:hover {
  border-color: rgba(212, 175, 55, .6);
  box-shadow: 0 0 8px rgba(212, 175, 55, .25);
}
.theme-track {
  position: absolute;
  inset: 0;
  display: block;
}
.theme-icon {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  display: flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  opacity: .35;
  transition: opacity .3s;
  pointer-events: none;
}
.theme-icon svg { display: block; }
.theme-sun  { left: 8px; }
.theme-moon { right: 8px; }
html:not(.dark-mode) .theme-sun  { opacity: 1; }
html.dark-mode       .theme-moon { opacity: 1; }
.theme-knob {
  position: absolute;
  top: 50%;
  left: 4px;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: linear-gradient(160deg, #f0d488, #d4af37);
  box-shadow: 0 1px 4px rgba(0, 0, 0, .25);
  transform: translateY(-50%);
  transition: left .35s cubic-bezier(.34, 1.4, .5, 1), background .35s;
}
html.dark-mode .theme-knob {
  left: calc(100% - 22px);
  background: linear-gradient(160deg, #5fa8b5, #2a7f8f);
}

/* ---------- Бургер ---------- */
.nav-toggle {
  display: none;
  flex-direction: column;
  justify-content: center;
  gap: 4px;
  width: 34px;
  height: 30px;
  padding: 6px;
  border: none;
  border-radius: 8px;
  background: transparent;
  cursor: pointer;
}
.nav-toggle span {
  display: block;
  height: 2px;
  border-radius: 2px;
  background: var(--text-main, #2b3238);
  transition: transform .3s, opacity .3s;
}
.nav-toggle.open span:nth-child(1) { transform: translateY(6px) rotate(45deg); }
.nav-toggle.open span:nth-child(2) { opacity: 0; }
.nav-toggle.open span:nth-child(3) { transform: translateY(-6px) rotate(-45deg); }

/* ---------- Мобильная версия ---------- */
@media (max-width: 900px) {
  .hdr-divider { display: none; }
  .nav-toggle { display: flex; }
  #main-nav {
    position: absolute;
    top: calc(100% + 8px);
    left: 0;
    right: 0;
    flex-direction: column;
    align-items: stretch;
    gap: 2px;
    padding: 10px;
    border-radius: 14px;
    background: rgba(252, 250, 245, .96);
    -webkit-backdrop-filter: blur(14px);
    backdrop-filter: blur(14px);
    border: 1px solid rgba(212, 175, 55, .25);
    box-shadow: 0 12px 30px rgba(20, 60, 70, .18);
    opacity: 0;
    visibility: hidden;
    transform: translateY(-8px);
    transition: opacity .25s, transform .25s, visibility .25s;
  }
  #main-nav.open {
    opacity: 1;
    visibility: visible;
    transform: translateY(0);
  }
  #main-nav a { padding: 10px 14px; }
  .dark-mode #main-nav {
    background: rgba(13, 28, 40, .96);
    border-color: rgba(194, 154, 91, .22);
  }
}

/* ---------- Уважение к отключённым анимациям ---------- */
@media (prefers-reduced-motion: reduce) {
  .logo-spark { animation: none; }
  * { transition-duration: .01ms !important; }
}
`;
    document.head.appendChild(style);
  }

  var header = document.getElementById('site-header');
  if (!header) return;

  var sunSvg = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#d4a017" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4" fill="#d4a017" stroke="none"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  var moonSvg = '<svg width="14" height="14" viewBox="0 0 24 24" fill="#2a7f8f"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';

  header.innerHTML = `
    <a href="index.html" class="logo">
      <img src="images/decor/logo.png" alt="Альба-Маре" class="logo-img">
    </a>
    <span class="logo-spark" aria-hidden="true">✦</span>
    <span class="age-badge" title="Книга для читателей старше 16 лет">16+</span>
    <div class="nav-right">
      <nav id="main-nav">
        <a href="reader.html">Читалка</a>
        <a href="universe.html">Вселенная</a>
        <a href="index.html#reviews">Отзывы</a>
        <a href="index.html#author">Автор</a>
        <a href="index.html#support" class="support-link">Поддержать</a>
      </nav>
      <span class="hdr-divider" aria-hidden="true"></span>
      <button class="theme-toggle" id="theme-switch" role="switch" aria-checked="false" aria-label="Переключить тему" title="Переключить тему">
        <span class="theme-track">
          <span class="theme-icon theme-sun">${sunSvg}</span>
          <span class="theme-icon theme-moon">${moonSvg}</span>
          <span class="theme-knob"></span>
        </span>
      </button>
      <button class="nav-toggle" id="nav-toggle" aria-label="Меню" aria-expanded="false">
        <span></span><span></span><span></span>
      </button>
    </div>`;

  document.documentElement.lang = 'ru';

  // --- Тема ---
  var themeBtn = document.getElementById('theme-switch');
  if (themeBtn) {
    themeBtn.setAttribute('aria-checked', html.classList.contains('dark-mode') ? 'true' : 'false');
    themeBtn.addEventListener('click', function () {
      var dark = !html.classList.contains('dark-mode');
      applyThemeClass(dark);
      themeBtn.setAttribute('aria-checked', dark ? 'true' : 'false');
      try { localStorage.setItem('alba-mare-theme', dark ? 'dark' : 'light'); } catch (e) {}
    });
  }

  // Тень и сжатие при прокрутке
  function onScroll() {
    header.classList.toggle('scrolled', window.scrollY > 8);
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // Подсветка активного пункта меню (упрощённая и предсказуемая)
  var current = location.pathname.split('/').pop() || 'index.html';
  var currentHash = location.hash.replace('#', '');
  var links = header.querySelectorAll('#main-nav a');
  links.forEach(function (link) {
    var href = link.getAttribute('href') || '';
    var parts = href.split('#');
    var path = parts[0] || current;
    var hash = parts[1] || '';
    var isSamePage = path === current;
    var active = false;
    if (isSamePage) {
      if (hash) active = (hash === currentHash);
      else active = !currentHash; // «главная без якоря» активна только без хэша
    }
    if (active) link.classList.add('active');
  });

  // Фолбэк, если логотип не загрузился
  var logoImg = header.querySelector('.logo-img');
  if (logoImg) {
    logoImg.addEventListener('error', function () {
      var a = logoImg.closest('.logo');
      if (a && !a.querySelector('.logo-text')) {
        var span = document.createElement('span');
        span.className = 'logo-text';
        span.textContent = 'Альба-Маре';
        a.appendChild(span);
      }
      logoImg.style.display = 'none';
    });
  }

  // Бургер-меню
  var navToggle = document.getElementById('nav-toggle');
  var nav = document.getElementById('main-nav');
  if (navToggle && nav) {
    function closeMenu() {
      nav.classList.remove('open');
      navToggle.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
    }

    navToggle.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = nav.classList.toggle('open');
      navToggle.classList.toggle('open', open);
      navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });

    nav.addEventListener('click', function (e) {
      // closest надёжнее, чем tagName === 'A' (ловит клики по вложенным элементам)
      if (e.target.closest('a')) closeMenu();
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) closeMenu();
    });

    document.addEventListener('click', function (e) {
      if (nav.classList.contains('open') &&
          !nav.contains(e.target) &&
          !navToggle.contains(e.target)) {
        closeMenu();
      }
    });
  }
})();
