/* ==========================================================
   Альба-Маре — читалка (reader.js) — версия 3.1 (оптимизирована)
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
// 2. СОСТОЯНИЕ + КЭШИ
// ==========================================
let bookChapters = [];
let currentChapter = 0;
let readerFontSize = parseInt(localStorage.getItem('alba-mare-font-size') || '22');
let readerBold = localStorage.getItem('alba-mare-bold') === 'true';

// Кэши в памяти
const listCache = new Map();      // bookNum -> { list, ts }
const chapterCache = new Map();   // `${book}:${file}` -> html
const setCache = new Map();       // key -> Set
const CACHE_TTL = 5 * 60 * 1000;  // 5 минут для list.json

// Кэш DOM-узлов (заполняется после DOMContentLoaded)
const $ = (id) => document.getElementById(id);
let readerTextEl, bookProgressTopEl, chapterProgressTopEl, chapterIndicatorEl, btnPrevEl, btnNextEl, progressBarEl;

function loadSet(key) {
    if (setCache.has(key)) return setCache.get(key);
    let s = new Set();
    try {
        const raw = localStorage.getItem(key);
        if (raw) {
            const arr = JSON.parse(raw);
            if (Array.isArray(arr)) s = new Set(arr);
        }
    } catch (e) {}
    setCache.set(key, s);
    return s;
}
function saveSet(key, set) {
    setCache.set(key, set);
    try { localStorage.setItem(key, JSON.stringify(Array.from(set))); } catch (e) {}
}

let foundArtifacts = loadSet('alba-mare-artifacts');
let readChapters = loadSet('alba-mare-read-chapters-' + currentBook);
let unlockedCharacters = loadSet('alba-mare-characters');
let unlockedCities = loadSet('alba-mare-cities');
let unlockedPlaces = loadSet('alba-mare-places');

/* ==========================================================
   ЭКСПОРТ ДЛЯ vk-app.js (упрощённый, без defineProperty)
   ========================================================== */
function exportForVkApp() {
    window.BOOKS = BOOKS;
    window.ROMAN = ROMAN;
    window.bookChapters = bookChapters;
    window.readChapters = readChapters;
    window.foundArtifacts = foundArtifacts;
    window.unlockedCharacters = unlockedCharacters;
    window.unlockedCities = unlockedCities;
    window.unlockedPlaces = unlockedPlaces;

    window.getCurrentBook = () => currentBook;
    window.setCurrentBook = (b) => { currentBook = b; };
    window.getCurrentChapter = () => currentChapter;
    window.setCurrentChapter = (i) => { currentChapter = i; };

    window.renderChapter = renderChapter;
    window.switchBook = switchBook;
    window.changeFontSize = changeFontSize;
    window.toggleFontWeight = toggleFontWeight;

    try { if (typeof artifactsData !== 'undefined') window.artifactsData = artifactsData; } catch (e) {}
    try { if (typeof charactersData !== 'undefined') window.charactersData = charactersData; } catch (e) {}
    try { if (typeof citiesData !== 'undefined') window.citiesData = citiesData; } catch (e) {}
    try { if (typeof placesData !== 'undefined') window.placesData = placesData; } catch (e) {}

    // Обновление window.bookChapters при загрузке списка (см. loadChapterList)
}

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
    try { document.dispatchEvent(new CustomEvent('reader:ready')); } catch (e) {}
}

// ==========================================
// 3. ПЕРЕКЛЮЧЕНИЕ КНИГИ
// ==========================================
function switchBook(bookNum) {
    if (bookNum === currentBook) { hideAllPages(); return; }
    currentBook = bookNum;
    localStorage.setItem('alba-mare-current-book', bookNum);
    // bookChapters НЕ сбрасываем — кэш списков в listCache
    currentChapter = 0;
    readChapters = loadSet('alba-mare-read-chapters-' + currentBook);
    // foundArtifacts/unlocked* не зависят от книги — не перечитываем

    const savedChapter = localStorage.getItem(BOOKS[currentBook].progressKey);
    const startChapter = (savedChapter !== null && parseInt(savedChapter) > 0) ? parseInt(savedChapter) : 0;

    loadChapterList(startChapter).then((loaded) => {
        if (loaded && startChapter > 0) showResumeModal(startChapter);
        hideAllPages();
        markReaderReady();
    });
}

// ==========================================
// 4. ЗАГРУЗКА СПИСКА ГЛАВ
// ==========================================
async function fetchListCached(bookNum) {
    const hit = listCache.get(bookNum);
    if (hit && Date.now() - hit.ts < CACHE_TTL) return hit.list;
    const res = await fetch(BOOKS[bookNum].listFile);
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const data = await res.json();
    const rawList = Array.isArray(data) ? data : [];
    const list = rawList.filter(ch => {
        const f = String(ch.file || '').toLowerCase();
        const c = String(ch.id || '').toLowerCase();
        return !f.includes('_en') && !c.includes('_en');
    });
    listCache.set(bookNum, { list, ts: Date.now() });
    return list;
}

async function fetchChapterCached(bookNum, file) {
    const key = bookNum + ':' + file;
    if (chapterCache.has(key)) return chapterCache.get(key);
    const res = await fetch(`chapters/book${bookNum}/${file}`);
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const html = await res.text();
    chapterCache.set(key, html);
    return html;
}

async function loadChapterList(startChapter = 0) {
    const book = BOOKS[currentBook];
    try {
        bookChapters = await fetchListCached(currentBook);
        window.bookChapters = bookChapters; // для vk-app.js

        currentChapter = Math.min(startChapter, bookChapters.length - 1);
        if (currentChapter < 0) currentChapter = 0;
        renderChapter();
        markReaderReady();
        return true;
    } catch (error) {
        console.error('Ошибка загрузки списка глав', error);
        bookChapters = [];
        window.bookChapters = bookChapters;
        readerTextEl.innerHTML = `<h1>${book.titleRu}</h1><p style="text-align:center; padding: 40px 0; font-family: 'Montserrat', sans-serif; font-size: 16px; color: var(--text-muted);">Эта книга ещё в работе.</p>`;
        bookProgressTopEl.innerText = '';
        chapterProgressTopEl.innerText = '';
        btnPrevEl.disabled = true;
        btnNextEl.disabled = true;
        markReaderReady();
        return false;
    }
}

// ==========================================
// 5. ОТРИСОВКА ГЛАВЫ
// ==========================================
const CARD_SELECTOR = '.character-inline-card, .artifact-inline-card, .city-inline-card, .place-inline-card';

function prefetchNextChapter() {
    const next = currentChapter + 1;
    if (next >= bookChapters.length) return;
    const key = currentBook + ':' + bookChapters[next].file;
    if (chapterCache.has(key)) return;
    const run = () => fetchChapterCached(currentBook, bookChapters[next].file).catch(() => {});
    if ('requestIdleCallback' in window) requestIdleCallback(run, { timeout: 2000 });
    else setTimeout(run, 800);
}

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

    if (!isVkMode()) showChapterSplash();

    try {
        const textHtml = await fetchChapterCached(currentBook, chapterFile);

        readerTextEl.innerHTML = `<h1>${bookTitle}</h1><h2>${chapterTitle}</h2>${textHtml}`;
        applyFontSettings();

        const cards = readerTextEl.querySelectorAll(CARD_SELECTOR);
        for (let i = 0; i < cards.length; i++) {
            const el = cards[i];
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
                if (img) { el.dataset.image = img.getAttribute('src'); img.style.display = 'none'; }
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
                let setRef = null;
                if (type === 'character') setRef = unlockedCharacters;
                else if (type === 'artifact') setRef = foundArtifacts;
                else if (type === 'city') setRef = unlockedCities;
                else if (type === 'place') setRef = unlockedPlaces;
                if (setRef && setRef.has(id)) revealInlineCard(el, false);
            }
        }

        // Искры только на закрытых карточках
        const closedCards = readerTextEl.querySelectorAll(
            '.character-inline-card:not(.opened), .artifact-inline-card:not(.opened), .city-inline-card:not(.opened), .place-inline-card:not(.opened)'
        );
        for (let i = 0; i < closedCards.length; i++) addCardSparks(closedCards[i]);

        if (!readChapters.has(currentChapter)) {
            readChapters.add(currentChapter);
            saveSet('alba-mare-read-chapters-' + currentBook, readChapters);
        }

        const hiddenArts = readerTextEl.querySelectorAll('.hidden-artifact');
        for (let i = 0; i < hiddenArts.length; i++) {
            const el = hiddenArts[i];
            const id = el.getAttribute('data-id');
            if (foundArtifacts.has(id)) el.classList.add('found');
        }

        bookProgressTopEl.innerText = `Книга ${currentBook}`;
        const chapterLabel = `Глава ${currentChapter + 1} / ${bookChapters.length}`;
        chapterIndicatorEl.innerText = chapterLabel;
        chapterProgressTopEl.innerText = chapterLabel;
        btnPrevEl.disabled = currentChapter === 0;
        btnNextEl.disabled = currentChapter === bookChapters.length - 1;

        localStorage.setItem(book.progressKey, currentChapter);
        scrollToReaderTop();
        requestAnimationFrame(() => {
            updateProgressBar();
            hideChapterSplash();
        });
        prefetchNextChapter();
        markReaderReady();

    } catch (error) {
        console.error('Ошибка загрузки главы:', error);
        hideChapterSplash();
        readerTextEl.innerHTML += `<p style="text-align:center; color: red;">Не удалось загрузить текст главы. Проверьте файл chapters/book${currentBook}/${chapterFile}</p>`;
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
    const closedText = el.querySelector('.inline-card-closed-text');
    if (closedText) closedText.remove();
    const sparkLayer = el.querySelector('.card-spark-layer');
    if (sparkLayer) sparkLayer.remove();

    if (image) {
        const img = document.createElement('img');
        img.src = image; img.alt = ''; img.loading = 'lazy';
        el.appendChild(img);
    } else if (icon) {
        const ic = document.createElement('div');
        ic.style.cssText = 'position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:60px;';
        ic.textContent = icon;
        el.appendChild(ic);
    }

    el.style.pointerEvents = 'none';

    if (withToast && type && id) {
        let setRef = null, cacheKey = null, dataRef = null;
        if (type === 'artifact') { setRef = foundArtifacts; cacheKey = 'alba-mare-artifacts'; dataRef = artifactsData; }
        else if (type === 'character') { setRef = unlockedCharacters; cacheKey = 'alba-mare-characters'; dataRef = charactersData; }
        else if (type === 'city') { setRef = unlockedCities; cacheKey = 'alba-mare-cities'; dataRef = citiesData; }
        else if (type === 'place') { setRef = unlockedPlaces; cacheKey = 'alba-mare-places'; dataRef = placesData; }

        if (setRef && !setRef.has(id)) {
            setRef.add(id);
            saveSet(cacheKey, setRef);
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
        p.style.width = size + 'px'; p.style.height = size + 'px';
        p.style.left = (Math.random() * 88 + 6).toFixed(2) + '%';
        p.style.setProperty('--d', (9 + Math.random() * 9).toFixed(1) + 's');
        p.style.animationDelay = (-Math.random() * 16).toFixed(1) + 's';
        layer.appendChild(p);
    }
    frame.appendChild(layer);
}

function refreshCollectionIfOpen() {
    const collectionPage = $('collection-page');
    if (collectionPage && collectionPage.classList.contains('active')) {
        renderCards('artifacts'); renderCards('characters'); renderCards('cities'); renderCards('places');
    }
}

// ==========================================
// 6а. ОКНО НАХОДКИ
// ==========================================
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
        p.style.width = size + 'px'; p.style.height = size + 'px';
        p.style.left = (4 + Math.random() * 88).toFixed(1) + '%';
        p.style.setProperty('--d', (8 + Math.random() * 8).toFixed(1) + 's');
        p.style.animationDelay = (-Math.random() * 14).toFixed(1) + 's';
        p.style.setProperty('--x', (Math.random() * 28 - 14).toFixed(0) + 'px');
        container.appendChild(p);
    }
}

function showFoundPopup(type, id) {
    let dataRef = null, label = '';
    if (type === 'artifact') { dataRef = artifactsData; label = 'Найден артефакт'; }
    else if (type === 'character') { dataRef = charactersData; label = 'Новый персонаж'; }
    else if (type === 'city') { dataRef = citiesData; label = 'Новый город'; }
    else if (type === 'place') { dataRef = placesData; label = 'Новое место'; }

    const card = dataRef && dataRef[id];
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
            <div class="fp-tag">${label}</div>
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

    overlay.addEventListener('click', function (e) { if (e.target === overlay) close(); });
    overlay.querySelector('.fp-btn').addEventListener('click', close);
    document.addEventListener('keydown', onEsc);
    document.body.style.overflow = 'hidden';
    document.body.appendChild(overlay);
}

// ==========================================
// 6б. СТАТИЧЕСКИЙ CSS (один <style> вместо двух)
// ==========================================
const STATIC_CSS = `
    .found-overlay { position: fixed; inset: 0; z-index: 6000; background: rgba(10, 17, 24, .78); backdrop-filter: blur(4px); -webkit-backdrop-filter: blur(4px); display: flex; justify-content: center; align-items: center; padding: 20px; animation: fp-fade .25s ease; }
    @keyframes fp-fade { from { opacity: 0; } to { opacity: 1; } }
    .found-popup { position: relative; overflow: hidden; width: 380px; max-width: calc(100vw - 32px); padding: 30px 30px 26px; text-align: center; background: radial-gradient(circle at 30% 25%, rgba(212,175,55,.12), transparent 55%), linear-gradient(160deg, #14324a, #0e2130); border: 6px double rgba(212,175,55,.55); border-radius: 10px; box-shadow: inset 0 0 34px rgba(0,0,0,.4), 0 12px 30px rgba(0,0,0,.35); color: #e8dcc0; animation: fp-pop .45s cubic-bezier(.2, 1.4, .4, 1); will-change: transform; }
    @keyframes fp-pop { from { transform: scale(.7) translateY(20px); opacity: 0; } to { transform: scale(1) translateY(0); opacity: 1; } }
    .found-popup .fp-dashed { position: absolute; inset: 9px; border: 1px dashed rgba(212,175,55,.4); border-radius: 5px; pointer-events: none; }
    .found-popup .fp-sheen { position: absolute; inset: -60%; background: linear-gradient(135deg, transparent 42%, rgba(255,240,200,.16) 50%, transparent 58%); animation: am-sheen 5.2s ease-in-out infinite; pointer-events: none; }
    .found-popup .fp-sparks { position: absolute; inset: 0; overflow: hidden; pointer-events: none; }
    .found-popup .fp-sparks i { position: absolute; bottom: -8%; border-radius: 50%; opacity: 0; background: radial-gradient(circle, #ffe9a8 0%, #f7d070 55%, rgba(247,208,112,0) 100%); animation: am-rise var(--d, 12s) linear infinite; animation-delay: var(--dl, 0s); }
    .fp-burst { position: absolute; inset: 0; pointer-events: none; overflow: visible; }
    .fp-burst i { position: absolute; left: 50%; top: 55%; width: var(--s, 5px); height: var(--s, 5px); margin: calc(var(--s, 5px) / -2); border-radius: 50%; opacity: 0; background: radial-gradient(circle, #ffe9a8 0%, #f7d070 55%, rgba(247,208,112,0) 100%); box-shadow: 0 0 8px rgba(247, 208, 112, .8); animation: fp-burst-fly var(--bd, .9s) cubic-bezier(.15, .8, .35, 1) forwards; animation-delay: var(--bdel, 0s); }
    @keyframes fp-burst-fly { 0% { transform: translate(0, 0) scale(1); opacity: 0; } 8% { opacity: 1; } 100% { transform: translate(var(--tx, 0), var(--ty, -120px)) scale(.25); opacity: 0; } }
    .found-popup .fp-compass { font-size: 34px; color: rgba(226,190,110,.85); margin-bottom: 8px; text-shadow: 0 0 12px rgba(226,190,110,.5); position: relative; z-index: 2; }
    .found-popup .fp-tag { font-family: 'Montserrat', sans-serif; font-size: 10px; letter-spacing: 3px; text-transform: uppercase; color: rgba(226,190,110,.7); margin-bottom: 8px; position: relative; z-index: 2; }
    .found-popup .fp-title { font-family: 'Cinzel', serif; font-size: 24px; color: #f0dfae; margin: 0 0 8px; letter-spacing: 1px; position: relative; z-index: 2; }
    .found-popup .fp-desc { font-family: 'Cormorant Garamond', serif; font-size: 16px; font-style: italic; color: #a8b9c4; line-height: 1.45; margin: 0 0 18px; position: relative; z-index: 2; }
    .found-popup .fp-marks { display: flex; align-items: center; justify-content: center; gap: 12px; color: rgba(226,190,110,.85); margin-bottom: 18px; position: relative; z-index: 2; }
    .found-popup .fp-marks .s { font-size: 13px; }
    .found-popup .fp-marks .l { font-size: 26px; }
    .found-popup .fp-btn { font-family: 'Montserrat', sans-serif; font-size: 12px; font-weight: 600; padding: 9px 22px; border-radius: 6px; cursor: pointer; border: 1.5px solid rgba(212,175,55,.7); color: #f0dfae; background: transparent; transition: all .25s; position: relative; z-index: 2; }
    .found-popup .fp-btn:hover { background: rgba(212,175,55,.18); }
    @media (prefers-reduced-motion: reduce) { .found-popup { animation: none; } .found-popup .fp-sheen, .found-popup .fp-sparks i, .fp-burst i { animation: none; opacity: 0; } }

    .vk-ch-part-title { font-family: 'Cinzel', serif; font-size: 15px; letter-spacing: 1.5px; text-transform: uppercase; color: var(--support-gold); text-align: center; margin: 32px 0 16px; position: relative; display: flex; align-items: center; justify-content: center; gap: 16px; }
    .vk-ch-part-title:first-child { margin-top: 0; }
    .vk-ch-part-title::before, .vk-ch-part-title::after { content: ''; flex: 1; height: 1px; background: linear-gradient(90deg, transparent, rgba(212,175,55,.5), transparent); }
    .dark-mode .vk-ch-part-title { color: var(--accent-sand); }

    .toc-item { display: flex; align-items: center; justify-content: space-between; background: var(--bg-paper); border: 1px solid var(--border-color); padding: 12px 20px; border-radius: 6px; cursor: pointer; transition: all 0.2s; font-family: 'Montserrat', sans-serif; margin-bottom: 8px; }
    .toc-item:hover { border-color: var(--accent-sand); transform: translateX(5px); }
    .toc-item.active { border-color: var(--accent-sea); background: rgba(42, 127, 143, 0.05); font-weight: 600; }
    .toc-item-left { display: flex; align-items: center; gap: 15px; }
    .toc-number { font-family: 'Cormorant Garamond', serif; font-size: 22px; color: var(--accent-sea); font-weight: 700; min-width: 30px; text-align: center; }
    .toc-title { font-size: 15px; color: var(--text-main); }
    .toc-item-right { display: flex; align-items: center; gap: 10px; }
    .toc-icon { font-size: 16px; color: var(--accent-sea); }
    .toc-check { font-size: 14px; color: var(--shop-green); opacity: 0; }
    .toc-item.read .toc-check { opacity: 1; }
    .dark-mode .toc-item { background: #1a2f3a; border-color: #2a3f4d; }
    .dark-mode .toc-item.active { background: #0e2130; border-color: var(--accent-sand); }
    .dark-mode .toc-number { color: var(--accent-sand); }
    .dark-mode .toc-title { color: #e0e0e0; }

    .books-list { display: flex !important; flex-direction: row !important; flex-wrap: wrap; justify-content: center; align-items: stretch; gap: 20px; max-width: none !important; margin: 0 auto 30px !important; }
    .book-cover-card { position: relative; overflow: hidden; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; text-align: center; width: 180px; max-width: 46vw; height: 240px; flex: 0 0 auto; border-radius: 10px; cursor: pointer; padding: 16px 12px; box-sizing: border-box; font-family: inherit; background: none; transition: transform .3s, box-shadow .3s, filter .3s; }
    .book-cover-card:hover { transform: translateY(-3px); }
    .book-cover-card.open { background: var(--bg-paper); border: 2px solid var(--support-gold); box-shadow: 0 6px 16px rgba(0,0,0,.15), 0 0 18px rgba(212,175,55,.15); }
    .book-cover-card.open::before { content: ''; position: absolute; inset: 6px; border: 1px solid rgba(212,175,55,.45); border-radius: 6px; pointer-events: none; }
    .book-cover-card.open .bc-num { font-family: 'Cormorant Garamond', serif; font-size: 34px; font-weight: 700; color: var(--support-gold); line-height: 1; position: relative; z-index: 2; }
    .book-cover-card.open .bc-title { font-family: 'Cinzel', serif; font-size: 15px; color: var(--accent-sea); letter-spacing: .5px; position: relative; z-index: 2; }
    .book-cover-card.open .bc-orn { color: var(--support-gold); font-size: 11px; letter-spacing: 5px; text-indent: 5px; position: relative; z-index: 2; }
    .book-cover-card.open .bc-corner { position: absolute; top: 6px; left: 6px; width: 20px; height: 20px; border-top: 2px solid var(--support-gold); border-left: 2px solid var(--support-gold); border-top-left-radius: 10px; }
    .book-cover-card.open .bc-corner::after { content: '✦'; position: absolute; top: 4px; left: 4px; font-size: 8px; color: var(--support-gold); }
    .book-cover-card.locked { background: radial-gradient(circle at 30% 25%, rgba(212,175,55,.12), transparent 55%), linear-gradient(160deg, #14324a, #0e2130); border: 6px double rgba(212,175,55,.55); box-shadow: inset 0 0 34px rgba(0,0,0,.4), 0 8px 20px rgba(0,0,0,.2); }
    .book-cover-card.locked .bc-dashed { position: absolute; inset: 9px; border: 1px dashed rgba(212,175,55,.4); border-radius: 5px; pointer-events: none; }
    .book-cover-card.locked .bc-mark { font-size: 22px; color: rgba(226,190,110,.85); position: relative; z-index: 2; text-shadow: 0 0 10px rgba(226,190,110,.45); }
    .book-cover-card.locked .bc-title { font-family: 'Cinzel', serif; font-size: 14px; letter-spacing: 1px; color: rgba(226,190,110,.75); position: relative; z-index: 2; }
    .book-cover-card.locked .bc-brand { font-family: 'Cinzel', serif; font-size: 9px; letter-spacing: 2.5px; color: rgba(226,190,110,.55); position: absolute; bottom: 12px; left: 0; right: 0; z-index: 2; }
    .dark-mode .book-cover-card.open { background: #1a2f3a; }
    .dark-mode .book-cover-card.open .bc-title { color: var(--accent-sand); }

    .chapter-splash-overlay { position: fixed; inset: 0; z-index: 5900; background: rgba(10, 17, 24, .82); backdrop-filter: blur(4px); -webkit-backdrop-filter: blur(4px); display: flex; align-items: center; justify-content: center; animation: fp-fade .2s ease; }
    .cs-card { position: relative; overflow: hidden; width: 320px; max-width: calc(100vw - 32px); padding: 36px 20px; text-align: center; background: radial-gradient(circle at 30% 25%, rgba(212,175,55,.12), transparent 55%), linear-gradient(160deg, #14324a, #0e2130); border: 6px double rgba(212,175,55,.55); border-radius: 10px; box-shadow: inset 0 0 34px rgba(0,0,0,.4), 0 12px 30px rgba(0,0,0,.35); display: flex; flex-direction: column; align-items: center; gap: 14px; }
    .cs-card .fp-sparks { position: absolute; inset: 0; overflow: hidden; pointer-events: none; }
    .cs-card .fp-sparks i { position: absolute; bottom: -8%; border-radius: 50%; opacity: 0; background: radial-gradient(circle, #ffe9a8 0%, #f7d070 55%, rgba(247,208,112,0) 100%); animation: am-rise var(--d, 12s) linear infinite; animation-delay: var(--dl, 0s); }
    .splash-compass-b { position: relative; width: 80px; height: 80px; display: flex; align-items: center; justify-content: center; }
    .splash-compass-b .star { font-size: 34px; color: rgba(226,190,110,.95); text-shadow: 0 0 16px rgba(226,190,110,.7); animation: star-sway 4s ease-in-out infinite; position: relative; z-index: 2; }
    @keyframes star-sway { 0%, 100% { transform: scale(1); text-shadow: 0 0 10px rgba(226,190,110,.5); } 50% { transform: scale(1.12); text-shadow: 0 0 22px rgba(226,190,110,.85); } }
    .splash-compass-b .rays { position: absolute; inset: 0; animation: comp-spin 14s linear infinite; }
    .splash-compass-b .rays i { position: absolute; left: 50%; top: 50%; width: 2px; height: 12px; transform-origin: 50% 0; transform: rotate(var(--a)) translateY(26px); background: linear-gradient(180deg, rgba(212,175,55,.7), rgba(212,175,55,0)); border-radius: 2px; }
    @keyframes comp-spin { from { transform: rotate(0); } to { transform: rotate(360deg); } }
    .splash-label { font-family: 'Cormorant Garamond', serif; font-style: italic; font-size: 15px; color: #a8b9c4; position: relative; z-index: 2; }

    .floating-controls .tool-btn { position: relative; }
    .floating-controls .tool-btn.active { color: var(--accent-sea) !important; }
    .floating-controls .tool-btn.active::after { content: '' !important; position: absolute !important; bottom: 3px !important; left: 20% !important; right: 20% !important; height: 3px; border-radius: 2px; background: var(--support-gold) !important; box-shadow: 0 0 8px rgba(212,175,55,.5); }
    .floating-controls .fc-fonts button { position: relative; }
    .floating-controls .fc-fonts button.active { border-color: var(--support-gold) !important; color: var(--accent-sea) !important; }
    .floating-controls .fc-fonts button.active::after { content: '' !important; position: absolute !important; bottom: 3px !important; left: 22% !important; right: 22% !important; height: 2px; border-radius: 2px; background: var(--support-gold) !important; }
    .dark-mode .floating-controls .tool-btn.active { color: var(--accent-sand) !important; }
    .dark-mode .floating-controls .fc-fonts button.active { color: var(--accent-sand) !important; }

    .am-resume-overlay { position: fixed; inset: 0; z-index: 6000; background: rgba(10, 17, 24, .78); backdrop-filter: blur(4px); -webkit-backdrop-filter: blur(4px); display: none; justify-content: center; align-items: center; padding: 20px; animation: fp-fade .25s ease; }
`;

function injectStaticCss() {
    if (document.getElementById('alba-mare-reader-css')) return;
    const st = document.createElement('style');
    st.id = 'alba-mare-reader-css';
    st.textContent = STATIC_CSS;
    document.head.appendChild(st);
}
injectStaticCss();

// ==========================================
// 6в. ЗАСТАВКА ЗАГРУЗКИ ГЛАВЫ
// ==========================================
function showChapterSplash() {
    if (document.getElementById('chapter-splash')) return;
    if (isVkMode()) return;
    const sp = document.createElement('div');
    sp.id = 'chapter-splash'; sp.className = 'chapter-splash-overlay';
    sp.innerHTML = `<div class="cs-card"><div class="fp-sparks"></div><div class="splash-compass-b"><div class="rays"></div><div class="star">✦</div></div><div class="splash-label">Компас указывает путь…</div></div>`;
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
    const el = document.getElementById('chapter-splash');
    if (el) el.remove();
}

// ==========================================
// 7. КОЛЛЕКЦИЯ
// ==========================================
function renderCollection() {
    const activeTab = document.querySelector('.tab-btn.active');
    const onclickAttr = activeTab?.getAttribute('onclick') || '';
    const tabName = (onclickAttr.match(/'([^']+)'/) || [])[1] || 'artifacts';
    switchTab(tabName, activeTab || document.querySelector('.tab-btn'));
    renderCards('artifacts'); renderCards('characters'); renderCards('cities'); renderCards('places');
}

function switchTab(tabName, btnElement) {
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
    if (btnElement) btnElement.classList.add('active');
    const content = document.getElementById(`tab-${tabName}`);
    if (content) content.classList.add('active');
}

function renderCards(type) {
    let el, data, set, roleRu, emptyRu;
    if (type === 'artifacts') { el = $('artifacts-grid'); data = artifactsData; set = foundArtifacts; roleRu = 'Артефакт'; emptyRu = 'Продолжайте читать, чтобы найти этот артефакт.'; }
    else if (type === 'characters') { el = $('characters-grid'); data = charactersData; set = unlockedCharacters; roleRu = ''; emptyRu = 'Продолжайте читать, чтобы встретить этого персонажа.'; }
    else if (type === 'cities') { el = $('cities-grid'); data = citiesData; set = unlockedCities; roleRu = ''; emptyRu = 'Продолжайте читать, чтобы открыть этот город.'; }
    else if (type === 'places') { el = $('places-grid'); data = placesData; set = unlockedPlaces; roleRu = ''; emptyRu = 'Продолжайте читать, чтобы открыть это место.'; }
    else return;

    if (!el || !data) return;

    const frag = document.createDocumentFragment();

    for (const id in data) {
        const d = data[id];
        const isOpen = set.has(id);
        const name = d.nameRu !== undefined ? d.nameRu : d.titleRu;
        const role = d.roleRu !== undefined ? d.roleRu : roleRu;
        const desc = d.quoteRu !== undefined ? d.quoteRu : d.descRu;

        const item = document.createElement('div');
        item.className = `card-item ${isOpen ? 'unlocked' : 'locked'}`;
        item.dataset.id = id;
        item.dataset.type = type;

        if (isOpen) {
            item.innerHTML = `<div class="card-frame"><div class="card-image" style="background-image: url('${d.image || ''}');"></div></div><div class="card-caption"><div class="card-name">${name}</div>${role ? `<span class="card-role">${role}</span>` : ''}<div class="card-quote">${desc}</div></div>`;
        } else {
            item.innerHTML = `<div class="card-frame"><div class="card-image"></div></div><div class="card-caption"><div class="card-name">???</div><span class="card-role">Неизвестно</span><div class="card-quote">${emptyRu}</div></div>`;
        }
        frag.appendChild(item);
    }

    el.innerHTML = '';
    el.appendChild(frag);

    // Искры на закрытых карточках
    const frames = el.querySelectorAll('.card-item.locked .card-frame');
    for (let i = 0; i < frames.length; i++) addCardSparks(frames[i]);
}

function openCollectionCard(type, id) {}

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

let lastFontSize = null, lastBold = null;
function changeFontSize(step) {
    readerFontSize += step;
    if (readerFontSize < 16) readerFontSize = 16;
    if (readerFontSize > 32) readerFontSize = 32;
    localStorage.setItem('alba-mare-font-size', readerFontSize);
    applyFontSettings();
    requestAnimationFrame(updateProgressBar);
}

let rafPending = false;
function onScroll() {
    if (rafPending) return;
    rafPending = true;
    requestAnimationFrame(() => {
        rafPending = false;
        updateProgressBar();
    });
}

function updateProgressBar() {
    if (!progressBarEl) return;
    const sc = getScroller();
    const isWindow = sc === document.documentElement;
    const totalHeight = isWindow ? document.documentElement.scrollHeight - window.innerHeight : sc.scrollHeight - sc.clientHeight;
    const pos = isWindow ? window.scrollY : sc.scrollTop;
    progressBarEl.style.width = (totalHeight > 0 ? (pos / totalHeight) * 100 : 100) + '%';
}

// ==========================================
// 9. ЖИРНОСТЬ ШРИФТА
// ==========================================
function applyFontSettings() {
    if (!readerTextEl) return;
    if (readerFontSize !== lastFontSize || readerBold !== lastBold) {
        readerTextEl.style.fontSize = readerFontSize + 'px';
        readerTextEl.style.fontWeight = readerBold ? '700' : '400';
        lastFontSize = readerFontSize;
        lastBold = readerBold;

        const btn = $('font-weight-btn');
        if (btn) btn.classList.toggle('active', readerBold);
        document.querySelectorAll('.fc-fonts button').forEach(b => {
            const label = (b.textContent || '').trim();
            b.classList.toggle('active', label.indexOf(String(readerFontSize)) !== -1);
        });
    }
}

function toggleFontWeight() {
    readerBold = !readerBold;
    localStorage.setItem('alba-mare-bold', readerBold);
    applyFontSettings();
}

// ==========================================
// 10. ОВЕРЛЕЙ
// ==========================================
function getBookOverlay() { return $('book-overlay'); }

function updateBookLeftPage() {
    const b = BOOKS[currentBook];
    if (!b) return;
    const title = $('overlay-book-title');
    if (!title || !title.parentElement) return;
    const parent = title.parentElement;

    let series = parent.querySelector('.left-series');
    if (!series) {
        series = document.createElement('div'); series.className = 'left-series';
        parent.insertBefore(series, title);
    }
    series.textContent = 'Альба-Маре · свет, рождённый морем';

    let num = parent.querySelector('.left-booknum');
    if (!num) {
        num = document.createElement('div'); num.className = 'left-booknum';
        title.insertAdjacentElement('afterend', num);
    }
    num.textContent = 'Книга ' + (ROMAN[currentBook] || currentBook);
}

function showPage(pageId) {
    hideAllPages();
    const sec = $(pageId);
    if (!sec || !sec.classList.contains('ov-section')) return;
    document.querySelectorAll('.ov-section').forEach(s => s.classList.remove('active'));
    sec.classList.add('active');
    document.querySelectorAll('.book-tab').forEach(t => t.classList.toggle('active', t.dataset.page === pageId));
    const b = BOOKS[currentBook];
    if (b) $('overlay-book-title').textContent = b.titleRu;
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
                html += `<button type="button" class="book-cover-card open" onclick="switchBook(${n})"><span class="bc-corner"></span><span class="bc-num">${ROMAN[n]}</span><span class="bc-title">${b.titleRu}</span><span class="bc-orn">✦ ✦ ✦</span></button>`;
            } else {
                html += `<button type="button" class="book-cover-card locked" onclick="switchBook(${n})"><span class="bc-dashed"></span><span class="bc-mark">✦</span><span class="bc-title">${b.titleRu}</span><span class="bc-brand">АЛЬБА-МАРЕ</span></button>`;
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
   ОГЛАВЛЕНИЕ
   ========================================== */
function renderTOC() {
    const list = $('toc-list');
    if (!list) return;

    let html = '';
    let currentPart = null;

    for (let index = 0; index < bookChapters.length; index++) {
        const chapter = bookChapters[index];

        if (chapter.part && chapter.part !== currentPart) {
            currentPart = chapter.part;
            html += `<div class="vk-ch-part-title">${currentPart}</div>`;
        }

        const isRead = readChapters.has(index);
        const isCurrent = index === currentChapter;
        const cleanTitle = String(chapter.title || '').replace(/^(Глава|Chapter)\s*\d+\.?\s*/i, '');
        const cls = 'toc-item' + (isRead ? ' read' : '') + (isCurrent ? ' active' : '');

        html += `
            <div class="${cls}" onclick="openChapterFromTOC(${index})">
                <div class="toc-item-left">
                    <span class="toc-number">${index + 1}</span>
                    <span class="toc-title">${cleanTitle}</span>
                </div>
                <div class="toc-item-right">
                    ${isCurrent ? '<span class="toc-icon">◈</span>' : ''}
                    <span class="toc-check">✓</span>
                </div>
            </div>
        `;
    }

    list.innerHTML = html;
}

window.openChapterFromTOC = function(index) {
    currentChapter = index;
    renderChapter();
    hideAllPages();
};

// ==========================================
// 11. ПАНЕЛЬ ИНСТРУМЕНТОВ
// ==========================================
(function () {
    var fc = document.querySelector('.floating-controls');
    if (!fc) return;
    var lastY = window.scrollY;
    window.addEventListener('scroll', function () {
        var y = window.scrollY;
        if (y > lastY + 40 && y > 200) fc.classList.add('hidden-down');
        else if (y < lastY - 10) fc.classList.remove('hidden-down');
        lastY = y;
    }, { passive: true });
})();

// ==========================================
// 12. МОДАЛКА «С ВОЗВРАЩЕНИЕМ»
// ==========================================
function initResumeModal() {
    if (isVkMode()) return;
    document.body.insertAdjacentHTML('beforeend', `
<div class="am-resume-overlay" id="resume-modal" onclick="closeResumeModal(event)">
    <div class="found-popup" onclick="event.stopPropagation()">
        <div class="fp-dashed"></div><div class="fp-sheen"></div><div class="fp-sparks"></div>
        <div class="fp-marks"><span class="s">✦</span><span class="l">✦</span><span class="s">✦</span></div>
        <h3 class="fp-title">С возвращением!</h3>
        <p class="fp-desc" id="resume-text">Продолжить чтение?</p>
        <button class="fp-btn" type="button" onclick="resumeReading()">Продолжить</button>
    </div>
</div>`);

    window.showResumeModal = function (chapterIndex) {
        if (isVkMode()) return;
        const modal = document.getElementById('resume-modal');
        if (!modal) return;
        const text = document.getElementById('resume-text');
        const rawTitle = bookChapters[chapterIndex] ? bookChapters[chapterIndex].title : '';
        const cleanTitle = String(rawTitle || '').replace(/^(Глава|Chapter)\s*\d+\.?\s*/i, '').trim();
        text.innerHTML = `Вы остановились: <strong>Глава ${chapterIndex + 1}.</strong>` + (cleanTitle ? ` <em>${cleanTitle}</em>` : '') + '. Продолжить чтение?';
        modal.dataset.chapter = chapterIndex;
        spawnAmbientSparks(modal.querySelector('.fp-sparks'), 7);
        modal.style.display = 'flex';
        const oldBurst = modal.querySelector('.fp-burst');
        if (oldBurst) oldBurst.remove();
        const burst = document.createElement('div');
        burst.className = 'fp-burst'; modal.appendChild(burst);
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
        currentChapter = idx; modal.style.display = 'none';
        renderChapter();
    };
}

// ==========================================
// 13. ИНИЦИАЛИЗАЦИЯ
// ==========================================
function cacheDomRefs() {
    readerTextEl = $('reader-text');
    bookProgressTopEl = $('book-progress-top');
    chapterProgressTopEl = $('chapter-progress-top');
    chapterIndicatorEl = $('chapter-indicator');
    btnPrevEl = $('btn-prev');
    btnNextEl = $('btn-next');
    progressBarEl = $('progress-bar');
}

document.addEventListener('DOMContentLoaded', function () {
    cacheDomRefs();
    exportForVkApp();
    initResumeModal();
    applyFontSettings();

    // Скролл-обработчики
    window.addEventListener('scroll', onScroll, { passive: true });
    const bookReading = document.querySelector('.book-reading');
    if (bookReading) bookReading.addEventListener('scroll', onScroll, { passive: true });

    // Загрузка
    const params = new URLSearchParams(window.location.search);
    const urlChapter = parseInt(params.get('chapter') || '-1');
    const savedChapter = localStorage.getItem(BOOKS[currentBook].progressKey);
    let startChapter = (savedChapter !== null && parseInt(savedChapter) > 0) ? parseInt(savedChapter) : 0;
    if (urlChapter > 0) startChapter = urlChapter;

    loadChapterList(startChapter).then((loaded) => {
        if (loaded && startChapter > 0 && !(urlChapter > 0)) showResumeModal(startChapter);
    });
});
