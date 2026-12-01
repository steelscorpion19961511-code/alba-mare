/* Альба-Маре — небо: солнце в светлой теме, мерцающие звёзды в тёмной */
(function () {
    var sky = document.createElement('div');
    sky.id = 'sky-layer';

    // 90 звёзд со случайным положением, размером и ритмом мерцания
    for (var i = 0; i < 90; i++) {
        var s = document.createElement('span');
        s.className = 'sky-star';
        var size = (Math.random() * 2 + 1).toFixed(1);
        s.style.width = size + 'px';
        s.style.height = size + 'px';
        s.style.left = (Math.random() * 100).toFixed(2) + '%';
        s.style.top = (Math.random() * 100).toFixed(2) + '%';
        s.style.animationDelay = (Math.random() * 6).toFixed(2) + 's';
        s.style.animationDuration = (2 + Math.random() * 4).toFixed(2) + 's';
        sky.appendChild(s);
    }

    var sun = document.createElement('div');
    sun.className = 'sky-sun';
    sky.appendChild(sun);

    document.body.appendChild(sky);

    function isDark() {
        return document.documentElement.classList.contains('dark-mode') ||
               document.body.classList.contains('dark-mode');
    }
    function apply() {
        sky.classList.toggle('night', isDark());
        sky.classList.toggle('day', !isDark());
    }
    apply();

    // переключатель темы меняет класс — ловим это и перестраиваем небо
    var obs = new MutationObserver(apply);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    if (document.body) obs.observe(document.body, { attributes: true, attributeFilter: ['class'] });
})();
