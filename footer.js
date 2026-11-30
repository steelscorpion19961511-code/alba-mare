/* =========================================
   ALBA-MARE — подвал сайта (footer.js)
   Единый подвал для всех страниц: вставляет разметку
   в контейнер <div id="site-footer"></div>.

   Как подключить на новой странице:
   1. В <head> после mobile.css:  <link rel="stylesheet" href="footer.css">
   2. Перед </body>:              <div id="site-footer"></div>
                                  <script src="footer.js"></script>
   Контент подвала правится ТОЛЬКО в этом файле.
   ========================================= */

(function () {
    var FOOTER_HTML = `
        <footer class="site-footer">
            <img src="images/decor/August1.png" alt="" class="footer-character" aria-hidden="true">

            <div class="footer-inner">
                <!-- Навигация: раскомментируйте, когда будут готовы страницы для ссылок
                <nav class="footer-nav">
                    <a href="index.html">Главная</a>
                    <a href="reader.html">Читать</a>
                    <a href="universe.html">Вселенная</a>
                </nav>
                -->

                <p class="footer-copy">&copy; 2026 Иванов&nbsp;Д.&nbsp;Ю.</p>
            </div>
        </footer>
    `;

    function renderFooter() {
        var host = document.getElementById('site-footer');
        if (!host) return; // контейнера на странице нет — подвал не вставляем
        host.innerHTML = FOOTER_HTML;
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', renderFooter);
    } else {
        renderFooter();
    }
})();
