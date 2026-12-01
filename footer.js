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

                <!-- Бренд -->
                <div class="footer-brand">
                    <h3><span class="footer-anchor">⚓</span> Альба-Маре</h3>
                    <p>«Свет, рождённый морем» — история, которую можно читать бесплатно,
                    без регистрации и рекламы. Новые главы — по мере написания.</p>

                    <nav class="footer-nav" aria-label="Навигация в подвале">
                        <a href="index.html">Главная</a>
                        <a href="reader.html">Читалка</a>
                        <a href="universe.html">Вселенная</a>
                        <a href="author.html">Автор</a>
                    </nav>
                </div>

                <!-- Автор -->
                <div class="footer-author">
                    <h4>Автор</h4>
                    <p>Вопросы о книге, иллюстрациях или найденная опечатка —
                    пишите, я читаю всё.</p>

                    <div class="footer-author-links">
                        <a class="author-link vk" href="https://vk.com/" target="_blank" rel="noopener">
                            <svg viewBox="0 0 24 24" aria-hidden="true">
                                <path d="M13.1 18.5c-5.3 0-8.4-3.7-8.5-9.9h2.7c.1 4.6 2.1 6.5 3.7 6.9V8.6h2.5v3.9c1.6-.2 3.2-2 3.8-3.9h2.5c-.4 2.4-2.1 4.2-3.3 4.9 1.2.6 3.1 2.2 3.8 5h-2.8c-.6-1.8-2-3.3-4-3.5v3.5h-.4z"/>
                            </svg>
                            ВКонтакте
                        </a>
                        <a class="author-link mail" href="mailto:avtor@alba-mare.ru">avtor@alba-mare.ru</a>
                    </div>

                    <a class="author-page-link" href="author.html">Подробнее об авторе →</a>
                </div>
            </div>

            <!-- Нижняя строка -->
            <div class="footer-bottom">
                <div class="footer-copy">© 2026 Иванов&nbsp;Д.&nbsp;Ю. Все права на тексты и иллюстрации защищены.</div>
                <div class="footer-legal">
                    <a href="#">Политика конфиденциальности</a>
                    <span>Сайт не собирает персональные данные</span>
                </div>
            </div>
        </div>
    </footer>`;
})();
