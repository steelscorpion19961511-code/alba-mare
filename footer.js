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

                <!-- Одна строка: копирайт и политика по центру -->
                <div class="footer-bottom">
                    <span class="footer-copy">© 2026 Иванов&nbsp;Д.&nbsp;Ю. Все права на тексты и иллюстрации защищены.</span>
                    <span class="footer-sep">·</span>
                    <a href="#" id="open-policy-btn" class="footer-policy-link">Политика конфиденциальности</a>
                </div>

                <!-- Кнопки: справа -->
                <div class="footer-author-links">
                    <a class="author-link vk" href="https://vk.com/" target="_blank" rel="noopener">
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
                        <input type="text" name="subject" required placeholder="О чём хотите написать?" minlength="3" maxlength="100">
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

    <!-- Модалка политики конфиденциальности -->
    <div class="review-modal-overlay" id="policy-modal-overlay" hidden>
        <div class="review-modal" style="width: min(620px, calc(100% - 40px));">
            <button class="review-modal-close" type="button" data-close-policy title="Закрыть">✕</button>
            <h3 class="serif" style="font-size: 26px; color: var(--accent-sea); margin-bottom: 16px;">Политика конфиденциальности</h3>
            <div style="font-size: 15px; color: var(--text-muted); line-height: 1.7;">
                <p style="margin-bottom: 14px;">Сайт «Альба-Маре» — личный проект автора и работает без регистрации, аккаунтов и рекламных трекеров.</p>
                <p style="margin-bottom: 14px;"><strong style="color: var(--text-main);">Что собирается:</strong> если вы отправляете отзыв или письмо через формы сайта, я получаю указанные вами имя, email и текст сообщения. Они используются только для ответа вам и не передаются третьим лицам, не публикуются и не рассылаются.</p>
                <p style="margin-bottom: 14px;"><strong style="color: var(--text-main);">Что не собирается:</strong> сайт не собирает персональные данные автоматически — ни историю посещений, ни данные устройств, ни местоположение. Формы обслуживает сервис Formspree, который выступает техническим посредником доставки писем.</p>
                <p style="margin-bottom: 14px;"><strong style="color: var(--text-main);">Файлы cookie:</strong> единственные данные, которые сайт хранит в вашем браузере, — выбранная тема оформления (светлая или тёмная). Они не покидают ваш браузер.</p>
                <p style="margin-bottom: 0;">Если хотите, чтобы ваши имя или email были удалены из переписки, напишите через форму обратной связи — сделаю это в течение нескольких дней.</p>
            </div>
            <button type="button" class="btn btn-red" style="width: 100%; margin-top: 22px;" data-close-policy>Понятно</button>
        </div>
    </div>`;

    // --- Модалка обратной связи ---
    var contactOverlay = document.getElementById('contact-modal-overlay');

    window.openContactModal = function () {
        if (!contactOverlay) return;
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
