/* ==========================================================
   Альба-Маре — интерфейс мини-приложения ВК (vk-app.js)
   Работает ТОЛЬКО внутри ВК (проверка vk_app_id в URL) и только
   на страницах читалки. Панели сайта скрывает, свои рисует сам.

   Тема: наследует тему сайта при запуске; в ВК есть своя кнопка
   «день/ночь» в компакт-панели — пишет в тот же localStorage,
   что и переключатель на сайте.

   Модалка — полностью самостоятельная. Данные берутся напрямую
   из глобальных переменных читалки (reader.js) и карточек (cards.js),
   при недоступности — из её разметки. Карточки коллекции рисуются
   классами сайта (card-item / card-frame / ...) — стили берутся
   из reader.css.

   Клавиатура (когда модалка закрыта): Escape — открыть меню,
   стрелка вниз или пробел — листать вниз, стрелка вверх — листать вверх.

   Полноэкранный режим: модалка меню разворачивается почти на весь
   экран (~2 см от краёв), шрифты укрупняются (класс .vk-fs на body).
   ========================================================== */

(function () {
    if (location.search.indexOf('vk_app_id=') === -1) return; // снаружи ВК — выходим
    if (!document.getElementById('reader-text')) return;      // не читалка — выходим

    /* ========================================================
       РЕЗЕРВНЫЕ ДАННЫЕ (если глобальные переменные недоступны)
       ======================================================== */
    var VK_FALLBACK = {
        chapters: [],   // [{ n: 1, title: 'Альба-Маре' }, ...]
        books: [{ title: 'Август Фьорд', sub: 'Книга 1' }]
    };

    /* Безопасный доступ к глобальным переменным читалки
       (let/const в глобальной области не видны через window) */
    function safe(fn) { try { return fn(); } catch (e) { return undefined; } }

    /* ========================================================
       СТИЛИ
       ======================================================== */
    var style = document.createElement('style');
    style.textContent = `
        /* --- Скрываем панели сайта только в ВК --- */
        .vk-mode #site-header { display: none !important; }
        .vk-mode .floating-controls { display: none !important; }

        /* --- Прячем все полосы прокрутки внутри приложения ВК --- */
        .vk-mode::-webkit-scrollbar,
        html::-webkit-scrollbar,
        body::-webkit-scrollbar,
        .book-reading::-webkit-scrollbar,
        .book-right::-webkit-scrollbar,
        .book-reading .chapter-content::-webkit-scrollbar {
            width: 0;
            height: 0;
            display: none;
        }
        html, body, .vk-mode, .book-reading, .book-right {
            scrollbar-width: none;
            -ms-overflow-style: none;
        }
        .vk-mode .book-reading { overflow-y: auto; }

        /* ==========================================================
           ФИКСИРОВАННАЯ РАМКА ПРИЛОЖЕНИЯ
           ========================================================== */
        .vk-mode {
            display: flex;
            flex-direction: column;
            height: 100vh;
            height: 100dvh;
            padding-top: 46px;
            overflow: hidden;
            box-sizing: border-box;
        }
        .vk-mode .book-reading {
            flex: 1 1 auto;
            min-height: 0;
            margin: 8px auto 0;
            overflow-y: auto;
        }
        .vk-mode .book-reading .book-right { padding: 26px 44px 40px; }

        /* --- Подвал: выше, чтобы Август не резался по ногам --- */
        .vk-mode .site-footer {
            padding: 28px 8% 26px;
            min-height: 110px;
        }

        /* --- Подвал в ВК: только Август и копирайт по центру --- */
        .vk-mode .footer-author-links,
        .vk-mode .footer-policy-link,
        .vk-mode .footer-sep { display: none !important; }
        .vk-mode .footer-bottom {
            justify-content: center;
            text-align: center;
        }
        .vk-mode .footer-character {
            width: 150px;
            bottom: calc(100% - 70px);
            left: 4%;
        }
        @media (max-width: 760px) {
            .vk-mode .footer-character {
                width: 120px;
                bottom: calc(100% - 58px);
                left: 50%;
                margin-left: -60px;
            }
        }

        /* --- Полноэкранный режим: Август к «сайтовым» размерам --- */
        .vk-fs .footer-character {
            width: 310px;
            bottom: calc(100% - 110px);
            left: 3%;
            margin-left: 0;
        }
        @media (max-width: 760px) {
            .vk-fs .footer-character {
                width: 170px;
                bottom: calc(100% - 68px);
                left: 50%;
                margin-left: -85px;
            }
        }

        /* --- Компакт-панель читалки --- */
        .vk-reader-bar {
            position: fixed;
            top: 0; left: 0; right: 0;
            height: 46px;
            display: none;
            align-items: center;
            gap: 8px;
            padding: 0 10px;
            background: var(--bg-sand);
            border-bottom: 1px solid var(--border-color);
            z-index: 4400;
            box-sizing: border-box;
        }
        .dark-mode .vk-reader-bar {
            background: #0e2130;
            border-bottom-color: #2a3f4d;
        }
        .vk-mode .vk-reader-bar { display: flex; }
        .vk-mode #progress-container { top: 0; z-index: 4401; }

        .vk-bar-menu {
            flex: 0 0 38px;
            width: 38px; height: 38px;
            border: 2px solid var(--support-gold);
            border-radius: 8px;
            background: linear-gradient(160deg, #b8433f, var(--accent-red) 55%, #8f2f2c);
            color: #fff;
            font-size: 19px;
            line-height: 1;
            cursor: pointer;
        }
        .vk-bar-title {
            flex: 1;
            min-width: 0;
            text-align: center;
            font-family: 'Cormorant Garamond', serif;
            font-size: 14px;
            font-weight: 600;
            color: var(--text-main);
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
        }
        .dark-mode .vk-bar-title { color: #b8c6d4; }
        .vk-bar-tools { flex: 0 0 auto; display: flex; gap: 6px; }
        .vk-bar-tools button {
            min-width: 34px; height: 34px;
            padding: 0 5px;
            border: 1px solid var(--border-color);
            border-radius: 6px;
            background: var(--bg-paper);
            color: var(--text-main);
            font-size: 12px;
            font-weight: 700;
            cursor: pointer;
        }
        .vk-bar-tools button.on {
            background: var(--accent-sea);
            border-color: var(--accent-sea);
            color: #fff;
        }
        .dark-mode .vk-bar-tools button {
            background: #1a2f3a;
            border-color: #2a3f4d;
            color: var(--accent-sand);
        }

        /* ==========================================================
           МОДАЛКА ПРИЛОЖЕНИЯ (полностью своя)
           ========================================================== */
        .vk-app-overlay {
            position: fixed;
            inset: 0;
            z-index: 5000;
            background: rgba(11, 26, 38, 0.8);
            backdrop-filter: blur(5px);
            -webkit-backdrop-filter: blur(5px);
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 20px;
            overflow-y: auto;
        }
        .vk-app-modal {
            position: relative;
            box-sizing: border-box;
            width: min(560px, calc(100% - 40px));
            height: min(88vh, 760px);
            background: var(--bg-paper);
            border: 2px solid var(--accent-sand);
            border-radius: 12px;
            box-shadow: 0 20px 60px rgba(0,0,0,.4);
            padding: 24px 22px 18px;
            overflow-y: auto;
            scrollbar-width: none;
            animation: vk-page-turn .6s cubic-bezier(.3, .7, .3, 1);
        }
        .vk-app-modal::-webkit-scrollbar { display: none; }
        @keyframes vk-page-turn {
            0%   { transform: rotateY(-85deg); opacity: .25; }
            60%  { transform: rotateY(6deg);  opacity: 1; }
            100% { transform: rotateY(0deg);  opacity: 1; }
        }
        .dark-mode .vk-app-modal { background: #1a2f3a; border-color: #2a3f4d; }

        .vk-modal-close {
            position: absolute;
            top: 10px; right: 12px; z-index: 3;
            width: 38px; height: 38px; border-radius: 50%;
            background: var(--accent-red); color: #fff;
            border: 2px solid rgba(255,255,255,.85);
            font-size: 17px; font-weight: 700; line-height: 1;
            font-family: 'Montserrat', sans-serif;
            cursor: pointer; box-shadow: 0 4px 14px rgba(0,0,0,.35);
            transition: transform .2s, background .2s;
        }
        .vk-modal-close:hover { transform: scale(1.1); background: #9c3320; }

        .vk-modal-logo {
            display: block;
            height: 76px;
            width: auto;
            max-width: 80%;
            margin: 2px auto 4px;
            object-fit: contain;
            pointer-events: none;
            user-select: none;
            filter: drop-shadow(0 4px 10px rgba(0,0,0,.18));
        }
        .dark-mode .vk-modal-logo { filter: drop-shadow(0 4px 10px rgba(0,0,0,.4)); }
        .vk-modal-caption {
            font-family: 'Cormorant Garamond', serif;
            font-style: italic;
            font-size: 15px;
            color: var(--text-muted);
            text-align: center;
            margin-bottom: 16px;
        }
        .dark-mode .vk-modal-caption { color: #8fa3ae; }

        .vk-page-title {
            font-family: 'Cinzel', serif;
            font-size: 26px;
            color: var(--accent-sea);
            text-align: center;
            margin: 2px 0 4px;
        }
        .dark-mode .vk-page-title { color: var(--accent-sand); }
        .vk-page-sub {
            font-family: 'Cormorant Garamond', serif;
            font-style: italic;
            font-size: 15px;
            color: var(--text-muted);
            text-align: center;
            margin-bottom: 16px;
        }

        .vk-menu-item {
            display: flex;
            align-items: center;
            gap: 12px;
            width: 100%;
            box-sizing: border-box;
            padding: 12px 14px;
            margin-bottom: 8px;
            border: 1px solid var(--border-color);
            border-radius: 8px;
            background: var(--bg-paper);
            font-family: 'Cormorant Garamond', serif;
            font-size: 18px;
            font-weight: 600;
            color: var(--text-main);
            text-decoration: none;
            text-align: left;
            cursor: pointer;
            transition: all .25s;
        }
        .vk-menu-item:hover {
            border-color: var(--accent-sea);
            transform: translateY(-2px);
            box-shadow: 0 4px 12px rgba(0,0,0,.08);
        }
        .vk-menu-item:last-child { margin-bottom: 0; }
        .vk-menu-item .mi-icon { flex: 0 0 26px; font-size: 19px; text-align: center; }
        .dark-mode .vk-menu-item { background: #112233; border-color: #2a3f4d; color: #b8c6d4; }
        .dark-mode .vk-menu-item:hover { border-color: var(--accent-sand); }

        /* ---------- Оглавление (стиль читалки: номер, название,
           галочка прочитанного, звезда контрольной точки) ---------- */
        .vk-toc-list {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 8px 14px;
        }
        .vk-toc-item {
            display: flex;
            align-items: center;
            gap: 10px;
            padding: 9px 12px;
            border: 1px solid var(--border-color);
            border-radius: 6px;
            background: var(--bg-paper);
            font-family: 'Cormorant Garamond', serif;
            font-size: 15px;
            font-weight: 600;
            color: var(--text-main);
            text-align: left;
            cursor: pointer;
            transition: all .25s;
        }
        .vk-toc-item:hover { border-color: var(--accent-sea); }
        .vk-toc-item.vk-current { border-color: var(--accent-sea); box-shadow: 0 0 0 1px var(--accent-sea) inset; }
        .vk-toc-num {
            font-family: 'Cormorant Garamond', serif;
            font-size: 17px;
            color: var(--support-gold);
            min-width: 24px;
            text-align: right;
        }
        .vk-toc-name { flex: 1; min-width: 0; }
        .vk-toc-mark { font-size: 14px; flex: 0 0 auto; }
        .dark-mode .vk-toc-item { background: #112233; border-color: #2a3f4d; color: #b8c6d4; }
        .dark-mode .vk-toc-item:hover { border-color: var(--accent-sand); }
        .dark-mode .vk-toc-item.vk-current { border-color: var(--accent-sand); box-shadow: 0 0 0 1px var(--accent-sand) inset; }

        /* ---------- Коллекция: карточки и вкладки — классами сайта
           (cards-grid / card-item / collection-tabs / tab-btn),
           стили берутся из reader.css, включая рубашку «Альба-Маре»
           у закрытых карт. Здесь только подгонка под ширину модалки. */
        .vk-app-modal .cards-grid { gap: 12px; }
        .vk-app-modal .collection-tabs { margin-bottom: 24px; }

        /* ---------- Книги цикла (как в читалке:
           book-switcher-btn с номером и названием) ---------- */
        .vk-books-list { max-width: 420px; margin: 0 auto; }
        .vk-book-row {
            display: flex;
            align-items: center;
            gap: 14px;
            width: 100%;
            box-sizing: border-box;
            padding: 12px 14px;
            margin-bottom: 10px;
            border: 1px solid var(--border-color);
            border-radius: 8px;
            background: var(--bg-paper);
            cursor: pointer;
            text-align: left;
            transition: all .25s;
        }
        .vk-book-row:hover {
            border-color: var(--accent-sea);
            transform: translateY(-2px);
            box-shadow: 0 4px 12px rgba(0,0,0,.08);
        }
        .vk-book-row.vk-current { border-color: var(--accent-sea); box-shadow: 0 0 0 1px var(--accent-sea) inset; }
        .vk-book-num {
            font-family: 'Cinzel', serif;
            font-size: 20px;
            font-weight: 700;
            color: var(--support-gold);
            min-width: 26px;
            text-align: center;
        }
        .vk-book-name {
            font-family: 'Cinzel', serif;
            font-size: 17px;
            color: var(--accent-sea);
        }
        .dark-mode .vk-book-row { background: #112233; border-color: #2a3f4d; }
        .dark-mode .vk-book-row.vk-current { border-color: var(--accent-sand); box-shadow: 0 0 0 1px var(--accent-sand) inset; }

        /* ---------- Текст «О проекте» / заглушки ---------- */
        .vk-about p {
            font-family: 'Cormorant Garamond', serif;
            font-size: 16px;
            line-height: 1.7;
            color: var(--text-main);
            margin: 0 0 12px;
        }
        .vk-about-lead { font-style: italic; font-size: 18px; color: var(--accent-sea); }
        .dark-mode .vk-about-lead { color: var(--accent-sand); }
        .vk-note {
            font-family: 'Montserrat', sans-serif;
            font-size: 13.5px;
            line-height: 1.6;
            color: var(--text-muted);
        }
        .vk-support-placeholder { padding: 14px 0 6px; text-align: center; }

        /* Нативные кнопки ВК */
        .vk-modal-actions {
            display: flex; gap: 10px;
            margin-top: 14px;
            padding-top: 14px;
            border-top: 1px solid var(--border-color);
        }
        .dark-mode .vk-modal-actions { border-top-color: #2a3f4d; }
        .vk-modal-actions button {
            flex: 1;
            padding: 12px 4px;
            border: 2px solid var(--support-gold);
            border-radius: 8px;
            background: linear-gradient(160deg, #b8433f, var(--accent-red) 55%, #8f2f2c);
            color: #fff;
            font-family: 'Montserrat', sans-serif;
            font-weight: 600; font-size: 13px;
            cursor: pointer;
        }

        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }

        @media (max-width: 640px) {
            .vk-app-modal { padding: 18px 14px 14px; height: calc(100dvh - 32px); }
            .vk-toc-list { grid-template-columns: 1fr; }
            .vk-app-modal .cards-grid { grid-template-columns: repeat(auto-fill, minmax(110px, 1fr)); gap: 10px; }
            .vk-app-modal .card-image { min-height: 120px; }
            .vk-modal-logo { height: 60px; }
        }

        /* ==========================================================
           ПОЛНОЭКРАННЫЙ РЕЖИМ: модалка почти во весь экран
           (~2 см от краёв ≈ 75px) и укрупнённые шрифты
           ========================================================== */
        .vk-fs .vk-app-overlay { padding: 75px; }
        .vk-fs .vk-app-modal {
            width: 100%;
            max-width: none;
            height: calc(100dvh - 150px);
            max-height: none;
            padding: 40px 48px 28px;
        }

        /* заголовки и подписи */
        .vk-fs .vk-page-title { font-size: 36px; margin-bottom: 8px; }
        .vk-fs .vk-page-sub   { font-size: 19px; margin-bottom: 24px; }

        /* меню */
        .vk-fs .vk-menu-item {
            font-size: 24px;
            padding: 16px 20px;
            gap: 16px;
            max-width: 760px;
            margin-left: auto;
            margin-right: auto;
        }
        .vk-fs .vk-menu-item .mi-icon { font-size: 26px; }

        /* оглавление */
        .vk-fs .vk-toc-list { gap: 12px 20px; }
        .vk-fs .vk-toc-item { font-size: 20px; padding: 12px 16px; }
        .vk-fs .vk-toc-num  { font-size: 22px; min-width: 34px; }
        .vk-fs .vk-toc-mark { font-size: 18px; }

        /* коллекция: вкладки и карточки */
        .vk-fs .vk-app-modal .collection-tabs { margin-bottom: 32px; }
        .vk-fs .tab-btn { font-size: 20px; padding: 12px 26px; }
        .vk-fs .vk-app-modal .cards-grid { grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 18px; }
        .vk-fs .card-name  { font-size: 22px; }
        .vk-fs .card-role  { font-size: 12px; }
        .vk-fs .card-quote { font-size: 16px; line-height: 1.5; }

        /* книги цикла */
        .vk-fs .vk-books-list { max-width: 560px; }
        .vk-fs .vk-book-row  { padding: 16px 20px; }
        .vk-fs .vk-book-num  { font-size: 26px; }
        .vk-fs .vk-book-name { font-size: 22px; }

        /* «О проекте» и заметки */
        .vk-fs .vk-about { max-width: 900px; margin: 0 auto; }
        .vk-fs .vk-about p { font-size: 21px; line-height: 1.75; margin-bottom: 18px; }
        .vk-fs .vk-about-lead { font-size: 24px; }
        .vk-fs .vk-note { font-size: 16px; }
        .vk-fs .vk-modal-caption { font-size: 19px; margin-bottom: 22px; }

        /* кнопки избранное/поделиться — чуть крупнее */
        .vk-fs .vk-modal-actions { padding-top: 18px; margin-top: 20px; }
        .vk-fs .vk-modal-actions button { font-size: 15px; padding: 14px 6px; }

        /* крестик — подальше от края, чтобы не путался с системными элементами */
        .vk-fs .vk-modal-close { top: 18px; right: 18px; }

        /* на узких экранах в fullscreen отступы скромнее, чтобы модалка
           не превращалась в узкую полоску между двумя сантиметрами воздуха */
        @media (max-width: 640px) {
            .vk-fs .vk-app-overlay { padding: 20px; }
            .vk-fs .vk-app-modal { height: calc(100dvh - 40px); padding: 20px 16px 16px; }
        }
    `;
    document.head.appendChild(style);

    /* ========================================================
       ДАННЫЕ ЧИТАЛКИ — напрямую из её глобальных переменных
       ======================================================== */

    // Оглавление: bookChapters + readChapters + контрольная точка
    function getChapters() {
        var list = safe(function () { return bookChapters; });
        if (Array.isArray(list) && list.length) return list;
        // Резерв: уже отрисованный DOM читалки
        var out = [];
        document.querySelectorAll('#toc-list .toc-item').forEach(function (el, i) {
            var num = el.querySelector('.toc-number');
            var title = el.querySelector('.toc-title');
            out.push({
                title: title ? title.textContent.trim() : ('Глава ' + (i + 1)),
                el: el
            });
        });
        return out.length ? out : VK_FALLBACK.chapters.slice();
    }

    function chapterMeta(i) {
        var read = safe(function () { return readChapters; });
        var checkpoint = safe(function () {
            var s = localStorage.getItem(BOOKS[currentBook].progressKey);
            return (s !== null && parseInt(s) > 0) ? parseInt(s) : -1;
        });
        return {
            isRead: read ? read.has(i) : false,
            isCheckpoint: checkpoint === i
        };
    }

    // Конфигурация коллекции — как в renderCards читалки.
    // Данные берём напрямую через safe(): let/const верхнего уровня
    // не видны как window.*, но видны в области видимости файла,
    // подключённого глобально (без модулей).
    var COLL = [
        { key: 'artifacts',  title: 'Артефакты', roleRu: 'Артефакт', emptyRu: 'Продолжайте читать, чтобы найти этот артефакт.',
          data: function () { return safe(function () { return artifactsData; }); },
          set:  function () { return safe(function () { return foundArtifacts; }); } },
        { key: 'characters', title: 'Персонажи', roleRu: '', emptyRu: 'Продолжайте читать, чтобы встретить этого персонажа.',
          data: function () { return safe(function () { return charactersData; }); },
          set:  function () { return safe(function () { return unlockedCharacters; }); } },
        { key: 'cities',     title: 'Города',    roleRu: '', emptyRu: 'Продолжайте читать, чтобы открыть этот город.',
          data: function () { return safe(function () { return citiesData; }); },
          set:  function () { return safe(function () { return unlockedCities; }); } },
        { key: 'places',     title: 'Места',     roleRu: '', emptyRu: 'Продолжайте читать, чтобы открыть это место.',
          data: function () { return safe(function () { return placesData; }); },
          set:  function () { return safe(function () { return unlockedPlaces; }); } }
    ];

    function collectionConfig() {
        var out = [];
        COLL.forEach(function (c) {
            var data = c.data();
            if (data && Object.keys(data).length) {
                out.push({ key: c.key, title: c.title, data: data, set: c.set(), roleRu: c.roleRu, emptyRu: c.emptyRu });
            }
        });
        return out;
    }

    // Книги цикла: BOOKS + currentBook из читалки
    function getBooks() {
        var b = safe(function () { return BOOKS; });
        if (b && b[1]) {
            var out = [];
            [1, 2, 3].forEach(function (n) {
                if (b[n]) out.push({ n: n, title: b[n].titleRu, sub: 'Книга ' + n, current: safe(function () { return currentBook; }) === n });
            });
            return out;
        }
        return VK_FALLBACK.books.slice();
    }

    function currentChapterIndex() {
        return safe(function () { return currentChapter; }) || 0;
    }

    /* ========================================================
       ТЕМА: день/ночь
       Тот же localStorage-ключ, что и на сайте, — pre-render
       скрипт читалки подхватит выбор при следующем запуске.
       ======================================================== */
    function isDark() {
        return document.body.classList.contains('dark-mode') ||
               document.documentElement.classList.contains('dark-mode');
    }
    function applyTheme(dark) {
        document.body.classList.toggle('dark-mode', dark);
        document.documentElement.classList.toggle('dark-mode', dark);
        try { localStorage.setItem('alba-mare-theme', dark ? 'dark' : 'light'); } catch (e) {}
        var b = document.getElementById('vk-theme-btn');
        if (b) b.textContent = dark ? '☀️' : '🌙';
    }
    function toggleTheme() { applyTheme(!isDark()); }
    function refreshThemeIcon() {
        var b = document.getElementById('vk-theme-btn');
        if (b) b.textContent = isDark() ? '☀️' : '🌙';
    }

    /* ========================================================
       КОМПАКТ-ПАНЕЛЬ: ☰ · «Книга N · Глава M/K» · шрифты · тема · ⛶
       ======================================================== */
    var bar = document.createElement('div');
    bar.className = 'vk-reader-bar';
    bar.innerHTML =
        '<button class="vk-bar-menu" type="button" title="Меню (Esc)">☰</button>' +
        '<span class="vk-bar-title">Альба-Маре</span>' +
        '<span class="vk-bar-tools">' +
            '<button type="button" data-vkact="fontminus">A−</button>' +
            '<button type="button" data-vkact="fontplus">A+</button>' +
            '<button type="button" data-vkact="bold" id="vk-bold-btn">B</button>' +
            '<button type="button" data-vkact="theme" id="vk-theme-btn" title="День/ночь">🌙</button>' +
            '<button type="button" data-vkact="fullscreen" id="vk-fs-btn" title="Полный экран">⛶</button>' +
        '</span>';
    document.body.appendChild(bar);
    refreshThemeIcon();

    var readerScroller = document.querySelector('.book-reading');

    window.updateProgressBar = function () {
        var pbar = document.getElementById('progress-bar');
        if (!pbar || !readerScroller) return;
        var max = readerScroller.scrollHeight - readerScroller.clientHeight;
        pbar.style.width = (max > 0)
            ? ((readerScroller.scrollTop / max) * 100) + '%'
            : '100%';
    };
    if (readerScroller) {
        readerScroller.addEventListener('scroll', window.updateProgressBar, { passive: true });
    }

    function updateBarTitle() {
        var bookEl = document.getElementById('book-progress-top');
        var chapEl = document.getElementById('chapter-progress-top');
        var book = bookEl ? bookEl.textContent.trim() : '';
        var chap = chapEl ? chapEl.textContent.trim() : '';
        var t = [book, chap].filter(Boolean).join(' · ');
        bar.querySelector('.vk-bar-title').textContent = t || 'Альба-Маре';

        var boldBtn = document.getElementById('vk-bold-btn');
        var reader = document.getElementById('reader-text');
        if (boldBtn && reader) {
            boldBtn.classList.toggle('on', reader.style.fontWeight === '700');
        }
    }
    updateBarTitle();

    new MutationObserver(function () {
        updateBarTitle();
        if (readerScroller) readerScroller.scrollTop = 0;
        if (window.updateProgressBar) window.updateProgressBar();
    }).observe(document.getElementById('reader-text'), { childList: true });

    /* --- Полноэкранный режим --- */
    document.addEventListener('fullscreenchange', function () {
        var fsBtn = document.getElementById('vk-fs-btn');
        var isFs = !!document.fullscreenElement;
        document.body.classList.toggle('vk-fs', isFs);
        if (fsBtn) fsBtn.textContent = isFs ? '⤢' : '⛶';
    });

    function toggleFullscreen() {
        try {
            if (!document.fullscreenElement) {
                document.documentElement.requestFullscreen().catch(function () { showFsToast(); });
            } else {
                document.exitFullscreen();
            }
        } catch (e) { showFsToast(); }
    }
    function showFsToast() {
        var t = document.createElement('div');
        t.style.cssText = 'position:fixed;bottom:30px;left:50%;transform:translateX(-50%);background:var(--bg-paper);border:2px solid var(--accent-sea);padding:12px 20px;border-radius:8px;z-index:6000;font-family:Montserrat,sans-serif;font-size:14px;';
        t.textContent = 'Полный экран недоступен в этом клиенте';
        document.body.appendChild(t);
        setTimeout(function () { t.remove(); }, 2500);
    }

    bar.addEventListener('click', function (e) {
        if (e.target.closest('.vk-bar-menu')) { openAppModal(); return; }

        var btn = e.target.closest('[data-vkact]');
        if (!btn) return;
        var act = btn.dataset.vkact;
        if (act === 'fontminus' && window.changeFontSize) changeFontSize(-2);
        if (act === 'fontplus'  && window.changeFontSize) changeFontSize(2);
        if (act === 'bold'      && window.toggleFontWeight) { toggleFontWeight(); updateBarTitle(); }
        if (act === 'theme')    toggleTheme();
        if (act === 'fullscreen') toggleFullscreen();
    });

    /* ========================================================
       КЛАВИАТУРА (когда модалка закрыта):
       Escape — открыть меню, ↓ / пробел — вниз, ↑ — вверх.
       Пробел перехватываем, чтобы страница не дёргалась двойным
       скроллом; на кнопках и полях клавиши не отбираем.
       При открытой модалке Escape обрабатывает её собственный
       слушатель (escHandler), стрелки — не мешают.
       ======================================================== */
    function otherOverlayOpen() {
        return Array.prototype.some.call(
            document.querySelectorAll('[class*="overlay"], [class*="modal"]'),
            function (el) {
                return el !== modal && !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length);
            }
        );
    }

    document.addEventListener('keydown', function (ev) {
        if (modal) return; // своей жизнью живёт escHandler модалки

        var t = ev.target;
        if (t && t.closest && t.closest('button, input, textarea, select, a')) return;

        if (ev.key === 'Escape') {
            if (otherOverlayOpen()) return; // открыта чужая модалка — не перебиваем
            ev.preventDefault();
            openAppModal();
            return;
        }

        if (!readerScroller) return;
        var step = Math.round(readerScroller.clientHeight * 0.85);

        if (ev.key === 'ArrowDown' || ev.key === ' ' || ev.code === 'Space') {
            ev.preventDefault();
            readerScroller.scrollBy({ top: step, behavior: 'smooth' });
        } else if (ev.key === 'ArrowUp') {
            ev.preventDefault();
            readerScroller.scrollBy({ top: -step, behavior: 'smooth' });
        }
    });

    /* ========================================================
       ДЕЙСТВИЯ
       ======================================================== */

    // Открыть главу: ставим currentChapter и рендерим читалкой
    function openChapter(index, el) {
        closeAppModal();
        setTimeout(function () {
            var ok = safe(function () { currentChapter = index; renderChapter(); return true; });
            if (!ok && el) el.click();
        }, 50);
    }

    // Переключить книгу — как в читалке (switchBook)
    function openBook(n) {
        closeAppModal();
        setTimeout(function () {
            var ok = safe(function () { switchBook(n); return true; });
            if (!ok) {
                var el = document.querySelector('#books-page .book-switcher-btn[data-book="' + n + '"]');
                if (el) el.click();
            }
        }, 50);
    }

    /* «Написать автору»: наша модалка уходит под модалку контактов,
       после закрытия той меню возвращается. */
    function openContactUnderMenu() {
        if (!modal) return;
        var ours = modal;
        ours.style.zIndex = 4450;

        function visibleOverlays() {
            return Array.prototype.filter.call(
                document.querySelectorAll('[class*="overlay"], [class*="modal"]'),
                function (el) {
                    if (el === ours) return false;
                    return !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length);
                }
            );
        }
        var before = visibleOverlays();

        if (window.openContactModal) window.openContactModal();

        var t = setInterval(function () {
            var now = visibleOverlays();
            var contactStillOpen = now.some(function (el) {
                return before.indexOf(el) === -1;
            });
            if (!contactStillOpen) {
                clearInterval(t);
                if (ours.isConnected) ours.style.zIndex = '';
            }
        }, 250);
    }

    function esc(s) {
        return String(s == null ? '' : s)
            .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }

    /* ========================================================
       СБОРКА СТРАНИЦ МОДАЛКИ
       ======================================================== */

    function buildToc() {
        var chapters = getChapters();
        var cur = currentChapterIndex();
        var rows = chapters.map(function (ch, i) {
            var m = chapterMeta(i);
            var raw = ch.title || ('Глава ' + (i + 1));
            var clean = raw.replace(/^(Глава|Chapter)\s*\d+\.?\s*/i, '');
            var cls = 'vk-toc-item' + (i === cur ? ' vk-current' : '');
            var marks =
                (m.isCheckpoint ? '<span class="vk-toc-mark">⭐</span>' : '') +
                (m.isRead ? '<span class="vk-toc-mark">✔️</span>' : '');
            return '<button type="button" class="' + cls + '" data-ch="' + i + '">' +
                       '<span class="vk-toc-num">' + (i + 1) + '.</span>' +
                       '<span class="vk-toc-name">' + esc(clean) + '</span>' +
                       marks +
                   '</button>';
        }).join('');
        return '<h3 class="vk-page-title">Оглавление</h3>' +
               '<div class="vk-page-sub">Выберите главу для чтения</div>' +
               '<div class="vk-toc-list">' + (rows || '<p class="vk-note">Оглавление пока недоступно.</p>') + '</div>';
    }

    /* Карточка коллекции — той же разметкой, что на сайте:
       locked-вариант стилизует reader.css (рубашка «Альба-Маре»). */
    function cardHtml(id, d, isOpen, cfg) {
        var name = d.nameRu !== undefined ? d.nameRu : d.titleRu;
        var role = d.roleRu !== undefined ? d.roleRu : cfg.roleRu;
        var desc = d.quoteRu !== undefined ? d.quoteRu : d.descRu;
        return '<div class="card-item ' + (isOpen ? 'unlocked' : 'locked') + '">' +
                   '<div class="card-frame">' +
                       '<div class="card-image"' +
                           (isOpen && d.image ? ' style="background-image:url(\'' + esc(d.image) + '\')"' : '') +
                       '></div>' +
                       '<div class="card-caption">' +
                           '<div class="card-name">' + esc(isOpen ? name : '???') + '</div>' +
                           '<span class="card-role">' + esc(isOpen ? (role || '') : 'Неизвестно') + '</span>' +
                           '<div class="card-quote">' + esc(isOpen ? (desc || '') : cfg.emptyRu) + '</div>' +
                       '</div>' +
                   '</div>' +
               '</div>';
    }

    function buildCardsFor(c) {
        var html = '';
        for (var id in c.data) {
            html += cardHtml(id, c.data[id], c.set ? c.set.has(id) : false, c);
        }
        return '<div class="cards-grid">' + (html || '<p class="vk-note">Коллекция пока пуста — читайте главы, чтобы находить сокровища.</p>') + '</div>';
    }

    function buildCollection() {
        var cfg = collectionConfig();
        if (!cfg.length) {
            // Резерв: DOM читалки, если глобальные данные недоступны
            var flat = [];
            document.querySelectorAll('#collection-page .cards-grid > *').forEach(function (el) {
                var name = el.querySelector('.card-name');
                var img = el.querySelector('.card-image');
                flat.push({
                    name: name ? name.textContent.trim() : '',
                    img: img ? (img.style.backgroundImage || '').replace(/url\(["']?/, '').replace(/["']?\)$/, '') : ''
                });
            });
            if (!flat.length) {
                return '<p class="vk-note">Коллекция пока пуста — читайте главы, чтобы находить сокровища.</p>';
            }
            return '<div class="cards-grid">' + flat.map(function (c) {
                return '<div class="card-item ' + (c.img ? 'unlocked' : 'locked') + '">' +
                           '<div class="card-frame">' +
                               '<div class="card-image"' +
                               (c.img ? ' style="background-image:url(\'' + esc(c.img) + '\')"' : '') +
                               '></div>' +
                               '<div class="card-caption"><div class="card-name">' + esc(c.name || '???') + '</div></div>' +
                           '</div>' +
                       '</div>';
            }).join('') + '</div>';
        }

        // Вкладки — классами сайта (collection-tabs / tab-btn / tab-content)
        var tabs = cfg.map(function (c, i) {
            return '<button type="button" class="tab-btn' + (i === 0 ? ' active' : '') + '" data-vktab="' + c.key + '">' + esc(c.title) + '</button>';
        }).join('');
        var contents = cfg.map(function (c, i) {
            return '<div class="tab-content' + (i === 0 ? ' active' : '') + '" data-tabcontent="' + c.key + '">' +
                       buildCardsFor(c) + '</div>';
        }).join('');
        return '<h3 class="vk-page-title">Коллекция</h3>' +
               '<div class="vk-page-sub">Всё, что вы нашли и встретили в этом мире</div>' +
               '<div class="collection-tabs">' + tabs + '</div>' +
               contents;
    }

    function buildBooks() {
        var books = getBooks();
        var rows = books.map(function (b) {
            return '<button type="button" class="vk-book-row' + (b.current ? ' vk-current' : '') + '" data-book="' + b.n + '">' +
                       '<span class="vk-book-num">' + b.n + '</span>' +
                       '<span><span class="vk-book-name">' + esc(b.title) + '</span>' +
                       (b.sub ? '<br><span class="vk-book-sub" style="font-family:\'Cormorant Garamond\',serif;font-style:italic;font-size:14px;color:var(--text-muted);">' + esc(b.sub) + '</span>' : '') +
                       '</span>' +
                   '</button>';
        }).join('');
        return '<h3 class="vk-page-title">Книги цикла</h3>' +
               '<div class="vk-page-sub">Свет, рождённый морем</div>' +
               '<div class="vk-books-list">' + (rows || '<p class="vk-note">Список книг пока недоступен.</p>') + '</div>';
    }

    function pageAbout() {
        return '<h3 class="vk-page-title">О проекте</h3>' +
               '<div class="vk-page-sub">Свет, рождённый морем</div>' +
               '<div class="vk-about">' +
                   '<p class="vk-about-lead">«Альба-Маре» — в переводе с латыни «белое море». Так называется час рассвета над водой: когда ночь уже отпустила берег, а день ещё не наступил. Между этими двумя светами и живёт вся история цикла.</p>' +
                   '<p>Внутри — «Свет, рождённый морем»: повествование о пути Августа, мальчика с гитарой, который потерял всё, что его формировало, и отправился вдоль северного берега. По дороге — странники и барды, моряки и северные охотники, города и шторма, люди, которых раньше считал врагами, а теперь учится слушать. Это история о музыке, которая сильнее ненависти, и о тишине, в которой слышно самое главное. О том, что дом — это не стены, а те, кто ждёт. И о голосе, который оказывается сильнее любого оружия.</p>' +
                   '<p>Книги читаются бесплатно, без регистрации, подписок и рекламы. Просто откройте — с телефона, планшета или компьютера. Прочитанные главы оживляют коллекцию: в тексте спрятаны артефакты, персонажи, города и места — некоторые открываются только самым внимательным читателям. Проект написан и собран автором вручную, от текста до последней строчки кода — по одной ноте.</p>' +
                   '<p>Если история отозвалась — скажите об этом: напишите автору, поделитесь книгой с тем, кому она может пригодиться, или поддержите проект. Именно так продолжения и рождаются.</p>' +
               '</div>';
    }

    function pageSupport() {
        return '<h3 class="vk-page-title">Поддержать проект</h3>' +
               '<div class="vk-page-sub">Свет, рождённый морем</div>' +
               '<div class="vk-support-placeholder">' +
                   '<p class="vk-note">Раздел в работе: сюда встанут донаты ВКонтакте, когда я их подключу.</p>' +
               '</div>';
    }

    function pageMenu() {
        return '<button type="button" class="vk-menu-item" data-page="toc">' +
                   '<span class="mi-icon">📖</span><span>Оглавление книги</span></button>' +
               '<button type="button" class="vk-menu-item" data-page="collection">' +
                   '<span class="mi-icon">🏆</span><span>Коллекция</span></button>' +
               '<button type="button" class="vk-menu-item" data-page="books">' +
                   '<span class="mi-icon">📚</span><span>Все книги цикла</span></button>' +
               '<button type="button" class="vk-menu-item" data-action="contact">' +
                   '<span class="mi-icon">✉️</span><span>Написать автору</span></button>' +
               '<button type="button" class="vk-menu-item" data-page="about">' +
                   '<span class="mi-icon">🌐</span><span>О проекте</span></button>' +
               '<button type="button" class="vk-menu-item" data-page="support">' +
                   '<span class="mi-icon">💳</span><span>Поддержать проект</span></button>';
    }

    /* ========================================================
       МОДАЛКА ПРИЛОЖЕНИЯ
       ======================================================== */
    var modal = null;
    var currentPage = 'menu';
    var escHandler = null;

    function renderPage(name) {
        if (!modal) return;
        currentPage = name;

        var body = modal.querySelector('.vk-app-body');
        var head = modal.querySelector('.vk-app-head');

        if (name === 'menu') {
            head.innerHTML =
                '<img class="vk-modal-logo" src="images/decor/logo.png" alt="Альба-Маре">' +
                '<div class="vk-modal-caption">Свет, рождённый морем</div>';
            body.innerHTML = pageMenu();
        } else {
            head.innerHTML = '';
            if (name === 'toc')        body.innerHTML = buildToc();
            if (name === 'collection') body.innerHTML = buildCollection();
            if (name === 'books')      body.innerHTML = buildBooks();
            if (name === 'about')      body.innerHTML = pageAbout();
            if (name === 'support')    body.innerHTML = pageSupport();
        }
        modal.querySelector('.vk-app-modal').scrollTop = 0;
    }

    /* Крестик и Escape: из любого раздела — в меню,
       из меню — закрыть модалку */
    function crossAction() {
        if (currentPage === 'menu') {
            closeAppModal();
        } else {
            renderPage('menu');
        }
    }

    function openAppModal(page) {
        if (modal) return;

        modal = document.createElement('div');
        modal.className = 'vk-app-overlay';
        modal.innerHTML =
            '<div class="vk-app-modal">' +
                '<button class="vk-modal-close" type="button" title="Закрыть">✕</button>' +
                '<div class="vk-app-head"></div>' +
                '<div class="vk-app-body"></div>' +
                '<div class="vk-modal-actions">' +
                    '<button type="button" data-vkbtn="fav">☆ В избранное</button>' +
                    '<button type="button" data-vkbtn="share">↗ Поделиться</button>' +
                '</div>' +
            '</div>';
        document.body.appendChild(modal);
        document.body.style.overflow = 'hidden';

        renderPage(page || 'menu');

        modal.addEventListener('click', function (e) {
            var pg = e.target.closest('[data-page]');
            if (pg) { renderPage(pg.dataset.page); return; }

            // Вкладки коллекции (классы сайта)
            var tab = e.target.closest('[data-vktab]');
            if (tab) {
                modal.querySelectorAll('.tab-btn').forEach(function (b) {
                    b.classList.toggle('active', b === tab);
                });
                modal.querySelectorAll('.tab-content').forEach(function (c) {
                    c.classList.toggle('active', c.dataset.tabcontent === tab.dataset.vktab);
                });
                return;
            }

            var act = e.target.closest('[data-action]');
            if (act) {
                if (act.dataset.action === 'contact') { openContactUnderMenu(); return; }
                closeAppModal();
                return;
            }

            var ch = e.target.closest('[data-ch]');
            if (ch) {
                var idx = parseInt(ch.dataset.ch, 10);
                var list = safe(function () { return bookChapters; });
                var el = document.querySelectorAll('#toc-list .toc-item')[idx];
                openChapter(idx, (!list || !list.length) ? el : null);
                return;
            }

            var bk = e.target.closest('[data-book]');
            if (bk) { openBook(parseInt(bk.dataset.book, 10)); return; }

            var btn = e.target.closest('[data-vkbtn]');
            if (btn && window.vkBridge) {
                if (btn.dataset.vkbtn === 'fav')   vkBridge.send('VKWebAppAddToFavorites');
                if (btn.dataset.vkbtn === 'share') vkBridge.send('VKWebAppShare', { link: 'https://alba-mare.ru/reader.html' });
                closeAppModal();
                return;
            }

            if (e.target === modal || e.target.closest('.vk-modal-close')) crossAction();
        });

        /* Escape: один слушатель на открытие модалки, снимается при закрытии —
           иначе каждый повторный запуск меню добавлял бы ещё один */
        if (escHandler) document.removeEventListener('keydown', escHandler);
        escHandler = function (ev) {
            if (ev.key === 'Escape') crossAction();
        };
        document.addEventListener('keydown', escHandler);
    }

    function closeAppModal() {
        if (!modal) return;
        modal.remove();
        modal = null;
        currentPage = 'menu';
        document.body.style.overflow = '';
        if (escHandler) {
            document.removeEventListener('keydown', escHandler);
            escHandler = null;
        }
    }

    /* ========================================================
       АВТОПОКАЗ МЕНЮ ПРИ КАЖДОМ ЗАПУСКЕ ПРИЛОЖЕНИЯ
       ======================================================== */
    openAppModal();
})();
