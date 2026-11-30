/* ============================================================
   ПОДВАЛ САЙТА АЛЬБА-МАРЕ
   ------------------------------------------------------------
   Чтобы отредактировать подвал, меняйте разметку внутри
   footerHTML — больше никуда лезть не нужно.
   Заготовленные блоки раскомментируйте по мере надобности.
   ============================================================ */

(function () {
    var footerHTML = `
    <footer class="site-footer">
        <!-- Август сидит на разделительной черте -->
        <img src="images/decor/August1.png" alt="" class="footer-character" aria-hidden="true">

        <div class="footer-inner">
            <!-- Навигация: раскомментируйте и заполните, когда появятся страницы
            <nav class="footer-nav">
                <a href="reader.html">Читать</a>
                <a href="universe.html">Вселенная</a>
                <a href="#">Контакты</a>
            </nav>
            -->

            <p class="footer-copy">&copy; 2026 Иванов&nbsp;Д.&nbsp;Ю.</p>
        </div>
    </footer>`;

    var mount = document.getElementById('site-footer');
    if (mount) {
        mount.innerHTML = footerHTML;
    }
})();
