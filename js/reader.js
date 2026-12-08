/* ==========================================================
   Альба-Маре — читалка (reader.js)
   Книги, главы, inline-карточки, коллекция, оверлей разделов,
   модалка «С возвращением», окно находки «Морская карта».
   Функции объявлены глобально — их вызывают onclick в разметке
   и vk-app.js (currentBook, bookChapters, renderChapter и т. д.).
   ========================================================== */

// ==========================================
// 1. КНИГИ
// ==========================================
const BOOKS = {
    1: { listFile: 'chapters/book1/list.json',  progressKey: 'alba-mare-progress-1', titleRu: 'Август Фьорд' },
    2: { listFile: 'chapters/book2/list.json',  progressKey: 'alba-mare-progress-2', titleRu: 'Восточный ветер' },
    3: { listFile: 'chapters/book3/list.json',  progressKey: 'alba-mare-progress-3', titleRu: 'Там, где рождается холод' }
};

let currentBook = parseInt(localStorage.getItem('alba-mare-current-book') || '1');
if (!(currentBook in BOOKS)) currentBook = 1;

// ==========================================
// 2. СОСТОЯНИЕ
// ==========================================
let bookChapters = [];
let currentChapter = 0;
let readerFontSize = parseInt(localStorage.getItem('alba-mare-font-size') || '22');
let readerBold = localStorage.getItem('alba-mare-bold') === 'true';

function loadSet(key) {
    try {
        const raw = localStorage.getItem(key);
        if (!raw) return new Set();
        const arr = JSON.parse(raw);
        return new Set(Array.isArray(arr) ? arr : []);
    } catch (e) {
        console.warn('Не удалось загрузить', key, e);
        return new Set();
    }
}
function saveSet(key, set) {
    try {
        localStorage.setItem(key, JSON.stringify(Array.from(set)));
    } catch (e) {
        console.warn('Не удалось сохранить', key, e);
    }
}

let foundArtifacts = loadSet('alba-mare-artifacts');
let readChapters = loadSet('alba-mare-read-chapters-' + currentBook);
let unlockedCharacters = loadSet('alba-mare-characters');
let unlockedCities = loadSet('alba-mare-cities');
let unlockedPlaces = loadSet('alba-mare-places');

// ==========================================
// 3. ПЕРЕКЛЮЧЕНИЕ КНИГИ
// ==========================================
function switchBook(bookNum) {
    if (bookNum === currentBook) { hideAllPages(); return; }
    currentBook = bookNum;
    localStorage.setItem('alba-mare-current-book', bookNum);
    bookChapters = [];
    currentChapter = 0;
    readChapters = loadSet('alba-mare-read-chapters-' + currentBook);

    // Коллекции глобальны для цикла — перезагружаем на случай смены вкладки
    foundArtifacts = loadSet('alba-mare-artifacts');
    unlockedCharacters = loadSet('alba-mare-characters');
    unlockedCities = loadSet('alba-mare-cities');
    unlockedPlaces = loadSet('alba-mare-places');

    const savedChapter = localStorage.getItem(BOOKS[currentBook].progressKey);
    const startChapter = (savedChapter !== null && parseInt(savedChapter) > 0) ? parseInt(savedChapter) : 0;

    loadChapterList(startChapter).then((loaded) => {
        if (loaded && startChapter > 0) {
            showResumeModal(startChapter);
        }
        hideAllPages();
    });
}

// ==========================================
// 4. ЗАГРУЗКА СПИСКА ГЛАВ
// ==========================================
async function loadChapterList(startChapter = 0) {
    const book = BOOKS[currentBook];
    try {
        const response = await fetch(book.listFile);
        if (!response.ok) throw new Error('HTTP ' + response.status);
        const data = await response.json();

        // Английские дубли (_en) не нужны нигде — отфильтровываем сразу при загрузке.
        const rawList = Array.isArray(data) ? data : [];
        bookChapters = rawList.filter(ch => {
            const file = String(ch.file || '').toLowerCase();
            const cid = String(ch.id || '').toLowerCase();
            return !file.includes('_en') && !cid.includes('_en');
        });

        currentChapter = Math.min(startChapter, bookChapters.length - 1);
        if (currentChapter < 0) currentChapter = 0;
        renderChapter();
        return true;
    } catch (error) {
        console.error('Ошибка загрузки списка глав книги', currentBook, error);
        bookChapters = [];
        document.getElementById('reader-text').innerHTML = `
            <h1>${book.titleRu}</h1>
            <p style="text-align:center; padding: 40px 0; font-family: 'Montserrat', sans-serif; font-size: 16px; color: var(--text-muted);">
                Эта книга ещё в работе.
            </p>
            
        `;
        document.getElementById('book-progress-top').innerText = '';
        document.getElementById('chapter-progress-top').innerText = '';
        document.getElementById('btn-prev').disabled = true;
        document.getElementById('btn-next').disabled = true;
        return false;
    }
}

// ==========================================
// 5. ОТРИСОВКА ГЛАВЫ
// ==========================================
async function renderChapter() {
    if (bookChapters.length === 0) return;

    const chapterInfo = bookChapters[currentChapter];
    const book = BOOKS[currentBook];
    const bookTitle = book.titleRu;
    const chapterTitle = chapterInfo.title;
    const chapterFile = chapterInfo.file;

    const chapterPath = `chapters/book${currentBook}/${chapterFile}`;

    document.getElementById('reader-text').innerHTML = `
        <h1>${bookTitle}</h1>
        <h2>${chapterTitle}</h2>
    `;

    try {
        const response = await fetch(chapterPath);
        if (!response.ok) throw new Error('HTTP ' + response.status);
        const textHtml = await response.text();

        document.getElementById('reader-text').innerHTML = `
            <h1>${bookTitle}</h1>
            <h2>${chapterTitle}</h2>
            ${textHtml}
        `;
        applyFontSettings();

        // Скрываем старые карточки в главах и готовим их к клику
        document.querySelectorAll('.character-inline-card, .artifact-inline-card, .city-inline-card, .place-inline-card').forEach(el => {
            const isAlreadyOpened = el.classList.contains('opened');
            if (!isAlreadyOpened) {
                const img = el.querySelector('img');
                if (img) {
                    el.dataset.image = img.getAttribute('src');
                    img.style.display = 'none';
                }
                const overlay = el.querySelector('.card-overlay');
                if (overlay) overlay.style.display = 'none';

                if (!el.querySelector('.inline-card-closed-text')) {
                    const textDiv = document.createElement('div');
                    textDiv.className = 'inline-card-closed-text';
                    textDiv.textContent = 'Нажмите, чтобы открыть';
                    el.appendChild(textDiv);
                }
            }
        });

        // Восстанавливаем уже открытые inline-карточки
        document.querySelectorAll('.character-inline-card, .artifact-inline-card, .city-inline-card, .place-inline-card').forEach(el => {
            let type = el.dataset.type;
            let id = el.dataset.id;

            if (!type || !id) {
                const onclickAttr = el.getAttribute('onclick') || '';
                const match = onclickAttr.match(/(?:unlockCharacter|collectArtifact|unlockCity|unlockPlace)\('([^']+)'/);
                if (match) {
                    id = match[1];
                    if (onclickAttr.includes('unlockCharacter')) type = 'character';
                    else if (onclickAttr.includes('collectArtifact')) type = 'artifact';
                    else if (onclickAttr.includes('unlockCity')) type = 'city';
                    else if (onclickAttr.includes('unlockPlace')) type = 'place';
                    el.dataset.type = type;
                    el.dataset.id = id;
                }
            }
            if (el.hasAttribute('onclick')) {
                el.removeAttribute('onclick');
            }
            el.onclick = function() { openInlineCard(this); };

            if (!type || !id) return;
            const sets = {
                character: unlockedCharacters,
                artifact:  foundArtifacts,
                city:      unlockedCities,
                place:     unlockedPlaces
            };
            if (sets[type] && sets[type].has(id)) {
                revealInlineCard(el, false);
            }
        });

        // Золотые искры на закрытых inline-карточках
        document.querySelectorAll(
            '.character-inline-card:not(.opened), .artifact-inline-card:not(.opened), ' +
            '.city-inline-card:not(.opened), .place-inline-card:not(.opened)'
        ).forEach(el => addCardSparks(el));

        if (!readChapters.has(currentChapter)) {
            readChapters.add(currentChapter);
            saveSet('alba-mare-read-chapters-' + currentBook, readChapters);
        }

        document.querySelectorAll('.hidden-artifact').forEach(el => {
            const id = el.getAttribute('data-id');
            if (foundArtifacts.has(id)) el.classList.add('found');
        });

        const bookLabel = `Книга ${currentBook}`;
        document.getElementById('book-progress-top').innerText = bookLabel;
        const chapterLabel = `Глава ${currentChapter + 1} / ${bookChapters.length}`;
        document.getElementById('chapter-indicator').innerText = chapterLabel;
        document.getElementById('chapter-progress-top').innerText = chapterLabel;
        document.getElementById('btn-prev').disabled = currentChapter === 0;
        document.getElementById('btn-next').disabled = currentChapter === bookChapters.length - 1;

        localStorage.setItem(book.progressKey, currentChapter);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        setTimeout(updateProgressBar, 100);

    } catch (error) {
        console.error('Ошибка загрузки главы:', error);
        document.getElementById('reader-text').innerHTML += `<p style="text-align:center; color: red;">Не удалось загрузить текст главы. Проверьте файл ${chapterPath}</p>`;
    }
}

// ==========================================
// 6. INLINE-КАРТОЧКИ
// ==========================================
function revealInlineCard(el, withToast = true) {
    if (!el || el.classList.contains('opened')) return;

    const type = el.dataset.type;
    const id = el.dataset.id;
    const image = el.dataset.image || '';
    const icon = el.dataset.icon || '';

    el.classList.add('opened');
    el.querySelector('.inline-card-closed-text')?.remove();
    el.querySelector('.card-spark-layer')?.remove();

    if (image) {
        const img = document.createElement('img');
        img.src = image;
        img.alt = '';
        img.loading = 'lazy';
        el.appendChild(img);
    } else if (icon) {
        const ic = document.createElement('div');
        ic.style.cssText = 'position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:60px;';
        ic.textContent = icon;
        el.appendChild(ic);
    }

    el.style.pointerEvents = 'none';

    if (withToast && type && id) {
        const setters = {
            artifact:  { set: foundArtifacts,      key: 'alba-mare-artifacts',   data: artifactsData  },
            character: { set: unlockedCharacters,  key: 'alba-mare-characters',  data: charactersData },
            city:      { set: unlockedCities,      key: 'alba-mare-cities',      data: citiesData     },
            place:     { set: unlockedPlaces,      key: 'alba-mare-places',      data: placesData     }
        };
        const s = setters[type];
        if (s && !s.set.has(id)) {
            s.set.add(id);
            saveSet(s.key, s.set);
            showFoundPopup(type, id);
            refreshCollectionIfOpen();
        }
    }
}

function openInlineCard(el) {
    if (!el || el.classList.contains('opened')) return;
    revealInlineCard(el, true);
}

// Золотые искры внутри закрытой карточки — как на страницах сайта
function addCardSparks(frame) {
    if (!frame || frame.querySelector('.card-spark-layer')) return;
    const layer = document.createElement('span');
    layer.className = 'card-spark-layer';
    for (let i = 0; i < 7; i++) {
        const p = document.createElement('span');
        p.className = 'card-spark';
        const size = (Math.random() * 3.5 + 2).toFixed(1);
        p.style.width = size + 'px';
        p.style.height = size + 'px';
        p.style.left = (Math.random() * 88 + 6).toFixed(2) + '%';
        p.style.setProperty('--d', (9 + Math.random() * 9).toFixed(1) + 's');
        p.style.animationDelay = (-Math.random() * 16).toFixed(1) + 's';
        layer.appendChild(p);
    }
    frame.appendChild(layer);
}

function refreshCollectionIfOpen() {
    const collectionPage = document.getElementById('collection-page');
    if (collectionPage && collectionPage.classList.contains('active')) {
        renderCards('artifacts');
        renderCards('characters');
        renderCards('cities');
        renderCards('places');
    }
}

// ==========================================
// 6а. ОКНО НАХОДКИ — «Морская карта» (вариант 2 превью).
// Показывает найденную карточку поверх страницы.
// При появлении из-под таблички разово выстреливают искры.
// Анимации am-sheen и am-rise берутся из стилей cards.js.
// Старый тост showUnlockToast удалён.
// ==========================================
(function injectFoundPopupCss() {
    if (document.getElementById('alba-mare-found-popup-css')) return;
    const css = `
        .found-overlay {
            position: fixed; inset: 0; z-index: 6000;
            background: rgba(10, 17, 24, .78);
            backdrop-filter: blur(4px);
            -webkit-backdrop-filter: blur(4px);
            display: flex; justify-content: center; align-items: center;
            padding: 20px;
            animation: fp-fade .25s ease;
        }
        @keyframes fp-fade { from { opacity: 0; } to { opacity: 1; } }
        .found-popup {
            position: relative; overflow: hidden;
            width: 380px; max-width: calc(100vw - 32px);
            padding: 30px 30px 26px; text-align: center;
            background:
                radial-gradient(circle at 30% 25%, rgba(212,175,55,.12), transparent 55%),
                linear-gradient(160deg, #14324a, #0e2130);
            border: 6px double rgba(212,175,55,.55);
            border-radius: 10px;
            box-shadow: inset 0 0 34px rgba(0,0,0,.4), 0 12px 30px rgba(0,0,0,.35);
            color: #e8dcc0;
            animation: fp-pop .45s cubic-bezier(.2, 1.4, .4, 1);
        }
        @keyframes fp-pop {
            from { transform: scale(.7) translateY(20px); opacity: 0; }
            to   { transform: scale(1) translateY(0); opacity: 1; }
        }
        .found-popup .fp-dashed {
            position: absolute; inset: 9px;
            border: 1px dashed rgba(212,175,55,.4);
            border-radius: 5px; pointer-events: none;
        }
        .found-popup .fp-sheen {
            position: absolute; inset: -60%;
            background: linear-gradient(135deg,
                transparent 42%, rgba(255,240,200,.16) 50%, transparent 58%);
            animation: am-sheen 5.2s ease-in-out infinite;
            pointer-events: none;
        }
        .found-popup .fp-sparks {
            position: absolute; inset: 0; overflow: hidden; pointer-events: none;
        }
        .found-popup .fp-sparks i {
            position: absolute; bottom: -8%; border-radius: 50%; opacity: 0;
            background: radial-gradient(circle, #ffe9a8 0%, #f7d070 55%, rgba(247,208,112,0) 100%);
            animation: am-rise var(--d, 12s) linear infinite;
            animation-delay: var(--dl, 0s);
        }
        /* разовый залп искр из-под таблички */
        .fp-burst {
            position: absolute; inset: 0;
            pointer-events: none; overflow: visible;
        }
        .fp-burst i {
            position: absolute;
            left: 50%; top: 55%;
            width: var(--s, 5px); height: var(--s, 5px);
            margin: calc(var(--s, 5px) / -2);
            border-radius: 50%;
            opacity: 0;
            background: radial-gradient(circle, #ffe9a8 0%, #f7d070 55%, rgba(247,208,112,0) 100%);
            box-shadow: 0 0 8px rgba(247, 208, 112, .8);
            animation: fp-burst-fly var(--bd, .9s) cubic-bezier(.15, .8, .35, 1) forwards;
            animation-delay: var(--bdel, 0s);
        }
        @keyframes fp-burst-fly {
            0%   { transform: translate(0, 0) scale(1);    opacity: 0; }
            8%   { opacity: 1; }
            100% { transform: translate(var(--tx, 0), var(--ty, -120px)) scale(.25); opacity: 0; }
        }
        .found-popup .fp-compass {
            font-size: 34px; color: rgba(226,190,110,.85);
            margin-bottom: 8px; text-shadow: 0 0 12px rgba(226,190,110,.5);
            position: relative; z-index: 2;
        }
        .found-popup .fp-tag {
            font-family: 'Montserrat', sans-serif; font-size: 10px;
            letter-spacing: 3px; text-transform: uppercase;
            color: rgba(226,190,110,.7); margin-bottom: 8px;
            position: relative; z-index: 2;
        }
        .found-popup .fp-title {
            font-family: 'Cinzel', serif; font-size: 24px; color: #f0dfae;
            margin: 0 0 8px; letter-spacing: 1px; position: relative; z-index: 2;
        }
        .found-popup .fp-desc {
            font-family: 'Cormorant Garamond', serif;
            font-size: 16px; font-style: italic; color: #a8b9c4;
            line-height: 1.45; margin: 0 0 18px; position: relative; z-index: 2;
        }
        .found-popup .fp-marks {
            display: flex; align-items: center; justify-content: center; gap: 12px;
            color: rgba(226,190,110,.85); margin-bottom: 18px;
            position: relative; z-index: 2;
        }
        .found-popup .fp-marks .s { font-size: 13px; }
        .found-popup .fp-marks .l { font-size: 26px; }
        .found-popup .fp-btn {
            font-family: 'Montserrat', sans-serif; font-size: 12px; font-weight: 600;
            padding: 9px 22px; border-radius: 6px; cursor: pointer;
            border: 1.5px solid rgba(212,175,55,.7); color: #f0dfae;
            background: transparent; transition: all .25s;
            position: relative; z-index: 2;
        }
        .found-popup .fp-btn:hover { background: rgba(212,175,55,.18); }
        @media (prefers-reduced-motion: reduce) {
            .found-popup { animation: none; }
            .found-popup .fp-sheen, .found-popup .fp-sparks i,
            .fp-burst i { animation: none; opacity: 0; }
        }
    `;
    const st = document.createElement('style');
    st.id = 'alba-mare-found-popup-css';
    st.textContent = css;
    document.head.appendChild(st);
})();

function showFoundPopup(type, id) {
    const sources = {
        artifact:  { data: artifactsData,  label: 'Найден артефакт' },
        character: { data: charactersData, label: 'Новый персонаж'  },
        city:      { data: citiesData,     label: 'Новый город'     },
        place:     { data: placesData,     label: 'Новое место'     }
    };
    const cfg = sources[type];
    const card = cfg && cfg.data[id];
    if (!card) return;

    const overlay = document.createElement('div');
    overlay.className = 'found-overlay';
    overlay.innerHTML = `
        <div class="fp-burst"></div>
        <div class="found-popup">
            <div class="fp-dashed"></div>
            <div class="fp-sheen"></div>
            <div class="fp-sparks"></div>
            <div class="fp-compass">✦</div>
            <div class="fp-tag">${cfg.label}</div>
            <h2 class="fp-title">${card.titleRu || card.nameRu || ''}</h2>
            <p class="fp-desc">${card.descRu || card.quoteRu || ''}</p>
            <div class="fp-marks"><span class="s">✦</span><span class="l">✦</span><span class="s">✦</span></div>
            <button class="fp-btn" type="button">Продолжить</button>
        </div>`;

    /* искры — та же логика, что на рубашках карточек */
    const sparks = overlay.querySelector('.fp-sparks');
    for (let i = 0; i < 8; i++) {
        const p = document.createElement('i');
        const size = (2 + Math.random() * 4).toFixed(1);
        p.style.width = size + 'px';
        p.style.height = size + 'px';
        p.style.left = (4 + Math.random() * 88).toFixed(1) + '%';
        p.style.setProperty('--d', (8 + Math.random() * 8).toFixed(1) + 's');
        p.style.animationDelay = (-Math.random() * 14).toFixed(1) + 's';
        p.style.setProperty('--x', (Math.random() * 28 - 14).toFixed(0) + 'px');
        sparks.appendChild(p);
    }

    /* залп: искры вылетают из-под таблички во все стороны */
    const burst = overlay.querySelector('.fp-burst');
    for (let i = 0; i < 26; i++) {
        const p = document.createElement('i');
        const angle = Math.random() * Math.PI * 2;          // случайный угол
        const dist = 140 + Math.random() * 220;             // дальность разлёта
        p.style.setProperty('--s', (2.5 + Math.random() * 4).toFixed(1) + 'px');
        p.style.setProperty('--tx', (Math.cos(angle) * dist).toFixed(0) + 'px');
        p.style.setProperty('--ty', (Math.sin(angle) * dist).toFixed(0) + 'px');
        p.style.setProperty('--bd', (0.6 + Math.random() * 0.6).toFixed(2) + 's');
        p.style.setProperty('--bdel', (Math.random() * 0.18).toFixed(2) + 's');
        burst.appendChild(p);
    }
    /* убираем залп, когда он отыграл */
    setTimeout(() => burst.remove(), 1600);

    function close() {
        overlay.remove();
        document.removeEventListener('keydown', onEsc);
        document.body.style.overflow = '';
    }
    function onEsc(e) { if (e.key === 'Escape') close(); }

    overlay.addEventListener('click', function (e) {
        if (e.target === overlay) close();
    });
    overlay.querySelector('.fp-btn').addEventListener('click', close);
    document.addEventListener('keydown', onEsc);

    document.body.style.overflow = 'hidden';
    document.body.appendChild(overlay);
}


// ==========================================
// 7. КОЛЛЕКЦИЯ
// ==========================================
function renderCollection() {
    const activeTab = document.querySelector('.tab-btn.active');
    const onclickAttr = activeTab?.getAttribute('onclick') || '';
    const tabName = (onclickAttr.match(/'([^']+)'/) || [])[1] || 'artifacts';
    switchTab(tabName, activeTab || document.querySelector('.tab-btn'));
    renderCards('artifacts');
    renderCards('characters');
    renderCards('cities');
    renderCards('places');
}

function switchTab(tabName, btnElement) {
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
    if (btnElement) btnElement.classList.add('active');
    const content = document.getElementById(`tab-${tabName}`);
    if (content) content.classList.add('active');
}

function renderCards(type) {
    const grids = {
        artifacts:  { el: document.getElementById('artifacts-grid'),  data: artifactsData,  set: foundArtifacts,      roleRu: 'Артефакт', emptyRu: 'Продолжайте читать, чтобы найти этот артефакт.' },
        characters: { el: document.getElementById('characters-grid'), data: charactersData, set: unlockedCharacters,  roleRu: '', emptyRu: 'Продолжайте читать, чтобы встретить этого персонажа.' },
        cities:     { el: document.getElementById('cities-grid'),     data: citiesData,     set: unlockedCities,      roleRu: '', emptyRu: 'Продолжайте читать, чтобы открыть этот город.' },
        places:     { el: document.getElementById('places-grid'),     data: placesData,     set: unlockedPlaces,      roleRu: '', emptyRu: 'Продолжайте читать, чтобы открыть это место.' }
    };
    const cfg = grids[type];
    if (!cfg || !cfg.el) return;
    const grid = cfg.el;
    grid.innerHTML = '';

    for (const id in cfg.data) {
        const data = cfg.data[id];
        const isOpen = cfg.set.has(id);

        const name = data.nameRu !== undefined ? data.nameRu : data.titleRu;
        const role = data.roleRu !== undefined ? data.roleRu : cfg.roleRu;
        const desc = data.quoteRu !== undefined ? data.quoteRu : data.descRu;
        const emptyText = cfg.emptyRu;

        const item = document.createElement('div');
        item.className = `card-item ${isOpen ? 'unlocked' : 'locked'}`;
        item.dataset.id = id;
        item.dataset.type = type;

        if (isOpen) {
            const image = data.image || '';
            item.innerHTML = `
                <div class="card-frame">
                    <div class="card-image" style="background-image: url('${image}');"></div>
                </div>
                <div class="card-caption">
                    <div class="card-name">${name}</div>
                    ${role ? `<span class="card-role">${role}</span>` : ''}
                    <div class="card-quote">${desc}</div>
                </div>
            `;
        } else {
            item.innerHTML = `
                <div class="card-frame">
                    <div class="card-image"></div>
                </div>
                <div class="card-caption">
                    <div class="card-name">???</div>
                    <span class="card-role">Неизвестно</span>
                    <div class="card-quote">${emptyText}</div>
                </div>
            `;
        }

        item.addEventListener('click', () => {
            if (!isOpen) openCollectionCard(type, id);
        });

        grid.appendChild(item);
    }

    // Золотые искры на закрытых карточках коллекции
    grid.querySelectorAll('.card-item.locked .card-frame').forEach(addCardSparks);
}

function openCollectionCard(type, id) {
    // Заглушка: клик по закрытой карточке в коллекции ничего не делает.
}

// ==========================================
// 8. НАВИГАЦИЯ ПО ГЛАВАМ
// ==========================================
function changeChapter(dir) {
    if (currentChapter + dir >= 0 && currentChapter + dir < bookChapters.length) {
        currentChapter += dir;
        renderChapter();
        hideAllPages();
    }
}

function changeFontSize(step) {
    readerFontSize += step;
    if (readerFontSize < 16) readerFontSize = 16;
    if (readerFontSize > 32) readerFontSize = 32;
    localStorage.setItem('alba-mare-font-size', readerFontSize);
    applyFontSettings();
    setTimeout(updateProgressBar, 100);
}

function updateProgressBar() {
    const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progressBar = document.getElementById('progress-bar');
    if (!progressBar) return;
    if (totalHeight > 0) {
        const scrollPercentage = (window.scrollY / totalHeight) * 100;
        progressBar.style.width = scrollPercentage + '%';
    } else {
        progressBar.style.width = '100%';
    }
}
window.addEventListener('scroll', updateProgressBar);

// ==========================================
// 9. ЖИРНОСТЬ ШРИФТА
// ==========================================
function applyFontSettings() {
    const reader = document.getElementById('reader-text');
    if (!reader) return;
    reader.style.fontSize = readerFontSize + 'px';
    reader.style.fontWeight = readerBold ? '700' : '400';
    const btn = document.getElementById('font-weight-btn');
    if (btn) {
        btn.style.background = readerBold ? 'var(--accent-sea)' : '';
        btn.style.color = readerBold ? 'white' : '';
    }
}

function toggleFontWeight() {
    readerBold = !readerBold;
    localStorage.setItem('alba-mare-bold', readerBold);
    applyFontSettings();
}

// ==========================================
// 10. ОВЕРЛЕЙ: ОТКРЫТИЕ / ЗАКРЫТИЕ / ВКЛАДКИ
// ==========================================
const bookOverlay = document.getElementById('book-overlay');

function showPage(pageId) {
    hideAllPages();
    const sec = document.getElementById(pageId);
    if (!sec || !sec.classList.contains('ov-section')) return;
    document.querySelectorAll('.ov-section').forEach(s => s.classList.remove('active'));
    sec.classList.add('active');
    document.querySelectorAll('.book-tab').forEach(t => t.classList.toggle('active', t.dataset.page === pageId));
    const b = BOOKS[currentBook];
    if (b) document.getElementById('overlay-book-title').textContent = b.titleRu;
    if (pageId === 'toc-page') renderTOC();
    if (pageId === 'collection-page') renderCollection();
    if (pageId === 'books-page') renderBooksPage();
    bookOverlay.hidden = false;
    document.body.style.overflow = 'hidden';
}

function hideAllPages() {
    if (!bookOverlay) return;
    bookOverlay.hidden = true;
    document.body.style.overflow = '';
}

function renderBooksPage() {
    document.querySelectorAll('#books-page .book-switcher-btn').forEach(btn => {
        btn.classList.toggle('active', parseInt(btn.dataset.book) === currentBook);
    });
}

function renderTOC() {
    const list = document.getElementById('toc-list');
    if (!list) return;
    list.innerHTML = '';
    bookChapters.forEach((chapter, index) => {
        const isCurrent = index === currentChapter;
        const isRead = readChapters.has(index);
        const book = BOOKS[currentBook];
        const savedChapter = localStorage.getItem(book.progressKey);
        const isCheckpoint = (savedChapter !== null && parseInt(savedChapter) === index) || isCurrent;
        const item = document.createElement('div');
        item.className = `toc-item ${isCurrent ? 'active' : ''} ${isRead ? 'read' : ''}`;
        item.onclick = () => { currentChapter = index; renderChapter(); hideAllPages(); };
        const rawTitle = chapter.title;
        const cleanTitle = rawTitle.replace(/^(Глава|Chapter)\s*\d+\.?\s*/i, '');
        item.innerHTML = `<div class="toc-item-left"><span class="toc-number">${index + 1}.</span><span class="toc-title">${cleanTitle}</span></div><div class="toc-item-right">${isCheckpoint ? '<span class="toc-icon" title="Вы остановились здесь">⭐</span>' : ''}<span class="toc-check">✓</span></div>`;
        list.appendChild(item);
    });
}

// ==========================================
// 11. ПАНЕЛЬ ИНСТРУМЕНТОВ: прячется при скролле вниз,
//     возвращается при прокрутке вверх
// ==========================================
(function () {
    var fc = document.querySelector('.floating-controls');
    if (!fc) return;
    var lastY = window.scrollY;
    window.addEventListener('scroll', function () {
        var y = window.scrollY;
        if (y > lastY + 40 && y > 200) {
            fc.classList.add('hidden-down');
        } else if (y < lastY - 10) {
            fc.classList.remove('hidden-down');
        }
        lastY = y;
    }, { passive: true });
})();

// ==========================================
// 12. МОДАЛКА «С ВОЗВРАЩЕНИЕМ»
// Разметка вставляется скриптом, поэтому в
// reader.html её нет. Одна кнопка: «Продолжить».
// ==========================================
(function () {
function initResumeModal() {
document.body.insertAdjacentHTML('beforeend', `
<div class="modal-overlay" id="resume-modal" onclick="closeResumeModal(event)">
<div class="modal-content" onclick="event.stopPropagation()">
<span class="close-modal" onclick="closeResumeModal(event)">&times;</span>
<h3>С возвращением!</h3>
<p id="resume-text">Продолжить чтение?</p>
<div style="display: flex; justify-content: center;">
<button class="btn" onclick="resumeReading()">Продолжить</button>
</div>
</div>
</div>
`);

window.showResumeModal = function (chapterIndex) {
const modal = document.getElementById('resume-modal');
const text = document.getElementById('resume-text');
const rawTitle = bookChapters[chapterIndex] ? bookChapters[chapterIndex].title : '';
const cleanTitle = String(rawTitle || '').replace(/^(Глава|Chapter)\s*\d+\.?\s*/i, '').trim();
text.innerHTML = `Вы остановились: <strong>Глава ${chapterIndex + 1}.</strong>` +
(cleanTitle ? ` <em>${cleanTitle}</em>` : '') +
'. Продолжить чтение?';
modal.style.display = 'flex';
modal.dataset.chapter = chapterIndex;
};

window.closeResumeModal = function (event) {
if (!event || event.target.id === 'resume-modal' || event.target.classList.contains('close-modal')) {
document.getElementById('resume-modal').style.display = 'none';
}
};

window.resumeReading = function () {
const modal = document.getElementById('resume-modal');
currentChapter = parseInt(modal.dataset.chapter);
modal.style.display = 'none';
renderChapter();
};
}

// Если reader.js грузится в <head> — body ещё нет, ждём DOM;
// если в конце body — выполняем сразу.
if (document.readyState === 'loading') {
document.addEventListener('DOMContentLoaded', initResumeModal);
} else {
initResumeModal();
}
})();

// ==========================================
// 13. ИНИЦИАЛИЗАЦИЯ
// ==========================================
window.addEventListener('load', async function() {
    applyFontSettings();
    const params = new URLSearchParams(window.location.search);
    const urlChapter = parseInt(params.get('chapter') || '-1');
    const savedChapter = localStorage.getItem(BOOKS[currentBook].progressKey);
    let startChapter = (savedChapter !== null && parseInt(savedChapter) > 0) ? parseInt(savedChapter) : 0;
    // Явная ссылка «Продолжить чтение» с главной: открываем главу без лишнего вопроса
    if (urlChapter > 0) startChapter = urlChapter;
    const loaded = await loadChapterList(startChapter);
    if (loaded && startChapter > 0 && !(urlChapter > 0)) {
        showResumeModal(startChapter);
    }
});
