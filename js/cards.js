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
    'compass': { image: 'images/artifacts/trava.jpg', titleRu: 'Целебные травы',   roleRu: ' ',    descRu: 'Мешочек трав от Эльзы' },
    'noj':     { image: 'images/artifacts/noj.jpg', titleRu: 'Нож', roleRu: ' ', descRu: 'Нож подаренный Бьорном' },
    'boock':     { image: 'images/artifacts/boock.jpg', titleRu: 'Книга старейшины', roleRu: ' ', descRu: 'Содержит традиции, сказки и историю севера' }
};

// --- ПЕРСОНАЖИ (data-id в главе: data-type="character") ---
const charactersData = {
    'matteo': { image: 'images/characters/matteo.jpg', nameRu: 'Маттео', roleRu: 'Торговец и Наставник', quoteRu: '«Инструмент — это просто дерево и струны. Главное — внутри»' },
    'mira':   { nameRu: 'Мира',  roleRu: 'Странница',        quoteRu: '«Дом — это не стены. Это те, кто ждёт тебя»' },
    'einar':  { nameRu: 'Эйнар', roleRu: 'Северный охотник', quoteRu: '«Тишина иногда громче любого крика»' }
};

// --- ГОРОДА (data-id в главе: data-type="city") ---
const citiesData = {
    'alba-mare':       { image: 'images/cities/alba-mare.jpg', nameRu: 'Альба-Маре',     roleRu: '«Свет, рождённый морем»',       quoteRu: '«Небо здесь встречается с морем так близко, что граница между ними исчезает»' },
    'vistaria':       { image: 'images/cities/vistaria.jpg', nameRu: 'Вистария',     roleRu: 'Столица южного королевства',       quoteRu: 'Город цветов и солнца' },
    'greymut': { image: 'images/cities/greymut.jpg', nameRu: 'Греймут', roleRu: 'Серый город у Серых Хребтов', quoteRu: '«Пахнет хвоей, смолой и дымом лесопилок»' }
};

// --- МЕСТА (data-id в главе: data-type="place") ---
const placesData = {
    'tainaya':      { image: 'images/places/tainaya.jpg', nameRu: 'Тайная бухта',       roleRu: 'Бухта',   quoteRu: '«Может быть, ещё не поздно всё изменить»' },
    'proshianiya': { image: 'images/places/proshianiya.jpg', nameRu: 'Бухта прощанья',  roleRu: 'Бухта', quoteRu: '«Море принимает своих — так здесь говорили, провожая пепел по ветру»' },
    'graychiken': { image: 'images/places/graychiken.jpg', nameRu: 'Таверна «Серый Петух»',  roleRu: 'Таверна', quoteRu: '«Первая сцена»' }
};

// =====================================================
// СТИЛИ КАРТОЧЕК — живут здесь же, чтобы всё о карточках
// было в одном файле: данные + внешний вид.
// Стили вставляются в <head> при загрузке cards.js,
// поэтому перекрывают базовые css сайта.
// =====================================================
(function () {
    var css = `
        /* ========================================= */
        /* --- INLINE-КАРТОЧКИ В ТЕКСТЕ (3:4) ---
           Закрытая карточка = рубашка «Альба-Маре». */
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
            border: 2px solid rgba(212, 175, 55, .35);
            border-radius: 8px;
            overflow: hidden;
            box-shadow:
                inset 0 0 0 1px rgba(212, 175, 55, .3),
                inset 0 0 34px rgba(0, 0, 0, .4),
                0 4px 12px rgba(0, 0, 0, .2);
            text-align: center;
            cursor: pointer;
            transition: transform 0.3s, box-shadow 0.3s, border-color 0.3s;
            position: relative;
            display: block;
            box-sizing: border-box;
            z-index: 1;
        }
        .character-inline-card::before,
        .artifact-inline-card::before,
        .city-inline-card::before,
        .place-inline-card::before {
            content: '';
            position: absolute;
            inset: 7px;
            border: 1px solid rgba(212, 175, 55, .4);
            border-radius: 5px;
            pointer-events: none;
            z-index: 3;
        }
        .character-inline-card:hover,
        .artifact-inline-card:hover,
        .city-inline-card:hover,
        .place-inline-card:hover {
            transform: translateY(-3px) scale(1.02);
            box-shadow:
                inset 0 0 0 1px rgba(212, 175, 55, .3),
                inset 0 0 34px rgba(0, 0, 0, .4),
                0 8px 20px rgba(0, 0, 0, .25);
            border-color: var(--support-gold);
        }
        .inline-card-closed-text {
            position: absolute;
            inset: 0;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 0 14px;
            font-family: 'Cormorant Garamond', serif;
            font-size: 14px;
            font-style: italic;
            color: rgba(212, 175, 55, .85);
            text-align: center;
            line-height: 1.35;
            z-index: 2;
        }
        .character-inline-card.opened,
        .artifact-inline-card.opened,
        .city-inline-card.opened,
        .place-inline-card.opened {
            background: transparent;
            border-color: var(--support-gold);
            box-shadow: 0 4px 12px rgba(0,0,0,0.1);
            cursor: default;
            pointer-events: none;
        }
        /* открытая inline-карточка: двойная рамка с точками — как у
           коллекции, но поверх фотографии, поэтому z-index выше img */
        .character-inline-card.opened::before,
        .artifact-inline-card.opened::before,
        .city-inline-card.opened::before,
        .place-inline-card.opened::before {
            content: '';
            position: absolute;
            inset: 5px;
            z-index: 4;
            pointer-events: none;
            border: 1px solid rgba(212, 175, 55, .55);
            border-radius: 5px;
            background-image:
                radial-gradient(circle, rgba(212, 175, 55, .95) 2px, rgba(212, 175, 55, 0) 2.7px),
                radial-gradient(circle, rgba(212, 175, 55, .95) 2px, rgba(212, 175, 55, 0) 2.7px),
                radial-gradient(circle, rgba(212, 175, 55, .95) 2px, rgba(212, 175, 55, 0) 2.7px),
                radial-gradient(circle, rgba(212, 175, 55, .95) 2px, rgba(212, 175, 55, 0) 2.7px);
            background-size: 20px 20px;
            background-position:
                8px 8px,
                calc(100% - 8px) 8px,
                8px calc(100% - 8px),
                calc(100% - 8px) calc(100% - 8px);
            background-repeat: no-repeat;
        }
        /* перелив поверх фотографии у открытой inline-карточки */
        .character-inline-card.opened::after,
        .artifact-inline-card.opened::after,
        .city-inline-card.opened::after,
        .place-inline-card.opened::after {
            content: '';
            position: absolute;
            left: 0;
            right: 0;
            top: -70%;
            height: 60%;
            z-index: 5;
            pointer-events: none;
            background: linear-gradient(180deg,
                rgba(255, 240, 200, 0) 0%,
                rgba(255, 240, 200, .28) 50%,
                rgba(255, 240, 200, 0) 100%);
            animation: card-sheen 5.2s ease-in-out infinite;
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
        .card-frame { background: var(--bg-sand); border: 2px solid var(--border-color); border-radius: 8px; overflow: hidden; display: flex; flex-direction: column; box-sizing: border-box; transition: transform 0.3s, box-shadow 0.3s, border-color 0.3s; position: relative; aspect-ratio: 3 / 4; }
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
        /* --- ЗАКРЫТАЯ КАРТОЧКА = РУБАШКА «АЛЬБА-МАРЕ» ---
           Ромбы и название — на самой пластине,
           под картой — только «Не открыто».         */
        /* ========================================= */
        .card-item.locked .card-frame,
        .dark-mode .card-item.locked .card-frame {
            opacity: 1;
            filter: none;
            background:
                radial-gradient(circle at 30% 25%, rgba(212, 175, 55, .12), transparent 55%),
                linear-gradient(160deg, #14324a, #0e2130);
            border-color: rgba(212, 175, 55, .35);
            box-shadow:
                inset 0 0 0 1px rgba(212, 175, 55, .3),
                inset 0 0 34px rgba(0, 0, 0, .4),
                0 8px 20px rgba(0, 0, 0, .15);
            position: relative;
            overflow: hidden;
        }
        .card-item.locked .card-frame::before,
        .dark-mode .card-item.locked .card-frame::before {
            content: '';
            position: absolute;
            inset: 8px;
            border: 1px solid rgba(212, 175, 55, .4);
            border-radius: 6px;
            pointer-events: none;
            z-index: 2;
        }
        .card-item.locked .card-image,
        .dark-mode .card-item.locked .card-image {
            background-color: transparent;
            background-image: none !important;
        }
        /* ромбы по центру пластины */
        .card-item.locked .card-image::after,
        .dark-mode .card-item.locked .card-image::after {
            content: '✦ ✦ ✦';
            font-size: 13px;
            letter-spacing: 8px;
            text-indent: 8px;
            color: rgba(212, 175, 55, .7);
            height: 100%;
            display: flex;
            align-items: center;
            justify-content: center;
            padding-bottom: 22px;   /* место для названия под ромбами */
        }
        /* «Альба-Маре» на самой карте — под ромбами */
        .card-item.locked .card-image::before,
        .dark-mode .card-item.locked .card-image::before {
            content: 'Альба-Маре';
            position: absolute;
            left: 0;
            right: 0;
            bottom: 18px;
            font-family: 'Cinzel', serif;
            font-size: 12px;
            letter-spacing: 2.5px;
            color: rgba(212, 175, 55, .65);
            text-align: center;
            pointer-events: none;
            z-index: 2;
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
        /* --- ОТКРЫТАЯ КАРТОЧКА: рамка + перелив --- */
        /* ========================================= */
        .card-item.unlocked .card-frame {
            border-color: var(--support-gold);
            box-shadow:
                0 8px 20px rgba(0, 0, 0, 0.08),
                0 0 22px rgba(212, 175, 55, .14);
        }
        .card-item.unlocked .card-frame::before {
            content: '';
            position: absolute;
            inset: 5px;
            z-index: 2;
            pointer-events: none;
            border: 1px solid rgba(212, 175, 55, .5);
            border-radius: 4px;
            background-image:
                radial-gradient(circle, rgba(212, 175, 55, .95) 2px, rgba(212, 175, 55, 0) 2.7px),
                radial-gradient(circle, rgba(212, 175, 55, .95) 2px, rgba(212, 175, 55, 0) 2.7px),
                radial-gradient(circle, rgba(212, 175, 55, .95) 2px, rgba(212, 175, 55, 0) 2.7px),
                radial-gradient(circle, rgba(212, 175, 55, .95) 2px, rgba(212, 175, 55, 0) 2.7px);
            background-size: 20px 20px;
            background-position:
                8px 8px,
                calc(100% - 8px) 8px,
                8px calc(100% - 8px),
                calc(100% - 8px) calc(100% - 8px);
            background-repeat: no-repeat;
        }
        .card-item.unlocked .card-frame::after {
            content: '';
            position: absolute;
            left: 0;
            right: 0;
            top: -70%;
            height: 60%;
            z-index: 3;
            pointer-events: none;
            background: linear-gradient(180deg,
                rgba(255, 240, 200, 0) 0%,
                rgba(255, 240, 200, .28) 50%,
                rgba(255, 240, 200, 0) 100%);
            animation: card-sheen 5.2s ease-in-out infinite;
        }
        @keyframes card-sheen {
            0%   { top: -70%; opacity: 0; }
            12%  { opacity: 1; }
            88%  { opacity: 1; }
            100% { top: 120%; opacity: 0; }
        }
        .cards-grid .card-item.unlocked:nth-child(3n+1) .card-frame::after { animation-delay: 0s; }
        .cards-grid .card-item.unlocked:nth-child(3n+2) .card-frame::after { animation-delay: 1.7s; }
        .cards-grid .card-item.unlocked:nth-child(3n)   .card-frame::after { animation-delay: 3.4s; }

        /* ========================================= */
        /* --- ЗОЛОТЫЕ ИСКРЫ на закрытой карточке --- */
        /* ========================================= */
        .card-spark-layer {
            position: absolute;
            inset: 0;
            overflow: hidden;
            pointer-events: none;
            z-index: 2;
        }
        .card-spark {
            position: absolute;
            border-radius: 50%;
            opacity: 0;
            background: radial-gradient(circle, #ffe9a8 0%, #f7d070 55%, rgba(247, 208, 112, 0) 100%);
            animation: card-spark-rise var(--d, 12s) linear infinite;
        }
        @keyframes card-spark-rise {
            0%   { top: 105%; transform: translateX(0);     opacity: 0; }
            12%  {                                          opacity: .8; }
            35%  { transform: translateX(7px);              opacity: .5; }
            60%  { transform: translateX(-6px);             opacity: .65; }
            85%  {                                          opacity: .35; }
            100% { top: -6%;  transform: translateX(3px);   opacity: 0; }
        }
        .character-inline-card.opened .card-spark-layer,
        .artifact-inline-card.opened .card-spark-layer,
        .city-inline-card.opened .card-spark-layer,
        .place-inline-card.opened .card-spark-layer {
            display: none;
        }

        /* уважаем системную настройку «меньше движения» */
        @media (prefers-reduced-motion: reduce) {
            .card-item.unlocked .card-frame::after { animation: none; opacity: 0; }
            .card-spark { animation: none; opacity: 0; }
        }
    `;
    var s = document.createElement('style');
    s.id = 'alba-mare-cards-css';
    s.textContent = css;
    document.head.appendChild(s);
})();


