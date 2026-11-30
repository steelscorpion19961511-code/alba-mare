/* ==========================================================
   Альба-Маре — единый подвал сайта (footer.js)
   Перед релизом замените две заглушки ниже: VK_URL и PRIVACY_URL
   ========================================================== */

(function () {
    var VK_URL = 'https://vk.com/ваш_адрес';   // ← замените на адрес сообщества
    var PRIVACY_URL = 'privacy.html';           // ← замените, если страница в другом месте
    var FORMSPREE = 'https://formspree.io/f/xzerdyby';

    var container = document.getElementById('site-footer');
    if (!container) return;

    container.innerHTML = `
    <footer class="site-footer">
        <img src="images/decor/August1.png" alt="" class="footer-character" aria-hidden="true">

        <div class="footer-inner">
            <div class="footer-col footer-col-left">
                <div class="footer-logo">⛵ Альба-Маре</div>
                <p class="footer-tagline">Цикл «Свет, рождённый морем» — читайте онлайн бесплатно, без регистрации и рекламы.</p>
            </div>

            <div class="footer-col footer-col-right">
                <p class="footer-author-note">Понравилась книга? Напишите автору — о книге, иллюстрациях или найденной опечатке. Я читаю всё.</p>
                <div class="footer-buttons">
                    <a class="footer-btn footer-btn-vk" href="${VK_URL}" target="_blank" rel="noopener noreferrer">
                        <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M13.16 18.99c.61 0 .86-.4.85-.91-.03-1.92.71-2.95 2.06-1.6 1.49 1.48 1.8 2.52 3.6 2.52h3.2c.81 0 1.2-.27 1.2-.83 0-2.21-2.77-5.53-5.27-7.76-.8-.71-.87-1.03 0-2.02 1.42-1.66 3.9-3.57 3.9-5.81 0-1.03-.71-1.58-1.83-1.58h-3.2c-.87 0-1.35.55-1.66 1.32-1.02 2.49-3.19 5.73-4.37 5.73-.54 0-.71-.47-.71-1.29V3.22c0-.97-.29-1.44-1.08-1.44H2.07C1.45 1.78 1.09 2.22 1.09 2.69c0 2.31 2.79 5.92 5.27 8.45 2.48 2.53 3.66 3.25 3.66 4.52 0 .82-.41 1.34-1.07 1.34z"/></svg>
                        <span>Мы в ВКонтакте</span>
                    </a>
                    <button class="footer-btn footer-btn-mail" id="footer-write-btn" type="button">
                        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"></rect><path d="M22 6l-10 7L2 6"></path></svg>
                        <span>Написать мне</span>
                    </button>
                </div>
            </div>
        </div>

        <div class="footer-bottom">
            <p class="footer-copy">&copy; 2026 Иванов&nbsp;Д.&nbsp;Ю. Все права на тексты защищены.</p>
            <a class="footer-privacy" href="${PRIVACY_URL}">Политика конфиденциальности</a>
        </div>
    </footer>

    <div class="write-modal-overlay" id="write-modal" hidden>
        <div class="write-modal" role="dialog" aria-modal="true" aria-label="Написать автору">
            <button class="write-modal-close" id="write-modal-close" type="button" aria-label="Закрыть">&times;</button>
            <h3 class="write-modal-title">Написать автору</h3>
            <p class="write-modal-sub">Письмо придёт мне на почту — отвечу лично.</p>
            <form id="write-form" novalidate>
                <label class="write-label">Ваше имя
                    <input type="text" name="name" required minlength="2" maxlength="50" placeholder="Август">
                </label>
                <label class="write-label">Email
                    <input type="email" name="email" required placeholder="your@email.com">
                </label>
                <label class="write-label">Сообщение
                    <textarea name="message" required rows="4" minlength="10" maxlength="1000" placeholder="Ваше сообщение…"></textarea>
                </label>
                <input type="hidden" name="_subject" value="Сообщение с сайта Альба-Маре (форма «Написать мне»)">
                <button type="submit" class="footer-btn footer-btn-mail write-submit" id="write-submit">Отправить</button>
                <p class="write-consent">Отправляя сообщение, вы соглашаетесь на обработку имени и email для ответа вам.</p>
                <p class="write-error" id="write-error" hidden>Не получилось отправить. Попробуйте ещё раз или напишите мне в ВКонтакте.</p>
            </form>
        </div>
    </div>`;

    // --- Модалка ---
    var modal = document.getElementById('write-modal');
    var openBtn = document.getElementById('footer-write-btn');
    var closeBtn = document.getElementById('write-modal-close');
    var form = document.getElementById('write-form');
    var submitBtn = document.getElementById('write-submit');
    var errorBox = document.getElementById('write-error');
    var lastFocus = null;

    function openModal() {
        lastFocus = document.activeElement;
        modal.hidden = false;
        document.body.style.overflow = 'hidden';
        errorBox.hidden = true;
        setTimeout(function () { form.elements['name'].focus(); }, 50);
    }
    function closeModal() {
        modal.hidden = true;
        document.body.style.overflow = '';
        if (lastFocus) lastFocus.focus();
    }

    openBtn.addEventListener('click', openModal);
    closeBtn.addEventListener('click', closeModal);
    modal.addEventListener('click', function (e) { if (e.target === modal) closeModal(); });
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && !modal.hidden) closeModal();
    });

    // --- Отправка на Formspree ---
    form.addEventListener('submit', function (e) {
        e.preventDefault();
        errorBox.hidden = true;

        // ВАЖНО: обращаемся к полям через form.elements,
        // потому что form.name — это свойство самой формы, а не поле ввода
        var name = form.elements['name'].value.trim();
        var email = form.elements['email'].value.trim();
        var message = form.elements['message'].value.trim();

        if (name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || message.length < 10) {
            errorBox.textContent = 'Проверьте поля: имя от 2 символов, корректный email, сообщение от 10 символов.';
            errorBox.hidden = false;
            return;
        }

        submitBtn.disabled = true;
        submitBtn.textContent = 'Отправляю…';

        fetch(FORMSPREE, {
            method: 'POST',
            headers: { 'Accept': 'application/json' },
            body: new FormData(form)
        })
        .then(function (resp) {
            if (!resp.ok) throw new Error('send error');
            submitBtn.textContent = 'Спасибо! ✓';
            form.reset();
            setTimeout(function () {
                closeModal();
                submitBtn.disabled = false;
                submitBtn.textContent = 'Отправить';
            }, 1800);
        })
        .catch(function () {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Отправить';
            errorBox.textContent = 'Не получилось отправить. Попробуйте ещё раз или напишите мне в ВКонтакте.';
            errorBox.hidden = false;
        });
    });
})();
