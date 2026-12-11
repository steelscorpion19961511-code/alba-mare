/* ==========================================================
   Альба-Маре — читалка (reader.js) — версия 2.6
   Книги, главы, inline-карточки, коллекция, оверлей разделов,
   окно находки «Морская карта», оглавление-КАРТА змейкой
   со стрелками-указателями и группировкой по частям.
   ========================================================== */

// ==========================================
// 1. КНИГИ
// ==========================================
const BOOKS = {
    1: { listFile: 'chapters/book1/list.json',  progressKey: 'alba-mare-progress-1', titleRu: 'Август Фьорд' },
    2: { listFile: 'chapters/book2/list.json',  progressKey: 'alba-mare-progress-2', titleRu: 'Восточный ветер' },
    3: { listFile: 'chapters/book3/list.json',  progressKey: 'alba-mare-progress-3', titleRu: 'Там, где рождается холод' }
};
const ROMAN = { 1: 'I', 2: 'II', 3: 'III' };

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

/* ==========================================================
   ЭКСПОРТ ДЛЯ vk-app.js
   ========================================================== */
(function exportForVkApp() {
    function defineGetter(name, getter, setter) {
        try {
            Object.defineProperty(window, name, {
                configurable: true,
                get: getter,
                set: setter || function () {}
            });
        } catch (e) {
            try { window[name] = getter(); } catch (e2) {}
        }
    }

    defineGetter('BOOKS', function () { return BOOKS; });
    defineGetter('ROMAN', function () { return ROMAN; });
    defineGetter('bookChapters', function () { return bookChapters; });
    defineGetter('currentBook', function () { return currentBook; }, function (v) { currentBook = v; });
    defineGetter('currentChapter', function () { return currentChapter; }, function (v) { currentChapter = v; });
    defineGetter('readChapters', function () { return readChapters; });
    defineGetter('foundArtifacts', function () { return foundArtifacts; });
    defineGetter('unlockedCharacters', function () { return unlockedCharacters; });
    defineGetter('unlockedCities', function () { return unlockedCities; });
    defineGetter('unlockedPlaces', function () { return unlockedPlaces; });

    try { if (typeof artifactsData !== 'undefined') defineGetter('artifactsData', function () { return artifactsData; }); } catch (e) {}
    try { if (typeof charactersData !== 'undefined') defineGetter('charactersData', function () { return charactersData; }); } catch (e) {}
    try { if (typeof citiesData !== 'undefined') defineGetter('citiesData', function () { return citiesData; }); } catch (e) {}
    try { if (typeof placesData !== 'undefined') defineGetter('placesData', function () { return placesData; }); } catch (e) {}

    window.renderChapter = renderChapter;
    window.switchBook = switchBook;
    window.changeFontSize = changeFontSize;
    window.toggleFontWeight = toggleFontWeight;

    window.getCurrentChapter = function () { return currentChapter; };
    window.setCurrentChapter = function (i) { currentChapter = i; };
    window.getCurrentBook = function () { return currentBook; };
    window.setCurrentBook = function (b) { currentBook = b; };
})();

function getScroller() {
    return document.body.classList.contains('vk-mode')
        ? (document.querySelector('.book-reading') || document.documentElement)
        : document.documentElement;
}

function scrollToReaderTop() {
    const sc = getScroller();
    if (sc === document.documentElement) window.scrollTo(0, 0);
    else sc.scrollTop = 0;
}

function isVkMode() {
    return document.body.classList.contains('vk-mode');
}

window.readerReady = false;
function markReaderReady() {
    if (window.readerReady) return;
    window.readerReady = true;
    try {
        document.dispatchEvent(new CustomEvent('reader:ready'));
    } catch (e) {}
}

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
        markReaderReady();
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

        const rawList = Array.isArray(data) ? data : [];
        bookChapters = rawList.filter(ch => {
            const file = String(ch.file || '').toLowerCase();
            const cid = String(ch.id || '').toLowerCase();
            return !file.includes('_en') && !cid.includes('_en');
        });

        currentChapter = Math.min(startChapter, bookChapters.length - 1);
        if (currentChapter < 0) currentChapter = 0;
        renderChapter();
        markReaderReady();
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
        markReaderReady();
        return false;
    }
}

// ==========================================
// 5. ОТРИСОВКА ГЛАВЫ
// ==========================================
async function renderChapter() {
    if (bookChapters.length === 0) {
        const savedChapter = localStorage.getItem(BOOKS[currentBook].progressKey);
        const startChapter = (savedChapter !== null && parseInt(savedChapter) > 0) ? parseInt(savedChapter) : 0;
        await loadChapterList(startChapter);
        if (bookChapters.length === 0) return;
    }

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

    if (!isVkMode()) showChapterSplash();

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

        document.querySelectorAll(
            '.character-inline-card, .artifact-inline-card, .city-inline-card, .place-inline-card'
        ).forEach(el => {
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
            if (el.hasAttribute('onclick')) el.removeAttribute('onclick');
            el.onclick = function () { openInlineCard(this); };

            if (!el.classList.contains('opened')) {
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

            if (type && id) {
                const sets = {
                    character: unlockedCharacters,
                    artifact:  foundArtifacts,
                    city:      unlockedCities,
                    place:     unlockedPlaces
                };
                if (sets[type] && sets[type].has(id)) {
                    revealInlineCard(el, false);
                }
            }
        });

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
        scrollToReaderTop();
        setTimeout(updateProgressBar, 100);
        setTimeout(hideChapterSplash, 450);

        markReaderReady();

    } catch (error) {
        console.error('Ошибка загрузки главы:', error);
        hideChapterSplash();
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
// 6а. ОКНО НАХОДКИ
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

function spawnBurst(container) {
    if (!container) return;
    for (let i = 0; i < 26; i++) {
        const p = document.createElement('i');
        const angle = Math.random() * Math.PI * 2;
        const dist = 140 + Math.random() * 220;
        p.style.setProperty('--s', (2.5 + Math.random() * 4).toFixed(1) + 'px');
        p.style.setProperty('--tx', (Math.cos(angle) * dist).toFixed(0) + 'px');
        p.style.setProperty('--ty', (Math.sin(angle) * dist).toFixed(0) + 'px');
        p.style.setProperty('--bd', (0.6 + Math.random() * 0.6).toFixed(2) + 's');
        p.style.setProperty('--bdel', (Math.random() * 0.18).toFixed(2) + 's');
        container.appendChild(p);
    }
    setTimeout(() => container.remove(), 1600);
}

function spawnAmbientSparks(container, count) {
    if (!container) return;
    for (let i = 0; i < (count || 8); i++) {
        const p = document.createElement('i');
        const size = (2 + Math.random() * 4).toFixed(1);
        p.style.width = size + 'px';
        p.style.height = size + 'px';
        p.style.left = (4 + Math.random() * 88).toFixed(1) + '%';
        p.style.setProperty('--d', (8 + Math.random() * 8).toFixed(1) + 's');
        p.style.animationDelay = (-Math.random() * 14).toFixed(1) + 's';
        p.style.setProperty('--x', (Math.random() * 28 - 14).toFixed(0) + 'px');
        container.appendChild(p);
    }
}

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

    spawnAmbientSparks(overlay.querySelector('.fp-sparks'), 8);
    spawnBurst(overlay.querySelector('.fp-burst'));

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
// 6б. СТИЛИ ИНТЕРФЕЙСА ЧИТАЛКИ
// ==========================================
(function injectReaderUiCss() {
    if (document.getElementById('alba-mare-reader-ui-css')) return;
    const css = `
        /* Растягиваем оглавление на всю ширину правой страницы */
        .book-overlay-right #toc-list {
            max-width: none !important;
            width: 100% !important;
            display: block !important;
        }
        .vk-ch-map { max-width: 100% !important; }

        .vk-ch-map {
            position: relative;
            margin: 0 auto;
            padding: 28px 24px 24px;
            border: 1px solid rgba(212,175,55,.5);
            outline: 1px solid rgba(212,175,55,.22);
            outline-offset: 5px;
            border-radius: 12px;
            background:
                radial-gradient(rgba(203,165,110,.18) 1px, transparent 1.4px),
                linear-gradient(160deg, var(--bg-paper) 55%, var(--bg-sand));
            background-size: 26px 26px, auto;
            box-shadow: 0 10px 28px rgba(0,0,0,.14);
            box-sizing: border-box;
        }
        .vk-ch-map::after {
            content: '✦';
            position: absolute; top: 8px; right: 14px;
            font-size: 24px; line-height: 1;
            color: rgba(212,175,55,.55);
            text-shadow: 0 0 12px rgba(212,175,55,.35);
            pointer-events: none;
        }
        .vk-ch-map .map-caption {
            font-family: 'Cinzel', serif; font-size: 11px;
            letter-spacing: 3px; text-transform: uppercase;
            color: var(--support-gold);
            text-align: center; margin-bottom: 16px;
        }
        .dark-mode .vk-ch-map {
            background:
                radial-gradient(rgba(212,175,55,.09) 1px, transparent 1.4px),
                linear-gradient(160deg, #12222e 55%, #0e2130);
            border-color: rgba(212,175,55,.35);
            box-shadow: 0 10px 28px rgba(0,0,0,.4);
        }

        /* --- ЗАГОЛОВОК ЧАСТИ --- */
        .vk-ch-part-title {
            width: 100%;
            text-align: center;
            font-family: 'Cinzel', serif;
            font-size: 16px;
            letter-spacing: 2px;
            text-transform: uppercase;
            color: var(--accent-sea);
            margin: 26px 0 16px;
            position: relative;
            display: flex; align-items: center; justify-content: center; gap: 16px;
        }
        .vk-ch-part-title:first-child { margin-top: 0; }
        .vk-ch-part-title::before, .vk-ch-part-title::after {
            content: ''; flex: 1; height: 1px;
            background: linear-gradient(90deg, transparent, rgba(212,175,55,.6), transparent);
        }
        .dark-mode .vk-ch-part-title { color: var(--accent-sand); }

        .vk-ch-board { display: flex; flex-direction: column; gap: 4px; align-items: center; width: 100%; }
        
        /* Сетка ряда */
        .vk-ch-row { 
            display: flex; align-items: center; justify-content: center; 
            gap: 8px; position: relative; width: 100%;
        }
        .vk-ch-row.rev { flex-direction: row-reverse; }

        .vk-ch-arrow {
            display: flex; align-items: center; justify-content: center;
            width: 20px; height: 20px; flex: 0 0 auto;
            color: var(--support-gold); font-size: 18px; font-weight: 700;
            text-shadow: 0 1px 3px rgba(0,0,0,.2);
            user-select: none; pointer-events: none;
        }
        .dark-mode .vk-ch-arrow { color: var(--accent-sand); text-shadow: 0 1px 3px rgba(0,0,0,.5); }

        /* Стрелка перехода между рядами (вниз) */
        .vk-ch-row-down {
            width: 100%; 
            display: flex; 
            justify-content: center; /* Центрируем стрелку вниз */
            margin: -6px 0; /* Подтягиваем к ряду */
            box-sizing: border-box;
        }
        .vk-ch-row-down.rev { justify-content: center; padding: 0; }
        .vk-ch-row-down .vk-ch-arrow { height: 24px; font-size: 22px; }

        .vk-ch-cell {
            width: 148px; height: 104px; flex: 0 0 auto;
            display: flex; flex-direction: column; align-items: center; justify-content: center;
            gap: 8px; padding: 10px 6px;
            border: 1px solid var(--border-color); border-radius: 10px;
            background: var(--bg-paper); cursor: pointer; text-align: center;
            transition: transform .2s, border-color .2s, box-shadow .2s;
            box-sizing: border-box; position: relative; z-index: 1;
        }
        .vk-ch-cell:hover {
            border-color: var(--accent-sea);
            transform: translateY(-3px);
            box-shadow: 0 6px 14px rgba(0,0,0,.12);
        }
        .vk-ch-num {
            width: 32px; height: 32px; border-radius: 50%;
            display: flex; align-items: center; justify-content: center;
            font-family: 'Cormorant Garamond', serif; font-size: 15px; font-weight: 700;
            color: var(--accent-sea); border: 2px solid var(--border-color);
            background: var(--bg-paper); box-sizing: border-box; flex: 0 0 auto;
        }
        .vk-ch-name {
            font-family: 'Montserrat', sans-serif; font-size: 12px; line-height: 1.3;
            color: var(--text-main); text-align: center;
            display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical;
            overflow: hidden;
        }
        .vk-ch-flag { font-size: 9px; color: var(--support-gold); line-height: 1; visibility: hidden; }
        .vk-ch-cell.done { border-color: rgba(212, 175, 55, .55); }
        .vk-ch-cell.done .vk-ch-num { border-color: var(--support-gold); color: var(--support-gold); background: #fdf6e0; }
        .vk-ch-cell.done .vk-ch-name { color: var(--text-muted); }
        .vk-ch-cell.done .vk-ch-flag { visibility: visible; }
        .vk-ch-cell.current {
            border-color: var(--support-gold);
            box-shadow: inset 0 0 0 1px rgba(212,175,55,.4);
            animation: route-pulse 2.2s ease-in-out infinite;
        }
        .vk-ch-cell.current .vk-ch-num { border-color: var(--support-gold); color: var(--support-gold); background: #fdf6e0; }
        .vk-ch-cell.current .vk-ch-name { font-weight: 600; color: var(--accent-sea); }
        .dark-mode .vk-ch-cell { background: #1a2f3a; border-color: #2a3f4d; }
        .dark-mode .vk-ch-cell.done .vk-ch-num,
        .dark-mode .vk-ch-cell.current .vk-ch-num { background: rgba(212,175,55,.14); }
        .dark-mode .vk-ch-cell.current .vk-ch-name { color: var(--accent-sand); }
        .dark-mode .vk-ch-cell:hover { border-color: var(--accent-sand); }
        @keyframes route-pulse {
            0%, 100% { box-shadow: inset 0 0 0 1px rgba(212,175,55,.4), 0 0 0 4px rgba(212,175,55,.18); }
            50%      { box-shadow: inset 0 0 0 1px rgba(212,175,55,.4), 0 0 0 9px rgba(212,175,55,.07); }
        }

        /* --- КРЫШКИ КНИГ --- */
        .books-list {
            display: flex !important;
            flex-direction: row !important;
            flex-wrap: wrap;
            justify-content: center;
            align-items: stretch;
            gap: 20px;
            max-width: none !important;
            margin: 0 auto 30px !important;
        }
        .book-cover-card {
            position: relative; overflow: hidden;
            display: flex; flex-direction: column; align-items: center; justify-content: center;
            gap: 8px; text-align: center;
            width: 180px;
            max-width: 46vw;
            height: 240px;
            flex: 0 0 auto;
            border-radius: 10px; cursor: pointer; padding: 16px 12px; box-sizing: border-box;
            font-family: inherit; background: none;
            transition: transform .3s, box-shadow .3s, filter .3s;
        }
        .book-cover-card:hover { transform: translateY(-3px); }
        .book-cover-card.open {
            background: var(--bg-paper);
            border: 2px solid var(--support-gold);
            box-shadow: 0 6px 16px rgba(0,0,0,.15), 0 0 18px rgba(212,175,55,.15);
        }
        .book-cover-card.open::before {
            content: ''; position: absolute; inset: 6px;
            border: 1px solid rgba(212,175,55,.45); border-radius: 6px; pointer-events: none;
        }
        .book-cover-card.open .bc-num {
            font-family: 'Cormorant Garamond', serif; font-size: 34px; font-weight: 700;
            color: var(--support-gold); line-height: 1; position: relative; z-index: 2;
        }
        .book-cover-card.open .bc-title {
            font-family: 'Cinzel', serif; font-size: 15px; color: var(--accent-sea);
            letter-spacing: .5px; position: relative; z-index: 2;
        }
        .book-cover-card.open .bc-orn {
            color: var(--support-gold); font-size: 11px; letter-spacing: 5px;
            text-indent: 5px; position: relative; z-index: 2;
        }
        .book-cover-card.open .bc-corner {
            position: absolute; top: 6px; left: 6px; width: 20px; height: 20px;
            border-top: 2px solid var(--support-gold); border-left: 2px solid var(--support-gold);
            border-top-left-radius: 10px;
        }
        .book-cover-card.open .bc-corner::after {
            content: '✦'; position: absolute; top: 4px; left: 4px; font-size: 8px; color: var(--support-gold);
        }
        .book-cover-card.locked {
            background:
                radial-gradient(circle at 30% 25%, rgba(212,175,55,.12), transparent 55%),
                linear-gradient(160deg, #14324a, #0e2130);
            border: 6px double rgba(212,175,55,.55);
            box-shadow: inset 0 0 34px rgba(0,0,0,.4), 0 8px 20px rgba(0,0,0,.2);
        }
        .book-cover-card.locked .bc-dashed {
            position: absolute; inset: 9px;
            border: 1px dashed rgba(212,175,55,.4); border-radius: 5px; pointer-events: none;
        }
        .book-cover-card.locked .bc-mark {
            font-size: 22px; color: rgba(226,190,110,.85); position: relative; z-index: 2;
            text-shadow: 0 0 10px rgba(226,190,110,.45);
        }
        .book-cover-card.locked .bc-title {
            font-family: 'Cinzel', serif; font-size: 14px; letter-spacing: 1px;
            color: rgba(226,190,110,.75); position: relative; z-index: 2;
        }
        .book-cover-card.locked .bc-brand {
            font-family: 'Cinzel', serif; font-size: 9px; letter-spacing: 2.5px;
            color: rgba(226,190,110,.55); position: absolute; bottom: 12px; left: 0; right: 0; z-index: 2;
        }
        .dark-mode .book-cover-card.open { background: #1a2f3a; }
        .dark-mode .book-cover-card.open .bc-title { color: var(--accent-sand); }

        /* --- ЛЕВАЯ СТРАНИЦА --- */
        .left-series {
            font-family: 'Cinzel', serif; font-size: 11px; letter-spacing: 2.5px;
            text-transform: uppercase; color: var(--support-gold);
            margin: 0 0 6px; position: relative; z-index: 2;
        }
        .left-booknum {
            font-family: 'Cormorant Garamond', serif; font-style: italic;
            font-size: 15px; color: var(--text-muted); margin: 2px 0 0;
        }
        .dark-mode .left-booknum { color: var(--accent-sand); }

        /* --- ЗАСТАВКА ЗАГРУЗКИ ГЛАВЫ --- */
        .chapter-splash-overlay {
            position: fixed; inset: 0; z-index: 5900;
            background: rgba(10, 17, 24, .82);
            backdrop-filter: blur(4px);
            -webkit-backdrop-filter: blur(4px);
            display: flex; align-items: center; justify-content: center;
            animation: fp-fade .2s ease;
        }
        .cs-card {
            position: relative; overflow: hidden;
            width: 320px; max-width: calc(100vw - 32px);
            padding: 36px 20px; text-align: center;
            background:
                radial-gradient(circle at 30% 25%, rgba(212,175,55,.12), transparent 55%),
                linear-gradient(160deg, #14324a, #0e2130);
            border: 6px double rgba(212,175,55,.55);
            border-radius: 10px;
            box-shadow: inset 0 0 34px rgba(0,0,0,.4), 0 12px 30px rgba(0,0,0,.35);
            display: flex; flex-direction: column; align-items: center; gap: 14px;
        }
        .cs-card .fp-sparks { position: absolute; inset: 0; overflow: hidden; pointer-events: none; }
        .cs-card .fp-sparks i {
            position: absolute; bottom: -8%; border-radius: 50%; opacity: 0;
            background: radial-gradient(circle, #ffe9a8 0%, #f7d070 55%, rgba(247,208,112,0) 100%);
            animation: am-rise var(--d, 12s) linear infinite;
            animation-delay: var(--dl, 0s);
        }
        .splash-compass-b {
            position: relative; width: 80px; height: 80px;
            display: flex; align-items: center; justify-content: center;
        }
        .splash-compass-b .star {
            font-size: 34px; color: rgba(226,190,110,.95);
            text-shadow: 0 0 16px rgba(226,190,110,.7);
            animation: star-sway 4s ease-in-out infinite; position: relative; z-index: 2;
        }
        @keyframes star-sway {
            0%, 100% { transform: scale(1);    text-shadow: 0 0 10px rgba(226,190,110,.5); }
            50%      { transform: scale(1.12); text-shadow: 0 0 22px rgba(226,190,110,.85); }
        }
        .splash-compass-b .rays { position: absolute; inset: 0; animation: comp-spin 14s linear infinite; }
        .splash-compass-b .rays i {
            position: absolute; left: 50%; top: 50%;
            width: 2px; height: 12px;
            transform-origin: 50% 0;
            transform: rotate(var(--a)) translateY(26px);
            background: linear-gradient(180deg, rgba(212,175,55,.7), rgba(212,175,55,0));
            border-radius: 2px;
        }
        @keyframes comp-spin { from { transform: rotate(0); } to { transform: rotate(360deg); } }
        .splash-label {
            font-family: 'Cormorant Garamond', serif; font-style: italic;
            font-size: 15px; color: #a8b9c4; position: relative; z-index: 2;
        }

        /* --- КНОПКИ ПАНЕЛИ --- */
        .floating-controls .tool-btn { position: relative; }
        .floating-controls .tool-btn.active { color: var(--accent-sea) !important; }
        .floating-controls .tool-btn.active::after {
            content: '' !important;
            position: absolute !important;
            bottom: 3px !important; left: 20% !important; right: 20% !important;
            height: 3px; border-radius: 2px;
            background: var(--support-gold) !important;
            box-shadow: 0 0 8px rgba(212,175,55,.5);
        }
        .floating-controls .fc-fonts button { position: relative; }
        .floating-controls .fc-fonts button.active {
            border-color: var(--support-gold) !important;
            color: var(--accent-sea) !important;
        }
        .floating-controls .fc-fonts button.active::after {
            content: '' !important;
            position: absolute !important;
            bottom: 3px !important; left: 22% !important; right: 22% !important;
            height: 2px; border-radius: 2px;
            background: var(--support-gold) !important;
        }
        .dark-mode .floating-controls .tool-btn.active { color: var(--accent-sand) !important; }
        .dark-mode .floating-controls .fc-fonts button.active { color: var(--accent-sand) !important; }

        /* --- МОДАЛКА «С ВОЗВРАЩЕНИЕМ» --- */
        .am-resume-overlay {
            position: fixed; inset: 0; z-index: 6000;
            background: rgba(10, 17, 24, .78);
            backdrop-filter: blur(4px);
            -webkit-backdrop-filter: blur(4px);
            display: none; justify-content: center; align-items: center;
            padding: 20px;
            animation: fp-fade .25s ease;
        }

        @media (max-width: 760px) {
            .vk-ch-cell { width: 118px; height: 96px; padding: 8px 4px; }
            .vk-ch-num { width: 26px; height: 26px; font-size: 12px; }
            .vk-ch-name { font-size: 10.5px; }
            .vk-ch-map { padding: 20px 12px 16px; }
            .vk-ch-map::after { font-size: 18px; top: 6px; right: 10px; }
            .books-list { flex-direction: column !important; align-items: center; }
            .book-cover-card { max-width: 100%; }
            .vk-ch-arrow { width: 16px; font-size: 14px; }
            .vk-ch-part-title { font-size: 14px; margin: 20px 0 12px; }
        }

        @media (prefers-reduced-motion: reduce) {
            .chapter-splash-overlay .splash-compass-b .star,
            .chapter-splash-overlay .splash-compass-b .rays,
            .vk-ch-cell.current { animation: none; }
        }
    `;
    const st = document.createElement('style');
    st.id = 'alba-mare-reader-ui-css';
    st.textContent = css;
    document.head.appendChild(st);
})();

// ==========================================
// 6в. ЗАСТАВКА ЗАГРУЗКИ ГЛАВЫ
// ==========================================
function showChapterSplash() {
    if (document.getElementById('chapter-splash')) return;
    if (isVkMode()) return;
    const sp = document.createElement('div');
    sp.id = 'chapter-splash';
    sp.className = 'chapter-splash-overlay';
    sp.innerHTML = `
        <div class="cs-card">
            <div class="fp-sparks"></div>
            <div class="splash-compass-b"><div class="rays"></div><div class="star">✦</div></div>
            <div class="splash-label">Компас указывает путь…</div>
        </div>`;
    const rays = sp.querySelector('.rays');
    for (let i = 0; i < 8; i++) {
        const r = document.createElement('i');
        r.style.setProperty('--a', (i * 45) + 'deg');
        rays.appendChild(r);
    }
    spawnAmbientSparks(sp.querySelector('.fp-sparks'), 9);
    document.body.appendChild(sp);
}

function hideChapterSplash() {
    document.getElementById('chapter-splash')?.remove();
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

    grid.querySelectorAll('.card-item.locked .card-frame').forEach(addCardSparks);
}

function openCollectionCard(type, id) {
    // Заглушка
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
    const sc = getScroller();
    const isWindow = sc === document.documentElement;
    const totalHeight = isWindow
        ? document.documentElement.scrollHeight - window.innerHeight
        : sc.scrollHeight - sc.clientHeight;
    const pos = isWindow ? window.scrollY : sc.scrollTop;
    const progressBar = document.getElementById('progress-bar');
    if (!progressBar) return;
    progressBar.style.width = (totalHeight > 0 ? (pos / totalHeight) * 100 : 100) + '%';
}

window.addEventListener('scroll', updateProgressBar, { passive: true });
(function bindReaderScroll() {
    const sc = document.querySelector('.book-reading');
    if (!sc) return;
    sc.addEventListener('scroll', updateProgressBar, { passive: true });
})();

// ==========================================
// 9. ЖИРНОСТЬ ШРИФТА
// ==========================================
function applyFontSettings() {
    const reader = document.getElementById('reader-text');
    if (!reader) return;
    reader.style.fontSize = readerFontSize + 'px';
    reader.style.fontWeight = readerBold ? '700' : '400';

    const btn = document.getElementById('font-weight-btn');
    if (btn) btn.classList.toggle('active', readerBold);

    document.querySelectorAll('.fc-fonts button').forEach(b => {
        const label = (b.textContent || '').trim();
        b.classList.toggle('active', label.indexOf(String(readerFontSize)) !== -1);
    });
}

function toggleFontWeight() {
    readerBold = !readerBold;
    localStorage.setItem('alba-mare-bold', readerBold);
    applyFontSettings();
}

// ==========================================
// 10. ОВЕРЛЕЙ
// ==========================================
function getBookOverlay() { return document.getElementById('book-overlay'); }

function updateBookLeftPage() {
    const b = BOOKS[currentBook];
    if (!b) return;
    const title = document.getElementById('overlay-book-title');
    if (!title || !title.parentElement) return;
    const parent = title.parentElement;

    let series = parent.querySelector('.left-series');
    if (!series) {
        series = document.createElement('div');
        series.className = 'left-series';
        parent.insertBefore(series, title);
    }
    series.textContent = 'Альба-Маре · свет, рождённый морем';

    let num = parent.querySelector('.left-booknum');
    if (!num) {
        num = document.createElement('div');
        num.className = 'left-booknum';
        title.insertAdjacentElement('afterend', num);
    }
    num.textContent = 'Книга ' + (ROMAN[currentBook] || currentBook);
}

function showPage(pageId) {
    hideAllPages();
    const sec = document.getElementById(pageId);
    if (!sec || !sec.classList.contains('ov-section')) return;
    document.querySelectorAll('.ov-section').forEach(s => s.classList.remove('active'));
    sec.classList.add('active');
    document.querySelectorAll('.book-tab').forEach(t => t.classList.toggle('active', t.dataset.page === pageId));
    const b = BOOKS[currentBook];
    if (b) document.getElementById('overlay-book-title').textContent = b.titleRu;
    updateBookLeftPage();
    if (pageId === 'toc-page') renderTOC();
    if (pageId === 'collection-page') renderCollection();
    if (pageId === 'books-page') renderBooksPage();
    const overlay = getBookOverlay();
    if (overlay) overlay.hidden = false;
    document.body.style.overflow = 'hidden';
}

function hideAllPages() {
    const overlay = getBookOverlay();
    if (!overlay) return;
    overlay.hidden = true;
    document.body.style.overflow = '';
}

function renderBooksPage() {
    const list = document.querySelector('#books-page .books-list');
    if (list) {
        let html = '';
        [1, 2, 3].forEach(n => {
            const b = BOOKS[n];
            if (!b) return;
            const started = n === currentBook || parseInt(localStorage.getItem(b.progressKey) || '0') > 0;
            if (started) {
                html += `
                    <button type="button" class="book-cover-card open" onclick="switchBook(${n})">
                        <span class="bc-corner"></span>
                        <span class="bc-num">${ROMAN[n]}</span>
                        <span class="bc-title">${b.titleRu}</span>
                        <span class="bc-orn">✦ ✦ ✦</span>
                    </button>`;
            } else {
                html += `
                    <button type="button" class="book-cover-card locked" onclick="switchBook(${n})">
                        <span class="bc-dashed"></span>
                        <span class="bc-mark">✦</span>
                        <span class="bc-title">${b.titleRu}</span>
                        <span class="bc-brand">АЛЬБА-МАРЕ</span>
                    </button>`;
            }
        });
        list.innerHTML = html;
        return;
    }
    document.querySelectorAll('#books-page .book-switcher-btn').forEach(btn => {
        btn.classList.toggle('active', parseInt(btn.dataset.book) === currentBook);
    });
}

/* ==========================================
   ОГЛАВЛЕНИЕ-КАРТА: змейкой со стрелками
   и группировкой по частям.
   ========================================== */
function tocTileWidth() {
    const w = window.innerWidth;
    if (w <= 380) return 84;
    if (w <= 760) return 118;
    return 148;
}
const TOC_GAP = 10;

function renderTOC() {
    const list = document.getElementById('toc-list');
    if (!list) return;

    const map = document.createElement('div');
    map.className = 'vk-ch-map';
    const caption = document.createElement('div');
    caption.className = 'map-caption';
    caption.textContent = 'Маршрут по главам';
    map.appendChild(caption);

    const board = document.createElement('div');
    board.className = 'vk-ch-board';

    const tileW = tocTileWidth();
    const avail = Math.max(280, (list.clientWidth || 640) - 60);
    const cols = Math.min(8, Math.max(2, Math.floor((avail - TOC_GAP) / (tileW + TOC_GAP))));

    let currentPart = null;
    let r = 0; // индекс текущего ряда
    let c = 0; // индекс текущей плитки в ряду
    let row = null;

    for (let index = 0; index < bookChapters.length; index++) {
        const chapter = bookChapters[index];

        // Проверяем, началась ли новая часть
        if (chapter.part && chapter.part !== currentPart) {
            currentPart = chapter.part;
            
            // Закрываем предыдущий ряд, если он был
            if (c > 0 && row) {
                board.appendChild(row);
                r++;
                c = 0;
            }

            // Добавляем заголовок части
            const partTitle = document.createElement('div');
            partTitle.className = 'vk-ch-part-title';
            partTitle.textContent = currentPart;
            board.appendChild(partTitle);
        }

        const isRead = readChapters.has(index);
        const isCurrent = index === currentChapter;
        const cleanTitle = String(chapter.title || '').replace(/^(Глава|Chapter)\s*\d+\.?\s*/i, '');

        // Создаём ряд, если его ещё нет
        if (c === 0) {
            row = document.createElement('div');
            row.className = 'vk-ch-row' + (r % 2 === 1 ? ' rev' : '');
        }

        const cell = document.createElement('button');
        cell.type = 'button';
        cell.className = 'vk-ch-cell' + (isRead ? ' done' : '') + (isCurrent ? ' current' : '');
        cell.onclick = () => { currentChapter = index; renderChapter(); hideAllPages(); };

        const numEl = document.createElement('span');
        numEl.className = 'vk-ch-num';
        numEl.textContent = index + 1;

        const nameEl = document.createElement('span');
        nameEl.className = 'vk-ch-name';
        nameEl.textContent = cleanTitle;

        const flagEl = document.createElement('span');
        flagEl.className = 'vk-ch-flag';
        flagEl.textContent = '✦';
        if (!isRead) flagEl.style.visibility = 'hidden';

        cell.appendChild(numEl);
        cell.appendChild(nameEl);
        cell.appendChild(flagEl);
        row.appendChild(cell);
        
        c++;

        // Стрелка ВПРАВО/ВЛЕВО
        const nextChapter = bookChapters[index + 1];
        const isNextNewPart = nextChapter && nextChapter.part !== currentPart;
        const isLastInRow = c >= cols;

        if (!isLastInRow && index < bookChapters.length - 1 && !isNextNewPart) {
            const arrow = document.createElement('span');
            arrow.className = 'vk-ch-arrow';
            arrow.textContent = (r % 2 === 0) ? '→' : '←';
            row.appendChild(arrow);
            c++; 
        }

        // Закрываем ряд
        if (c >= cols || isNextNewPart || index === bookChapters.length - 1) {
            board.appendChild(row);
            
            const nextRowStartIndex = index + 1;
            // Стрелка ВНИЗ
            if (nextRowStartIndex < bookChapters.length && !isNextNewPart) {
                const downRow = document.createElement('div');
                downRow.className = 'vk-ch-row-down' + (r % 2 === 1 ? ' rev' : '');
                
                const arrowDown = document.createElement('span');
                arrowDown.className = 'vk-ch-arrow';
                arrowDown.textContent = '↓';
                downRow.appendChild(arrowDown);
                board.appendChild(downRow);
            }

            r++;
            c = 0;
            row = null;
        }
    }

    map.appendChild(board);
    list.innerHTML = '';
    list.appendChild(map);
}

var tocResizeTimer = null;
window.addEventListener('resize', function () {
    const overlay = getBookOverlay();
    if (!overlay || overlay.hidden) return;
    const tocPage = document.getElementById('toc-page');
    if (!tocPage || !tocPage.classList.contains('active')) return;
    clearTimeout(tocResizeTimer);
    tocResizeTimer = setTimeout(renderTOC, 200);
});

// ==========================================
// 11. ПАНЕЛЬ ИНСТРУМЕНТОВ: прячется при скролле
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
// ==========================================
(function () {
function initResumeModal() {
if (isVkMode()) return;
document.body.insertAdjacentHTML('beforeend', `
<div class="am-resume-overlay" id="resume-modal" onclick="closeResumeModal(event)">
    <div class="found-popup" onclick="event.stopPropagation()">
        <div class="fp-dashed"></div>
        <div class="fp-sheen"></div>
        <div class="fp-sparks"></div>
        <div class="fp-marks"><span class="s">✦</span><span class="l">✦</span><span class="s">✦</span></div>
        <h3 class="fp-title">С возвращением!</h3>
        <p class="fp-desc" id="resume-text">Продолжить чтение?</p>
        <button class="fp-btn" type="button" onclick="resumeReading()">Продолжить</button>
    </div>
</div>
`);

window.showResumeModal = function (chapterIndex) {
    if (isVkMode()) return;
    const modal = document.getElementById('resume-modal');
    if (!modal) return;
    const text = document.getElementById('resume-text');
    const rawTitle = bookChapters[chapterIndex] ? bookChapters[chapterIndex].title : '';
    const cleanTitle = String(rawTitle || '').replace(/^(Глава|Chapter)\s*\d+\.?\s*/i, '').trim();
    text.innerHTML = `Вы остановились: <strong>Глава ${chapterIndex + 1}.</strong>` +
        (cleanTitle ? ` <em>${cleanTitle}</em>` : '') +
        '. Продолжить чтение?';
    modal.dataset.chapter = chapterIndex;
    spawnAmbientSparks(modal.querySelector('.fp-sparks'), 7);
    modal.style.display = 'flex';
    const oldBurst = modal.querySelector('.fp-burst');
    if (oldBurst) oldBurst.remove();
    const burst = document.createElement('div');
    burst.className = 'fp-burst';
    modal.appendChild(burst);
    spawnBurst(burst);
};

window.closeResumeModal = function (event) {
    if (!event || event.target.id === 'resume-modal') {
        const m = document.getElementById('resume-modal');
        if (m) m.style.display = 'none';
    }
};

window.resumeReading = function () {
    const modal = document.getElementById('resume-modal');
    if (!modal) return;
    let idx = parseInt(modal.dataset.chapter) || 0;
    if (idx >= bookChapters.length) idx = Math.max(0, bookChapters.length - 1);
    if (idx < 0) idx = 0;
    currentChapter = idx;
    modal.style.display = 'none';
    renderChapter();
};
}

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
    if (urlChapter > 0) startChapter = urlChapter;
    const loaded = await loadChapterList(startChapter);
    if (loaded && startChapter > 0 && !(urlChapter > 0)) {
        showResumeModal(startChapter);
    }
});
