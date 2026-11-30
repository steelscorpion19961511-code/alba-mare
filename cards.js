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
    'guitar':  { image: 'images/artifacts/guitar.jpg', titleRu: 'Гитара',               descRu: 'Инструмент, оставленный купцом.' },
    'sword':   { image: '',                             titleRu: 'Клинок отца',         descRu: 'Прямой меч с потертой рукоятью.' },
    'compass': { image: '',                             titleRu: 'Старый компас',       descRu: 'Стрелка дрожит, указывая путь на север.' },
    'map':     { image: '',                             titleRu: 'Карта северных земель', descRu: 'Нарисованная на коже, она хранит секреты фьордов.' }
};

// --- ПЕРСОНАЖИ (data-id в главе: data-type="character") ---
const charactersData = {
    'matteo': { image: 'images/characters/matteo.jpg', nameRu: 'Маттео', roleRu: 'Торговец и Наставник', quoteRu: '«Инструмент — это просто дерево и струны. Главное — внутри».' },
    'mira':   { image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80', nameRu: 'Мира',  roleRu: 'Странница',        quoteRu: '«Дом — это не стены. Это те, кто ждёт тебя».' },
    'einar':  { image: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=400&q=80', nameRu: 'Эйнар', roleRu: 'Северный охотник', quoteRu: '«Тишина иногда громче любого крика».' }
};

// --- ГОРОДА (data-id в главе: data-type="city") ---
const citiesData = {
    'alba-mare':       { image: '', nameRu: 'Альба-Маре',     roleRu: 'Город у моря',       quoteRu: '«Свет, рождённый морем».' },
    'northern-fjords': { image: '', nameRu: 'Северные фьорды', roleRu: 'Край снега и тишины', quoteRu: '«Здесь холод рождается из молчания».' }
};

// --- МЕСТА (data-id в главе: data-type="place") ---
const placesData = {
    'old-pier':      { image: '', nameRu: 'Старый пирс',       roleRu: 'Бухта',   quoteRu: '«Место, где Август впервые услышал город».' },
    'market-square': { image: '', nameRu: 'Рыночная площадь',  roleRu: 'Площадь', quoteRu: '«Здесь музыка впервые зазвучала для Августа».' }
};
