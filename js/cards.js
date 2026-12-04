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
    'mira':   { image: ' ', nameRu: 'Мира',  roleRu: 'Странница',        quoteRu: '«Дом — это не стены. Это те, кто ждёт тебя»' },
    'einar':  { image: ' ', nameRu: 'Эйнар', roleRu: 'Северный охотник', quoteRu: '«Тишина иногда громче любого крика»' }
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
