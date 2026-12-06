/* ==========================================================
   Альба-Маре — интерфейс мини-приложения ВК (vk-app.js)
   Работает ТОЛЬКО внутри ВК (проверка vk_app_id в URL) и только
   на страницах читалки. Панели сайта скрывает, свои рисует сам.
   ========================================================== */

(function () {
    if (location.search.indexOf('vk_app_id=') === -1) return; // снаружи ВК — выходим
    if (!document.getElementById('reader-text')) return;      // не читалка — выходим

    /* ========================================================
       КОМПАКТ-ПАНЕЛЬ + ШТОРКА: стили
       ======================================================== */
    var style = document.createElement('style');
    style.textContent = `
        /* --- Скрываем панели сайта только в ВК --- */
        .vk-mode #site-header { display: none !important; }
        .vk-mode .floating-controls { display: none !important; }
        .vk-mode { overflow-x: hidden; }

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
            z-index: 3000;
            box-sizing: border-box;
        }
        .dark-mode .vk-reader-bar {
            background: #0e2130;
            border-bottom-color: #2a3f4d;
        }
        .vk-mode .vk-reader-bar { display: flex; }
        .vk-mode #progress-container { top: 0; }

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

        /* --- Шторка-меню --- */
        .vk-menu-overlay {
            position: fixed;
            inset: 0;
            background: rgba(11, 26, 38, .6);
            backdrop-filter: blur(3px);
            z-index: 5000;
            display: flex;
            align-items: flex-end;
        }
        .vk-menu-sheet {
            width: 100%;
            max-height: 84vh;      /* фолбэк для старых браузеров */
            max-height: 84dvh;
            background: var(--bg-sand);
            border-radius: 18px 18px 0 0;
            box-shadow: 0 -12px 40px rgba(0,0,0,.45);
            display: flex;
            flex-direction: column;
            animation: vk-sheet-up .25s ease-out;
        }
        .dark-mode .vk-menu-sheet { background: #0e2130; }
        @keyframes vk-sheet-up {
            from { transform: translateY(100%); }
            to   { transform: translateY(0); }
        }
        .vk-menu-head {
            padding: 16px 18px 10px;
            border-bottom: 1px solid var(--border-color);
            display: flex;
            align-items: center;
            justify-content: space-between;
        }
        .dark-mode .vk-menu-head { border-bottom-color: #2a3f4d; }
        .vk-menu-head h3 {
            font-family: 'Cinzel', serif;
            font-size: 18px;
            color: var(--accent-sea);
            margin: 0;
        }
        .vk-menu-close {
            border: none; background: transparent;
            font-size: 20px; color: var(--text-muted);
            cursor: pointer; padding: 4px 8px;
        }
        .vk-menu-tabs {
            display: flex; gap: 6px;
            padding: 10px 12px 0;
            overflow-x: auto;
            scrollbar-width: none;
        }
        .vk-menu-tabs::-webkit-scrollbar { display: none; }
        .vk-menu-tab {
            flex: 0 0 auto;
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
        .vk-menu-body {
            padding: 14px 18px 16px;
            overflow-y: auto;
            -webkit-overflow-scrolling: touch;
        }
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
        .vk-menu-actions {
            display: flex; gap: 10px;
            padding: 12px 18px 18px;
            border-top: 1px solid var(--border-color);
        }
        .dark-mode .vk-menu-actions { border-top-color: #2a3f4d; }
        .vk-menu-actions button {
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

    // renderChapter() перезаписывает #reader-text — следим и обновляем панель
    new MutationObserver(updateBarTitle)
        .observe(document.getElementById('reader-text'), { childList: true });

    /* --- Полноэкранный режим --- */
    function toggleFullscreen() {
        var fsBtn = document.getElementById('vk-fs-btn');
        try {
            if (!document.fullscreenElement) {
                document.documentElement.requestFullscreen().then(function () {
                    if (fsBtn) fsBtn.textContent = '⤢';
                }).catch(function () { showFsToast(); });
            } else {
                document.exitFullscreen();
                if (fsBtn) fsBtn.textContent = '⛶';
            }
        } catch (e) { showFsToast(); }
    }
    function showFsToast() {
        // В мобильном клиенте ВК полноэкранный API может быть закрыт — честно сообщаем
        var t = document.createElement('div');
        t.style.cssText = 'position:fixed;bottom:30px;left:50%;transform:translateX(-50%);background:var(--bg-paper);border:2px solid var(--accent-sea);padding:12px 20px;border-radius:8px;z-index:6000;font-family:Montserrat,sans-serif;font-size:14px;';
        t.textContent = 'Полный экран недоступен в этом клиенте';
        document.body.appendChild(t);
        setTimeout(function () { t.remove(); }, 2500);
    }

    bar.addEventListener('click', function (e) {
        // Сначала меню — у кнопки ☰ нет data-vkact, ищем её отдельно
        if (e.target.closest('.vk-bar-menu')) { openMenu(); return; }

        var btn = e.target.closest('[data-vkact]');
        if (!btn) return;
        var act = btn.dataset.vkact;
        if (act === 'fontminus' && window.changeFontSize) changeFontSize(-2);
        if (act === 'fontplus'  && window.changeFontSize) changeFontSize(2);
        if (act === 'bold'      && window.toggleFontWeight) { toggleFontWeight(); updateBarTitle(); }
        if (act === 'fullscreen') toggleFullscreen();
    });

    /* ========================================================
       ШТОРКА-МЕНЮ: собирает всё приложение в одном месте
       ======================================================== */
    var overlay = null;

    var MENU = [
        { icon: '📖', text: 'Главы книги',            run: function () { showPage('toc-page'); } },
        { icon: '📚', text: 'Все книги цикла',        run: function () { showPage('books-page'); } },
        { icon: '🏆', text: 'Коллекция',              run: function () { showPage('collection-page'); } },
        { icon: '⭯', text: 'Начать книгу сначала',    run: function () {
            if (window.startFromBeginning) startFromBeginning();
        } },
        { icon: '✉️', text: 'Написать автору',        run: function () {
            if (window.openContactModal) window.openContactModal();
        } }
    ];

    // Сюда втыкайте новые разделы приложения: ссылка или свой run
    var ABOUT_TAB = [
        { icon: '🌐', text: 'О проекте — на сайте', href: 'index.html#about' },
        { icon: '🖼️', text: 'Арт и вселенная',      href: 'universe.html' }
    ];
    var SUPPORT_TAB = [
        { icon: '💳', text: 'Поддержать автора',      href: 'index.html#support' },
        { icon: '🌸', text: 'Подписка на Boosty',     href: 'https://boosty.to/ваш-ник' }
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
            '<div class="vk-menu-sheet">' +
                '<div class="vk-menu-head">' +
                    '<h3>Альба-Маре</h3>' +
                    '<button class="vk-menu-close" type="button">✕</button>' +
                '</div>' +
                '<div class="vk-menu-tabs">' +
                    '<button class="vk-menu-tab active" data-vktab="menu">Меню</button>' +
                    '<button class="vk-menu-tab" data-vktab="about">О проекте</button>' +
                    '<button class="vk-menu-tab" data-vktab="support">Поддержать</button>' +
                '</div>' +
                '<div class="vk-menu-body"></div>' +
                '<div class="vk-menu-actions">' +
                    '<button type="button" data-vkbtn="fav">☆ В избранное</button>' +
                    '<button type="button" data-vkbtn="share">↗ Поделиться</button>' +
                '</div>' +
            '</div>';
        document.body.appendChild(overlay);

        var body = overlay.querySelector('.vk-menu-body');
        var pages = {
            menu:    listHTML(MENU),
            about:   '<p class="vk-note" style="margin-bottom:12px;">«Альба-Маре» — цикл «Свет, рождённый морем»: история Августа, музыка и северное море. Книги читаются бесплатно, без регистрации.</p>' + listHTML(ABOUT_TAB),
            support: '<p class="vk-note" style="margin-bottom:12px;">Книга бесплатна, но поддержка помогает писать продолжение.</p>' + listHTML(SUPPORT_TAB)
        };
        body.innerHTML = pages.menu;

        overlay.addEventListener('click', function (e) {
            var tab = e.target.closest('[data-vktab]');
            if (tab) {
                overlay.querySelectorAll('.vk-menu-tab').forEach(function (t) {
                    t.classList.toggle('active', t === tab);
                });
                body.innerHTML = pages[tab.dataset.vktab];
                return;
            }

            var btn = e.target.closest('[data-vkbtn]');
            if (btn && window.vkBridge) {
                if (btn.dataset.vkbtn === 'fav')   vkBridge.send('VKWebAppAddToFavorites');
                if (btn.dataset.vkbtn === 'share') vkBridge.send('VKWebAppShare', { link: 'https://alba-mare.ru/reader.html' });
                closeMenu();
                return;
            }

            // Пункт меню: по индексу находим действие или ссылку
            var mi = e.target.closest('.vk-menu-item');
            if (mi) {
                if (mi.getAttribute('href')) {
                    closeMenu(); // ссылка откроется внутри iframe обычным переходом
                    return;
                }
                e.preventDefault();
                var idx = parseInt(mi.dataset.vkidx);
                var item = MENU[idx];
                if (item && item.run) { closeMenu(); setTimeout(item.run, 50); }
                return;
            }

            if (e.target === overlay || e.target.closest('.vk-menu-close')) closeMenu();
        });

        // Свайп шторки вниз — закрыть
        var sheet = overlay.querySelector('.vk-menu-sheet');
        var startY = null;
        sheet.addEventListener('touchstart', function (e) { startY = e.touches[0].clientY; }, { passive: true });
        sheet.addEventListener('touchmove', function (e) {
            if (startY === null) return;
            var dy = e.touches[0].clientY - startY;
            if (dy > 0) sheet.style.transform = 'translateY(' + dy + 'px)';
        }, { passive: true });
        sheet.addEventListener('touchend', function (e) {
            if (startY === null) return;
            var dy = e.changedTouches[0].clientY - startY;
            sheet.style.transform = '';
            if (dy > 80) closeMenu();
            startY = null;
        });
    }

    function closeMenu() {
        if (!overlay) return;
        overlay.remove();
        overlay = null;
    }
})();
