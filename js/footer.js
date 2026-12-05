/* ==========================================================
   Альба-Маре — единый подвал сайта (footer.js)
   Разметка + логика. Стили — в footer.css.
   ========================================================== */

(function () {
    var container = document.getElementById('site-footer');
    if (!container) return;

    container.innerHTML = `
    <footer class="site-footer">
        <!-- Август сидит на границе подвала -->
        <img src="images/decor/August1.png" alt="" class="footer-character" aria-hidden="true">

        <div class="footer-inner">
            <div class="footer-grid">

                <!-- Одна строка: копирайт, политика и заказ сайтов -->
                <div class="footer-bottom">
                    <span class="footer-copy">© 2026 Иванов&nbsp;Д.&nbsp;Ю.</span>
                    <span class="footer-sep">·</span>
                    <a href="#" id="open-policy-btn" class="footer-policy-link">Политика конфиденциальности</a>
                    <span class="footer-sep">·</span>
                    <a href="#" id="open-services-btn" class="footer-policy-link">Создание сайтов на заказ</a>
                </div>

                <!-- Кнопки: справа -->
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

    <!-- Модалка обратной связи: как у отзывов, но без звёзд и смайликов -->
    <div class="review-modal-overlay" id="contact-modal-overlay" hidden>
        <div class="review-modal">
            <button class="review-modal-close" type="button" data-close-contact title="Закрыть">✕</button>
            <div class="review-form-wrapper">
                <h3 class="serif" style="font-size: 28px; color: var(--accent-sea); margin-bottom: 10px;">Обратная связь</h3>
                <p style="color: var(--text-muted); font-size: 15px; margin-bottom: 20px;">Напишите мне — отвечу лично.</p>
                <form action="https://formspree.io/f/xzerdyby" method="POST" class="contact-form">
                    <div class="form-row">
                        <div class="form-group">
                            <label>Ваше имя</label>
                            <input type="text" name="name" required placeholder="Август" minlength="2" maxlength="50">
                        </div>
                        <div class="form-group">
                            <label>Email</label>
                            <input type="email" name="email" required placeholder="your@email.com">
                        </div>
                    </div>
                    <div class="form-group">
                        <label>Тема обращения</label>
                        <input type="text" name="subject" required placeholder="О чём хотите написать?" minlength="3" maxlength="100" id="contact-subject">
                    </div>
                    <div class="form-group">
                        <label>Сообщение:</label>
                        <textarea name="message" required rows="6" placeholder="Ваше сообщение..." minlength="10" maxlength="1000" style="min-height: 140px;"></textarea>
                    </div>
                    <button type="submit" class="btn btn-red" style="width: 100%;">Отправить</button>
                </form>
            </div>
        </div>
    </div>

    <!-- Модалка заказа сайтов -->
    <div class="review-modal-overlay" id="services-modal-overlay" hidden>
        <div class="review-modal" style="width: min(620px, calc(100% - 40px));">
            <button class="review-modal-close" type="button" data-close-services title="Закрыть">✕</button>
            <h3 class="serif" style="font-size: 26px; color: var(--accent-sea); margin-bottom: 16px;">Создание сайтов на заказ</h3>
            <div style="font-size: 15px; color: var(--text-muted); line-height: 1.7;">
                <p style="margin-bottom: 14px;">Этот сайт я написал сам — без конструкторов и шаблонов, вручную: HTML, CSS, JavaScript. Так же я могу сделать сайт для вас.</p>
                <p style="margin-bottom: 14px;"><strong style="color: var(--text-main);">Что делаю:</strong> одностраничные и двухстраничные сайты — визитки, портфолио, страницы книги или проекта. Включая мобильную версию, тёмную тему и подключение форм обратной связи.</p>
                <p style="margin-bottom: 14px;"><strong style="color: var(--text-main);">Как это выглядит:</strong> сначала обсуждаем идею и что должно быть на сайте, затем я показываю макет и вношу правки, пока не понравится. Сайт остаётся полностью вашим — исходники передаю вам.</p>
                <p style="margin-bottom: 0;">Напишите через форму — расскажу о сроках и цене под вашу задачу.</p>
            </div>
            <button type="button" class="btn btn-red" style="width: 100%; margin-top: 22px;" id="services-contact-btn">Написать мне</button>
        </div>
    </div>

    <!-- Модалка политики конфиденциальности -->
    <div class="review-modal-overlay" id="policy-modal-overlay" hidden>
        <div class="review-modal" style="width: min(620px, calc(100% - 40px));">
            <button class="review-modal-close" type="button" data-close-policy title="Закрыть">✕</button>
            <h3 class="serif" style="font-size: 26px; color: var(--accent-sea); margin-bottom: 16px;">Политика конфиденциальности</h3>
            <div style="font-size: 15px; color: var(--text-muted); line-height: 1.7;">
                <p style="margin-bottom: 14px;">Сайт «Альба-Маре» — личный проект автора. Здесь нет регистрации, аккаунтов и рекламы.</p>
                <p style="margin-bottom: 14px;"><strong style="color: var(--text-main);">Статистика посещений.</strong> На сайте работает счётчик Яндекс.Метрики: он анонимно собирает сведения о посещениях — какие страницы открываются, сколько времени на них проводят, с какого типа устройства. В этих данных нет вашего имени, и меня они интересуют только как автору: чтобы понимать, сколько людей читает книгу.</p>
                <p style="margin-bottom: 14px;"><strong style="color: var(--text-main);">Запись действий.</strong> Метрика также записывает обезличенные действия на странице — прокрутку и движения курсора. Я использую это, чтобы понять, удобно ли читать главы, и не буду публиковать или передавать эти записи третьим лицам. Подробнее об обработке данных — в <a href="https://yandex.ru/legal/confidential/" target="_blank" rel="noopener" style="color: var(--accent-sea);">политике конфиденциальности Яндекса</a>.</p>
                <p style="margin-bottom: 14px;"><strong style="color: var(--text-main);">Письма и отзывы.</strong> Если вы отправляете отзыв или сообщение через формы сайта, я получаю указанные вами имя, email и текст. Они используются только для ответа вам, не публикуются и не рассылаются. Доставку писем выполняет сервис Formspree как технический посредник.</p>
                <p style="margin-bottom: 14px;"><strong style="color: var(--text-main);">Файлы cookie.</strong> Сайт хранит в вашем браузере выбранную тему оформления (светлая или тёмная). Свои cookie ставит и Яндекс.Метрика — они нужны для работы счётчика. Ни те, ни другие не содержат личных данных.</p>
                <p style="margin-bottom: 0;">Если хотите, чтобы ваши имя или email были удалены из переписки, напишите через форму обратной связи — сделаю это в течение нескольких дней.</p>
            </div>
            <button type="button" class="btn btn-red" style="width: 100%; margin-top: 22px;" data-close-policy>Понятно</button>
        </div>
    </div>`;

    // --- Модалка обратной связи ---
    var contactOverlay = document.getElementById('contact-modal-overlay');

    window.openContactModal = function (prefillSubject) {
        if (!contactOverlay) return;
        if (prefillSubject) {
            var subjectInput = document.getElementById('contact-subject');
            if (subjectInput) subjectInput.value = prefillSubject;
        }
        contactOverlay.hidden = false;
        document.body.style.overflow = 'hidden';
    };
    window.closeContactModal = function () {
        if (!contactOverlay) return;
        contactOverlay.hidden = true;
        document.body.style.overflow = '';
    };

    var openBtn = document.getElementById('open-contact-btn');
    if (openBtn) {
        openBtn.addEventListener('click', function (e) {
            e.preventDefault();
            window.openContactModal();
        });
    }
    if (contactOverlay) {
        contactOverlay.addEventListener('click', function (e) {
            if (e.target === contactOverlay) window.closeContactModal();
        });
        contactOverlay.querySelectorAll('[data-close-contact]').forEach(function (btn) {
            btn.addEventListener('click', window.closeContactModal);
        });
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && !contactOverlay.hidden) window.closeContactModal();
        });
    }

    // --- Модалка заказа сайтов ---
    var servicesOverlay = document.getElementById('services-modal-overlay');
    var servicesOpenBtn = document.getElementById('open-services-btn');
    var servicesContactBtn = document.getElementById('services-contact-btn');

    function openServicesModal() {
        if (!servicesOverlay) return;
        servicesOverlay.hidden = false;
        document.body.style.overflow = 'hidden';
    }
    function closeServicesModal() {
        if (!servicesOverlay) return;
        servicesOverlay.hidden = true;
        document.body.style.overflow = '';
    }
    if (servicesOpenBtn) {
        servicesOpenBtn.addEventListener('click', function (e) {
            e.preventDefault();
            openServicesModal();
        });
    }
    if (servicesContactBtn) {
        servicesContactBtn.addEventListener('click', function () {
            closeServicesModal();
            window.openContactModal('Заказ сайта');
        });
    }
    if (servicesOverlay) {
        servicesOverlay.addEventListener('click', function (e) {
            if (e.target === servicesOverlay) closeServicesModal();
        });
        servicesOverlay.querySelectorAll('[data-close-services]').forEach(function (btn) {
            btn.addEventListener('click', closeServicesModal);
        });
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && !servicesOverlay.hidden) closeServicesModal();
        });
    }

    // --- Модалка политики конфиденциальности ---
    var policyOverlay = document.getElementById('policy-modal-overlay');
    var policyOpenBtn = document.getElementById('open-policy-btn');

    function openPolicyModal() {
        if (!policyOverlay) return;
        policyOverlay.hidden = false;
        document.body.style.overflow = 'hidden';
    }
    function closePolicyModal() {
        if (!policyOverlay) return;
        policyOverlay.hidden = true;
        document.body.style.overflow = '';
    }
    if (policyOpenBtn) {
        policyOpenBtn.addEventListener('click', function (e) {
            e.preventDefault();
            openPolicyModal();
        });
    }
    if (policyOverlay) {
        policyOverlay.addEventListener('click', function (e) {
            if (e.target === policyOverlay) closePolicyModal();
        });
        policyOverlay.querySelectorAll('[data-close-policy]').forEach(function (btn) {
            btn.addEventListener('click', closePolicyModal);
        });
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && !policyOverlay.hidden) closePolicyModal();
        });
    }

    // --- Отправка без редиректа: AJAX через fetch ---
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
})();

// --- Яндекс.Метрика (только JS, без HTML-тегов) ---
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
