/* Альба-Маре — атмосфера: ночные звёзды и дневные искры.
   Один скрипт вместо двух: создаёт оба слоя, показывает нужный
   по теме сайта (CSS сам решает — .dark-mode управляет видимостью).
   Работает на любой странице, стили вшиты. */
(function () {

    /* --- Стили обоих слоёв --- */
    var css = ''
        // Ночное небо: мерцающие звёзды (видны только в тёмной теме)
        + '#sky-layer{position:fixed;inset:0;pointer-events:none;z-index:3;overflow:hidden;display:none;}'
        + '.dark-mode #sky-layer{display:block;}'
        + '.sky-star{position:absolute;background:#fff;border-radius:50%;opacity:0;'
        + 'box-shadow:0 0 4px 1px rgba(255,255,255,.7);'
        + 'animation:sky-twinkle var(--d,3s) ease-in-out infinite;}'
        + '@keyframes sky-twinkle{0%,100%{opacity:0}50%{opacity:.55}}'
        + '@media (prefers-reduced-motion: reduce){.sky-star{animation:none;opacity:.35}}'
        // Дневные искры: золотые блики (видны только в светлой теме)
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

    /* --- Универсальный конструктор слоя частиц ---
       opts: count, sizeMin/sizeMax, durMin/durMax (сек),
             delayMin/delayMax (сек), pos ('top' | 'bottom') */
    function makeLayer(id, cls, opts) {
        var layer = document.createElement('div');
        layer.id = id;

        for (var i = 0; i < opts.count; i++) {
            var p = document.createElement('span');
            p.className = cls;
            var size = (Math.random() * opts.sizeMax - opts.sizeMin + opts.sizeMin).toFixed(1);
            p.style.width = size + 'px';
            p.style.height = size + 'px';
            p.style.left = (Math.random() * 100).toFixed(2) + '%';
            p.style[opts.pos] = (Math.random() * 100).toFixed(2) + '%';
            p.style.setProperty('--d', (opts.durMin + Math.random() * (opts.durMax - opts.durMin)).toFixed(2) + 's');
            p.style.animationDelay = (opts.delayMin + Math.random() * (opts.delayMax - opts.delayMin)).toFixed(2) + 's';
            layer.appendChild(p);
        }

        document.body.appendChild(layer);
        return layer;
    }

    /* Звёзды: 90 штук, по всему экрану, мерцание 2–6 с */
    makeLayer('sky-layer', 'sky-star', {
        count: 90,
        sizeMin: 1,   sizeMax: 2.6,
        durMin: 2,    durMax: 6,
        delayMin: 0,  delayMax: 6,
        pos: 'top'
    });

    /* Искры: 26 штук, поднимаются снизу, всплытие 14–28 с */
    makeLayer('spark-layer', 'spark-p', {
        count: 26,
        sizeMin: 2,    sizeMax: 5.5,
        durMin: 14,    durMax: 28,
        delayMin: -20, delayMax: 0,
        pos: 'bottom'
    });

})();
