/* Альба-Маре — дневные искры: золотые блики поверх всего, как ночное небо.
   Слой фиксированный, живёт на теле страницы — не зависит от разметки hero. */
(function () {
    var css = ''
        + '#spark-layer{position:fixed;inset:0;pointer-events:none;z-index:3;overflow:hidden;}'
        + '.dark-mode #spark-layer{display:none;}'
        + '.spark-p{position:absolute;bottom:-12px;border-radius:50%;'
        + 'background:radial-gradient(circle,#ffe9a8 0%,#f7d070 55%,rgba(247,208,112,0) 100%);'
        + 'animation:spark-rise var(--d,18s) linear infinite;}'
        + '@keyframes spark-rise{'
        + '0%{transform:translate(0,0);opacity:0;}'
        + '10%{opacity:.7;}'
        + '35%{transform:translate(18px,-40vh);opacity:.5;}'
        + '60%{transform:translate(-12px,-70vh);opacity:.65;}'
        + '85%{opacity:.3;}'
        + '100%{transform:translate(8px,-115vh);opacity:0;}}'
        + '@media (prefers-reduced-motion: reduce){.spark-p{animation:none;opacity:0;}}';

    var style = document.createElement('style');
    style.textContent = css;
    document.head.appendChild(style);

    var layer = document.createElement('div');
    layer.id = 'spark-layer';

    for (var i = 0; i < 26; i++) {
        var p = document.createElement('span');
        p.className = 'spark-p';
        var size = (Math.random() * 3.5 + 2).toFixed(1);
        p.style.width = size + 'px';
        p.style.height = size + 'px';
        p.style.left = (Math.random() * 100).toFixed(2) + '%';
        p.style.setProperty('--d', (14 + Math.random() * 14).toFixed(1) + 's');
        p.style.animationDelay = (-Math.random() * 20).toFixed(1) + 's';
        layer.appendChild(p);
    }

    document.body.appendChild(layer);
})();
