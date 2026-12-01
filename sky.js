/* Альба-Маре — небо внутри hero: солнце днём, мерцающие звёзды ночью */
(function () {
    function buildSky(host) {
        var sky = document.createElement('div');
        sky.className = 'sky-layer';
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
        host.appendChild(sky);
        return sky;
    }

    var skies = [];
    var hosts = document.querySelectorAll('.hero, .universe-hero');
    for (var i = 0; i < hosts.length; i++) skies.push(buildSky(hosts[i]));
    if (!skies.length) return;

    function isDark() {
        return document.documentElement.classList.contains('dark-mode') ||
               document.body.classList.contains('dark-mode');
    }
    function apply() {
        skies.forEach(function (sky) {
            sky.classList.toggle('night', isDark());
            sky.classList.toggle('day', !isDark());
        });
    }
    apply();

    var obs = new MutationObserver(apply);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    if (document.body) obs.observe(document.body, { attributes: true, attributeFilter: ['class'] });
})();
