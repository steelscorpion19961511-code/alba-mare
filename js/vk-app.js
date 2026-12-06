/* ==========================================================
   Альба-Маре — интерфейс мини-приложения ВК (vk-app.js)
   Работает ТОЛЬКО внутри ВК (проверка vk_app_id в URL) и только
   на страницах читалки. Панели сайта скрывает, свои рисует сам.
   ========================================================== */

(function () {
    if (location.search.indexOf('vk_app_id=') === -1) return; // снаружи ВК — выходим
    if (!document.getElementById('reader-text')) return;      // не читалка — выходим

    /* ========================================================
       АННОТАЦИЯ: правьте текст здесь, в одном месте
       ======================================================== */
    var ANNOTATION = {
        title: 'Альба-Маре',
        subtitle: 'Интерактивная книга',
        text: 'Цикл «Свет, рождённый морем».'
    };

    /* ========================================================
       СТИЛИ
       ======================================================== */
    var style = document.createElement('style');
    style.textContent = `
        /* --- Скрываем панели сайта только в ВК --- */
        .vk-mode #site-header { display: none !important; }
        .vk-mode .floating-controls { display: none !important; }

        /* --- Прячем все полосы прокрутки внутри приложения ВК.
             Листается колесом и свайпом, ползунок не нужен:
             позицию показывает тонкая линия прогресса сверху. --- */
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
            scrollbar-width: none;      /* Firefox */
            -ms-overflow-style: none;   /* старые Edge/IE */
        }
        .vk-mode .book-reading { overflow-y: auto; }

        /* ==========================================================
           ФИКСИРОВАННАЯ РАМКА ПРИЛОЖЕНИЯ
           Страница = ровно высота окна ВК, без прокрутки самой
           страницы. Листается только текст главы внутри области.
           Подвал с Августом всегда виден внизу.
           ========================================================== */
        .vk-mode {
            display: flex;
            flex-direction: column;
            height: 100vh;
            height: 100dvh;         /* мобильные браузеры: без «уехавшего» адресника */
            padding-top: 46px;      /* под компакт-панель */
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
        .vk-mode .site-footer { padding: 14px 8% 10px; }

        /* --- Подвал в ВК: только Август и копирайт по центру --- */
        .vk-mode .footer-author-links,
        .vk-mode .footer-policy-link,
        .vk-mode .footer-sep { display: none !important; }
        .vk-mode .footer-bottom {
            justify-content: center;
            text-align: center;
        }

        /* --- Август в подвале: компактнее внутри ВК --- */
        .vk-mode .footer-character {
            width: 150px;
            bottom: calc(100% - 60px);
            left: 4%;
        }
        /* В мобильном ВК — ещё меньше, чтобы не закрывал текст и кнопки */
        @media (max-width: 760px) {
            .vk-mode .footer-character {
                width: 120px;
                bottom: calc(100% - 48px);
                left: 50%;
                margin-left: -60px;
            }
        }

        /* --- Полноэкранный режим: Август возвращается
           к «сайтовым» размерам (класс vk-fs вешает JS) --- */
        .vk-fs .footer-character {
            width: 310px;
            bottom: calc(100% - 100px);
            left: 3%;
            margin-left: 0;
        }
        @media (max-width: 760px) {
            .vk-fs .footer-character {
                width: 170px;
                bottom: calc(100% - 58px);
                left: 50%;
                margin-left: -85px;
            }
        }

        /* --- Компакт-панель читалки ---
           z-index 4400: ВЫШЕ книжного оверлея разделов (4200),
           чтобы ☰ оставался доступным при открытом оглавлении,
           коллекции и книгах. Ниже модалки меню (5000). --- */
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
           МОДАЛКА-КНИГА ПО ЦЕНТРУ ЭКРАНА
           Фиксированная высота — модалка не «скачет» при
           переключении вкладок: контент листается внутри.
           ========================================================== */
        .vk-menu-overlay {
            position: fixed;
            inset: 0;
            background: rgba(11, 26, 38, .6);
            backdrop-filter: blur(3px);
            z-index: 5000;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 16px;
            overflow-y: auto;
            -webkit-overflow-scrolling: touch;
        }
        .vk-book {
            position: relative;
            display: flex;
            width: min(960px, 100%);
            height: min(88vh, 720px);
            margin: auto;
            background: var(--bg-paper);
            border: 1px solid var(--border-color);
            border-radius: 10px;
            box-shadow: 0 24px 60px rgba(10, 30, 40, 0.35);
            animation: vk-book-in .25s ease-out;
            overflow: hidden;
            box-sizing: border-box;
        }
        @keyframes vk-book-in {
            from { opacity: 0; transform: scale(.96); }
            to   { opacity: 1; transform: scale(1); }
        }

        /* Левая страница: обложка + аннотация */
        .vk-book-left {
            flex: 0 0 38%;
            display: flex;
            flex-direction: column;
            justify-content: center;
            padding: 30px 26px;
            background: linear-gradient(160deg, #0f2b38 0%, #16404f 60%, #1a4d5e 100%);
            color: #f4ead2;
            box-sizing: border-box;
        }
        .vk-book-left img {
            display: block;
            width: 150px;
            max-height: 34vh;
            object-fit: contain;
            margin: 0 auto 16px;
            pointer-events: none;
            user-select: none;
            image-rendering: -webkit-optimize-contrast;
            filter: drop-shadow(0 6px 12px rgba(0,0,0,.25));
        }
        .vk-book-left h3 {
            font-family: 'Cinzel', serif;
            font-size: 24px;
            line-height: 1.3;
            margin: 0 0 6px;
            color: #f4ead2;
            text-align: center;
        }
        .vk-book-left .vk-ann-sub {
            font-family: 'Cormorant Garamond', serif;
            font-style: italic;
            font-size: 16px;
            color: #d8c9a3;
            text-align: center;
            margin-bottom: 16px;
        }
        .vk-book-left .vk-ann-text {
            font-size: 14px;
            line-height: 1.65;
            color: rgba(244, 234, 210, 0.88);
        }

        /* Правая страница: вкладки и содержимое */
        .vk-book-right {
            flex: 1;
            min-width: 0;
            padding: 20px 26px 16px;
            overflow-y: auto;
            scrollbar-width: none;
            box-sizing: border-box;
        }
        .vk-book-right::-webkit-scrollbar { display: none; }
        .dark-mode .vk-book-right { background: transparent; }

        .vk-book-tabs {
            display: flex;
            flex-wrap: wrap;
            gap: 6px;
            margin-bottom: 14px;
        }
        .vk-menu-tab {
            padding: 8px 14px;
            border-radius: 20px;
            border: 1px solid var(--border-color);
            background: transparent;
            font-family: 'Cormorant Garamond', serif;
            font-size: 14px; font-weight: 600;
            color: var(--text-main);
            cursor: pointer; white-space: nowrap;
        }
        .vk-menu-tab.active {
            background: var(--accent-sea);
            color: #fff;
            border-color: var(--accent-sea);
        }
        .dark-mode .vk-menu-tab { color: #b8c6d4; border-color: #2a3f4d; }
        .dark-mode .vk-menu-tab.active { color: #fff; }

        .vk-menu-item {
            display: flex;
            align-items: center;
            gap: 12px;
            width: 100%;
            box-sizing: border-box;
            padding: 13px 6px;
            background: none;
            border: none;
            border-bottom: 1px solid var(--border-color);
            font-family: 'Cormorant Garamond', serif;
            font-size: 18px;
            font-weight: 600;
            color: var(--text-main);
            text-decoration: none;
            text-align: left;
            cursor: pointer;
        }
        .vk-menu-item:last-child { border-bottom: none; }
        .vk-menu-item .mi-icon { flex: 0 0 26px; font-size: 19px; }
        .dark-mode .vk-menu-item { color: #b8c6d4; border-bottom-color: #2a3f4d; }

        .vk-note {
            font-family: 'Montserrat', sans-serif;
            font-size: 13.5px;
            line-height: 1.6;
            color: var(--text-muted);
        }

        /* --- Текст вкладки «О проекте» --- */
        .vk-about p {
            font-family: 'Cormorant Garamond', serif;
            font-size: 16px;
            line-height: 1.7;
            color: var(--text-main);
            margin: 0 0 12px;
        }
        .vk-about-lead {
            font-style: italic;
            font-size: 18px;
            color: var(--accent-sea);
        }
        .dark-mode .vk-about-lead { color: var(--accent-sand); }

        /* --- Заглушка «Поддержать» --- */
        .vk-support-placeholder {
            padding: 18px 0 6px;
            text-align: center;
        }

        .vk-book-actions {
            display: flex; gap: 10px;
            margin-top: 14px;
            padding-top: 14px;
            border-top: 1px solid var(--border-color);
        }
        .dark-mode .vk-book-actions { border-top-color: #2a3f4d; }
        .vk-book-actions button {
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

        .vk-book-close {
            position: absolute;
            top: 10px; right: 12px;
            border: none; background: transparent;
            font-size: 20px; color: var(--text-muted);
            cursor: pointer; padding: 4px 8px;
            z-index: 2;
        }

        /* Мобильный ВК: книга складывается в столбец, размер держит */
        @media (max-width: 820px) {
            .vk-book {
                flex-direction: column;
                width: calc(100% - 16px);
                height: calc(100vh - 32px);
                height: calc(100dvh - 32px);
                max-height: none;
            }
            .vk-book-left {
                flex: none;
                padding: 18px 18px 12px;
            }
            .vk-book-left img { width: 110px; max-height: 26vh; margin-bottom: 10px; }
            .vk-book-left h3 { font-size: 20px; }
            .vk-book-right { padding: 14px 16px; }
        }

        /* ==========================================================
           КНИЖНЫЙ ОВЕРЛЕЙ (Главы/Коллекция/Книги) — в стиле модалки.
           Та же ширина, высота, фон, обложка и пилюли-вкладки:
           переход из меню в раздел выглядит бесшовно.
           ========================================================== */
        .vk-mode .book-overlay {
            background: rgba(11, 26, 38, .6);
            backdrop-filter: blur(3px);
            -webkit-backdrop-filter: blur(3px);
            padding: 10px 12px 20px;
        }
        .vk-mode .book-overlay-book {
            width: min(960px, 100%);
            height: min(88vh, 720px);
            min-height: 0;
            border: 1px solid var(--border-color);
            border-radius: 10px;
            box-shadow: 0 24px 60px rgba(10, 30, 40, 0.35);
        }

        /* Вкладки-закладки → пилюли, точно как в модалке */
        .vk-mode .book-tabs {
            gap: 6px;
            flex-wrap: wrap;
            padding: 0 12px;
        }
        .vk-mode .book-tab {
            margin-top: 0;
            padding: 8px 14px;
            border: 1px solid var(--border-color);
            border-bottom: 1px solid var(--border-color);
            border-radius: 20px;
            background: var(--bg-paper);
            font-family: 'Cormorant Garamond', serif;
            font-size: 14px;
            font-weight: 600;
            color: var(--text-main);
        }
        .vk-mode .book-tab.active {
            margin-top: 0;
            padding-top: 8px;
            background: var(--accent-sea);
            color: #fff;
            border-color: var(--accent-sea);
        }
        .dark-mode .vk-mode .book-tab {
            background: rgba(23, 42, 58, .85);
            border-color: #2a3f4d;
            color: #b8c6d4;
        }
        .dark-mode .vk-mode .book-tab.active {
            background: var(--accent-sea);
            color: #fff;
            border-color: var(--accent-sea);
        }

        /* Левая страница — те же пропорции и градиент, что у модалки */
        .vk-mode .book-left {
            width: 38%;
            flex: 0 0 38%;
            background: linear-gradient(160deg, #0f2b38 0%, #16404f 60%, #1a4d5e 100%);
            color: #f4ead2;
            padding: 30px 26px;
        }
        .vk-mode .left-title { color: #f4ead2; }
        .vk-mode .left-subtitle { color: #d8c9a3; }
        .vk-mode .book-left-august { max-height: 30vh; }
        .vk-mode .book-overlay-right { padding: 26px 30px 40px; }

        /* Мобильный ВК: оверлей складывается в столбец */
        @media (max-width: 820px) {
            .vk-mode .book-overlay-book {
                flex-direction: column;
                width: calc(100% - 16px);
                height: calc(100vh - 32px);
                max-height: none;
                overflow-y: auto;
            }
            .vk-mode .book-left {
                width: 100%;
                flex: none;
                padding: 18px 16px 10px;
                border-radius: 10px 10px 0 0;
            }
            .vk-mode .book-spine { display: none; }
            .vk-mode .book-left-august { max-height: 20vh; margin-top: 0; }
            .vk-mode .book-overlay-right {
                border-radius: 0 0 10px 10px;
                padding: 14px 14px 28px;
            }
            .vk-mode .book-overlay-right .toc-list { grid-template-columns: 1fr; }
            .vk-mode .book-overlay-right .cards-grid {
                grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
            }
        }
    `;
    document.head.appendChild(style);

    /* ========================================================
       КОМПАКТ-ПАНЕЛЬ: ☰ · «Книга N · Глава M/K» · шрифты · ⛶
       ======================================================== */
    var bar = document.createElement('div');
    bar.className = 'vk-reader-bar';
    bar.innerHTML =
        '<button class="vk-bar-menu" type="button" title="Меню">☰</button>' +
        '<span class="vk-bar-title">Альба-Маре</span>' +
        '<span class="vk-bar-tools">' +
            '<button type="button" data-vkact="fontminus">A−</button>' +
            '<button type="button" data-vkact="fontplus">A+</button>' +
            '<button type="button" data-vkact="bold" id="vk-bold-btn">B</button>' +
            '<button type="button" data-vkact="fullscreen" id="vk-fs-btn" title="Полный экран">⛶</button>' +
        '</span>';
    document.body.appendChild(bar);

    /* --- Область прокрутки главы в фиксированной рамке --- */
    var readerScroller = document.querySelector('.book-reading');

    // Полоса прогресса теперь считает прокрутку внутри главы,
    // а не прокрутку окна (её больше нет — рамка фиксированная)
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

    // Заголовок: «Книга N · Глава M/K» — берём из готовых лейблов читалки
    function updateBarTitle() {
        var bookEl = document.getElementById('book-progress-top');
        var chapEl = document.getElementById('chapter-progress-top');
        var book = bookEl ? bookEl.textContent.trim() : '';
        var chap = chapEl ? chapEl.textContent.trim() : '';
        var t = [book, chap].filter(Boolean).join(' · ');
        bar.querySelector('.vk-bar-title').textContent = t || 'Альба-Маре';

        // Синхронизируем вид кнопки «B» с текущей жирностью читалки
        var boldBtn = document.getElementById('vk-bold-btn');
        var reader = document.getElementById('reader-text');
        if (boldBtn && reader) {
            boldBtn.classList.toggle('on', reader.style.fontWeight === '700');
        }
    }
    updateBarTitle();

    // renderChapter() перезаписывает #reader-text — по факту загрузки
    // главы проматываем её область наверх и обновляем панель
    new MutationObserver(function () {
        updateBarTitle();
        if (readerScroller) readerScroller.scrollTop = 0;
        if (window.updateProgressBar) window.updateProgressBar();
    }).observe(document.getElementById('reader-text'), { childList: true });

    /* --- Полноэкранный режим --- */
    // Отслеживаем вход/выход сами: надёжнее, чем промисы,
    // и позволяет вернуть Августу «сайтовый» размер через vk-fs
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
        // Сначала меню — у кнопки ☰ нет data-vkact, ищем её отдельно
        if (e.target.closest('.vk-bar-menu')) {
            // Если открыт раздел (оглавление/коллекция/книги) — закрываем его,
            // чтобы меню открылось на чистом экране
            var bo = document.getElementById('book-overlay');
            if (bo && !bo.hidden && window.hideAllPages) hideAllPages();
            openMenu();
            return;
        }

        var btn = e.target.closest('[data-vkact]');
        if (!btn) return;
        var act = btn.dataset.vkact;
        if (act === 'fontminus' && window.changeFontSize) changeFontSize(-2);
        if (act === 'fontplus'  && window.changeFontSize) changeFontSize(2);
        if (act === 'bold'      && window.toggleFontWeight) { toggleFontWeight(); updateBarTitle(); }
        if (act === 'fullscreen') toggleFullscreen();
    });

    /* ========================================================
       МОДАЛКА-КНИГА: аннотация + вкладки разделов
       ======================================================== */
    var overlay = null;

    // Пункты вкладки «Меню»
    var MENU = [
        { icon: '📖', text: 'Оглавление книги',       run: function () { showPage('toc-page'); } },
        { icon: '🏆', text: 'Коллекция',              run: function () { showPage('collection-page'); } },
        { icon: '📚', text: 'Все книги цикла',        run: function () { showPage('books-page'); } },
        { icon: '⭯', text: 'Начать книгу сначала',    run: function () { if (window.startFromBeginning) startFromBeginning(); } },
        { icon: '✉️', text: 'Написать автору',         run: function () { if (window.openContactModal) window.openContactModal(); } }
    ];

    function itemHTML(item, idx) {
        var attr = item.href ? ' href="' + item.href + '"' : '';
        return '<a class="vk-menu-item"' + attr + ' data-vkidx="' + idx + '">' +
               '<span class="mi-icon">' + item.icon + '</span><span>' + item.text + '</span></a>';
    }
    function listHTML(items) {
        return items.length
            ? items.map(itemHTML).join('')
            : '<p class="vk-note">Раздел скоро появится.</p>';
    }

    function openMenu() {
        if (overlay) return;
        overlay = document.createElement('div');
        overlay.className = 'vk-menu-overlay';
        overlay.innerHTML =
            '<div class="vk-book">' +
                '<button class="vk-book-close" type="button" title="Закрыть">✕</button>' +
                '<div class="vk-book-left">' +
                    '<img src="images/decor/August.png" alt="">' +
                    '<h3>' + ANNOTATION.title + '</h3>' +
                    '<div class="vk-ann-sub">' + ANNOTATION.subtitle + '</div>' +
                    '<div class="vk-ann-text">' + ANNOTATION.text + '</div>' +
                '</div>' +
                '<div class="vk-book-right">' +
                    '<div class="vk-book-tabs">' +
                        '<button class="vk-menu-tab active" data-vktab="menu">Меню</button>' +
                        '<button class="vk-menu-tab" data-vktab="about">О проекте</button>' +
                        '<button class="vk-menu-tab" data-vktab="support">Поддержать</button>' +
                    '</div>' +
                    '<div class="vk-menu-body"></div>' +
                    '<div class="vk-book-actions">' +
                        '<button type="button" data-vkbtn="fav">☆ В избранное</button>' +
                        '<button type="button" data-vkbtn="share">↗ Поделиться</button>' +
                    '</div>' +
                '</div>' +
            '</div>';
        document.body.appendChild(overlay);
        document.body.style.overflow = 'hidden';

        var body = overlay.querySelector('.vk-menu-body');
        var pages = {
            menu: listHTML(MENU),
            about:
                '<div class="vk-about">' +
                    '<p class="vk-about-lead">«Альба-Маре» — в переводе с латыни «белое море». Так называется час рассвета над водой: когда ночь уже отпустила берег, а день ещё не наступил. Между этими двумя светами и живёт вся история цикла.</p>' +
                    '<p>Внутри — «Свет, рождённый морем»: повествование о пути Августа, мальчика с гитарой, который потерял всё, что его формировало, и отправился вдоль северного берега. По дороге — странники и барды, моряки и северные охотники, города и шторма, люди, которых раньше считал врагами, а теперь учится слушать. Это история о музыке, которая сильнее ненависти, и о тишине, в которой слышно самое главное. О том, что дом — это не стены, а те, кто ждёт. И о голосе, который оказывается сильнее любого оружия.</p>' +
                    '<p>Книги читаются бесплатно, без регистрации, подписок и рекламы. Просто откройте — с телефона, планшета или компьютера. Прочитанные главы оживляют коллекцию: в тексте спрятаны артефакты, персонажи, города и места — некоторые открываются только самым внимательным читателям. Проект написан и собран автором вручную, от текста до последней строчки кода — по одной ноте.</p>' +
                    '<p>Если история отозвалась — скажите об этом: напишите автору, поделитесь книгой с тем, кому она может пригодиться, или поддержите проект. Именно так продолжения и рождаются.</p>' +
                '</div>',
            support:
                '<div class="vk-support-placeholder">' +
                    '<p class="vk-note">Раздел в работе: сюда встанут донаты ВКонтакте, когда я их подключу.</p>' +
                '</div>'
        };
        body.innerHTML = pages.menu;

        overlay.addEventListener('click', function (e) {
            // Вкладки на правой странице
            var tab = e.target.closest('[data-vktab]');
            if (tab) {
                overlay.querySelectorAll('.vk-menu-tab').forEach(function (t) {
                    t.classList.toggle('active', t === tab);
                });
                body.innerHTML = pages[tab.dataset.vktab];
                return;
            }

            // Нативные кнопки ВК
            var btn = e.target.closest('[data-vkbtn]');
            if (btn && window.vkBridge) {
                if (btn.dataset.vkbtn === 'fav')   vkBridge.send('VKWebAppAddToFavorites');
                if (btn.dataset.vkbtn === 'share') vkBridge.send('VKWebAppShare', { link: 'https://alba-mare.ru/reader.html' });
                closeMenu();
                return;
            }

            // Пункты меню: по индексу находим действие или ссылку
            var mi = e.target.closest('.vk-menu-item');
            if (mi) {
                if (mi.getAttribute('href')) {
                    closeMenu(); // ссылка откроется внутри iframe обычным переходом
                    return;
                }
                e.preventDefault();
                var item = MENU[parseInt(mi.dataset.vkidx)];
                if (item && item.run) { closeMenu(); setTimeout(item.run, 50); }
                return;
            }

            if (e.target === overlay || e.target.closest('.vk-book-close')) closeMenu();
        });

        // Escape — закрыть
        document.addEventListener('keydown', function escClose(ev) {
            if (ev.key === 'Escape') { closeMenu(); document.removeEventListener('keydown', escClose); }
        });
    }

    function closeMenu() {
        if (!overlay) return;
        overlay.remove();
        overlay = null;
        document.body.style.overflow = '';
    }

    /* ========================================================
       АВТОПОКАЗ КНИГИ ПРИ КАЖДОМ ЗАПУСКЕ ПРИЛОЖЕНИЯ
       (открытие читалки и перезагрузка страницы считаются
       запуском — меню показывается всегда)
       ======================================================== */
    openMenu();
})();
