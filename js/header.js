 // header.js — общая шапка сайта «Альба-Маре» (вариант 1: липкая шапка, скролл-тень, активные ссылки)
(function () {
  var html = document.documentElement;
  var body = document.body;

  // Мгновенное применение темы — до построения шапки и отрисовки
  function applyThemeClass(dark) {
    html.classList.toggle('dark-mode', dark);
    body.classList.toggle('dark-mode', dark);
  }
  applyThemeClass(localStorage.getItem('alba-mare-theme') === 'dark');

  var header = document.getElementById('site-header');
  if (!header) return;

  var sunSvg = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#d4a017" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4" fill="#d4a017" stroke="none"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  var moonSvg = '<svg width="14" height="14" viewBox="0 0 24 24" fill="#2a7f8f"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';

  header.innerHTML = `
    <a href="index.html" class="logo">
      <img src="images/decor/logo.png" alt="Альба-Маре" class="logo-img">
    </a>
    <span class="age-badge" title="Книга для читателей старше 16 лет">16+</span>
    <div class="nav-right">
      <nav id="main-nav">
        <a href="reader.html">Читалка</a>
        <a href="universe.html">Вселенная</a>
        <a href="index.html#reviews">Отзывы</a>
        <a href="index.html#author">Автор</a>
        <a href="index.html#support" class="support-link">Поддержать</a>
      </nav>
      <button class="theme-toggle" id="theme-switch" onclick="toggleTheme()" role="switch" aria-checked="false" aria-label="Переключить тему" title="Переключить тему">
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

  var btn = document.getElementById('theme-switch');
  if (btn) btn.setAttribute('aria-checked', html.classList.contains('dark-mode') ? 'true' : 'false');

  window.toggleTheme = function () {
    var dark = !html.classList.contains('dark-mode');
    applyThemeClass(dark);
    var b = document.getElementById('theme-switch');
    if (b) b.setAttribute('aria-checked', dark ? 'true' : 'false');
    localStorage.setItem('alba-mare-theme', dark ? 'dark' : 'light');
  };

  // === НОВОЕ: тень и подчёркивание-волна при прокрутке ===
  function onScroll() {
    header.classList.toggle('scrolled', window.scrollY > 8);
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // === НОВОЕ: подсветка активного пункта меню ===
  var current = location.pathname.split('/').pop() || 'index.html';
  var currentHash = location.hash;
  var links = header.querySelectorAll('#main-nav a');
  links.forEach(function (link) {
    var href = link.getAttribute('href') || '';
    var path = href.split('#')[0];
    var hash = href.split('#')[1] || '';
    var active = (path === current && (!hash || hash === currentHash)) ||
                 (path === current && hash && !currentHash && hash === 'reviews');
    if (active) link.classList.add('active');
  });

  // === НОВОЕ: фолбэк, если логотип не загрузился ===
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
    navToggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      navToggle.classList.toggle('open', open);
      navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') {
        nav.classList.remove('open');
        navToggle.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      }
    });

    // === НОВОЕ: закрытие меню по Esc и клику мимо ===
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) {
        nav.classList.remove('open');
        navToggle.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      }
    });
    document.addEventListener('click', function (e) {
      if (nav.classList.contains('open') &&
          !nav.contains(e.target) && !navToggle.contains(e.target)) {
        nav.classList.remove('open');
        navToggle.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      }
    });
  }
})();
