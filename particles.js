/* Альба-Маре — дневные искры: золотые блики, дрейфующие в hero.
   Двигаемся в vh, а не в процентах: проценты считаются от размера искры. */
(function () {
    var css = ''
        + '.spark-field{position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:2;}'
        + '.dark-mode .spark-field{display:none;}'
        + '.spark-p{position:absolute;bottom:-12px;border-radius:50%;'
        + 'background:radial-gradient(circle,#ffe9a8 0%,#f7d070 55%,rgba(247,208,112,0) 100%);'
        + 'animation:spark-rise var(--d,18s) linear infinite;}'
        + '@keyframes spark-rise{'
        + '0%{transform:translate(0,0);opacity:0;}'
        + '10%{opacity:.85;}'
        + '35%{transform:translate(18px,-40vh);opacity:.6;}'
        + '60%{transform:translate(-12px,-70vh);opacity:.75;}'
        + '85%{opacity:.35;}'
        + '100%{transform:translate(8px,-115vh);opacity:0;}}'
        + '@media (prefers-reduced-motion: reduce){.spark-p{animation:none;opacity:0;}}';

    var style = document.createElement('style');
    style.textContent = css;
    document.head.appendChild(style);

    var hosts = document.querySelectorAll('.hero, .universe-hero');
    if (!hosts.length) return;

    for (var h = 0; h < hosts.length; h++) {
        var field = document.createElement('div');
        field.className = 'spark-field';
        for (var i = 0; i < 22; i++) {
            var p = document.createElement('span');
            p.className = 'spark-p';
            var size = (Math.random() * 3.5 + 2).toFixed(1);
            p.style.width = size + 'px';
            p.style.height = size + 'px';
            p.style.left = (Math.random() * 100).toFixed(2) + '%';
            p.style.setProperty('--d', (14 + Math.random() * 14).toFixed(1) + 's');
            p.style.animationDelay = (-Math.random() * 20).toFixed(1) + 's';
            field.appendChild(p);
        }
        hosts[h].prepend(field); // первой — чтобы текст героя рисовался поверх искр
    }
})();
