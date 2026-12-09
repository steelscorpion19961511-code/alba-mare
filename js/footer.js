/* ==========================================================
   Альба-Маре — единый подвал сайта (footer.js)
   Разметка и логика подвала, модалки, матрица, VK bridge,
   интерактив страниц (бывший main.js, без смайликов), Метрика.
   Один файл — один запрос.
   ========================================================== */

(function () {
    'use strict';

    /* --- VK Mini Apps: загрузка bridge + инициализация.
       Грузим ТОЛЬКО если мы внутри VK (vk_app_id= в URL),
       иначе это лишние ~50 КБ на каждой странице. --- */
    function bootVK() {
        var inVK = location.search.indexOf('vk_app_id=') !== -1;
        if (!inVK) return;

        var s = document.createElement('script');
        s.src = 'https://unpkg.com/@vkontakte/vk-bridge/dist/browser.min.js';
        s.onload = function () {
            if (!window.vkBridge) return;
            try {
                var p = vkBridge.send('VKWebAppInit');
                if (p && typeof p.catch === 'function') p.catch(function () {});
            } catch (e) { /* старый bridge может кидать синхронно */ }

            document.body.classList.add('vk-mode');
            var vkScript = document.createElement('script');
            vkScript.src = 'js/vk-app.js';
            document.body.appendChild(vkScript);
        };
        document.head.appendChild(s);
    }
    if (document.body) bootVK();
    else document.addEventListener('DOMContentLoaded', bootVK);

    var container = document.getElementById('site-footer');
    if (container) {
        container.innerHTML = `
    <style>
        /* ==========================================================
           СТИЛИ ПОДВАЛА
           ========================================================== */
        .site-footer {
            position: relative;
            background-color: var(--bg-sand);
            border-top: 1px solid var(--border-color);
            padding: 24px 8% 40px;
            margin-top: 0;
            color: var(--text-main);
        }
        .footer-inner {
            max-width: 1200px;
            margin: 0 auto;
        }
        .reader-page .site-footer {
            margin-left: -20px;
            margin-right: -20px;
            margin-bottom: -40px;
        }
        .footer-grid {
            display: flex;
            align-items: center;
            gap: 24px;
        }
        .footer-bottom {
            flex: 1;
            min-width: 0;
            display: flex;
            justify-content: center;
            align-items: baseline;
            gap: 10px;
            flex-wrap: wrap;
        }
        .footer-copy {
            font-family: 'Cormorant Garamond', serif;
            font-size: 16px;
            font-weight: 600;
            letter-spacing: 0.5px;
            color: var(--text-muted);
        }
        .footer-note { font-style: italic; opacity: .8; }
        .footer-sep { color: var(--border-color); }
        .footer-author-links {
            flex: 0 0 auto;
            display: flex;
            align-items: center;
            gap: 10px;
        }
        .author-link {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 8px;
            padding: 10px 18px;
            border-radius: 8px;
            font-size: 13px;
            font-weight: 600;
            text-decoration: none;
            transition: all .25s;
            position: relative;
            box-sizing: border-box;
            color: #fff;
            background: linear-gradient(160deg, #b8433f, var(--accent-red) 55%, #8f2f2c);
            border: 2px solid var(--support-gold);
            box-shadow:
                inset 0 0 0 1px rgba(255, 235, 190, .18),
                inset 0 -14px 26px rgba(0, 0, 0, .28),
                0 10px 24px rgba(120, 30, 30, .3);
            text-shadow: 0 1px 2px rgba(0, 0, 0, .25);
        }
        .author-link::before {
            content: '';
            position: absolute;
            inset: 4px;
            border: 1px solid rgba(212, 175, 55, .5);
            border-radius: 4px;
            pointer-events: none;
        }
        .author-link:hover {
            color: #fff;
            filter: brightness(1.12);
            transform: translateY(-2px);
            box-shadow:
                inset 0 0 0 1px rgba(255, 235, 190, .25),
                inset 0 -14px 26px rgba(0, 0, 0, .28),
                0 14px 30px rgba(0, 0, 0, .3),
                0 0 22px rgba(212, 175, 55, .28);
        }
        .author-link.vk svg {
            width: 18px;
            height: 18px;
            fill: currentColor;
        }
        .footer-author-links .author-link {
            height: 42px;
            padding-top: 0;
            padding-bottom: 0;
            margin: 0;
            vertical-align: middle;
        }
        .footer-policy-link {
            font-size: 12px;
            color: var(--text-muted);
            text-decoration: none;
            border-bottom: 1px dashed var(--border-color);
            transition: color .25s, border-color .25s;
        }
        .footer-policy-link:hover {
            color: var(--accent-sea);
            border-bottom-color: var(--accent-sea);
        }
        .footer-character {
            position: absolute;
            left: 24px;
            bottom: calc(100% - 100px);
            width: 310px;
            pointer-events: none;
            user-select: none;
            z-index: 2;
            image-rendering: -webkit-optimize-contrast;
            filter: drop-shadow(0 6px 12px rgba(0, 0, 0, 0.18));
        }

        /* --- ТЁМНАЯ ТЕМА --- */
        .dark-mode .site-footer {
            background-color: #0e2130;
            border-top-color: #2a3f4d;
        }
        .dark-mode .footer-copy,
        .dark-mode .footer-note { color: #b8c6d4; }
        .dark-mode .footer-sep { color: #2a3f4d; }
        .dark-mode .author-link {
            background: linear-gradient(160deg, #9c3632, #7c2a27 55%, #6a2320);
            border-color: var(--support-gold);
        }
        .dark-mode .author-link:hover { color: #fff; filter: brightness(1.12); }
        .dark-mode .footer-policy-link { color: #8aa0b5; border-bottom-color: #2a3f4d; }
        .dark-mode .footer-policy-link:hover { color: var(--accent-sand); border-bottom-color: var(--accent-sand); }

        /* ==========================================================
           МОДАЛКА ЗАКАЗА САЙТОВ: КНИГА С ПРАЙСОМ
           ========================================================== */
        #services-modal-overlay {
            overflow-y: auto;
            padding: 24px 16px;
            -webkit-overflow-scrolling: touch;
        }
        .services-book {
            position: relative;
            display: flex;
            width: min(1100px, 100%);
            max-height: min(92vh, 760px);
            margin: auto;
            background: var(--bg-paper);
            border: 1px solid var(--border-color);
            border-radius: 10px;
            box-shadow: 0 24px 60px rgba(10, 30, 40, 0.35);
        }
        .services-book .sb-left { border-radius: 10px 0 0 10px; }
        .services-book .sb-right { border-radius: 0 10px 10px 0; }
        .sb-left {
            flex: 0 0 38%;
            display: flex;
            flex-direction: column;
            justify-content: center;
            padding: 40px 34px;
            background: linear-gradient(160deg, #0f2b38 0%, #16404f 60%, #1a4d5e 100%);
            color: #f4ead2;
            position: relative;
            overflow: hidden;
        }
        .sb-canvas {
            position: absolute;
            top: 0; left: 0;
            width: 100%;
            height: 100%;
            z-index: 0;
            opacity: 0.32;
            pointer-events: none;
        }
        .sb-left > *:not(.sb-canvas) {
            position: relative;
            z-index: 1;
        }
        .sb-left .sb-img {
            display: block;
            width: 340px;
            height: auto;
            max-height: 42vh;
            object-fit: contain;
            margin: 0 auto 20px;
            pointer-events: none;
            user-select: none;
            image-rendering: -webkit-optimize-contrast;
            filter: drop-shadow(0 6px 12px rgba(0, 0, 0, 0.25));
            transform-origin: 50% 85%;
            animation: sb-sway 4s ease-in-out infinite;
        }
        @keyframes sb-sway {
            0%, 100% { transform: rotate(-2.5deg); }
            50%      { transform: rotate(2.5deg); }
        }
        @media (prefers-reduced-motion: reduce) {
            .sb-left .sb-img { animation: none; }
        }
        .sb-left .sb-title {
            font-family: 'Cinzel', serif;
            font-size: 26px;
            line-height: 1.3;
            margin-bottom: 8px;
            color: #f4ead2;
        }
        .sb-left .sb-subtitle {
            font-family: 'Cormorant Garamond', serif;
            font-style: italic;
            font-size: 17px;
            color: #d8c9a3;
            margin-bottom: 22px;
        }
        .sb-left .sb-note {
            font-size: 14px;
            line-height: 1.65;
            color: rgba(244, 234, 210, 0.85);
            margin-bottom: 26px;
        }
        .sb-right {
            flex: 1;
            padding: 34px 38px;
            overflow-y: auto;
            scrollbar-width: none;
            -ms-overflow-style: none;
        }
        .sb-right::-webkit-scrollbar { display: none; }
        .sb-right h4 {
            font-family: 'Cormorant Garamond', serif;
            font-size: 22px;
            color: var(--accent-sea);
            margin-bottom: 6px;
        }
        .sb-right .sb-note-small {
            font-size: 13px;
            color: var(--text-muted);
            margin-bottom: 14px;
        }

        /* --- Компактный прайс: единый формат, от 10 000 --- */
        .sb-price-note {
            border-left: 3px solid var(--support-gold);
            background: rgba(212, 175, 55, .07);
            padding: 10px 14px;
            border-radius: 0 8px 8px 0;
            font-size: 13.5px;
            line-height: 1.6;
            color: var(--text-muted);
            margin-bottom: 14px;
        }
        .sb-price-note strong { color: var(--text-main); }
        .sb-services {
            list-style: none;
            margin: 0 0 18px;
            padding: 0;
        }
        .sb-services li {
            position: relative;
            padding: 9px 0 9px 24px;
            border-bottom: 1px dashed var(--border-color);
            font-size: 14px;
            line-height: 1.5;
            color: var(--text-muted);
        }
        .sb-services li:last-child { border-bottom: none; }
        .sb-services li::before {
            content: '✦';
            position: absolute;
            left: 4px;
            top: 12px;
            color: var(--support-gold);
            font-size: 11px;
        }
        .sb-services b {
            color: var(--text-main);
            font-family: 'Cormorant Garamond', serif;
            font-size: 17px;
            font-weight: 600;
        }

        /* --- Творческие проекты: выделенный «картуш» --- */
        .sb-creative {
            position: relative;
            border: 1.5px solid var(--support-gold);
            outline: 1px dashed rgba(212, 175, 55, .45);
            outline-offset: 4px;
            border-radius: 10px;
            padding: 16px 18px 16px;
            background: linear-gradient(160deg, rgba(212, 175, 55, .08), rgba(212, 175, 55, .02));
            margin-bottom: 16px;
        }
        .sb-creative .sb-cr-tag {
            display: block;
            font-family: 'Cinzel', serif;
            font-size: 10px;
            letter-spacing: 3px;
            text-transform: uppercase;
            color: var(--support-gold);
            margin-bottom: 8px;
            text-align: center;
        }
        .sb-creative p {
            margin: 0;
            font-size: 14px;
            line-height: 1.6;
            color: var(--text-main);
        }
        .sb-creative strong { color: var(--accent-sea); }
        .dark-mode .sb-creative { background: linear-gradient(160deg, rgba(212, 175, 55, .1), rgba(212, 175, 55, .03)); }
        .dark-mode .sb-creative p { color: #d8e2ea; }
        .dark-mode .sb-creative strong { color: var(--accent-sand); }
        .dark-mode .sb-services b { color: #d8e2ea; }
        .dark-mode .sb-price-note strong { color: #d8e2ea; }

        .sb-hosting {
            margin-top: 16px;
            padding: 14px 16px;
            background: rgba(127, 106, 62, 0.08);
            border-left: 3px solid var(--support-gold);
            border-radius: 4px;
            font-size: 13.5px;
            line-height: 1.6;
            color: var(--text-muted);
        }
        .sb-hosting strong { color: var(--text-main); }
        .sb-footer-note {
            margin-top: 14px;
            font-size: 13px;
            font-style: italic;
            color: var(--text-muted);
        }

        @media (max-width: 820px) {
            .services-book {
                flex-direction: column;
                width: calc(100% - 16px);
                max-height: none;
            }
            .services-book .sb-left { border-radius: 10px 10px 0 0; }
            .services-book .sb-right { border-radius: 0 0 10px 10px; }
            .sb-left {
                flex: none;
                padding: 26px 22px 22px;
            }
            .sb-left .sb-img { width: 260px; max-height: 40vh; margin-bottom: 14px; }
            .sb-left .sb-title { font-size: 22px; }
            .sb-left .sb-note { margin-bottom: 18px; }
            .sb-right { padding: 22px 18px; overflow-y: visible; }
        }

        /* ==========================================================
           ФИКСЫ МОДАЛОК
           ========================================================== */
        .review-modal {
            box-sizing: border-box;
            max-width: calc(100vw - 32px);
            max-height: calc(100vh - 40px);
            overflow-y: auto;
            overflow-x: hidden;
            -webkit-overflow-scrolling: touch;
        }
        .review-modal input,
        .review-modal textarea,
        .review-modal select {
            box-sizing: border-box;
            max-width: 100%;
        }
        .review-modal .form-group input,
        .review-modal .form-group textarea { width: 100%; }

        /* ==========================================================
           МОБИЛЬНАЯ ВЁРСТКА
           ========================================================== */
        @media (max-width: 640px) {
            .review-modal {
                width: calc(100% - 16px) !important;
                max-height: calc(100vh - 24px);
                padding: 18px 14px;
            }
            .review-modal h3 { font-size: 22px !important; }
        }
        @media (max-width: 760px) {
            .site-footer { padding: 20px 16px 32px; }
            .footer-grid {
                flex-direction: column;
                gap: 14px;
            }
            .footer-bottom {
                justify-content: center;
                gap: 8px 14px;
                text-align: center;
            }
            .footer-author-links {
                justify-content: center;
                flex-wrap: wrap;
            }
            .footer-character {
                width: 170px;
                left: 50%;
                margin-left: -85px;
                bottom: calc(100% - 58px);
            }
            .reader-page .site-footer {
                margin-left: 0;
                margin-right: 0;
                margin-bottom: 0;
            }
        }
    </style>

    <footer class="site-footer">
        <img src="images/decor/August1.png" alt="" class="footer-character" aria-hidden="true">

        <div class="footer-inner">
            <div class="footer-grid">
                <div class="footer-bottom">
                    <span class="footer-copy">© 2026 Иванов&nbsp;Д.&nbsp;Ю.</span>
                    <span class="footer-sep">·</span>
                    <a href="#" id="open-policy-btn" class="footer-policy-link">Политика конфиденциальности</a>
                    <span class="footer-sep">·</span>
                    <a href="#" id="open-services-btn" class="footer-policy-link">Создание сайтов на заказ</a>
                </div>

                <div class="footer-author-links">
                    <a class="author-link vk" href="https://vk.com/jukero" target="_blank" rel="noopener">
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                            <path d="M13.1 18.5c-5.3 0-8.4-3.7-8.5-9.9h2.7c.1 4.6 2.1 6.5 3.7 6.9V8.6h2.5v3.9c1.6-.2 3.2-2 3.8-3.9h2.5c-.4 2.4-2.1 4.2-3.3 4.9 1.2.6 3.1 2.2 3.8 5h-2.8c-.6-1.8-2-3.3-4-3.5v3.5h-.4z"/>
                        </svg>
                        ВКонтакте
                    </a>
                    <a class="author-link mail" href="#" id="open-contact-btn">Написать автору</a>
                </div>
            </div>
        </div>
    </footer>

    <!-- Модалка заказа сайтов -->
    <div class="review-modal-overlay" id="services-modal-overlay" hidden>
        <div class="services-book" role="dialog" aria-modal="true" aria-labelledby="services-title">
            <button class="review-modal-close" type="button" data-close-services title="Закрыть" aria-label="Закрыть">✕</button>
            <div class="sb-left">
                <canvas id="sb-matrix" class="sb-canvas"></canvas>
                <img src="images/decor/August2.png" alt="" class="sb-img" aria-hidden="true">
                <h3 class="sb-title" id="services-title">Создание сайтов на заказ</h3>
                <p class="sb-subtitle">Сайты и веб-приложения — вручную, без конструкторов</p>
                <p class="sb-note">Этот сайт написан мной с нуля: HTML, CSS и JavaScript. Так же я могу сделать сайт для вас — с адаптивом, тёмной темой и формами связи. Готовый сайт останется полностью вашим, включая исходники.</p>
                <button type="button" class="btn btn-red" id="services-contact-btn">Написать мне</button>
            </div>
            <div class="sb-right">
                <h4>Что я делаю</h4>
                <p class="sb-note-small">Сайты собираются вручную, без конструкторов и серверной части: быстрые, надёжные, простые в размещении.</p>

                <div class="sb-price-note">
                    Один формат — <strong>сайт без серверной части</strong>, <strong>от 10 000 ₽</strong>.
                    Внутрь можно положить что угодно из списка. Точная цена — после короткого разговора о задаче.
                </div>

                <ul class="sb-services">
                    <li><b>Лендинг</b> — одна страница, которая продаёт услугу или продукт</li>
                    <li><b>Сайт-визитка</b> — 2–3 страницы: кто вы, что предлагаете, как связаться</li>
                    <li><b>Портфолио</b> — витрина работ: галерея, примеры, отзывы</li>
                    <li><b>Страница события</b> — онлайн-приглашение: программа, карта, форма «приду»</li>
                    <li><b>Мини-каталог услуг</b> — карточки с ценами, заявка через форму</li>
                    <li><b>Промо-сайт книги или проекта</b> — обложка, описание, где купить</li>
                </ul>

                <aside class="sb-creative">
                    <span class="sb-cr-tag">✦ Творческие проекты ✦</span>
                    <p><strong>Мне интересны творческие проекты</strong> — авторская книга,
                    сайт-выставка арт-фотографии, музыкальный проект и всё в этом духе.
                    За такое берусь охотнее и дешевле: возможна скидка или индивидуальные условия.
                    Есть идея — напишите, договоримся.</p>
                </aside>

                <div class="sb-hosting">
                    <strong>Домен и размещение.</strong> Домен — адрес сайта вида imya.ru — включён в стоимость на первый год. Со второго года его продление оплачивается отдельно регистратору доменов, обычно это небольшая сумма в год (ориентировочно 300–800 ₽). Сам сайт размещается на бесплатном хостинге, поэтому отдельной платы за «содержание» нет: сайт работает, пока оплачен домен.
                </div>
                <p class="sb-footer-note">Точная стоимость и срок — по договорённости после обсуждения задачи.</p>
            </div>
        </div>
    </div>

    <!-- Модалка обратной связи -->
    <div class="review-modal-overlay" id="contact-modal-overlay" hidden>
        <div class="review-modal" role="dialog" aria-modal="true" aria-labelledby="contact-title">
            <button class="review-modal-close" type="button" data-close-contact title="Закрыть" aria-label="Закрыть">✕</button>
            <div class="review-form-wrapper">
                <h3 class="serif" id="contact-title" style="font-size: 28px; color: var(--accent-sea); margin-bottom: 10px;">Обратная связь</h3>
                <p style="color: var(--text-muted); font-size: 15px; margin-bottom: 20px;">Напишите мне — отвечу лично.</p>
                <form action="https://formspree.io/f/xzerdyby" method="POST" class="contact-form">
                    <div class="form-row">
                        <div class="form-group">
                            <label for="contact-name">Ваше имя</label>
                            <input type="text" id="contact-name" name="name" required placeholder="Август" minlength="2" maxlength="50" autocomplete="name">
                        </div>
                        <div class="form-group">
                            <label for="contact-email">Email</label>
                            <input type="email" id="contact-email" name="email" required placeholder="your@email.com" autocomplete="email">
                        </div>
                    </div>
                    <div class="form-group">
                        <label for="contact-subject">Тема обращения</label>
                        <input type="text" id="contact-subject" name="subject" required placeholder="О чём хотите написать?" minlength="3" maxlength="100">
                    </div>
                    <div class="form-group">
                        <label for="contact-message">Сообщение:</label>
                        <textarea id="contact-message" name="message" required rows="6" placeholder="Ваше сообщение..." minlength="10" maxlength="1000" style="min-height: 140px;"></textarea>
                    </div>
                    <button type="submit" class="btn btn-red" style="width: 100%;">Отправить</button>
                </form>
            </div>
        </div>
    </div>

    <!-- Модалка политики конфиденциальности -->
    <div class="review-modal-overlay" id="policy-modal-overlay" hidden>
        <div class="review-modal" role="dialog" aria-modal="true" aria-labelledby="policy-title" style="width: min(620px, calc(100% - 40px));">
            <button class="review-modal-close" type="button" data-close-policy title="Закрыть" aria-label="Закрыть">✕</button>
            <h3 class="serif" id="policy-title" style="font-size: 26px; color: var(--accent-sea); margin-bottom: 16px;">Политика конфиденциальности</h3>
            <div style="font-size: 15px; color: var(--text-muted); line-height: 1.7;">
                <p style="margin-bottom: 14px;">Сайт «Альба-Маре» — личный проект автора. Здесь нет регистрации, аккаунтов и рекламы.</p>
                <p style="margin-bottom: 14px;"><strong style="color: var(--text-main);">Статистика посещений.</strong> На сайте работает счётчик Яндекс.Метрики: он анонимно собирает сведения о посещениях — какие страницы открываются, сколько времени на них проводят, с какого типа устройства. В этих данных нет вашего имени, и меня они интересуют только как автора: чтобы понимать, сколько людей читает книгу.</p>
                <p style="margin-bottom: 14px;"><strong style="color: var(--text-main);">Запись действий.</strong> Метрика также записывает обезличенные действия на странице — прокрутку и движения курсора. Я использую это, чтобы понять, удобно ли читать главы, и не буду публиковать или передавать эти записи третьим лицам. Подробнее об обработке данных — в <a href="https://yandex.ru/legal/confidential/" target="_blank" rel="noopener" style="color: var(--accent-sea);">политике конфиденциальности Яндекса</a>.</p>
                <p style="margin-bottom: 14px;"><strong style="color: var(--text-main);">Письма и отзывы.</strong> Если вы отправляете отзыв или сообщение через формы сайта, я получаю указанные вами имя, email и текст. Они используются только для ответа вам, не публикуются и не рассылаются. Доставку писем выполняет сервис Formspree как технический посредник.</p>
                <p style="margin-bottom: 14px;"><strong style="color: var(--text-main);">Файлы cookie.</strong> Сайт хранит в вашем браузере выбранную тему оформления (светлая или тёмная). Свои cookie ставит и Яндекс.Метрика — они нужны для работы счётчика. Ни те, ни другие не содержат личных данных.</p>
                <p style="margin-bottom: 0;">Если хотите, чтобы ваши имя или email были удалены из переписки, напишите через форму обратной связи — сделаю это в течение нескольких дней.</p>
            </div>
            <button type="button" class="btn btn-red" style="width: 100%; margin-top: 22px;" data-close-policy>Понятно</button>
        </div>
    </div>`;
    }

    /* ==========================================================
       ЛОГИКА ПОДВАЛА: универсальный обработчик модалок
       ========================================================== */

    function bindModal(overlayId, closeAttr, hooks) {
        var overlay = document.getElementById(overlayId);
        if (!overlay) return null;

        var api = {
            open: function () {
                overlay.hidden = false;
                document.body.style.overflow = 'hidden';
                // Доступность: фокус на первый интерактивный элемент
                var first = overlay.querySelector('input, textarea, button, [tabindex]:not([tabindex="-1"])');
                if (first) {
                    // requestAnimationFrame — чтобы элемент уже был видим
                    requestAnimationFrame(function () { try { first.focus(); } catch (e) {} });
                }
                if (hooks && hooks.onOpen) hooks.onOpen();
            },
            close: function () {
                overlay.hidden = true;
                document.body.style.overflow = '';
                if (hooks && hooks.onClose) hooks.onClose();
            }
        };

        overlay.addEventListener('click', function (e) {
            if (e.target === overlay) api.close();
        });
        var closers = overlay.querySelectorAll('[' + closeAttr + ']');
        for (var i = 0; i < closers.length; i++) {
            closers[i].addEventListener('click', api.close);
        }
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && !overlay.hidden) api.close();
        });

        return api;
    }

    /* --- Матрица на обложке модалки заказа --- */
    var matrixTimer = null;

    function startMatrix() {
        var canvas = document.getElementById('sb-matrix');
        if (!canvas) return;
        // offsetWidth может быть 0 в первый кадр после hidden=false — ждём RAF
        requestAnimationFrame(function () {
            canvas.width = canvas.offsetWidth || 300;
            canvas.height = canvas.offsetHeight || 200;

            var ctx = canvas.getContext('2d');
            if (!ctx) return;

            var fontSize = 14;
            var cols = Math.max(1, Math.ceil(canvas.width / fontSize));
            var drops = [];
            for (var i = 0; i < cols; i++) drops[i] = Math.floor(Math.random() * -25);

            ctx.font = fontSize + 'px monospace';

            stopMatrix(); // на всякий случай
            matrixTimer = setInterval(function () {
                ctx.clearRect(0, 0, canvas.width, canvas.height);
                for (var i = 0; i < cols; i++) {
                    var x = i * fontSize + fontSize / 2;
                    var headY = drops[i] * fontSize;

                    for (var k = 8; k >= 0; k--) {
                        var y = headY - k * fontSize;
                        if (y < 0 || y > canvas.height) continue;
                        ctx.fillStyle = k === 0
                            ? 'rgba(200,255,210,0.95)'
                            : 'rgba(0,255,65,' + (0.5 - k * 0.055) + ')';
                        ctx.fillText(Math.random() > 0.5 ? '1' : '0', x, y);
                    }

                    if (headY > canvas.height + fontSize * 2 || Math.random() > 0.985) {
                        drops[i] = Math.random() * -10;
                    } else {
                        drops[i]++;
                    }
                }
            }, 70);
        });
    }

    function stopMatrix() {
        if (matrixTimer) {
            clearInterval(matrixTimer);
            matrixTimer = null;
        }
    }

    var contactApi  = bindModal('contact-modal-overlay', 'data-close-contact');
    var servicesApi = bindModal('services-modal-overlay', 'data-close-services', {
        onOpen: startMatrix,
        onClose: stopMatrix
    });
    var policyApi   = bindModal('policy-modal-overlay', 'data-close-policy');

    // Колесико над любой частью книги прокручивает прайс
    var servicesOverlay = document.getElementById('services-modal-overlay');
    var sbRight = servicesOverlay ? servicesOverlay.querySelector('.sb-right') : null;
    if (servicesOverlay && sbRight) {
        servicesOverlay.addEventListener('wheel', function (e) {
            if (sbRight.contains(e.target)) return;
            if (sbRight.scrollHeight > sbRight.clientHeight) {
                e.preventDefault();
                sbRight.scrollTop += e.deltaY;
            }
        }, { passive: false });
    }

    window.openContactModal = function (prefillSubject) {
        if (!contactApi) return;
        if (prefillSubject) {
            var subjectInput = document.getElementById('contact-subject');
            if (subjectInput) subjectInput.value = prefillSubject;
        }
        contactApi.open();
    };
    window.closeContactModal = function () {
        if (contactApi) contactApi.close();
    };

    function onClick(id, handler) {
        var el = document.getElementById(id);
        if (el) el.addEventListener('click', function (e) {
            e.preventDefault();
            handler();
        });
    }

    onClick('open-contact-btn', function () { window.openContactModal(); });
    onClick('open-policy-btn', function () { if (policyApi) policyApi.open(); });
    onClick('open-services-btn', function () { if (servicesApi) servicesApi.open(); });
    onClick('services-contact-btn', function () {
        if (servicesApi) servicesApi.close();
        window.openContactModal('Заказ сайта');
    });

    /* --- Отправка формы обратной связи без перезагрузки --- */
    var contactOverlay = document.getElementById('contact-modal-overlay');
    var contactForm = contactOverlay ? contactOverlay.querySelector('.contact-form') : null;

    if (contactForm) {
        contactForm.addEventListener('submit', function (e) {
            e.preventDefault();
            var btn = contactForm.querySelector('button[type="submit"]');
            var oldText = btn.textContent;
            btn.disabled = true;
            btn.textContent = 'Отправляю...';

            fetch(contactForm.action, {
                method: 'POST',
                body: new FormData(contactForm),
                headers: { 'Accept': 'application/json' }
            }).then(function (r) {
                if (!r.ok) throw new Error('send error');
                btn.textContent = 'Отправлено ✓';
                contactForm.reset();
                setTimeout(function () {
                    window.closeContactModal();
                    btn.disabled = false;
                    btn.textContent = oldText;
                }, 1200);
            }).catch(function () {
                btn.disabled = false;
                btn.textContent = oldText;
                alert('Не получилось отправить. Проверьте связь и попробуйте ещё раз.');
            });
        });
    }

    /* ==========================================================
       ИНТЕРАКТИВ СТРАНИЦ (бывший main.js, без смайликов)
       ========================================================== */

    // AOS: проявление секций.
    // disable при prefers-reduced-motion — иначе анимации мешают.
    function initAOS() {
        if (window.AOS && typeof window.AOS.init === 'function') {
            var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            window.AOS.init({ once: true, duration: 700, offset: 80, disable: reduce });
        }
    }
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initAOS);
    } else initAOS();

    // Кнопка «Наверх» — ставим dataset.bound, чтобы inline-фолбэк в index.html
    // не навесил второй обработчик.
    var topBtn = document.getElementById('scrollToTopBtn');
    if (topBtn && !topBtn.dataset.bound) {
        topBtn.dataset.bound = '1';
        var onScroll = function () { topBtn.classList.toggle('show', window.scrollY > 300); };
        window.addEventListener('scroll', onScroll, { passive: true });
        onScroll();
        topBtn.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
    }

    // ЗВЁЗДОЧКИ: делегирование — работает при любой разметке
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

    // Счётчик символов + лимит ввода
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

    // Форма отзыва → Formspree + модалка «Спасибо»
    var reviewForm = document.querySelector('.review-form');
    var thanksModal = document.getElementById('thanks-modal');

    function closeThanksModal() {
        if (thanksModal) thanksModal.classList.remove('active');
        if (reviewForm) reviewForm.reset();
        updateCounter();
        resetStars();
    }
    window.closeThanksModal = closeThanksModal;

    // Закрытие «Спасибо» только когда она реально открыта —
    // иначе Escape на странице сбрасывал заполненную форму отзыва.
    if (thanksModal) {
        thanksModal.addEventListener('click', function (e) {
            if (e.target.classList.contains('thanks-modal-overlay')) closeThanksModal();
        });
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && thanksModal.classList.contains('active')) closeThanksModal();
        });
    }

    if (reviewForm) {
        reviewForm.addEventListener('submit', function (e) {
            e.preventDefault();
            if (!selectedRating) {
                alert('Пожалуйста, выберите оценку — нажмите на звёздочки.');
                return;
            }
            var btn = reviewForm.querySelector('button[type="submit"]');
            if (btn) { btn.disabled = true; btn.textContent = 'Отправка...'; }
            fetch(reviewForm.action, {
                method: 'POST',
                body: new FormData(reviewForm),
                headers: { 'Accept': 'application/json' }
            }).then(function (res) {
                if (!res.ok) throw new Error('Ответ: ' + res.status);
                closeThanksModal();
                if (thanksModal) thanksModal.classList.add('active');
            }).catch(function () {
                alert('Не удалось отправить отзыв. Попробуйте позже.');
            }).finally(function () {
                if (btn) { btn.disabled = false; btn.textContent = 'Отправить отзыв'; }
            });
        });
    }

    // Карточки отзывов: рендер из reviews.json
    function escapeHtml(s) {
        return String(s == null ? '' : s)
            .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    }

    function starsHtml(rating) {
        var n = Math.max(0, Math.min(5, Math.round(Number(rating) || 0)));
        if (!n) return '<div class="review-icon">✦</div>';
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

    (function loadReviews() {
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
    })();

    // Копирование карты + подсказка «Скопировано!»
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
    };

    // Кнопка «Продолжить чтение» на главной.
    // ВАЖНО: saved — 0-based индекс. Если reader.js ждёт 1-based номер,
    // поменяйте href на 'reader.html?chapter=' + (saved + 1).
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
        if (!(saved > 0)) return; // новичок — оставляем «Читать первую книгу»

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

})();

/* --- Яндекс.Метрика (только JS, без HTML-тегов) --- */
(function (m, e, t, r, i, k, a) {
    m[i] = m[i] || function () { (m[i].a = m[i].a || []).push(arguments); };
    m[i].l = 1 * new Date();
    for (var j = 0; j < document.scripts.length; j++) { if (document.scripts[j].src === r) { return; } }
    k = e.createElement(t), a = e.getElementsByTagName(t)[0], k.async = 1, k.src = r, a.parentNode.insertBefore(k, a);
})(window, document, 'script', 'https://mc.yandex.ru/metrika/tag.js?id=114888044', 'ym');

ym(114888044, 'init', {
    ssr: true,
    webvisor: true,
    clickmap: true,
    ecommerce: 'dataLayer',
    referrer: document.referrer,
    url: location.href,
    accurateTrackBounce: true,
    trackLinks: true
});
