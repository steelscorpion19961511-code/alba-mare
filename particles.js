/* Альба-Маре — дневные искры: золотые блики, дрейфующие в hero */
(function () {
    var css = ''
        + '.spark-field{position:absolute;inset:0;overflow:hidden;pointer-events:none;'
        + 'z-index:2;}'
        + '.dark-mode .spark-field{display:none;}'
        + '.spark-p{position:absolute;bottom:-10px;border-radius:50%;'
        + 'background:radial-gradient(circle,#ffe9a8 0%,#f7d070 60%,rgba(247,208,112,0) 100%);'
        + 'animation:spark-rise var(--d,18s) linear infinite;}'
        + '@keyframes spark-rise{'
        + '0%{transform:translate(0,0);opacity:0;}'
        + '12%{opacity:.8;}'
        + '40%{transform:translate(14px,-45%);opacity:.55;}'
        + '65%{transform:translate(-10px,-70%);opacity:.7;}'
        + '88%{opacity:.3;}'
        + '100%{transform:translate(6px,-105%);opacity:0;}}'
        + '@media (prefers-reduced-motion: reduce){.spark-p{animation:none;opacity:0;}}';

    var style = document.createElement('style');
    style.textContent = css;
    document.head.appendChild(style);

    var hosts = document.querySelectorAll('.hero, .universe-hero');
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
        hosts[h].appendChild(field);
    }
})();
