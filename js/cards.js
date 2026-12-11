// =====================================================
// CARDS.JS — данные коллекции «Альба-Маре»
// Подключается ПЕРЕД встроенным скриптом reader.html
//
// Чтобы добавить карточку: скопируйте любой блок,
// поменяйте id (в кавычках слева) и тексты. Id должен
// совпадать с data-id карточки в главе!
// =====================================================

// --- АРТЕФАКТЫ (data-id в главе: data-type="artifact") ---
const artifactsData = {
    'guitar':  { image: 'images/artifacts/guitar.jpg', titleRu: 'Гитара',    roleRu: ' ',            descRu: 'Инструмент, оставленный купцом' },
    'rukopis':     { image: 'images/artifacts/rukopis.jpg', titleRu: 'Рукопись', roleRu: ' ', descRu: '«Я ждал тебя на берегу… Хоть и видел там вдали грозу…»' },
    'swords':   { image: 'images/artifacts/swords.jpg',    titleRu: 'Клинок отца',     roleRu: ' ',    descRu: 'Полуторный меч с потертой рукоятью' },
    
    'trava': { image: 'images/artifacts/trava.jpg', titleRu: 'Целебные травы',   roleRu: ' ',    descRu: 'Мешочек трав от Эльзы' },
    'noj':     { image: 'images/artifacts/noj.jpg', titleRu: 'Нож', roleRu: ' ', descRu: 'Нож подаренный Бьорном' },
    'boock':     { image: 'images/artifacts/boock.jpg', titleRu: 'Книга старейшины', roleRu: ' ', descRu: 'Содержит традиции, сказки и историю севера' }
};

// --- ПЕРСОНАЖИ (data-id в главе: data-type="character") ---
const charactersData = {
    'matteo': { image: 'images/characters/matteo.jpg', nameRu: 'Маттео', roleRu: 'Торговец и Наставник', quoteRu: '«Инструмент — это просто дерево и струны. Главное — внутри»' },
    'arno': { image: 'images/characters/arno.jpg', nameRu: 'Арно', roleRu: 'Старый Бард', quoteRu: '«Зло легче ненавидеть, когда оно простое. Но люди редко бывают простыми.»' },
    'lis': { image: 'images/characters/lis.jpg', nameRu: 'Лис', roleRu: 'Та, что помогает без просьбы', quoteRu: '«Эту песню я запомню»' },
    'mira':   { image: 'images/characters/...', nameRu: 'Мира', roleRu: 'Странница', quoteRu: '«Дом — это не стены. Это те, кто ждёт тебя»' },
    'einar':  {  image: 'images/characters/...', nameRu: 'Эйнар', roleRu: 'Северный охотник', quoteRu: '«Тишина иногда громче любого крика»' }
};

// --- ГОРОДА (data-id в главе: data-type="city") ---
const citiesData = {
    'alba-mare':       { image: 'images/cities/alba-mare.jpg', nameRu: 'Альба-Маре',     roleRu: '«Свет, рождённый морем»',       quoteRu: '«Небо здесь встречается с морем так близко, что граница между ними исчезает»' },
    'greymut': { image: 'images/cities/greymut.jpg', nameRu: 'Греймут', roleRu: 'Город у Серых Хребтов', quoteRu: '«Пахнет хвоей, смолой и дымом лесопилок»' },
    'ytes':       { image: 'images/cities/...', nameRu: 'Морской Утёс',     roleRu: 'Портовый город',       quoteRu: ' описание' },
    'vindholm':       { image: 'images/cities/vindholm.jpg', nameRu: 'Виндхольм',     roleRu: 'Портовый город',       quoteRu: ' описание' },
    'vistaria':       { image: 'images/cities/vistaria.jpg', nameRu: 'Вистария',     roleRu: 'Столица южного королевства',       quoteRu: 'Город цветов и солнца' }
};

// --- МЕСТА (data-id в главе: data-type="place") ---
const placesData = {
    'tainaya':      { image: 'images/places/tainaya.jpg', nameRu: 'Тайная бухта',       roleRu: 'Бухта',   quoteRu: '«Может быть, ещё не поздно всё изменить»' },
    'proshianiya': { image: 'images/places/proshianiya.jpg', nameRu: 'Бухта прощанья',  roleRu: 'Бухта', quoteRu: '«Море принимает своих — так здесь говорили, провожая пепел по ветру»' },
    'graychiken': { image: 'images/places/graychiken.jpg', nameRu: '«Серый Петух»',  roleRu: 'Таверна', quoteRu: '«Первая сцена»' },
    'severz': { image: 'images/places/severz.jpg', nameRu: '«Северная Заря»',  roleRu: 'Корабль', quoteRu: ' описание' }
};

// =====================================================
// СТИЛИ КАРТОЧЕК v5 — данные + внешний вид.
// Открытая: золотая рамка, уголки-завитки с ромбами,
// диагональный перелив. Закрытая: рубашка в цветах сайта,
// двойной кант, пунктирная строчка, ромбы и подпись
// «АЛЬБА-МАРЕ», искры плывут снизу вверх.
// ПЕРЕЛИВ СИНХРОНИЗИРОВАН: все карточки (открытые,
// закрытые, inline в главе и в коллекции) проходят волну
// в одной фазе — фаза берётся от общих часов страницы
// (переменная --sheen-phase, ставится в enhanceCards).
// =====================================================
(function () {
    var css = `
        /* ========================================= */
        /* --- INLINE-КАРТОЧКИ В ТЕКСТЕ (3:4) --- */
        /* ========================================= */
        .character-inline-card,
        .artifact-inline-card,
        .city-inline-card,
        .place-inline-card {
            float: left;
            width: 170px;
            height: 227px;
            margin: 0 20px 15px 0;
            background:
                radial-gradient(circle at 30% 25%, rgba(212, 175, 55, .12), transparent 55%),
                linear-gradient(160deg, #14324a, #0e2130);
            border: 6px double rgba(212, 175, 55, .55);
            border-radius: 10px;
            overflow: hidden;
            box-shadow: inset 0 0 34px rgba(0, 0, 0, .4), 0 4px 12px rgba(0, 0, 0, .2);
            text-align: center;
            cursor: pointer;
            transition: transform 0.3s, box-shadow 0.3s, border-color 0.3s;
            position: relative;
            display: block;
            box-sizing: border-box;
            z-index: 1;
        }
        /* пунктирная строчка на закрытой inline-карточке */
        .character-inline-card::before,
        .artifact-inline-card::before,
        .city-inline-card::before,
        .place-inline-card::before {
            content: '';
            position: absolute;
            inset: 7px;
            border: 1px dashed rgba(212, 175, 55, .45);
            border-radius: 5px;
            pointer-events: none;
            z-index: 3;
        }
        .character-inline-card:hover,
        .artifact-inline-card:hover,
        .city-inline-card:hover,
        .place-inline-card:hover {
            transform: translateY(-3px) scale(1.02);
            box-shadow: inset 0 0 34px rgba(0, 0, 0, .4), 0 8px 20px rgba(0, 0, 0, .25);
            border-color: var(--support-gold);
        }
        /* подсказка на закрытой inline-карточке — внизу, под подписью */
        .inline-card-closed-text {
            position: absolute;
            left: 0;
            right: 0;
            bottom: 9px;
            padding: 0 12px;
            font-family: 'Cormorant Garamond', serif;
            font-size: 11px;
            font-style: italic;
            color: rgba(212, 175, 55, .7);
            text-align: center;
            line-height: 1.3;
            z-index: 5;
        }
        /* --- ОТКРЫТАЯ inline-карточка --- */
        .character-inline-card.opened,
        .artifact-inline-card.opened,
        .city-inline-card.opened,
        .place-inline-card.opened {
            background: transparent;
            border: 2px solid var(--support-gold);
            box-shadow: 0 4px 14px rgba(0,0,0,.25), 0 0 20px rgba(212, 175, 55, .12);
            cursor: default;
            pointer-events: none;
        }
        .character-inline-card.opened::before,
        .artifact-inline-card.opened::before,
        .city-inline-card.opened::before,
        .place-inline-card.opened::before {
            content: none;
        }
        .character-inline-card.opened .card-spark-layer,
        .artifact-inline-card.opened .card-spark-layer,
        .city-inline-card.opened .card-spark-layer,
        .place-inline-card.opened .card-spark-layer,
        .character-inline-card.opened .am-shirt-marks,
        .artifact-inline-card.opened .am-shirt-marks,
        .city-inline-card.opened .am-shirt-marks,
        .place-inline-card.opened .am-shirt-marks {
            display: none;
        }
        .character-inline-card.opened img,
        .artifact-inline-card.opened img,
        .city-inline-card.opened img,
        .place-inline-card.opened img {
            width: 100%;
            height: 100%;
            object-fit: cover;
            display: block;
            position: absolute;
            inset: 0;
        }
        .character-inline-card.opened .card-overlay,
        .artifact-inline-card.opened .card-overlay,
        .city-inline-card.opened .card-overlay,
        .place-inline-card.opened .card-overlay {
            display: none;
        }

        /* ========================================= */
        /* --- КОЛЛЕКЦИЯ: карточки 3:4 --- */
        /* ========================================= */
        .cards-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(170px, 1fr)); gap: 20px; }
        .card-item { display: flex; flex-direction: column; align-items: stretch; text-align: center; transition: all 0.3s; position: relative; }
        .card-frame { background: var(--bg-sand); border: 2px solid var(--border-color); border-radius: 10px; overflow: hidden; display: flex; flex-direction: column; box-sizing: border-box; transition: transform 0.3s, box-shadow 0.3s, border-color 0.3s; position: relative; aspect-ratio: 3 / 4; }
        .card-image { width: 100%; height: 100%; background-color: transparent; background-size: cover; background-position: center; background-repeat: no-repeat; position: relative; display: block; flex: 1; }
        .card-caption { padding: 8px 4px 0; }
        .card-name { font-family: 'Cormorant Garamond', serif; font-size: 18px; font-weight: 700; color: var(--accent-sea); line-height: 1.2; margin-bottom: 4px; }
        .card-role { font-size: 9px; text-transform: uppercase; color: var(--accent-red); letter-spacing: 1px; font-weight: 600; margin-bottom: 6px; display: block; }
        .card-quote { font-size: 12px; font-style: italic; color: var(--text-muted); border-top: 1px dashed var(--border-color); padding-top: 6px; margin-top: 6px; line-height: 1.4; }

        .dark-mode .card-frame { background: #1a2f3a; border-color: #2a3f4d; }
        .dark-mode .card-name { color: var(--accent-sand); }
        .dark-mode .card-quote { border-top-color: #2a3f4d; color: #8899a6; }
        .dark-mode .card-role { color: var(--accent-sand); }

        /* ========================================= */
        /* --- ЗАКРЫТАЯ КАРТОЧКА: рубашка ---
           Тёмно-синий градиент сайта, двойной кант,
           строчка, ромбы и подпись (внедряет JS),
           искры снизу вверх. Под картой — «Не открыто». */
        /* ========================================= */
        .card-item.locked .card-frame,
        .dark-mode .card-item.locked .card-frame {
            opacity: 1;
            filter: none;
            background:
                radial-gradient(circle at 30% 25%, rgba(212, 175, 55, .12), transparent 55%),
                linear-gradient(160deg, #14324a, #0e2130);
            border: 6px double rgba(212, 175, 55, .55);
            box-shadow: inset 0 0 34px rgba(0, 0, 0, .4), 0 4px 14px rgba(0, 0, 0, .25);
            position: relative;
            overflow: hidden;
        }
        .card-item.locked .card-frame::before,
        .dark-mode .card-item.locked .card-frame::before {
            content: '';
            position: absolute;
            inset: 9px;
            border: 1px dashed rgba(212, 175, 55, .45);
            border-radius: 4px;
            pointer-events: none;
            z-index: 3;
        }
        .card-item.locked .card-image,
        .dark-mode .card-item.locked .card-image {
            background-color: transparent;
            background-image: none !important;
        }
        /* под картой — только статус */
        .card-item.locked .card-name {
            font-size: 0;
            margin: 0;
        }
        .card-item.locked .card-name::before {
            content: 'Не открыто';
            font-family: 'Cormorant Garamond', serif;
            font-size: 13px;
            font-style: italic;
            font-weight: 400;
            color: #8aa0b5;
            display: block;
        }
        .card-item.locked .card-role { display: none; }
        .card-item.locked .card-quote { display: none; }

        /* ========================================= */
        /* --- ОТКРЫТАЯ КАРТОЧКА: рамка ---
           Золотая рамка, уголки-завитки (внедряет JS),
           диагональный перелив. */
        /* ========================================= */
        .card-item.unlocked .card-frame {
            border: 2px solid var(--support-gold);
            box-shadow:
                0 4px 14px rgba(0, 0, 0, .25),
                0 0 20px rgba(212, 175, 55, .12);
        }
        .card-item.unlocked .card-frame::after {
            content: '';
            position: absolute;
            inset: -60%;
            z-index: 5;
            pointer-events: none;
            background: linear-gradient(135deg,
                transparent 42%, rgba(255, 240, 200, .3) 50%, transparent 58%);
            animation: am-sheen 5.2s ease-in-out infinite;
            animation-delay: var(--sheen-phase, 0s);
        }
        /* перелив на закрытой рубашке — мягче, но в той же фазе */
        .card-item.locked .card-frame::after,
        .dark-mode .card-item.locked .card-frame::after {
            content: '';
            position: absolute;
            inset: -60%;
            z-index: 5;
            pointer-events: none;
            background: linear-gradient(135deg,
                transparent 42%, rgba(255, 240, 200, .16) 50%, transparent 58%);
            animation: am-sheen 5.2s ease-in-out infinite;
            animation-delay: var(--sheen-phase, 0s);
        }
        /* диагональный перелив на inline-карточках — та же фаза */
        .character-inline-card::after,
        .artifact-inline-card::after,
        .city-inline-card::after,
        .place-inline-card::after {
            content: '';
            position: absolute;
            inset: -60%;
            z-index: 6;
            pointer-events: none;
            background: linear-gradient(135deg,
                transparent 42%, rgba(255, 240, 200, .16) 50%, transparent 58%);
            animation: am-sheen 5.2s ease-in-out infinite;
            animation-delay: var(--sheen-phase, 0s);
        }
        .character-inline-card.opened::after,
        .artifact-inline-card.opened::after,
        .city-inline-card.opened::after,
        .place-inline-card.opened::after {
            background: linear-gradient(135deg,
                transparent 42%, rgba(255, 240, 200, .3) 50%, transparent 58%);
        }
        @keyframes am-sheen {
            0%   { transform: translate(-55%, -55%); opacity: 0; }
            12%  { opacity: 1; }
            88%  { opacity: 1; }
            100% { transform: translate(55%, 55%);   opacity: 0; }
        }

        /* ========================================= */
        /* --- УГОЛКИ-ЗАВИТКИ (элементы внедряет JS) --- */
        /* ========================================= */
        .fm-corner {
            position: absolute;
            width: 20px;
            height: 20px;
            z-index: 6;
            pointer-events: none;
            border: 0 solid var(--support-gold);
        }
        .fm-c1 { top: 6px;    left: 6px;   border-top-width: 2px;    border-left-width: 2px;    border-top-left-radius: 10px; }
        .fm-c2 { top: 6px;    right: 6px;  border-top-width: 2px;    border-right-width: 2px;   border-top-right-radius: 10px; }
        .fm-c3 { bottom: 6px; left: 6px;   border-bottom-width: 2px; border-left-width: 2px;    border-bottom-left-radius: 10px; }
        .fm-c4 { bottom: 6px; right: 6px;  border-bottom-width: 2px; border-right-width: 2px;   border-bottom-right-radius: 10px; }
        .fm-corner::after {
            content: '✦';
            position: absolute;
            font-size: 8px;
            color: var(--support-gold);
        }
        .fm-c1::after { top: 4px;    left: 4px; }
        .fm-c2::after { top: 4px;    right: 4px; }
        .fm-c3::after { bottom: 4px; left: 4px; }
        .fm-c4::after { bottom: 4px; right: 4px; }

        /* ========================================= */
        /* --- РУБАШКА: ромбы и подпись (внедряет JS) --- */
        /* ========================================= */
        .am-shirt-marks {
            position: absolute;
            inset: 0;
            z-index: 4;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 10px;
            pointer-events: none;
        }
        .am-shirt-marks .am-marks {
            display: flex;
            align-items: center;
            gap: 12px;
            color: rgba(226, 190, 110, .85);
        }
        .am-shirt-marks .am-m-s { font-size: 14px; }
        .am-shirt-marks .am-m-l { font-size: 30px; text-shadow: 0 0 10px rgba(226, 190, 110, .45); }
        .am-shirt-marks .am-brand {
            font-family: 'Cinzel', serif;
            font-size: 12px;
            letter-spacing: 2.5px;
            color: rgba(226, 190, 110, .85);
        }

        /* ========================================= */
        /* --- ИСКРЫ: плывут снизу вверх,
           хаотичный дрейф вбок, разные размеры --- */
        /* ========================================= */
        .card-spark-layer {
            position: absolute;
            inset: 0;
            overflow: hidden;
            pointer-events: none;
            z-index: 6;
        }
        .card-spark {
            position: absolute;
            bottom: -8%;
            border-radius: 50%;
            opacity: 0;
            background: radial-gradient(circle, #ffe9a8 0%, #f7d070 55%, rgba(247, 208, 112, 0) 100%);
            animation: am-rise var(--d, 12s) linear infinite;
            animation-delay: var(--dl, 0s);
        }
        @keyframes am-rise {
            0%   { bottom: -8%;  transform: translateX(0); opacity: 0; }
            10%  { opacity: .9; }
            35%  { transform: translateX(var(--x, 10px)); opacity: .7; }
            65%  { transform: translateX(calc(var(--x, 10px) * -0.5)); opacity: .5; }
            100% { bottom: 106%; transform: translateX(calc(var(--x, 10px) * -1)); opacity: 0; }
        }

        /* уважаем системную настройку «меньше движения» */
        @media (prefers-reduced-motion: reduce) {
            .card-item.unlocked .card-frame::after,
            .card-item.locked .card-frame::after,
            .character-inline-card::after,
            .artifact-inline-card::after,
            .city-inline-card::after,
            .place-inline-card::after { animation: none; opacity: 0; }
            .card-spark { animation: none; opacity: 0; }
        }
    `;
    var s = document.createElement('style');
    s.id = 'alba-mare-cards-css';
    s.textContent = css;
    document.head.appendChild(s);
})();

// =====================================================
// ВНЕДРЕНИЕ ЭЛЕМЕНТОВ ОКАНТОВКИ
// Уголки на открытых, рубашка и искры на закрытых.
// Плюс синхронизация перелива: все карточки получают
// одну фазу от общих часов страницы.
// =====================================================

/* Длительность перелива — должна совпадать с CSS (5.2s) */
var SHEEN_DURATION_MS = 5200;

/* Одна общая фаза для всех карточек: отрицательная задержка,
   вычисленная от глобального таймера страницы. Ставится на
   сам элемент (CSS-переменную наследует ::after). Поскольку
   все рамки получают одинаковое значение в один кадр, волна
   перелива идёт по всем карточкам синхронно. */
function syncSheenPhase(root) {
    root = root || document;
    var phase = -(performance.now() % SHEEN_DURATION_MS);
    var value = phase.toFixed(0) + 'ms';
    root.querySelectorAll(
        '.card-item .card-frame, .character-inline-card, .artifact-inline-card, .city-inline-card, .place-inline-card'
    ).forEach(function (f) {
        f.style.setProperty('--sheen-phase', value);
    });
}

/* Золотые искры: снизу вверх, дрейф вбок, разные размеры */
function addCardSparks(frame) {
    if (!frame || frame.querySelector('.card-spark-layer')) return;
    var layer = document.createElement('span');
    layer.className = 'card-spark-layer';
    for (var i = 0; i < 10; i++) {
        var p = document.createElement('span');
        p.className = 'card-spark';
        var size = (Math.random() * 4 + 2).toFixed(1);
        p.style.width = size + 'px';
        p.style.height = size + 'px';
        p.style.left = (4 + Math.random() * 88).toFixed(1) + '%';
        p.style.setProperty('--d', (8 + Math.random() * 8).toFixed(1) + 's');
        p.style.animationDelay = (-Math.random() * 14).toFixed(1) + 's';
        p.style.setProperty('--x', (Math.random() * 28 - 14).toFixed(0) + 'px');
        layer.appendChild(p);
    }
    frame.appendChild(layer);
}

/* Уголки-завитки на открытой карточке */
function addFrameCorners(frame) {
    if (!frame || frame.querySelector('.fm-corner')) return;
    for (var i = 1; i <= 4; i++) {
        var c = document.createElement('span');
        c.className = 'fm-corner fm-c' + i;
        frame.appendChild(c);
    }
}

/* Рубашка: ромбы малый-большой-малый и подпись */
function addShirtMarks(frame) {
    if (!frame || frame.querySelector('.am-shirt-marks')) return;
    var marks = document.createElement('div');
    marks.className = 'am-shirt-marks';
    marks.innerHTML =
        '<span class="am-marks">' +
            '<span class="am-m-s">✦</span>' +
            '<span class="am-m-l">✦</span>' +
            '<span class="am-m-s">✦</span>' +
        '</span>' +
        '<span class="am-brand">АЛЬБА-МАРЕ</span>';
    frame.appendChild(marks);
}

/* Навесить оформление на все карточки в пределах root */
function enhanceCards(root) {
    root = root || document;
    root.querySelectorAll('.card-item.locked .card-frame').forEach(function (f) {
        addShirtMarks(f);
        addCardSparks(f);
    });
    root.querySelectorAll('.card-item.unlocked .card-frame').forEach(addFrameCorners);
    root.querySelectorAll(
        '.character-inline-card, .artifact-inline-card, .city-inline-card, .place-inline-card'
    ).forEach(function (card) {
        if (card.classList.contains('opened')) {
            addFrameCorners(card);
        } else {
            addShirtMarks(card);
            addCardSparks(card);
        }
    });
    syncSheenPhase(root);
}
window.enhanceCards = enhanceCards;

/* Автонаведение: следим за DOM, чтобы новые и перекрашенные
   карточки оформлялись без правок кода рендера.
   Вызовы сгруппированы в один кадр, чтобы не грузить страницу.
   При каждом обновлении фаза перелива перепривязывается к общим
   часам — потому новые карточки (например, открытая коллекция)
   не выбиваются из общего ритма. Наблюдатель слушает только
   изменения классов и состава DOM, так что установка --sheen-phase
   не вызывает цикла. */
(function () {
    var pending = false;
    function schedule() {
        if (pending) return;
        pending = true;
        requestAnimationFrame(function () {
            pending = false;
            enhanceCards();
        });
    }
    function boot() {
        enhanceCards();
        var obs = new MutationObserver(schedule);
        obs.observe(document.body, {
            childList: true,
            subtree: true,
            attributes: true,
            attributeFilter: ['class']
        });
    }
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', boot);
    } else {
        boot();
    }
})();
