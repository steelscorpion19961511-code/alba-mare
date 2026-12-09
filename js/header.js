// header.js — общая шапка сайта «Альба-Маре»
// Всё в одном файле: стили встроятся в страницу сами.
// Подключение: <script src="header.js"></script> перед </body> на каждой странице.
// Отдельный header.css больше НЕ нужен — можно удалить и убрать его <link>.

(function () {
  var html = document.documentElement;
  var body = document.body;

  /* ============================================================
     СТИЛИ ШАПКИ (тонкая версия, финальный вариант)
     ============================================================ */
  var CSS = [
    ':root{--hdr-gold:#d4a017;--hdr-gold-soft:rgba(212,160,23,.45);',
    '--hdr-bg:rgba(252,250,245,.85);--hdr-fg:#2b3238}',
    '.dark-mode{--hdr-bg:rgba(11,26,38,.82);--hdr-fg:#e0e0e0}',

    '#site-header{position:sticky;top:0;z-index:1000;display:flex;align-items:center;gap:14px;',
    'padding:8px 5%;background:var(--hdr-bg);',
    '-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);',
    'border-bottom:1px solid rgba(212,160,23,.18);',
    'transition:padding .3s ease,box-shadow .3s ease}',
    '#site-header::after{content:"";position:absolute;left:0;right:0;bottom:-1px;height:2px;',
    'background:linear-gradient(90deg,transparent,var(--hdr-gold) 30%,#2a7f8f 70%,transparent);',
    'opacity:.45;animation:hdr-breathe 7s ease-in-out infinite;pointer-events:none}',
    '@keyframes hdr-breathe{0%,100%{opacity:.3}50%{opacity:.6}}',
    '#site-header.scrolled{padding:5px 5%;box-shadow:0 4px 18px rgba(0,0,0,.12)}',
    '.dark-mode #site-header.scrolled{box-shadow:0 4px 18px rgba(0,0,0,.45)}',

    '.logo{display:inline-flex;align-items:center;text-decoration:none;transition:transform .3s}',
    '.logo:hover{transform:translateY(-1px)}',
    '.logo-img{height:34px;width:auto;max-width:200px;object-fit:contain;display:block}',
    '.dark-mode .logo-img{filter:brightness(1.6)}',
    '.logo-text{font-family:"Cinzel",serif;font-size:20px;color:var(--hdr-gold);letter-spacing:1px;white-space:nowrap}',
    '.logo-spark{color:var(--hdr-gold);font-size:11px;margin-left:2px;line-height:1;',
    'animation:hdr-spark 5s ease-in-out infinite}',
    '@keyframes hdr-spark{0%,100%{opacity:.35}50%{opacity:.9}}',

    '.age-badge{position:relative;display:inline-flex;align-items:center;justify-content:center;',
    'height:24px;padding:0 12px;border:1px solid var(--hdr-gold-soft);border-radius:999px;',
    'font-family:"Montserrat",sans-serif;font-size:11px;font-weight:700;letter-spacing:1.5px;',
    'color:var(--hdr-gold);cursor:help;user-select:none;white-space:nowrap;',
    'transition:box-shadow .3s,color .3s;flex-shrink:0}',
    '.age-badge:hover{box-shadow:0 0 10px rgba(212,160,23,.35);color:#e8c25c}',
    '.dark-mode .age-badge{color:#c29a5b;border-color:rgba(194,154,91,.5)}',

    '.nav-right{display:flex;align-items:center;gap:14px;margin-left:auto}',
    '.hdr-divider{width:1px;height:22px;flex-shrink:0;',
    'background:linear-gradient(180deg,transparent,var(--hdr-gold-soft),transparent)}',

    '#main-nav{display:flex;align-items:center;gap:22px}',
    '#main-nav a{position:relative;color:var(--hdr-fg);text-decoration:none;',
    'font-family:"Montserrat",sans-serif;font-size:13.5px;letter-spacing:.4px;',
    'padding:4px 2px;transition:color .3s;white-space:nowrap}',
    '#main-nav a::after{content:"";position:absolute;left:0;right:0;bottom:0;height:1.5px;',
    'background:var(--hdr-gold);border-radius:1px;transform:scaleX(0);',
    'transform-origin:center;transition:transform .3s ease}',
    '#main-nav a:hover,#main-nav a.active{color:var(--hdr-gold)}',
    '#main-nav a:hover::after,#main-nav a.active::after{transform:scaleX(1)}',
    '#main-nav a.support-link{border:1px solid var(--hdr-gold-soft);border-radius:999px;',
    'padding:5px 16px;color:var(--hdr-gold)}',
    '#main-nav a.support-link::after{display:none}',
    '#main-nav a.support-link:hover{background:rgba(212,160,23,.12);',
    'box-shadow:0 0 10px rgba(212,160,23,.25)}',

    '.theme-toggle{background:none;border:none;padding:4px;cursor:pointer;display:block}',
    '.theme-track{position:relative;display:block;width:42px;height:22px;border-radius:999px;',
    'background:rgba(212,160,23,.15);border:1px solid rgba(212,160,23,.35);',
    'transition:background .3s,border-color .3s}',
    '.theme-icon{position:absolute;top:50%;transform:translate(-50%,-50%);width:14px;height:14px;',
    'display:flex;transition:opacity .3s}',
    '.theme-sun{left:11px;opacity:.9}.theme-moon{left:31px;opacity:.3}',
    '.theme-knob{position:absolute;top:50%;left:2px;width:16px;height:16px;border-radius:50%;',
    'background:linear-gradient(160deg,#d4a017,#b98a12);transform:translateY(-50%);',
    'transition:left .3s ease,background .3s}',
    '.dark-mode .theme-track{background:rgba(42,127,143,.2);border-color:rgba(42,127,143,.45)}',
    '.dark-mode .theme-sun{opacity:.3}.dark-mode .theme-moon{opacity:.9}',
    '.dark-mode .theme-knob{left:22px;background:linear-gradient(160deg,#2a7f8f,#1e606e)}',

    '.nav-toggle{display:none;flex-direction:column;background:none;border:none;padding:6px;',
    'cursor:pointer;color:var(--hdr-gold)}',
    '.nav-toggle span{display:block;width:20px;height:2px;margin:2.5px 0;border-radius:1px;',
    'background:currentColor;transition:transform .3s,opacity .3s}',
    '.nav-toggle.open span:nth-child(1){transform:translateY(4.5px) rotate(45deg)}',
    '.nav-toggle.open span:nth-child(2){opacity:0}',
    '.nav-toggle.open span:nth-child(3){transform:translateY(-4.5px) rotate(-45deg)}',

    '@media(max-width:900px){',
    '.hdr-divider{display:none}',
    '#main-nav{position:absolute;top:100%;left:0;right:0;display:none;',
    'flex-direction:column;align-items:flex-start;gap:4px;padding:10px 5% 16px;',
    'background:rgba(252,250,245,.97);border-bottom:1px solid rgba(212,160,23,.25);',
    'box-shadow:0 10px 24px rgba(0,0,0,.12)}',
    '.dark-mode #main-nav{background:rgba(11,26,38,.97)}',
    '#main-nav.open{display:flex;animation:hdr-drop .25s ease}',
    '@keyframes hdr-drop{from{opacity:0;transform:translateY(-6px)}to{opacity:1;transform:none}}',
    '#main-nav a{padding:8px 2px;width:100%}',
    '#main-nav a.support-link{margin-top:6px;align-self:flex-start;width:auto}',
    '.nav-toggle{display:flex}}',

    '@media(prefers-reduced-motion:reduce){',
    '#site-header::after,.logo-spark{animation:none}',
    '#site-header,.logo,#main-nav a::after,.age-badge{transition:none}}'
  ].join('\n');

  // Встраиваем стили один раз
  if (!document.getElementById('alba-mare-header-css')) {
    var style = document.createElement('style');
    style.id = 'alba-mare-header-css';
    style.textContent = CSS;
    (document.head || html).appendChild(style);
  }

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

  // Тень при прокрутке
  function onScroll() {
    header.classList.toggle('scrolled', window.scrollY > 8);
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // Подсветка активного пункта меню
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

    // Закрытие меню по Esc и клику мимо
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
