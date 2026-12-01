/* Альба-Маре — ночное небо: мерцающие звёзды поверх тёмного фона.
   Стили вшиты в скрипт, поэтому работает на любой странице сайта. */
(function () {
    var css = ''
        + '#sky-layer{position:fixed;inset:0;pointer-events:none;z-index:3;overflow:hidden;display:none;}'
        + '.dark-mode #sky-layer{display:block;}'
        + '.sky-star{position:absolute;background:#fff;border-radius:50%;opacity:0;'
        + 'box-shadow:0 0 4px 1px rgba(255,255,255,.7);'
        + 'animation:sky-twinkle var(--d,3s) ease-in-out infinite;}'
        + '@keyframes sky-twinkle{0%,100%{opacity:0}50%{opacity:.55}}'
        + '@media (prefers-reduced-motion: reduce){.sky-star{animation:none;opacity:.35}}';

    var style = document.createElement('style');
    style.textContent = css;
    document.head.appendChild(style);

    var layer = document.createElement('div');
    layer.id = 'sky-layer';

    for (var i = 0; i < 90; i++) {
        var s = document.createElement('span');
        s.className = 'sky-star';
        var size = (Math.random() * 1.6 + 1).toFixed(1);
        s.style.width = size + 'px';
        s.style.height = size + 'px';
        s.style.left = (Math.random() * 100).toFixed(2) + '%';
        s.style.top = (Math.random() * 100).toFixed(2) + '%';
        s.style.setProperty('--d', (2 + Math.random() * 4).toFixed(2) + 's');
        s.style.animationDelay = (Math.random() * 6).toFixed(2) + 's';
        layer.appendChild(s);
    }

    document.body.appendChild(layer);

    function isDark() {
        return document.documentElement.classList.contains('dark-mode') ||
               document.body.classList.contains('dark-mode');
    }
    function apply() {
        layer.classList.toggle('active', isDark());
    }
    apply();

    var obs = new MutationObserver(apply);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    if (document.body) obs.observe(document.body, { attributes: true, attributeFilter: ['class'] });
})();
