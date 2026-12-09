 /* ==========================================================
   Альба-Маре — интерфейс мини-приложения ВК (vk-app.js)
   Версия 6.7
   ========================================================== */

(function () {
'use strict';

if (location.search.indexOf('vk_app_id=') === -1) return;
if (!document.getElementById('reader-text')) return;

/* ========================================================
УТИЛИТЫ
======================================================== */
function safe(fn) { try { return fn(); } catch (e) { return undefined; } }
function hasBridge() { return !!window.vkBridge && typeof vkBridge.send === 'function'; }
function track(event) { if (hasBridge()) safe(function () { vkBridge.send('VKWebAppTrackEvent', { event_name: event }); }); }
function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

/* ========================================================
ТЕКСТЫ
======================================================== */
var VK_TEXT = {
caption: 'Свет, рождённый морем',
supportPlaceholder: 'Раздел в работе: сюда встанут донаты ВКонтакте, когда я их подключу.',
collectionEmpty: 'Коллекция пока пуста — читайте главы, чтобы находить сокровища.',
tocEmpty: 'Оглавление пока недоступно.',
booksEmpty: 'Список книг пока недоступен.',
onboarding: 'Листать — свайпом или стрелками.',
fromFavToast: 'Добавлено в избранное',
noBridgeToast: 'Недоступно в этом клиенте',
fsFailToast: 'Полный экран недоступен в этом клиенте',
donateThanks: 'Спасибо за поддержку!'
};

if (hasBridge()) safe(function () { vkBridge.send('VKWebAppInit'); });

/* ВАЖНО: без этого класса не работает ни панель, ни сжатие под
   рекламный рейл, ни центрирование листа читалки. */
document.body.classList.add('vk-mode');

function updateThemeColor() {
    var meta = document.querySelector('meta[name="theme-color"]');
    if (!meta) {
        meta = document.createElement('meta');
        meta.setAttribute('name', 'theme-color');
        document.head.appendChild(meta);
    }
    meta.setAttribute('content', isDark() ? '#0e2130' : '#f4ead6');
}

/* ========================================================
СТИЛИ
Большую часть вида меню дают стили сайта (reader.css) и
reader.js/cards.js. Здесь — посадка меню в мини-приложение,
панель «Штурвал», плитки оглавления и сращивание меню
с листом читалки.
======================================================== */
var style = document.createElement('style');
style.textContent = `
.vk-mode #site-header, .vk-mode .floating-controls, .vk-mode .site-footer { display: none !important; }

.vk-mode::-webkit-scrollbar, html::-webkit-scrollbar, body::-webkit-scrollbar,
.book-reading::-webkit-scrollbar, .book-right::-webkit-scrollbar,
.book-reading .chapter-content::-webkit-scrollbar { width: 0; height: 0; display: none; }
html, body, .vk-mode, .book-reading, .book-right { scrollbar-width: none; -ms-overflow-style: none; }
.vk-mode .book-reading { overflow-y: auto; overscroll-behavior: contain; }

.vk-mode {
display: flex; flex-direction: column; height: 100vh; height: 100dvh;
padding-top: 58px; overflow: hidden; box-sizing: border-box;
}
/* читалка центрируется: когда глава короче экрана — ровно посередине */
.vk-mode .book-reading { flex: 1 1 auto; min-height: 0; margin: auto; overflow-y: auto; }
.vk-mode .book-reading .book-right { padding: 26px 44px 40px; }

/* ==========================================================
ВЕРХНЯЯ ПАНЕЛЬ — СТИЛЬ «ШТУРВАЛ»
Плавающий блок по центру на прозрачной подложке: звезда
(красная, пунктирная рамка), «Меню», прогресс с золотой
шкалой, инструменты без рамок.
========================================================== */
.vk-reader-bar {
position: fixed; top: 0; left: 0; right: 0; height: 58px;
display: none; align-items: center; justify-content: center;
padding: 8px 12px; box-sizing: border-box;
z-index: 4400;
}
.vk-mode .vk-reader-bar { display: flex; }
.vk-mode #progress-container { display: none; } /* прогресс живёт в панели */

.vk-bar-pill {
display: flex; align-items: center; gap: 10px;
max-width: min(860px, 100%); width: 100%; justify-content: center;
padding: 8px 16px;
background: var(--bg-paper);
border: 1px solid var(--border-color); border-radius: 12px;
box-shadow: 0 6px 18px rgba(0,0,0,.14);
box-sizing: border-box;
}
.dark-mode .vk-bar-pill { background: #1a2f3a; border-color: #2a3f4d; box-shadow: 0 6px 18px rgba(0,0,0,.4); }

.vk-bar-fav {
width: 34px; height: 32px; flex: 0 0 auto;
border: 1px dashed var(--border-color); border-radius: 8px;
background: transparent; color: var(--accent-red);
font-size: 16px; line-height: 1; cursor: pointer; transition: all .2s;
}
.vk-bar-fav:hover { border-color: var(--accent-red); border-style: solid; transform: scale(1.06); }
.dark-mode .vk-bar-fav { color: var(--accent-red); }

.vk-bar-menu-btn {
height: 32px; padding: 0 14px; flex: 0 0 auto;
border: 1px solid var(--border-color); border-radius: 8px;
background: transparent; color: var(--accent-sea);
font-family: 'Cormorant Garamond', serif; font-size: 15px; font-weight: 700;
cursor: pointer; white-space: nowrap; transition: all .2s;
}
.vk-bar-menu-btn:hover { background: rgba(42,110,124,.08); border-color: var(--accent-sea); }
.dark-mode .vk-bar-menu-btn { color: var(--accent-sand); border-color: #2a3f4d; }
.dark-mode .vk-bar-menu-btn:hover { background: rgba(212,175,55,.1); border-color: var(--accent-sand); }

/* центр — прогресс с золотой шкалой под текстом */
.vk-bar-progress {
flex: 0 1 200px; min-width: 120px;
text-align: center; cursor: default; user-select: none;
}
.vk-bar-progress .vk-bar-label {
font-family: 'Cormorant Garamond', serif; font-size: 13px; font-weight: 600;
color: var(--text-main); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.vk-bar-progress .vk-bar-track {
display: block; height: 3px; margin-top: 4px; border-radius: 2px;
background: rgba(203,165,110,.35); overflow: hidden;
}
.vk-bar-progress .vk-bar-fill {
display: block; height: 100%; width: 0; border-radius: 2px;
background: linear-gradient(90deg, var(--accent-sea), var(--support-gold));
transition: width .4s ease;
}
.dark-mode .vk-bar-progress .vk-bar-label { color: #b8c6d4; }
.dark-mode .vk-bar-progress .vk-bar-track { background: rgba(212,175,55,.2); }

/* справа — инструменты без рамок, как в «Штурвале» */
.vk-bar-tools { flex: 0 0 auto; display: flex; gap: 3px; }
.vk-bar-tools button {
min-width: 30px; height: 32px; padding: 0 4px;
border: none; border-radius: 8px; background: transparent;
color: var(--text-muted); font-size: 13px; cursor: pointer; transition: all .2s;
}
.vk-bar-tools button:hover { color: var(--accent-sea); background: rgba(42,110,124,.08); }
.vk-bar-tools button.on { background: var(--support-gold); color: #fff; }
.dark-mode .vk-bar-tools button { color: #8aa0b5; }
.dark-mode .vk-bar-tools button:hover { color: var(--accent-sand); background: rgba(212,175,55,.1); }
.dark-mode .vk-bar-tools button.on { background: var(--support-gold); color: #0e2130; }

@media (max-width: 580px) {
.vk-bar-pill { padding: 6px 10px; gap: 7px; }
.vk-bar-progress { min-width: 90px; }
.vk-bar-progress .vk-bar-label { font-size: 11px; }
.vk-bar-fav { width: 30px; font-size: 14px; }
.vk-bar-menu-btn { padding: 0 10px; font-size: 13px; }
.vk-bar-tools button { min-width: 27px; height: 29px; font-size: 12px; }
}

/* --- Рекламный блок в полноэкранном режиме (справа) ---
   Планка занимает немного меньше половины страницы (46vw,
   с границами 320–720px), карточка растянута на всю высоту.
   Место под планку резервируется полем контейнера, а лист
   читалки центрируется margin:auto в оставшейся области —
   отступы от листа до краёв экрана получаются равными. */
.vk-fs-ad-rail {
display: none;
position: fixed; top: 66px; right: 12px; bottom: 12px;
width: clamp(320px, 46vw, 720px); box-sizing: border-box;
z-index: 400;
}
.vk-fs .vk-fs-ad-rail { display: block; }
/* оба класса на body — селектор без пробела */
.vk-fs.vk-mode { padding-right: clamp(344px, calc(46vw + 24px), 744px); }

.vk-ad-card {
height: 100%;
display: flex; flex-direction: column;
background: linear-gradient(160deg, var(--bg-paper) 55%, var(--bg-sand));
border: 1px solid var(--border-color); border-radius: 10px;
box-shadow: inset 0 0 0 1px rgba(194,154,91,.25), 0 8px 20px rgba(0,0,0,.12);
padding: 16px 14px; box-sizing: border-box;
}
.vk-ad-card .vk-ad-tag {
font-family: 'Montserrat', sans-serif; font-size: 9px;
letter-spacing: 2px; text-transform: uppercase;
color: var(--text-muted); margin-bottom: 10px; flex: 0 0 auto;
}
.vk-ad-card .vk-ad-slot {
font-family: 'Cormorant Garamond', serif; font-style: italic;
font-size: 14px; line-height: 1.5; color: var(--text-muted);
flex: 1; display: flex; align-items: center; justify-content: center;
text-align: center; padding: 0 10px;
}
.dark-mode .vk-ad-card {
background: linear-gradient(160deg, #12222e 55%, #0e2130);
border-color: #2a3f4d;
box-shadow: inset 0 0 0 1px rgba(194,154,91,.18), 0 8px 24px rgba(0,0,0,.4);
}
.dark-mode .vk-ad-card .vk-ad-tag { color: rgba(212,175,55,.6); }
.dark-mode .vk-ad-card .vk-ad-slot { color: #a0b2c6; }
@media (max-width: 1100px) {
.vk-fs .vk-fs-ad-rail { display: none; }
.vk-fs.vk-mode { padding-right: 0; }
}

/* ==========================================================
МЕНЮ — КНИЖНЫЙ ОВЕРЛЕЙ, КАК НА САЙТЕ
Вид и тёмная тема берутся из reader.css и reader.js.
Ползунок правой страницы меню скрыт: доска глав
укладывается без прокрутки.
========================================================== */
.vk-app-overlay {
position: fixed; inset: 0; z-index: 5000;
background: rgba(10, 17, 24, .78);
backdrop-filter: blur(4px);
-webkit-backdrop-filter: blur(4px);
display: flex; flex-direction: column; overflow-y: auto;
animation: fadeIn .25s ease;
}
.vk-app-inner {
margin: auto;
display: flex; flex-direction: column; align-items: center;
padding: 20px;
animation: vk-page-turn .6s cubic-bezier(.3, .7, .3, 1);
}
@keyframes vk-page-turn {
0% { transform: rotateY(-85deg); opacity: .25; }
60% { transform: rotateY(6deg); opacity: 1; }
100% { transform: rotateY(0deg); opacity: 1; }
}

/* в меню правая страница без ползунка
   и всегда занимает всё место справа от обложки */
.vk-app-overlay .book-overlay-right {
scrollbar-width: none; -ms-overflow-style: none;
flex: 1 1 auto; min-width: 0;
}
.vk-app-overlay .book-overlay-right::-webkit-scrollbar {
width: 0; height: 0; display: none;
}

/* вкладки-закладки: сдвиг по центру правой страницы книги
   пересчитывается в syncBookWithReader() от фактической
   ширины книги (15% + половина корешка 14px) */
.vk-app-tabsbar {
display: flex; gap: 10px; justify-content: center;
position: relative; z-index: 3;
max-width: calc(100vw - 32px);
overflow-x: auto; scrollbar-width: none;
transform: translateX(calc(min(1240px, 96vw) * .15 + 7px));
}
.vk-app-tabsbar::-webkit-scrollbar { display: none; }
.vk-app-tabsbar .book-tab { flex: 0 0 auto; }

/* заголовки страниц справа */
.vk-page-title { font-family: 'Cinzel', serif; font-size: 26px; color: var(--accent-sea); text-align: center; margin: 2px 0 4px; }
.dark-mode .vk-page-title { color: var(--accent-sand); }
.vk-page-sub { font-family: 'Cormorant Garamond', serif; font-style: italic; font-size: 15px; color: var(--text-muted); text-align: center; margin-bottom: 14px; }

/* ==========================================================
СРАЩИВАНИЕ МЕНЮ С ЛИСТОМ ЧИТАЛКИ
База: общий кант и скругление. Фактические цвет бумаги,
кант, тень и ширину (лист + 60px) JS переносит с листа
читалки в syncBookWithReader() — меню и читалка выглядят
как страницы одной книги.
========================================================== */
.vk-app-overlay .book-overlay-book {
border: 1px solid var(--border-color);
border-radius: 14px;
box-shadow: 0 24px 60px rgba(10, 30, 40, .35);
}
.dark-mode .vk-app-overlay .book-overlay-book { border-color: #2a3f4d; box-shadow: 0 24px 60px rgba(0, 0, 0, .5); }

/* ==========================================================
ОГЛАВЛЕНИЕ — ПЛИТКИ ЗМЕЙКОЙ, БЕЗ ПРОКРУТКИ
Плитки растягиваются на всю ширину ряда; ряды собирает JS
по фактической ширине страницы; каждый нечётный ряд идёт
в обратном направлении. Первая раскладка корректируется
ResizeObserver.
========================================================== */
.vk-ch-board { display: flex; flex-direction: column; gap: 12px; width: 100%; }
.vk-ch-row { display: flex; gap: 10px; justify-content: center; width: 100%; }
.vk-ch-row.rev { flex-direction: row-reverse; }
.vk-ch-cell {
flex: 1 1 0; min-width: 0; height: 104px;
display: flex; flex-direction: column; align-items: center; justify-content: center;
gap: 8px; padding: 10px 6px;
border: 1px solid var(--border-color); border-radius: 10px;
background: var(--bg-paper); cursor: pointer; text-align: center;
transition: transform .2s, border-color .2s, box-shadow .2s;
box-sizing: border-box;
}
.vk-ch-cell:hover { border-color: var(--accent-sea); transform: translateY(-3px); box-shadow: 0 6px 14px rgba(0,0,0,.1); }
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
.vk-ch-cell.current { border-color: var(--support-gold); box-shadow: inset 0 0 0 1px rgba(212,175,55,.4); }
.vk-ch-cell.current .vk-ch-num { border-color: var(--support-gold); color: var(--support-gold); background: #fdf6e0; }
.vk-ch-cell.current .vk-ch-name { font-weight: 600; color: var(--accent-sea); }
.dark-mode .vk-ch-cell { background: #1a2f3a; border-color: #2a3f4d; }
.dark-mode .vk-ch-cell.done .vk-ch-num,
.dark-mode .vk-ch-cell.current .vk-ch-num { background: rgba(212,175,55,.14); }
.dark-mode .vk-ch-cell.current .vk-ch-name { color: var(--accent-sand); }
.dark-mode .vk-ch-cell:hover { border-color: var(--accent-sand); }

/* коллекция: ровно 4 карточки в ряд (перебивает сайт) */
.book-overlay-right .vk-app-body .cards-grid {
grid-template-columns: repeat(4, 1fr);
gap: 20px 14px;
}

/* Поддержка */
.vk-support-box { text-align: center; padding: 10px 0 4px; }
.vk-support-btn {
font-family: 'Montserrat', sans-serif; font-size: 14px; font-weight: 600;
padding: 12px 34px; border-radius: 8px; cursor: pointer;
border: 1.5px solid var(--accent-sea); color: var(--accent-sea);
background: rgba(42, 127, 143, .08); transition: all .25s;
margin-bottom: 12px;
}
.vk-support-btn:hover { background: rgba(42, 127, 143, .16); }
.vk-support-btn:disabled { opacity: .5; cursor: default; }
.dark-mode .vk-support-btn { border-color: var(--accent-sand); color: var(--accent-sand); background: rgba(212, 175, 55, .1); }
.dark-mode .vk-support-btn:hover { background: rgba(212, 175, 55, .2); }

.vk-note { font-family: 'Montserrat', sans-serif; font-size: 13.5px; line-height: 1.6; color: var(--text-muted); text-align: center; }

/* Toast & Spinner */
.vk-toast { position: fixed; bottom: 30px; left: 50%; transform: translateX(-50%); background: var(--bg-paper); border: 2px solid var(--accent-sea); padding: 12px 20px; border-radius: 8px; z-index: 6000; font-family: 'Montserrat', sans-serif; font-size: 14px; color: var(--text-main); box-shadow: 0 6px 24px rgba(0,0,0,.3); animation: fadeIn .25s ease; }
.dark-mode .vk-toast { background: #112233; border-color: var(--accent-sand); color: #b8c6d4; }
@keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }

.vk-loading { position: fixed; inset: 0; z-index: 5500; display: flex; align-items: center; justify-content: center; background: rgba(11, 26, 38, 0.25); pointer-events: none; opacity: 0; transition: opacity .15s; }
.vk-loading.show { opacity: 1; }
.vk-loading::after { content: ''; width: 38px; height: 38px; border: 3px solid rgba(255,255,255,.35); border-top-color: #fff; border-radius: 50%; animation: vk-spin .8s linear infinite; }
@keyframes vk-spin { to { transform: rotate(360deg); } }

/* --- Мобильная версия: та же книга, компактнее --- */
@media (max-width: 760px) {
.vk-app-inner { padding: 10px; }
/* книга складывается в столбик — сдвиг вкладок не нужен */
.vk-app-tabsbar { transform: none; gap: 6px; max-width: calc(100vw - 20px); }
.vk-app-tabsbar .book-tab { font-size: 11px; padding: 7px 12px 9px; margin-top: 8px; }
.vk-app-tabsbar .book-tab.active { margin-top: 0; padding-top: 10px; }
.book-overlay-book { height: calc(100dvh - 104px); min-height: 0; }
/* в столбике размер книги не задаём из JS — медиазапрос старше */
.vk-app-overlay .book-overlay-book { width: auto !important; border-radius: 10px; }
.book-left { padding: 16px 8px; }
.left-series { font-size: 8px; letter-spacing: 1.5px; }
.left-title { font-size: 17px; }
.left-subtitle { font-size: 12px; }
.left-booknum { font-size: 12px; }
.left-ornament { font-size: 16px; margin-top: 8px; }
.book-left-august { max-height: 20vh; }
.book-overlay-right { padding: 18px 14px 30px; }
.vk-page-title { font-size: 20px; }
.vk-page-sub { font-size: 13px; margin-bottom: 12px; }
.vk-ch-cell { height: 96px; padding: 8px 4px; }
.vk-ch-num { width: 26px; height: 26px; font-size: 12px; }
.vk-ch-name { font-size: 10.5px; }
/* коллекция в 2 колонки — 4 слишком тесно */
.book-overlay-right .vk-app-body .cards-grid { grid-template-columns: repeat(2, 1fr); gap: 14px 8px; }
.card-name { font-size: 13px; }
.card-quote { font-size: 11px; }
}

/* Fullscreen */
.vk-fs .book-overlay-book { height: calc(100dvh - 180px); }
.vk-fs .book-overlay-right .vk-app-body .cards-grid { gap: 28px 20px; }
.vk-fs .vk-page-title { font-size: 34px; }
.vk-fs .vk-page-sub { font-size: 18px; margin-bottom: 22px; }
.vk-fs .vk-ch-cell { height: 118px; }
.vk-fs .vk-ch-num { width: 38px; height: 38px; font-size: 19px; }
.vk-fs .vk-ch-name { font-size: 14px; }
.vk-fs .vk-note { font-size: 16px; }
.vk-fs .vk-app-tabsbar .book-tab { font-size: 15px; padding: 12px 28px 14px; margin-top: 14px; }
.vk-fs .vk-app-tabsbar .book-tab.active { margin-top: 0; padding-top: 16px; }
@media (max-width: 760px) {
.vk-fs .vk-app-overlay { padding: 20px; }
.vk-fs .book-overlay-book { height: calc(100dvh - 40px); }
}
`;
document.head.appendChild(style);

/* ========================================================
ДАННЫЕ ЧИТАЛКИ
======================================================== */
function getChapters() {
    var list = safe(function () { return bookChapters; });
    if (Array.isArray(list) && list.length) return list;
    var out = [];
    document.querySelectorAll('#toc-list .toc-item').forEach(function (el, i) {
        var title = el.querySelector('.toc-title');
        out.push({ title: title ? title.textContent.trim() : ('Глава ' + (i + 1)), el: el });
    });
    return out;
}

function getCheckpoint() {
    return safe(function () {
        var s = localStorage.getItem(BOOKS[currentBook].progressKey);
        return (s !== null && parseInt(s) > 0) ? parseInt(s) : -1;
    });
}

var COLL = [
{ key: 'artifacts', title: 'Артефакты', roleRu: 'Артефакт', emptyRu: 'Продолжайте читать, чтобы найти этот артефакт.', data: function () { return safe(function () { return artifactsData; }); }, set: function () { return safe(function () { return foundArtifacts; }); } },
{ key: 'characters', title: 'Персонажи', roleRu: '', emptyRu: 'Продолжайте читать, чтобы встретить этого персонажа.', data: function () { return safe(function () { return charactersData; }); }, set: function () { return safe(function () { return unlockedCharacters; }); } },
{ key: 'cities', title: 'Города', roleRu: '', emptyRu: 'Продолжайте читать, чтобы открыть этот город.', data: function () { return safe(function () { return citiesData; }); }, set: function () { return safe(function () { return unlockedCities; }); } },
{ key: 'places', title: 'Места', roleRu: '', emptyRu: 'Продолжайте читать, чтобы открыть это место.', data: function () { return safe(function () { return placesData; }); }, set: function () { return safe(function () { return unlockedPlaces; }); } }
];

function collectionConfig() {
    var out = [];
    COLL.forEach(function (c) {
        var data = c.data();
        if (data && Object.keys(data).length) out.push({ key: c.key, title: c.title, data: data, set: c.set(), roleRu: c.roleRu, emptyRu: c.emptyRu });
    });
    return out;
}

function currentChapterIndex() { return safe(function () { return currentChapter; }) || 0; }

/* ========================================================
ТЕМА
======================================================== */
function isDark() {
    return document.body.classList.contains('dark-mode') || document.documentElement.classList.contains('dark-mode');
}
function applyTheme(dark) {
    document.body.classList.toggle('dark-mode', dark);
    document.documentElement.classList.toggle('dark-mode', dark);
    lsSet('alba-mare-theme', dark ? 'dark' : 'light');
    var b = document.getElementById('vk-theme-btn');
    if (b) b.textContent = dark ? '☀️' : '🌙';
    updateThemeColor();
    /* computed-стили листа изменились — перекрашиваем меню синхронно */
    if (modal) syncBookWithReader();
}
function toggleTheme() { applyTheme(!isDark()); }
updateThemeColor();

/* ========================================================
ВЕРХНЯЯ ПАНЕЛЬ «ШТУРВАЛ»
Слева — красная звезда избранного (пунктирная рамка) и
«Меню», в центре — прогресс с золотой шкалой, справа —
инструменты чтения без рамок.
======================================================== */
var bar = document.createElement('div');
bar.className = 'vk-reader-bar';
bar.innerHTML =
'<div class="vk-bar-pill">' +
'<button type="button" class="vk-bar-fav" data-vkact="fav" title="Добавить в избранное">★</button>' +
'<button type="button" class="vk-bar-menu-btn" data-vkact="menu" title="Меню — главы, коллекция, книги">☰ Меню</button>' +
'<span class="vk-bar-progress" title="Прогресс по прочитанным главам">' +
'<span class="vk-bar-label">Альба-Маре</span>' +
'<span class="vk-bar-track"><span class="vk-bar-fill"></span></span>' +
'</span>' +
'<span class="vk-bar-tools">' +
'<button type="button" data-vkact="fontminus" title="Меньше шрифт">A−</button>' +
'<button type="button" data-vkact="fontplus" title="Больше шрифт">A+</button>' +
'<button type="button" data-vkact="bold" id="vk-bold-btn" title="Жирный текст">B</button>' +
'<button type="button" data-vkact="theme" id="vk-theme-btn" title="День/ночь">🌙</button>' +
'<button type="button" data-vkact="fullscreen" id="vk-fs-btn" title="Полный экран">⛶</button>' +
'</span>' +
'</div>';
document.body.appendChild(bar);

/* Рекламный блок справа (виден только в полноэкранном режиме) */
(function mountAdRail() {
    var rail = document.createElement('aside');
    rail.className = 'vk-fs-ad-rail';
    rail.innerHTML =
        '<div class="vk-ad-card">' +
        '<div class="vk-ad-tag">Реклама</div>' +
        '<div class="vk-ad-slot" id="vk-ad-slot">' +
        'Здесь появится реклама ВКонтакте, когда блок подключён.' +
        '</div>' +
        '</div>';
    document.body.appendChild(rail);
})();

var readerScroller = document.querySelector('.book-reading');

function updateBarTitle() {
    var chapters = getChapters();
    var total = chapters.length;
    var cur = currentChapterIndex() + 1;
    var read = safe(function () { return readChapters; });
    var done = (read && typeof read.size === 'number') ? read.size : 0;
    var pct = total > 0 ? Math.round(done / total * 100) : 0;

    var label = bar.querySelector('.vk-bar-label');
    var fill = bar.querySelector('.vk-bar-fill');
    if (label) {
        label.textContent = total > 0
            ? 'Глава ' + cur + '/' + total + ' (' + pct + '%)'
            : 'Альба-Маре';
    }
    if (fill) fill.style.width = pct + '%';

    var boldBtn = document.getElementById('vk-bold-btn');
    var reader = document.getElementById('reader-text');
    if (boldBtn && reader) boldBtn.classList.toggle('on', reader.style.fontWeight === '700');
}
updateBarTitle();

/* ========================================================
СКРОЛЛ
======================================================== */
function scrollKey(book, ch) { return 'alba-mare-pos-' + (book || 1) + '-' + (ch || 0); }
function saveScroll() {
    if (!readerScroller) return;
    lsSet(scrollKey(safe(function () { return currentBook; }) || 1, currentChapterIndex()), readerScroller.scrollTop);
}
function restoreScroll() {
    if (!readerScroller) return;
    var pos = parseInt(lsGet(scrollKey(safe(function () { return currentBook; }) || 1, currentChapterIndex())) || '0', 10);
    readerScroller.scrollTop = pos || 0;
}
if (readerScroller) readerScroller.addEventListener('scroll', saveScroll, { passive: true });

var readerEl = document.getElementById('reader-text');
var scrollResetTimer = null;
var observer = new MutationObserver(function () {
    updateBarTitle();
    if (!readerScroller) return;
    clearTimeout(scrollResetTimer);
    scrollResetTimer = setTimeout(function () {
        readerScroller.scrollTop = 0;
        restoreScroll();
    }, 50);
});
if (readerEl) observer.observe(readerEl, { childList: true, subtree: true, characterData: true });
window.addEventListener('pagehide', function () {
    if (observer) observer.disconnect();
    if (rightObserver) { rightObserver.disconnect(); rightObserver = null; }
    if (readerObserver) { readerObserver.disconnect(); readerObserver = null; }
});

/* ========================================================
FULLSCREEN, TOAST, LOADING
======================================================== */
var fsTimer = null;
function applyFsClass(on) {
    document.body.classList.toggle('vk-fs', on);
    var fsBtn = document.getElementById('vk-fs-btn');
    if (fsBtn) fsBtn.textContent = on ? '⤢' : '⛶';
    if (modal) setTimeout(syncBookWithReader, 50);
}
document.addEventListener('fullscreenchange', function () { clearTimeout(fsTimer); applyFsClass(!!document.fullscreenElement); });
function toggleFullscreen() {
    try {
        var el = document.documentElement;
        var cur = document.fullscreenElement || document.webkitFullscreenElement;
        if (!cur) {
            var req = el.requestFullscreen || el.webkitRequestFullscreen;
            if (!req) { toast(VK_TEXT.fsFailToast); return; }
            var p = req.call(el);
            if (p && p.catch) p.catch(function () { toast(VK_TEXT.fsFailToast); });
            clearTimeout(fsTimer);
            fsTimer = setTimeout(function () { if (!document.fullscreenElement && !document.webkitFullscreenElement) applyFsClass(false); }, 1500);
        } else {
            var exit = document.exitFullscreen || document.webkitExitFullscreen;
            if (exit) exit.call(document);
        }
    } catch (e) { toast(VK_TEXT.fsFailToast); }
}
function toast(msg) {
    var t = document.createElement('div'); t.className = 'vk-toast'; t.textContent = msg;
    document.body.appendChild(t); setTimeout(function () { t.remove(); }, 2500);
}
var loadingEl = null;
function showLoading() {
    if (!loadingEl) { loadingEl = document.createElement('div'); loadingEl.className = 'vk-loading'; document.body.appendChild(loadingEl); }
    requestAnimationFrame(function () { loadingEl.classList.add('show'); });
}
function hideLoading() { if (loadingEl) loadingEl.classList.remove('show'); }

/* ========================================================
ПАНЕЛЬ: события
======================================================== */
bar.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-vkact]');
    if (!btn) return;
    var act = btn.dataset.vkact;
    if (act === 'menu') { openAppModal('toc'); return; }
    if (act === 'fav') {
        if (!hasBridge()) { toast(VK_TEXT.noBridgeToast); return; }
        safe(function () {
            vkBridge.send('VKWebAppAddToFavorites')
                .then(function () { toast(VK_TEXT.fromFavToast); })
                .catch(function () { toast(VK_TEXT.noBridgeToast); });
        });
        return;
    }
    if (act === 'fontminus' && window.changeFontSize) changeFontSize(-2);
    if (act === 'fontplus' && window.changeFontSize) changeFontSize(2);
    if (act === 'bold' && window.toggleFontWeight) { toggleFontWeight(); updateBarTitle(); }
    if (act === 'theme') toggleTheme();
    if (act === 'fullscreen') toggleFullscreen();
});

/* ========================================================
СВАЙПЫ
======================================================== */
(function bindSwipe() {
    if (!readerScroller) return;
    var startY = 0, startX = 0, startT = 0, active = false;
    readerScroller.addEventListener('touchstart', function (e) {
        if (e.touches.length !== 1) { active = false; return; }
        active = true; startY = e.touches[0].clientY; startX = e.touches[0].clientX; startT = Date.now();
    }, { passive: true });
    readerScroller.addEventListener('touchend', function (e) {
        if (!active) return;
        active = false;
        var t = e.changedTouches[0];
        var dy = t.clientY - startY, dx = t.clientX - startX, dt = Date.now() - startT;
        if (dt > 600 || Math.abs(dy) < 50 || Math.abs(dy) < Math.abs(dx) * 1.5) return;
        var step = Math.round(readerScroller.clientHeight * 0.85);
        readerScroller.scrollBy({ top: dy < 0 ? step : -step, behavior: 'smooth' });
    }, { passive: true });
})();

/* ========================================================
КЛАВИАТУРА
======================================================== */
var modal = null;

document.addEventListener('keydown', function (ev) {
    if (modal) return;
    var t = ev.target;
    if (t && t.closest && t.closest('button, input, textarea, select, a')) return;
    if (!readerScroller) return;
    var step = Math.round(readerScroller.clientHeight * 0.85);
    if (ev.key === 'ArrowDown' || ev.key === ' ' || ev.code === 'Space') { ev.preventDefault(); readerScroller.scrollBy({ top: step, behavior: 'smooth' }); }
    else if (ev.key === 'ArrowUp') { ev.preventDefault(); readerScroller.scrollBy({ top: -step, behavior: 'smooth' }); }
});

/* ========================================================
ДЕЙСТВИЯ
======================================================== */
function openChapter(index) {
    closeAppModal(); showLoading();
    setTimeout(function () {
        safe(function () { currentChapter = index; renderChapter(); });
        setTimeout(hideLoading, 250); track('chapter_open');
    }, 60);
}
function openBook(n) {
    closeAppModal(); showLoading();
    setTimeout(function () {
        var ok = safe(function () { switchBook(n); return true; });
        if (!ok) { var el = document.querySelector('#books-page .book-switcher-btn[data-book="' + n + '"]'); if (el) el.click(); }
        setTimeout(hideLoading, 250); track('book_switch');
    }, 60);
}

/* ========================================================
ДОНАТ ЧЕРЕЗ VK PAY
======================================================== */
function sendDonate() {
    if (!hasBridge()) { toast(VK_TEXT.noBridgeToast); return; }
    safe(function () {
        vkBridge.send('VKWebAppShowOrderBox', {
            type: 'item',
            item: 'sale_item_id_1' // ← замените на реальный ID товара из настроек приложения (например, 'donate_100')
        })
        .then(function (data) {
            if (data && data.success) toast(VK_TEXT.donateThanks);
        })
        .catch(function (e) {
            console.log('Ошибка оплаты', e);
        });
    });
}

/* ========================================================
СБОРКА СТРАНИЦ
======================================================== */
var pageCache = {};
function cacheKey(name) {
    var read = safe(function () { return readChapters; });
    var size = (read && typeof read.size === 'number') ? read.size : 0;
    var bk = safe(function () { return currentBook; }) || 1;
    return name + ':' + bk + ':' + size;
}
function cached(name, builder) {
    var k = cacheKey(name);
    if (pageCache[k]) return pageCache[k];
    var html = builder();
    pageCache[k] = html;
    return html;
}

/* Вкладки меню — только текст, без иконок */
var MENU_TABS = [
{ page: 'toc',        label: 'Главы'      },
{ page: 'collection', label: 'Коллекция'  },
{ page: 'books',      label: 'Книги'      },
{ page: 'support',    label: 'Поддержать' }
];

/* Оглавление: плитки змейкой, растягиваются на ширину ряда.
   Константа — минимальная ширина плитки при расчёте колонок. */
var TOC_TILE_W = 124;
var TOC_TILE_W_MOBILE = 96;
var TOC_GAP = 10;
var lastTocCols = 0;

/* Сколько плиток влезает в правую страницу при текущей ширине */
function tocColsCount(rightEl) {
    var mobile = window.innerWidth <= 760;
    var pad = mobile ? 28 : 88; /* внутренние поля правой страницы */
    var tileW = mobile ? TOC_TILE_W_MOBILE : TOC_TILE_W;
    var w = rightEl ? rightEl.clientWidth : 640;
    if (w <= 0) w = 640;
    return Math.max(2, Math.floor((w - pad - TOC_GAP) / (tileW + TOC_GAP)));
}

function buildToc() {
    var chapters = getChapters();
    var cur = currentChapterIndex();
    var read = safe(function () { return readChapters; });
    var checkpoint = getCheckpoint();

    var right = modal ? modal.querySelector('.book-overlay-right') : null;
    var cols = tocColsCount(right);
    lastTocCols = cols;

    var rowsHtml = '';
    for (var r = 0; r * cols < chapters.length; r++) {
        var rev = (r % 2 === 1) ? ' rev' : '';
        var cells = '';
        for (var c = 0; c < cols; c++) {
            var i = r * cols + c;
            if (i >= chapters.length) break;
            var ch = chapters[i];
            var isRead = read ? read.has(i) : false;
            var isCurrent = i === cur;
            var clean = (ch.title || ('Глава ' + (i + 1))).replace(/^(Глава|Chapter)\s*\d+\.?\s*/i, '');
            var cls = 'vk-ch-cell' + (isRead ? ' done' : '') + (isCurrent ? ' current' : '');
            var flag = checkpoint === i ? '⭐' : '✦';
            cells += '<button type="button" class="' + cls + '" data-ch="' + i + '">' +
                '<span class="vk-ch-num">' + (i + 1) + '</span>' +
                '<span class="vk-ch-name">' + esc(clean) + '</span>' +
                '<span class="vk-ch-flag"' + (isRead || checkpoint === i ? '' : ' style="visibility:hidden"') + '>' + flag + '</span>' +
                '</button>';
        }
        rowsHtml += '<div class="vk-ch-row' + rev + '">' + cells + '</div>';
    }

    var board = rowsHtml || '<p class="vk-note">' + VK_TEXT.tocEmpty + '</p>';
    return '<h3 class="vk-page-title">Оглавление</h3><div class="vk-page-sub">Выберите главу для чтения</div>' +
        '<div class="vk-ch-board">' + board + '</div>';
}

/* Следим за шириной правой страницы: как только браузер
   разложил окно (в том числе в первый раз), пересобираем
   доску, если число плиток в ряду изменилось. Сама ширина
   правой страницы от содержимого доски не зависит, поэтому
   цикла наблюдения нет. */
var rightObserver = null;
function watchRightPage() {
    if (!modal) return;
    var right = modal.querySelector('.book-overlay-right');
    if (!right || typeof ResizeObserver === 'undefined') return;
    if (rightObserver) rightObserver.disconnect();
    rightObserver = new ResizeObserver(function () {
        if (!modal || currentPage !== 'toc') return;
        var body = modal.querySelector('.vk-app-body');
        if (!body) return;
        var rightNow = modal.querySelector('.book-overlay-right');
        if (!rightNow) return;
        var cols = tocColsCount(rightNow);
        if (cols !== lastTocCols) {
            lastTocCols = cols;
            body.innerHTML = buildToc();
            syncBookWithReader();
        }
    });
    rightObserver.observe(right);
}

/* Следим за самим листом читалки: при fullscreen/ресайзе/
   подгрузке шрифтов его ширина меняется — меню должно
   «срастаться» с ним заново. */
var readerObserver = null;
function watchReaderPage() {
    var page = document.querySelector('.book-reading .book-right');
    if (!page || typeof ResizeObserver === 'undefined') return;
    if (readerObserver) readerObserver.disconnect();
    readerObserver = new ResizeObserver(function () {
        if (modal) syncBookWithReader();
    });
    readerObserver.observe(page);
}
watchReaderPage();

/* ========================================================
СРАЩИВАНИЕ МЕНЮ С ЛИСТОМ ЧИТАЛКИ
Меню-книга получает ту же бумагу, кант и тень, что и лист
читалки, и делается чуть больше него (READER_EXTRA px).
Сдвиг вкладок-закладок пересчитывается от фактической
ширины книги (15% ширины + половина корешка).
======================================================== */
var READER_EXTRA = 60; /* насколько меню шире листа читалки */

function syncBookWithReader() {
    if (!modal) return;
    var bookEl = modal.querySelector('.book-overlay-book');
    var page = document.querySelector('.book-reading .book-right');
    if (!bookEl || !page) return;

    var rect = page.getBoundingClientRect();
    /* раскладка ещё не готова — не портим ширину нулём/мусором */
    if (rect.width < 50) return;

    var cs = getComputedStyle(page);
    var isPaper = cs.backgroundImage && cs.backgroundImage !== 'none';
    var bg = isPaper ? cs.background : cs.backgroundColor;
    var r = parseInt(cs.borderTopLeftRadius, 10) || 10;

    if (window.innerWidth > 760) {
        /* чуть больше листа, но не шире экрана */
        var maxW = Math.min(window.innerWidth, 1240) - 32;
        var w = Math.min(Math.round(rect.width + READER_EXTRA), maxW);
        bookEl.style.width = w + 'px';
        /* вкладки-закладки — по центру правой страницы новой ширины */
        var tabsbar = modal.querySelector('.vk-app-tabsbar');
        if (tabsbar) tabsbar.style.transform = 'translateX(' + (w * 0.15 + 7) + 'px)';
    } else {
        bookEl.style.width = '';
        var tabsbarM = modal.querySelector('.vk-app-tabsbar');
        if (tabsbarM) tabsbarM.style.transform = '';
    }

    bookEl.style.borderRadius = (r + 4) + 'px';
    bookEl.style.borderColor = cs.borderTopColor;
    bookEl.style.borderWidth = '1px';
    bookEl.style.background = bg;

    /* правая страница меню — та же бумага, что и лист читалки;
       левая обложка остаётся со своим тёмным градиентом */
    var right = modal.querySelector('.book-overlay-right');
    if (right) right.style.background = bg;
}

/* Карточка — ровно как в renderCards на сайте */
function cardHtml(d, isOpen, cfg) {
    var name = d.nameRu !== undefined ? d.nameRu : d.titleRu;
    var role = d.roleRu !== undefined ? d.roleRu : cfg.roleRu;
    var desc = d.quoteRu !== undefined ? d.quoteRu : d.descRu;
    var image = (isOpen && d.image) ? d.image : '';
    var inner;
    if (isOpen) {
        inner = '<div class="card-frame"><div class="card-image" style="background-image: url(\'' + esc(image) + '\');"></div></div>' +
            '<div class="card-caption">' +
            '<div class="card-name">' + esc(name) + '</div>' +
            (role ? '<span class="card-role">' + esc(role) + '</span>' : '') +
            '<div class="card-quote">' + esc(desc || '') + '</div>' +
            '</div>';
    } else {
        inner = '<div class="card-frame"><div class="card-image"></div></div>' +
            '<div class="card-caption">' +
            '<div class="card-name">???</div>' +
            '<span class="card-role">Неизвестно</span>' +
            '<div class="card-quote">' + esc(cfg.emptyRu) + '</div>' +
            '</div>';
    }
    return '<div class="card-item ' + (isOpen ? 'unlocked' : 'locked') + '">' + inner + '</div>';
}

function buildCardsFor(c) {
    var html = '';
    for (var id in c.data) html += cardHtml(c.data[id], c.set ? c.set.has(id) : false, c);
    return '<div class="cards-grid">' + (html || '<p class="vk-note">' + VK_TEXT.collectionEmpty + '</p>') + '</div>';
}

function buildCollection() {
    return cached('collection', function () {
        var cfg = collectionConfig();
        if (!cfg.length) return '<h3 class="vk-page-title">Коллекция</h3><div class="vk-page-sub">Всё, что вы нашли и встретили в этом мире</div><p class="vk-note">' + VK_TEXT.collectionEmpty + '</p>';
        var tabs = cfg.map(function (c, i) { return '<button type="button" class="tab-btn' + (i === 0 ? ' active' : '') + '" data-vktab="' + c.key + '">' + esc(c.title) + '</button>'; }).join('');
        var contents = cfg.map(function (c, i) { return '<div class="tab-content' + (i === 0 ? ' active' : '') + '" data-tabcontent="' + c.key + '">' + buildCardsFor(c) + '</div>'; }).join('');
        return '<h3 class="vk-page-title">Коллекция</h3><div class="vk-page-sub">Всё, что вы нашли и встретили в этом мире</div><div class="collection-tabs">' + tabs + '</div>' + contents;
    });
}

function buildBooks() {
    return cached('books', function () {
        var b = safe(function () { return BOOKS; });
        var roman = safe(function () { return ROMAN; }) || { 1: 'I', 2: 'II', 3: 'III' };
        var curBook = safe(function () { return currentBook; }) || 1;
        var html = '';
        [1, 2, 3].forEach(function (n) {
            var book = b && b[n];
            if (!book) return;
            var started = n === curBook || parseInt(lsGet(book.progressKey) || '0', 10) > 0;
            if (started) {
                html += '<button type="button" class="book-cover-card open" data-book="' + n + '">' +
                    '<span class="bc-corner"></span>' +
                    '<span class="bc-num">' + (roman[n] || n) + '</span>' +
                    '<span class="bc-title">' + esc(book.titleRu) + '</span>' +
                    '<span class="bc-orn">✦ ✦ ✦</span>' +
                    '</button>';
            } else {
                html += '<button type="button" class="book-cover-card locked" data-book="' + n + '">' +
                    '<span class="bc-dashed"></span>' +
                    '<span class="bc-mark">✦</span>' +
                    '<span class="bc-title">' + esc(book.titleRu) + '</span>' +
                    '<span class="bc-brand">АЛЬБА-МАРЕ</span>' +
                    '</button>';
            }
        });
        if (!html) return '<h3 class="vk-page-title">Книги цикла</h3><div class="vk-page-sub">' + VK_TEXT.caption + '</div><p class="vk-note">' + VK_TEXT.booksEmpty + '</p>';
        return '<h3 class="vk-page-title">Книги цикла</h3><div class="vk-page-sub">' + VK_TEXT.caption + '</div><div class="books-list">' + html + '</div>';
    });
}

function pageSupport() {
    return cached('support', function () {
        var canDonate = hasBridge();
        return '<h3 class="vk-page-title">Поддержать проект</h3><div class="vk-page-sub">' + VK_TEXT.caption + '</div>' +
            '<div class="vk-support-box">' +
            (canDonate
                ? '<button type="button" class="vk-support-btn" data-donate="1">Поддержать разово</button>' +
                  '<p class="vk-note">Поддержка проходит через ВКонтакте — окно оплаты откроется прямо в приложении.</p>'
                : '<p class="vk-note">' + VK_TEXT.supportPlaceholder + '</p>') +
            '</div>';
    });
}

/* ========================================================
МОДАЛКА «МЕНЮ» — КНИЖНЫЙ ОВЕРЛЕЙ
Закладки сверху (над правой страницей), книга с обложкой
слева и контентом справа. Крестик — наполовину за краем
книги. Обложка обновляется при смене книги.
======================================================== */
var escHandler = null;
var currentPage = 'toc';

/* Обложка на левой странице: серия, название, номер книги */
function updateLeftPage() {
    if (!modal) return;
    var b = safe(function () { return BOOKS[currentBook]; }) || {};
    var roman = safe(function () { return ROMAN; }) || { 1: 'I', 2: 'II', 3: 'III' };
    var series = modal.querySelector('.left-series');
    var title = modal.querySelector('.left-title');
    var num = modal.querySelector('.left-booknum');
    var sub = modal.querySelector('.left-subtitle');
    if (series) series.textContent = 'Альба-Маре · ' + VK_TEXT.caption;
    if (title) title.textContent = b.titleRu || 'Альба-Маре';
    if (num) num.textContent = 'Книга ' + (roman[currentBook] || currentBook);
    if (sub) sub.textContent = 'Книга ' + (roman[currentBook] || currentBook);
}

function renderPage(name) {
    if (!modal) return;
    currentPage = name;
    var body = modal.querySelector('.vk-app-body');
    if (!body) return;
    var tabs = modal.querySelectorAll('.book-tab');
    tabs.forEach(function (t) {
        t.classList.toggle('active', t.dataset.vkpage === name);
    });

    if (name === 'toc') body.innerHTML = buildToc();
    if (name === 'collection') body.innerHTML = buildCollection();
    if (name === 'books') body.innerHTML = buildBooks();
    if (name === 'support') body.innerHTML = pageSupport();

    var right = modal.querySelector('.book-overlay-right');
    if (right) right.scrollTop = 0;
}

function openAppModal(page) {
    if (modal) { renderPage(page); return; }
    modal = document.createElement('div');
    modal.className = 'vk-app-overlay';
    modal.innerHTML =
        '<div class="vk-app-inner">' +
        '<div class="book-tabs vk-app-tabsbar">' +
        MENU_TABS.map(function (t) {
            return '<button type="button" class="book-tab' + (t.page === (page || 'toc') ? ' active' : '') + '" data-vkpage="' + t.page + '">' + esc(t.label) + '</button>';
        }).join('') +
        '</div>' +
        '<div class="book-overlay-book vk-app-modal">' +
        '<button class="book-close" type="button" title="Закрыть" data-vkclose="1">✕</button>' +
        '<div class="book-left">' +
        '<div class="left-series">Альба-Маре · ' + esc(VK_TEXT.caption) + '</div>' +
        '<h2 class="left-title">Альба-Маре</h2>' +
        '<p class="left-subtitle">Книга I</p>' +
        '<div class="left-ornament">✦</div>' +
        '<img class="book-left-august" src="images/decor/August.png" alt="Август" onerror="this.style.display=\'none\'">' +
        '</div>' +
        '<div class="book-spine"></div>' +
        '<div class="book-overlay-right"><div class="vk-app-body"></div></div>' +
        '</div>' +
        '</div>';
    document.body.appendChild(modal);
    document.body.style.overflow = 'hidden';

    updateLeftPage();
    renderPage(page || 'toc');
    watchRightPage();
    /* двойной rAF: дать браузеру применить ширину книги,
       затем снять мерки с листа и при необходимости пересобрать toc */
    requestAnimationFrame(function () {
        syncBookWithReader();
        requestAnimationFrame(function () {
            if (!modal || currentPage !== 'toc') return;
            var rightNow = modal.querySelector('.book-overlay-right');
            var body = modal.querySelector('.vk-app-body');
            if (!rightNow || !body) return;
            var cols = tocColsCount(rightNow);
            if (cols !== lastTocCols) {
                lastTocCols = cols;
                body.innerHTML = buildToc();
                syncBookWithReader();
            }
        });
    });
    track('menu_open');

    modal.addEventListener('click', function (e) {
        var tab = e.target.closest('[data-vkpage]');
        if (tab) { renderPage(tab.dataset.vkpage); return; }

        var sub = e.target.closest('[data-vktab]');
        if (sub) {
            modal.querySelectorAll('.tab-btn').forEach(function (b) { b.classList.toggle('active', b === sub); });
            modal.querySelectorAll('.tab-content').forEach(function (c) { c.classList.toggle('active', c.dataset.tabcontent === sub.dataset.vktab); });
            return;
        }

        var don = e.target.closest('[data-donate]');
        if (don) { sendDonate(); return; }

        var ch = e.target.closest('[data-ch]');
        if (ch) {
            openChapter(parseInt(ch.dataset.ch, 10));
            return;
        }

        var bk = e.target.closest('[data-book]');
        if (bk) {
            var n = parseInt(bk.dataset.book, 10);
            openBook(n);
            updateLeftPage();
            return;
        }

        if (e.target === modal || e.target.closest('[data-vkclose]')) closeAppModal();
    });

    if (escHandler) document.removeEventListener('keydown', escHandler);
    escHandler = function (ev) { if (ev.key === 'Escape') closeAppModal(); };
    document.addEventListener('keydown', escHandler);
}

function closeAppModal() {
    if (!modal) return;
    if (rightObserver) { rightObserver.disconnect(); rightObserver = null; }
    modal.remove();
    modal = null;
    currentPage = 'toc';
    lastTocCols = 0;
    document.body.style.overflow = '';
    if (escHandler) { document.removeEventListener('keydown', escHandler); escHandler = null; }
    setTimeout(restoreScroll, 30);
}

/* Пересобрать оглавление и подогнать меню при изменении окна */
var resizeTimer = null;
window.addEventListener('resize', function () {
    if (!modal) return;
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
        if (currentPage === 'toc') renderPage('toc');
        syncBookWithReader();
    }, 200);
});

/* ========================================================
ОНБОРДИНГ
======================================================== */
if (!lsGet('alba-mare-vk-onboarded')) {
    setTimeout(function () { toast(VK_TEXT.onboarding); }, 1200);
    lsSet('alba-mare-vk-onboarded', '1');
}

})();
