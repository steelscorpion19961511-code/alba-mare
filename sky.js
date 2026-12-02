/* Альба-Маре — ночное небо: мерцающие звёзды и метеоры.
   Стили вшиты в скрипт, работает на любой странице сайта. */
(function () {
    var css = ''
        + '#sky-layer{position:fixed;inset:0;pointer-events:none;z-index:3;overflow:hidden;display:none;}'
        + '.dark-mode #sky-layer{display:block;}'
        + '.sky-star{position:absolute;background:#fff;border-radius:50%;opacity:0;'
        + 'box-shadow:0 0 4px 1px rgba(255,255,255,.7);'
        + 'animation:sky-twinkle var(--d,3s) ease-in-out infinite;}'
        + '@keyframes sky-twinkle{0%,100%{opacity:0}50%{opacity:.55}}'

        /* метеор: голова летит, хвост тянется за ней и колышется */
        + '.meteor{position:absolute;width:0;height:0;opacity:0;'
        + 'transform:translate(0,0) rotate(-32deg);}'
        + '.meteor-head{position:absolute;width:7px;height:7px;border-radius:50%;'
        + 'background:radial-gradient(circle,#fff 0%,rgba(255,255,255,.7) 35%,rgba(255,255,255,0) 72%);}'
        + '.meteor-tail{position:absolute;right:3px;top:2.5px;width:150px;height:2px;'
        + 'transform-origin:right center;border-radius:2px;'
        + 'background:linear-gradient(90deg,rgba(255,255,255,0) 0%,rgba(255,255,255,.25) 55%,rgba(255,255,255,.75) 100%);}'
        + '.meteor.fly{animation:meteor-fly 1.2s cubic-bezier(.2,.55,.45,1) forwards;}'
        + '.meteor.fly .meteor-tail{animation:meteor-tail 1.2s cubic-bezier(.2,.55,.45,1) forwards;}'
        + '@keyframes meteor-fly{'
        + '0%{opacity:0;transform:translate(0,0) rotate(-32deg);}'
        + '12%{opacity:1;}'
        + '82%{opacity:.9;}'
        + '100%{opacity:0;transform:translate(620px,390px) rotate(-32deg);}}'
        + '@keyframes meteor-tail{'
        + '0%{transform:scaleX(.12) rotate(0deg);}'
        + '22%{transform:scaleX(.45) rotate(4deg);}'
        + '48%{transform:scaleX(.8) rotate(-3deg);}'
        + '72%{transform:scaleX(.95) rotate(2deg);}'
        + '100%{transform:scaleX(1.08) rotate(0deg);}}'
        + '@media (prefers-reduced-motion: reduce){'
        + '.sky-star{animation:none;opacity:.35}'
        + '.meteor{display:none;}}';

    var style = document.createElement('style');
    style.textContent = css;
    document.head.appendChild(style);

    var layer = document.createElement('div');
    layer.id = 'sky-layer';

    // звёзды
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

    // метеоры: раз в 20–40 секунд, только в ночной теме
    function isDark() {
        return document.documentElement.classList.contains('dark-mode') ||
               document.body.classList.contains('dark-mode');
    }

    function spawn() {
        if (isDark()) {
            var m = document.createElement('span');
            m.className = 'meteor';
            m.style.left = (Math.random() * 55 - 5).toFixed(1) + '%';
            m.style.top = (Math.random() * 38).toFixed(1) + '%';
            m.innerHTML = '<span class="meteor-tail"></span><span class="meteor-head"></span>';
            layer.appendChild(m);
            m.classList.add('fly');
            setTimeout(function () { m.remove(); }, 1300);
        }
        setTimeout(spawn, 20000 + Math.random() * 20000);
    }

    setTimeout(spawn, 8000);
})();
