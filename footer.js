/* ==========================================================
   Альба-Маре — единый подвал сайта (footer.js)
   Редактируйте РАЗМЕТКУ ниже — она одинакова на всех страницах.
   Стили — в footer.css.
   ========================================================== */

(function () {
    var container = document.getElementById('site-footer');
    if (!container) return;

    container.innerHTML = `
    <footer class="site-footer">
        <img src="images/decor/August1.png" alt="" class="footer-character" aria-hidden="true">

        <!-- === НАВИГАЦИЯ ПОДВАЛА ===
        <nav class="footer-nav">
            <a href="index.html">Главная</a>
            <a href="reader.html">Читалка</a>
            <a href="universe.html">Вселенная</a>
        </nav>
        -->

        <p class="footer-copy">&copy; 2026 Иванов&nbsp;Д.&nbsp;Ю.</p>
    </footer>`;
})();
