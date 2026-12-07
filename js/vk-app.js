/* ==========================================================
Альба-Маре — интерфейс мини-приложения ВК (vk-app.js)
Версия 2.1 — прогресс в верхней панели, меню без прогресса.
========================================================== */

(function () {
'use strict';

/* ========================================================
ГЕЙТ: только внутри ВК и только на читалке
======================================================== */
if (location.search.indexOf('vk_app_id=') === -1) return;
if (!document.getElementById('reader-text')) return;

/* ========================================================
УТИЛИТЫ
======================================================== */
function safe(fn) { try { return fn(); } catch (e) { return undefined; } }
function hasBridge() { return !!window.vkBridge && typeof vkBridge.send === 'function'; }
function track(event) { if (hasBridge()) safe(function () { vkBridge.send('VKWebAppTrackEvent', { event_name: event }); }); }
function esc(s) {
return String(s == null ? '' : s)
.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

/* ========================================================
ТЕКСТЫ (вынесены для удобства правки)
======================================================== */
var VK_TEXT = {
caption: 'Свет, рождённый морем',
aboutLead: '«Альба-Маре» — в переводе с латыни «белое море». Так называется час рассвета над водой: когда ночь уже отпустила берег, а день ещё не наступил. Между этими двумя светами и живёт вся история цикла.',
aboutBody: 'Внутри — «Свет, рождённый морем»: повествование о пути Августа, мальчика с гитарой, который потерял всё, что его формировало, и отправился вдоль северного берега. По дороге — странники и барды, моряки и северные охотники, города и шторма, люди, которых раньше считал врагами, а теперь учится слушать. Это история о музыке, которая сильнее ненависти, и о тишине, в которой слышно самое главное. О том, что дом — это не стены, а те, кто ждёт. И о голосе, который оказывается сильнее любого оружия.',
aboutFree: 'Книги читаются бесплатно, без регистрации, подписок и рекламы. Просто откройте — с телефона, планшета или компьютера. Прочитанные главы оживляют коллекцию: в тексте спрятаны артефакты, персонажи, города и места — некоторые открываются только самым внимательным читателям. Проект написан и собран автором вручную, от текста до последней строчки кода — по одной ноте.',
aboutHelp: 'Если история отозвалась — скажите об этом: напишите автору, поделитесь книгой с тем, кому она может пригодиться, или поддержите проект. Именно так продолжения и рождаются.',
supportPlaceholder: 'Раздел в работе: сюда встанут донаты ВКонтакте, когда я их подключу.',
collectionEmpty: 'Коллекция пока пуста — читайте главы, чтобы находить сокровища.',
tocEmpty: 'Оглавление пока недоступно.',
booksEmpty: 'Список книг пока недоступен.',
onboarding: 'Меню — кнопка ☰ сверху, листать — свайпом или стрелками.',
fromFavToast: 'Добавлено в избранное',
noBridgeToast: 'Недоступно в этом клиенте',
chapterFailToast: 'Не удалось открыть главу',
fsFailToast: 'Полный экран недоступен в этом клиенте'
};

/* ========================================================
VK Bridge init
======================================================== */
if (hasBridge()) safe(function () { vkBridge.send('VKWebAppInit'); });

/* ========================================================
PWA meta theme-color
======================================================== */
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
======================================================== */
var style = document.createElement('style');
style.textContent = `
/* --- Скрываем панели сайта в ВК --- */
.vk-mode #site-header,
.vk-mode .floating-controls,
.vk-mode .site-footer { display: none !important; }

/* --- Прячем скроллбары --- */
.vk-mode::-webkit-scrollbar,
html::-webkit-scrollbar,
body::-webkit-scrollbar,
.book-reading::-webkit-scrollbar,
.book-right::-webkit-scrollbar,
.book-reading .chapter-content::-webkit-scrollbar { width: 0; height: 0; display: none; }
html, body, .vk-mode, .book-reading, .book-right { scrollbar-width: none; -ms-overflow-style: none; }
.vk-mode .book-reading { overflow-y: auto; overscroll-behavior: contain; }

/* ==========================================================
РАМКА ПРИЛОЖЕНИЯ
========================================================== */
.vk-mode {
display: flex; flex-direction: column;
height: 100vh; height: 100dvh;
padding-top: 46px; overflow: hidden; box-sizing: border-box;
}
.vk-mode .book-reading { flex: 1 1 auto; min-height: 0; margin: 8px auto 0; overflow-y: auto; }
.vk-mode .book-reading .book-right { padding: 26px 44px 40px; }

/* --- Компакт-панель --- */
.vk-reader-bar {
position: fixed; top: 0; left: 0; right: 0;
height: 46px; display: none; align-items: center; gap: 8px;
padding: 0 10px;
background: var(--bg-sand);
border-bottom: 1px solid var(--border-color);
z-index: 4400; box-sizing: border-box;
}
.dark-mode .vk-reader-bar { background: #0e2130; border-bottom-color: #2a3f4d; }
.vk-mode .vk-reader-bar { display: flex; }
.vk-mode #progress-container { top: 0; z-index: 4401; }

.vk-bar-menu {
flex: 0 0 38px; width: 38px; height: 38px;
border: 2px solid var(--support-gold); border-radius: 8px;
background: linear-gradient(160deg, #b8433f, var(--accent-red) 55%, #8f2f2c);
color: #fff; font-size: 19px; line-height: 1; cursor: pointer;
}
.vk-bar-title {
flex: 1; min-width: 0; text-align: center;
font-family: 'Cormorant Garamond', serif; font-size: 14px; font-weight: 600;
color: var(--text-main); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.dark-mode .vk-bar-title { color: #b8c6d4; }
.vk-bar-progress {
flex: 0 0 auto;
font-family: 'Montserrat', sans-serif;
font-size: 11px;
font-weight: 600;
color: var(--text-muted);
white-space: nowrap;
padding: 0 4px;
}
.dark-mode .vk-bar-progress { color: #7f95a1; }
@media (max-width: 520px) {
.vk-bar-progress { display: none; }
}
.vk-bar-tools { flex: 0 0 auto; display: flex; gap: 6px; }
.vk-bar-tools button {
min-width: 34px; height: 34px; padding: 0 5px;
border: 1px solid var(--border-color); border-radius: 6px;
background: var(--bg-paper); color: var(--text-main);
font-size: 12px; font-weight: 700; cursor: pointer;
}
.vk-bar-tools button.on { background: var(--accent-sea); border-color: var(--accent-sea); color: #fff; }
.dark-mode .vk-bar-tools button { background: #1a2f3a; border-color: #2a3f4d; color: var(--accent-sand); }

/* ==========================================================
МОДАЛКА
========================================================== */
.vk-app-overlay {
position: fixed; inset: 0; z-index: 5000;
background: rgba(11, 26, 38, 0.8);
backdrop-filter: blur(5px); -webkit-backdrop-filter: blur(5px);
display: flex; align-items: center; justify-content: center;
padding: 20px; overflow-y: auto;
}
.vk-app-modal {
position: relative; box-sizing: border-box;
width: min(560px, calc(100% - 40px));
height: min(88vh, 760px);
background: var(--bg-paper);
border: 2px solid var(--accent-sand);
border-radius: 12px;
box-shadow: 0 20px 60px rgba(0,0,0,.4);
padding: 24px 22px 18px;
overflow-y: auto; overscroll-behavior: contain;
scrollbar-width: none;
animation: vk-page-turn .6s cubic-bezier(.3, .7, .3, 1);
}
.vk-app-modal::-webkit-scrollbar { display: none; }
@keyframes vk-page-turn {
0% { transform: rotateY(-85deg); opacity: .25; }
60% { transform: rotateY(6deg); opacity: 1; }
100% { transform: rotateY(0deg); opacity: 1; }
}
.dark-mode .vk-app-modal { background: #1a2f3a; border-color: #2a3f4d; }

.vk-modal-close {
position: absolute; top: 10px; right: 12px; z-index: 3;
width: 38px; height: 38px; border-radius: 50%;
background: var(--accent-red); color: #fff;
border: 2px solid rgba(255,255,255,.85);
font-size: 17px; font-weight: 700; line-height: 1;
font-family: 'Montserrat', sans-serif;
cursor: pointer; box-shadow: 0 4px 14px rgba(0,0,0,.35);
transition: transform .2s, background .2s;
}
.vk-modal-close:hover { transform: scale(1.1); background: #9c3320; }

.vk-modal-logo {
display: block; height: 76px; width: auto; max-width: 80%;
margin: 2px auto 4px; object-fit: contain;
pointer-events: none; user-select: none;
filter: drop-shadow(0 4px 10px rgba(0,0,0,.18));
}
.dark-mode .vk-modal-logo { filter: drop-shadow(0 4px 10px rgba(0,0,0,.4)); }
.vk-modal-caption {
font-family: 'Cormorant Garamond', serif; font-style: italic; font-size: 15px;
color: var(--text-muted); text-align: center; margin-bottom: 16px;
}
.dark-mode .vk-modal-caption { color: #8fa3ae; }

/* --- Хедер-навигация --- */
.vk-app-nav { display: flex; gap: 8px; margin: 6px 0 16px; }
.vk-app-nav button {
flex: 1; padding: 10px 8px;
border: 1px solid var(--border-color); border-radius: 8px;
background: var(--bg-paper);
font-family: 'Cormorant Garamond', serif; font-size: 15px; font-weight: 600;
color: var(--text-main); cursor: pointer; transition: all .25s;
}
.vk-app-nav button:hover { border-color: var(--accent-sea); }
.vk-app-nav button.active { border-color: var(--accent-sea); background: var(--accent-sea); color: #fff; }
.vk-app-nav .vk-nav-theme { flex: 0 0 46px; font-size: 18px; }
.dark-mode .vk-app-nav button { background: #112233; border-color: #2a3f4d; color: #b8c6d4; }
.dark-mode .vk-app-nav button:hover { border-color: var(--accent-sand); }
.dark-mode .vk-app-nav button.active { border-color: var(--accent-sand); background: var(--accent-sand); color: #1a2f3a; }

.vk-page-title { font-family: 'Cinzel', serif; font-size: 26px; color: var(--accent-sea); text-align: center; margin: 2px 0 4px; }
.dark-mode .vk-page-title { color: var(--accent-sand); }
.vk-page-sub {
font-family: 'Cormorant Garamond', serif; font-style: italic; font-size: 15px;
color: var(--text-muted); text-align: center; margin-bottom: 16px;
}

.vk-menu-item {
display: flex; align-items: center; gap: 12px;
width: 100%; box-sizing: border-box;
padding: 12px 14px; margin-bottom: 8px;
border: 1px solid var(--border-color); border-radius: 8px;
background: var(--bg-paper);
font-family: 'Cormorant Garamond', serif; font-size: 18px; font-weight: 600;
color: var(--text-main); text-decoration: none; text-align: left;
cursor: pointer; transition: all .25s;
}
.vk-menu-item:hover { border-color: var(--accent-sea); transform: translateY(-2px); box-shadow: 0 4px 12px rgba(0,0,0,.08); }
.vk-menu-item:last-child { margin-bottom: 0; }
.vk-menu-item .mi-icon { flex: 0 0 26px; font-size: 19px; text-align: center; }
.vk-menu-item .mi-sub {
display: block; font-family: 'Montserrat', sans-serif; font-style: normal;
font-size: 12px; font-weight: 500; color: var(--text-muted); margin-top: 2px;
}
.dark-mode .vk-menu-item { background: #112233; border-color: #2a3f4d; color: #b8c6d4; }
.dark-mode .vk-menu-item:hover { border-color: var(--accent-sand); }
.dark-mode .vk-menu-item .mi-sub { color: #7f95a1; }

/* --- Оглавление --- */
.vk-toc-search {
width: 100%; box-sizing: border-box;
padding: 10px 12px; margin-bottom: 14px;
border: 1px solid var(--border-color); border-radius: 8px;
background: var(--bg-paper); color: var(--text-main);
font-family: 'Montserrat', sans-serif; font-size: 14px;
}
.vk-toc-search:focus { outline: none; border-color: var(--accent-sea); }
.dark-mode .vk-toc-search { background: #112233; border-color: #2a3f4d; color: #b8c6d4; }

.vk-toc-list { display: grid; grid-template-columns: 1fr 1fr; gap: 8px 14px; }
.vk-toc-item {
display: flex; align-items: center; gap: 10px;
padding: 9px 12px;
border: 1px solid var(--border-color); border-radius: 6px;
background: var(--bg-paper);
font-family: 'Cormorant Garamond', serif; font-size: 15px; font-weight: 600;
color: var(--text-main); text-align: left; cursor: pointer; transition: all .25s;
}
.vk-toc-item:hover { border-color: var(--accent-sea); }
.vk-toc-item.vk-current { border-color: var(--accent-sea); box-shadow: 0 0 0 1px var(--accent-sea) inset; }
.vk-toc-item.vk-hidden { display: none; }
.vk-toc-num { font-family: 'Cormorant Garamond', serif; font-size: 17px; color: var(--support-gold); min-width: 24px; text-align: right; }
.vk-toc-name { flex: 1; min-width: 0; }
.vk-toc-mark { font-size: 14px; flex: 0 0 auto; }
.dark-mode .vk-toc-item { background: #112233; border-color: #2a3f4d; color: #b8c6d4; }
.dark-mode .vk-toc-item:hover { border-color: var(--accent-sand); }
.dark-mode .vk-toc-item.vk-current { border-color: var(--accent-sand); box-shadow: 0 0 0 1px var(--accent-sand) inset; }

.vk-toc-top {
position: sticky; bottom: 0; float: right;
width: 44px; height: 44px; border-radius: 50%;
border: 2px solid var(--accent-sea); background: var(--bg-paper);
color: var(--accent-sea); font-size: 20px; font-weight: 700;
cursor: pointer; box-shadow: 0 4px 14px rgba(0,0,0,.25);
display: none; margin-top: 10px;
}
.vk-toc-top.show { display: block; }
.dark-mode .vk-toc-top { border-color: var(--accent-sand); color: var(--accent-sand); background: #112233; }

/* --- Коллекция --- */
.vk-app-modal .cards-grid { gap: 12px; }
.vk-app-modal .collection-tabs { margin-bottom: 24px; }
.dark-mode .tab-btn {
background: #112233 !important; border-color: #2a3f4d !important; color: #b8c6d4 !important;
}
.dark-mode .tab-btn.active { background: var(--accent-sand) !important; border-color: var(--accent-sand) !important; color: #1a2f3a !important; }

/* --- Книги --- */
.vk-books-list { max-width: 420px; margin: 0 auto; }
.vk-book-row {
display: flex; align-items: center; gap: 14px;
width: 100%; box-sizing: border-box;
padding: 12px 14px; margin-bottom: 10px;
border: 1px solid var(--border-color); border-radius: 8px;
background: var(--bg-paper); cursor: pointer; text-align: left; transition: all .25s;
}
.vk-book-row:hover { border-color: var(--accent-sea); transform: translateY(-2px); box-shadow: 0 4px 12px rgba(0,0,0,.08); }
.vk-book-row.vk-current { border-color: var(--accent-sea); box-shadow: 0 0 0 1px var(--accent-sea) inset; }
.vk-book-num { font-family: 'Cinzel', serif; font-size: 20px; font-weight: 700; color: var(--support-gold); min-width: 26px; text-align: center; }
.vk-book-name { font-family: 'Cinzel', serif; font-size: 17px; color: var(--accent-sea); }
.dark-mode .vk-book-row { background: #112233; border-color: #2a3f4d; }
.dark-mode .vk-book-row.vk-current { border-color: var(--accent-sand); box-shadow: 0 0 0 1px var(--accent-sand) inset; }

/* --- О проекте / заглушки --- */
.vk-about p { font-family: 'Cormorant Garamond', serif; font-size: 16px; line-height: 1.7; color: var(--text-main); margin: 0 0 12px; }
.vk-about-lead { font-style: italic; font-size: 18px; color: var(--accent-sea); }
.dark-mode .vk-about-lead { color: var(--accent-sand); }
.vk-about details { margin-bottom: 12px; }
.vk-about summary {
font-family: 'Cormorant Garamond', serif; font-style: italic; font-size: 17px;
color: var(--accent-sea); cursor: pointer; padding: 6px 0;
}
.dark-mode .vk-about summary { color: var(--accent-sand); }
.vk-note { font-family: 'Montserrat', sans-serif; font-size: 13.5px; line-height: 1.6; color: var(--text-muted); }
.vk-support-placeholder { padding: 14px 0 6px; text-align: center; }

/* --- Toast --- */
.vk-toast {
position: fixed; bottom: 30px; left: 50%; transform: translateX(-50%);
background: var(--bg-paper); border: 2px solid var(--accent-sea);
padding: 12px 20px; border-radius: 8px; z-index: 6000;
font-family: 'Montserrat', sans-serif; font-size: 14px; color: var(--text-main);
box-shadow: 0 6px 24px rgba(0,0,0,.3);
animation: fadeIn .25s ease;
}
.dark-mode .vk-toast { background: #112233; border-color: var(--accent-sand); color: #b8c6d4; }
@keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }

/* --- Спиннер --- */
.vk-loading {
position: fixed; inset: 0; z-index: 5500;
display: flex; align-items: center; justify-content: center;
background: rgba(11, 26, 38, 0.25);
pointer-events: none; opacity: 0; transition: opacity .15s;
}
.vk-loading.show { opacity: 1; }
.vk-loading::after {
content: ''; width: 38px; height: 38px;
border: 3px solid rgba(255,255,255,.35); border-top-color: #fff;
border-radius: 50%; animation: vk-spin .8s linear infinite;
}
@keyframes vk-spin { to { transform: rotate(360deg); } }

@media (max-width: 640px) {
.vk-app-modal { padding: 18px 14px 14px; height: calc(100dvh - 32px); }
.vk-toc-list { grid-template-columns: 1fr; }
.vk-app-modal .cards-grid { grid-template-columns: repeat(auto-fill, minmax(110px, 1fr)); gap: 10px; }
.vk-app-modal .card-image { min-height: 120px; }
.vk-modal-logo { height: 60px; }
.vk-app-nav { flex-wrap: wrap; }
.vk-app-nav button { flex: 1 1 30%; font-size: 13px; padding: 8px 4px; }
.vk-app-nav .vk-nav-theme { flex: 0 0 100%; }
}

/* --- Fullscreen --- */
.vk-fs .vk-app-overlay { padding: 75px; }
.vk-fs .vk-app-modal { width: 100%; max-width: none; height: calc(100dvh - 150px); max-height: none; padding: 40px 48px 28px; }
.vk-fs .vk-page-title { font-size: 36px; margin-bottom: 8px; }
.vk-fs .vk-page-sub { font-size: 19px; margin-bottom: 24px; }
.vk-fs .vk-menu-item { font-size: 24px; padding: 16px 20px; gap: 16px; max-width: 760px; margin-left: auto; margin-right: auto; }
.vk-fs .vk-menu-item .mi-icon { font-size: 26px; }
.vk-fs .vk-app-nav { max-width: 900px; margin: 8px auto 20px; }
.vk-fs .vk-app-nav button { font-size: 20px; padding: 14px 10px; }
.vk-fs .vk-toc-list { gap: 12px 20px; }
.vk-fs .vk-toc-item { font-size: 20px; padding: 12px 16px; }
.vk-fs .vk-toc-num { font-size: 22px; min-width: 34px; }
.vk-fs .vk-toc-mark { font-size: 18px; }
.vk-fs .vk-toc-search { font-size: 16px; padding: 12px 14px; }
.vk-fs .vk-app-modal .collection-tabs { margin-bottom: 32px; }
.vk-fs .tab-btn { font-size: 20px; padding: 12px 26px; }
.vk-fs .vk-app-modal .cards-grid { grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 18px; }
.vk-fs .card-name { font-size: 22px; }
.vk-fs .card-role { font-size: 12px; }
.vk-fs .card-quote { font-size: 16px; line-height: 1.5; }
.vk-fs .vk-books-list { max-width: 560px; }
.vk-fs .vk-book-row { padding: 16px 20px; }
.vk-fs .vk-book-num { font-size: 26px; }
.vk-fs .vk-book-name { font-size: 22px; }
.vk-fs .vk-about { max-width: 900px; margin: 0 auto; }
.vk-fs .vk-about p { font-size: 21px; line-height: 1.75; margin-bottom: 18px; }
.vk-fs .vk-about-lead { font-size: 24px; }
.vk-fs .vk-note { font-size: 16px; }
.vk-fs .vk-modal-caption { font-size: 19px; margin-bottom: 22px; }
.vk-fs .vk-modal-close { top: 18px; right: 18px; }
@media (max-width: 640px) {
.vk-fs .vk-app-overlay { padding: 20px; }
.vk-fs .vk-app-modal { height: calc(100dvh - 40px); padding: 20px 16px 16px; }
}
`;
document.head.appendChild(style);

/* ========================================================
ДАННЫЕ ЧИТАЛКИ
======================================================== */
var VK_FALLBACK = { chapters: [], books: [{ title: 'Август Фьорд', sub: 'Книга 1' }] };

function getChapters() {
var list = safe(function () { return bookChapters; });
if (Array.isArray(list) && list.length) return list;
var out = [];
document.querySelectorAll('#toc-list .toc-item').forEach(function (el, i) {
var title = el.querySelector('.toc-title');
out.push({ title: title ? title.textContent.trim() : ('Глава ' + (i + 1)), el: el });
});
return out.length ? out : VK_FALLBACK.chapters.slice();
}

function getCheckpoint() {
return safe(function () {
var s = localStorage.getItem(BOOKS[currentBook].progressKey);
return (s !== null && parseInt(s) > 0) ? parseInt(s) : -1;
});
}

function chapterMeta(read, checkpoint, i) {
return { isRead: read ? read.has(i) : false, isCheckpoint: checkpoint === i };
}

var COLL = [
{ key: 'artifacts', title: 'Артефакты', roleRu: 'Артефакт', emptyRu: 'Продолжайте читать, чтобы найти этот артефакт.',
data: function () { return safe(function () { return artifactsData; }); },
set: function () { return safe(function () { return foundArtifacts; }); } },
{ key: 'characters', title: 'Персонажи', roleRu: '', emptyRu: 'Продолжайте читать, чтобы встретить этого персонажа.',
data: function () { return safe(function () { return charactersData; }); },
set: function () { return safe(function () { return unlockedCharacters; }); } },
{ key: 'cities', title: 'Города', roleRu: '', emptyRu: 'Продолжайте читать, чтобы открыть этот город.',
data: function () { return safe(function () { return citiesData; }); },
set: function () { return safe(function () { return unlockedCities; }); } },
{ key: 'places', title: 'Места', roleRu: '', emptyRu: 'Продолжайте читать, чтобы открыть это место.',
data: function () { return safe(function () { return placesData; }); },
set: function () { return safe(function () { return unlockedPlaces; }); } }
];

function collectionConfig() {
var out = [];
COLL.forEach(function (c) {
var data = c.data();
if (data && Object.keys(data).length) {
out.push({ key: c.key, title: c.title, data: data, set: c.set(), roleRu: c.roleRu, emptyRu: c.emptyRu });
}
});
return out;
}

function getBooks() {
var b = safe(function () { return BOOKS; });
if (b && b[1]) {
var out = [];
[1, 2, 3].forEach(function (n) {
if (b[n]) out.push({ n: n, title: b[n].titleRu, sub: 'Книга ' + n, current: safe(function () { return currentBook; }) === n });
});
return out;
}
return VK_FALLBACK.books.slice();
}

function currentChapterIndex() { return safe(function () { return currentChapter; }) || 0; }

function bookProgress() {
var chapters = getChapters();
var total = chapters.length;
var read = safe(function () { return readChapters; });
var done = read ? read.size : 0;
if (!total) return '';
var pct = Math.round(done / total * 100);
return done + ' / ' + total + ' глав · ' + pct + '%';
}

/* ========================================================
ТЕМА
======================================================== */
function isDark() {
return document.body.classList.contains('dark-mode') ||
document.documentElement.classList.contains('dark-mode');
}
function applyTheme(dark) {
document.body.classList.toggle('dark-mode', dark);
document.documentElement.classList.toggle('dark-mode', dark);
lsSet('alba-mare-theme', dark ? 'dark' : 'light');
var b = document.getElementById('vk-theme-btn');
if (b) b.textContent = dark ? '☀️' : '🌙';
var mb = document.getElementById('vk-modal-theme');
if (mb) mb.textContent = dark ? '☀️' : '🌙';
updateThemeColor();
}
function toggleTheme() { applyTheme(!isDark()); }
function refreshThemeIcon() {
var b = document.getElementById('vk-theme-btn');
if (b) b.textContent = isDark() ? '☀️' : '🌙';
}
updateThemeColor();

/* ========================================================
КОМПАКТ-ПАНЕЛЬ
======================================================== */
var bar = document.createElement('div');
bar.className = 'vk-reader-bar';
bar.innerHTML =
'<button class="vk-bar-menu" type="button" title="Меню (Esc)">☰</button>' +
'<span class="vk-bar-title">Альба-Маре</span>' +
'<span class="vk-bar-progress" id="vk-bar-progress"></span>' +
'<span class="vk-bar-tools">' +
'<button type="button" data-vkact="fontminus">A−</button>' +
'<button type="button" data-vkact="fontplus">A+</button>' +
'<button type="button" data-vkact="bold" id="vk-bold-btn">B</button>' +
'<button type="button" data-vkact="theme" id="vk-theme-btn" title="День/ночь">🌙</button>' +
'<button type="button" data-vkact="fullscreen" id="vk-fs-btn" title="Полный экран">⛶</button>' +
'</span>';
document.body.appendChild(bar);
refreshThemeIcon();

var readerScroller = document.querySelector('.book-reading');

window.updateProgressBar = function () {
var pbar = document.getElementById('progress-bar');
if (!pbar || !readerScroller) return;
var max = readerScroller.scrollHeight - readerScroller.clientHeight;
pbar.style.width = (max > 0) ? ((readerScroller.scrollTop / max) * 100) + '%' : '100%';
};
if (readerScroller) {
readerScroller.addEventListener('scroll', window.updateProgressBar, { passive: true });
}

function updateBarProgress() {
var el = document.getElementById('vk-bar-progress');
if (!el) return;
var p = bookProgress();
el.textContent = p || '';
}

function updateBarTitle() {
var bookEl = document.getElementById('book-progress-top');
var chapEl = document.getElementById('chapter-progress-top');
var book = bookEl ? bookEl.textContent.trim() : '';
var chap = chapEl ? chapEl.textContent.trim() : '';
var t = [book, chap].filter(Boolean).join(' · ');
bar.querySelector('.vk-bar-title').textContent = t || 'Альба-Маре';
var boldBtn = document.getElementById('vk-bold-btn');
var reader = document.getElementById('reader-text');
if (boldBtn && reader) boldBtn.classList.toggle('on', reader.style.fontWeight === '700');
updateBarProgress();
}
updateBarTitle();
updateBarProgress();

/* ========================================================
СКРОЛЛ: сохранение/восстановление позиции
======================================================== */
function scrollKey(book, ch) {
return 'alba-mare-pos-' + (book || 1) + '-' + (ch || 0);
}
function saveScroll() {
if (!readerScroller) return;
var book = safe(function () { return currentBook; }) || 1;
var ch = currentChapterIndex();
lsSet(scrollKey(book, ch), readerScroller.scrollTop);
}
function restoreScroll() {
if (!readerScroller) return;
var book = safe(function () { return currentBook; }) || 1;
var ch = currentChapterIndex();
var pos = parseInt(lsGet(scrollKey(book, ch)) || '0', 10);
readerScroller.scrollTop = pos || 0;
}
if (readerScroller) {
readerScroller.addEventListener('scroll', saveScroll, { passive: true });
}

/* ========================================================
MUTATION OBSERVER (с characterData)
======================================================== */
var readerEl = document.getElementById('reader-text');
var observer = new MutationObserver(function () {
updateBarTitle();
if (readerScroller) {
readerScroller.scrollTop = 0;
restoreScroll();
}
if (window.updateProgressBar) window.updateProgressBar();
});
if (readerEl) {
observer.observe(readerEl, { childList: true, subtree: true, characterData: true });
}
window.addEventListener('pagehide', function () {
if (observer) observer.disconnect();
});

/* ========================================================
FULLSCREEN с fallback и webkit
======================================================== */
var fsTimer = null;
function applyFsClass(on) {
document.body.classList.toggle('vk-fs', on);
var fsBtn = document.getElementById('vk-fs-btn');
if (fsBtn) fsBtn.textContent = on ? '⤢' : '⛶';
}
document.addEventListener('fullscreenchange', function () {
clearTimeout(fsTimer);
applyFsClass(!!document.fullscreenElement);
});
function toggleFullscreen() {
try {
var el = document.documentElement;
var cur = document.fullscreenElement || document.webkitFullscreenElement;
if (!cur) {
var req = el.requestFullscreen || el.webkitRequestFullscreen;
if (!req) { toast(VK_TEXT.fsFailToast); return; }
var p = req.call(el);
if (p && p.catch) p.catch(function () { toast(VK_TEXT.fsFailToast); });
/* fallback: если через 1.5с класс не встал — тост */
clearTimeout(fsTimer);
fsTimer = setTimeout(function () {
if (!document.fullscreenElement && !document.webkitFullscreenElement) {
applyFsClass(false);
}
}, 1500);
} else {
var exit = document.exitFullscreen || document.webkitExitFullscreen;
if (exit) exit.call(document);
}
} catch (e) { toast(VK_TEXT.fsFailToast); }
}

/* ========================================================
TOAST + LOADING
======================================================== */
function toast(msg) {
var t = document.createElement('div');
t.className = 'vk-toast';
t.textContent = msg;
document.body.appendChild(t);
setTimeout(function () { t.remove(); }, 2500);
}

var loadingEl = null;
function showLoading() {
if (!loadingEl) {
loadingEl = document.createElement('div');
loadingEl.className = 'vk-loading';
document.body.appendChild(loadingEl);
}
requestAnimationFrame(function () { loadingEl.classList.add('show'); });
}
function hideLoading() {
if (loadingEl) loadingEl.classList.remove('show');
}

/* ========================================================
ПАНЕЛЬ: события
======================================================== */
bar.addEventListener('click', function (e) {
if (e.target.closest('.vk-bar-menu')) { openAppModal(); return; }
var btn = e.target.closest('[data-vkact]');
if (!btn) return;
var act = btn.dataset.vkact;
if (act === 'fontminus' && window.changeFontSize) changeFontSize(-2);
if (act === 'fontplus' && window.changeFontSize) changeFontSize(2);
if (act === 'bold' && window.toggleFontWeight) { toggleFontWeight(); updateBarTitle(); }
if (act === 'theme') toggleTheme();
if (act === 'fullscreen') toggleFullscreen();
});

/* ========================================================
СВАЙПЫ (листание)
======================================================== */
(function bindSwipe() {
if (!readerScroller) return;
var startY = 0, startX = 0, startT = 0, active = false;
readerScroller.addEventListener('touchstart', function (e) {
if (e.touches.length !== 1) { active = false; return; }
active = true;
startY = e.touches[0].clientY;
startX = e.touches[0].clientX;
startT = Date.now();
}, { passive: true });
readerScroller.addEventListener('touchend', function (e) {
if (!active) return;
active = false;
var t = e.changedTouches[0];
var dy = t.clientY - startY;
var dx = t.clientX - startX;
var dt = Date.now() - startT;
if (dt > 600) return;
if (Math.abs(dy) < 50 || Math.abs(dy) < Math.abs(dx) * 1.5) return;
var step = Math.round(readerScroller.clientHeight * 0.85);
readerScroller.scrollBy({ top: dy < 0 ? step : -step, behavior: 'smooth' });
}, { passive: true });
})();

/* ========================================================
КЛАВИАТУРА (модалка закрыта)
======================================================== */
var modal = null;

function visibleOverlays(exceptEl) {
return Array.prototype.filter.call(
document.querySelectorAll('[class*="overlay"], [class*="modal"]'),
function (el) {
if (exceptEl && el === exceptEl) return false;
return !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length);
}
);
}

document.addEventListener('keydown', function (ev) {
if (modal) return;
var t = ev.target;
if (t && t.closest && t.closest('button, input, textarea, select, a')) return;

if (ev.key === 'Escape') {
if (visibleOverlays(null).length) return;
ev.preventDefault();
openAppModal();
return;
}

if (!readerScroller) return;
var step = Math.round(readerScroller.clientHeight * 0.85);

if (ev.key === 'ArrowDown' || ev.key === ' ' || ev.code === 'Space') {
ev.preventDefault();
readerScroller.scrollBy({ top: step, behavior: 'smooth' });
} else if (ev.key === 'ArrowUp') {
ev.preventDefault();
readerScroller.scrollBy({ top: -step, behavior: 'smooth' });
}
});

/* ========================================================
ДЕЙСТВИЯ
======================================================== */
function openChapter(index, el) {
closeAppModal();
showLoading();
setTimeout(function () {
var ok = safe(function () { currentChapter = index; renderChapter(); return true; });
if (!ok && el) el.click();
setTimeout(hideLoading, 250);
track('chapter_open');
}, 60);
}

function openBook(n) {
closeAppModal();
showLoading();
setTimeout(function () {
var ok = safe(function () { switchBook(n); return true; });
if (!ok) {
var el = document.querySelector('#books-page .book-switcher-btn[data-book="' + n + '"]');
if (el) el.click();
}
setTimeout(hideLoading, 250);
track('book_switch');
}, 60);
}

function openContinue() {
var ch = getCheckpoint();
if (ch < 0) ch = 0;
openChapter(ch);
}

function openContactUnderMenu() {
if (!modal) return;
var ours = modal;
ours.style.zIndex = 4450;
var before = visibleOverlays(ours);
if (window.openContactModal) window.openContactModal();
var t = setInterval(function () {
var now = visibleOverlays(ours);
var contactStillOpen = now.some(function (el) { return before.indexOf(el) === -1; });
if (!contactStillOpen) {
clearInterval(t);
if (ours.isConnected) ours.style.zIndex = '';
}
}, 250);
}

/* ========================================================
СБОРКА СТРАНИЦ (с кэшем)
======================================================== */
var pageCache = {};
function cacheKey(name) {
var read = safe(function () { return readChapters; });
var size = read ? read.size : 0;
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

function buildToc() {
return cached('toc', function () {
var chapters = getChapters();
var cur = currentChapterIndex();
var read = safe(function () { return readChapters; });
var checkpoint = getCheckpoint();
var rows = chapters.map(function (ch, i) {
var m = chapterMeta(read, checkpoint, i);
var raw = ch.title || ('Глава ' + (i + 1));
var clean = raw.replace(/^(Глава|Chapter)\s*\d+\.?\s*/i, '');
var cls = 'vk-toc-item' + (i === cur ? ' vk-current' : '');
var marks =
(m.isCheckpoint ? '<span class="vk-toc-mark">⭐</span>' : '') +
(m.isRead ? '<span class="vk-toc-mark">✔️</span>' : '');
return '<button type="button" class="' + cls + '" data-ch="' + i + '" data-search="' + esc(clean.toLowerCase()) + '">' +
'<span class="vk-toc-num">' + (i + 1) + '.</span>' +
'<span class="vk-toc-name">' + esc(clean) + '</span>' +
marks +
'</button>';
}).join('');
return '<h3 class="vk-page-title">Оглавление</h3>' +
'<div class="vk-page-sub">Выберите главу для чтения</div>' +
'<input type="search" class="vk-toc-search" placeholder="Поиск по названию или номеру…" autocomplete="off">' +
'<div class="vk-toc-list">' + (rows || '<p class="vk-note">' + VK_TEXT.tocEmpty + '</p>') + '</div>' +
'<button type="button" class="vk-toc-top" id="vk-toc-top" title="Наверх">↑</button>';
});
}

function cardHtml(d, isOpen, cfg) {
var name = d.nameRu !== undefined ? d.nameRu : d.titleRu;
var role = d.roleRu !== undefined ? d.roleRu : cfg.roleRu;
var desc = d.quoteRu !== undefined ? d.quoteRu : d.descRu;
var imgStyle = (isOpen && d.image) ? ' style="background-image:url(\'' + esc(d.image) + '\')"' : '';
return '<div class="card-item ' + (isOpen ? 'unlocked' : 'locked') + '">' +
'<div class="card-frame">' +
'<div class="card-image"' + imgStyle + '></div>' +
'<div class="card-caption">' +
'<div class="card-name">' + esc(isOpen ? name : '???') + '</div>' +
'<span class="card-role">' + esc(isOpen ? (role || '') : 'Неизвестно') + '</span>' +
'<div class="card-quote">' + esc(isOpen ? (desc || '') : cfg.emptyRu) + '</div>' +
'</div>' +
'</div>' +
'</div>';
}

function buildCardsFor(c) {
var html = '';
for (var id in c.data) {
html += cardHtml(c.data[id], c.set ? c.set.has(id) : false, c);
}
return '<div class="cards-grid">' + (html || '<p class="vk-note">' + VK_TEXT.collectionEmpty + '</p>') + '</div>';
}

function buildCollection() {
return cached('collection', function () {
var cfg = collectionConfig();
if (!cfg.length) {
return '<h3 class="vk-page-title">Коллекция</h3>' +
'<div class="vk-page-sub">Всё, что вы нашли и встретили в этом мире</div>' +
'<p class="vk-note">' + VK_TEXT.collectionEmpty + '</p>';
}
var tabs = cfg.map(function (c, i) {
return '<button type="button" class="tab-btn' + (i === 0 ? ' active' : '') + '" data-vktab="' + c.key + '">' + esc(c.title) + '</button>';
}).join('');
var contents = cfg.map(function (c, i) {
return '<div class="tab-content' + (i === 0 ? ' active' : '') + '" data-tabcontent="' + c.key + '">' +
buildCardsFor(c) + '</div>';
}).join('');
return '<h3 class="vk-page-title">Коллекция</h3>' +
'<div class="vk-page-sub">Всё, что вы нашли и встретили в этом мире</div>' +
'<div class="collection-tabs">' + tabs + '</div>' +
contents;
});
}

function buildBooks() {
return cached('books', function () {
var books = getBooks();
var rows = books.map(function (b) {
return '<button type="button" class="vk-book-row' + (b.current ? ' vk-current' : '') + '" data-book="' + b.n + '">' +
'<span class="vk-book-num">' + b.n + '</span>' +
'<span><span class="vk-book-name">' + esc(b.title) + '</span>' +
(b.sub ? '<br><span class="vk-book-sub" style="font-family:\'Cormorant Garamond\',serif;font-style:italic;font-size:14px;color:var(--text-muted);">' + esc(b.sub) + '</span>' : '') +
'</span>' +
'</button>';
}).join('');
return '<h3 class="vk-page-title">Книги цикла</h3>' +
'<div class="vk-page-sub">' + VK_TEXT.caption + '</div>' +
'<div class="vk-books-list">' + (rows || '<p class="vk-note">' + VK_TEXT.booksEmpty + '</p>') + '</div>';
});
}

function pageAbout() {
return cached('about', function () {
return '<h3 class="vk-page-title">О проекте</h3>' +
'<div class="vk-page-sub">' + VK_TEXT.caption + '</div>' +
'<div class="vk-about">' +
'<p class="vk-about-lead">' + VK_TEXT.aboutLead + '</p>' +
'<details><summary>Сюжет</summary><p>' + VK_TEXT.aboutBody + '</p></details>' +
'<details><summary>Бесплатно и коллекция</summary><p>' + VK_TEXT.aboutFree + '</p></details>' +
'<details><summary>Как помочь</summary><p>' + VK_TEXT.aboutHelp + '</p></details>' +
'</div>';
});
}

function pageSupport() {
return cached('support', function () {
return '<h3 class="vk-page-title">Поддержать проект</h3>' +
'<div class="vk-page-sub">' + VK_TEXT.caption + '</div>' +
'<div class="vk-support-placeholder">' +
'<p class="vk-note">' + VK_TEXT.supportPlaceholder + '</p>' +
'</div>';
});
}

function pageMenu() {
var cp = getCheckpoint();
var continueSub = cp >= 0 ? ('Глава ' + (cp + 1)) : 'С начала';
var html = '';
html += '<button type="button" class="vk-menu-item" data-action="continue">' +
'<span class="mi-icon">▶</span><span>Продолжить чтение' +
'<span class="mi-sub">' + esc(continueSub) + '</span></span></button>';
html +=
'<button type="button" class="vk-menu-item" data-action="contact">' +
'<span class="mi-icon">✉️</span><span>Написать автору</span></button>' +
'<button type="button" class="vk-menu-item" data-page="about">' +
'<span class="mi-icon">🌐</span><span>О проекте</span></button>' +
'<button type="button" class="vk-menu-item" data-page="support">' +
'<span class="mi-icon">💳</span><span>Поддержать проект</span></button>';
if (hasBridge()) {
html += '<button type="button" class="vk-menu-item" data-action="fav">' +
'<span class="mi-icon">☆</span><span>Добавить в избранное</span></button>';
}
return html;
}

/* ========================================================
МОДАЛКА
======================================================== */
var currentPage = 'menu';
var escHandler = null;

function renderPage(name) {
if (!modal) return;
currentPage = name;

var body = modal.querySelector('.vk-app-body');
var head = modal.querySelector('.vk-app-head');
var nav = modal.querySelectorAll('.vk-app-nav button[data-page]');

nav.forEach(function (b) {
b.classList.toggle('active', b.dataset.page === name);
});

if (name === 'menu') {
head.innerHTML =
'<img class="vk-modal-logo" src="images/decor/logo.png" alt="Альба-Маре">' +
'<div class="vk-modal-caption">' + VK_TEXT.caption + '</div>';
body.innerHTML = pageMenu();
} else {
head.innerHTML = '';
if (name === 'toc') body.innerHTML = buildToc();
if (name === 'collection') body.innerHTML = buildCollection();
if (name === 'books') body.innerHTML = buildBooks();
if (name === 'about') body.innerHTML = pageAbout();
if (name === 'support') body.innerHTML = pageSupport();

if (name === 'toc') {
var search = body.querySelector('.vk-toc-search');
if (search) {
search.addEventListener('input', function () {
var q = this.value.trim().toLowerCase();
body.querySelectorAll('.vk-toc-item').forEach(function (it) {
var hay = it.dataset.search || '';
var num = it.querySelector('.vk-toc-num').textContent.replace(/\D/g, '');
var match = !q || hay.indexOf(q) !== -1 || num === q;
it.classList.toggle('vk-hidden', !match);
});
});
}
var top = body.querySelector('#vk-toc-top');
if (top) {
top.addEventListener('click', function () {
modal.querySelector('.vk-app-modal').scrollTo({ top: 0, behavior: 'smooth' });
});
modal.querySelector('.vk-app-modal').addEventListener('scroll', function () {
top.classList.toggle('show', this.scrollTop > 300);
}, { passive: true });
}
}
}
modal.querySelector('.vk-app-modal').scrollTop = 0;
}

function crossAction() {
if (currentPage === 'menu') closeAppModal();
else renderPage('menu');
}

function openAppModal(page) {
if (modal) return;

modal = document.createElement('div');
modal.className = 'vk-app-overlay';
modal.innerHTML =
'<div class="vk-app-modal">' +
'<button class="vk-modal-close" type="button" title="Закрыть">✕</button>' +
'<div class="vk-app-head"></div>' +
'<div class="vk-app-nav">' +
'<button type="button" data-page="toc">📖 Оглавление</button>' +
'<button type="button" data-page="collection">🏆 Коллекция</button>' +
'<button type="button" data-page="books">📚 Книги</button>' +
'<button type="button" class="vk-nav-theme" id="vk-modal-theme" title="День/ночь">' + (isDark() ? '☀️' : '🌙') + '</button>' +
'</div>' +
'<div class="vk-app-body"></div>' +
'</div>';
document.body.appendChild(modal);
document.body.style.overflow = 'hidden';

renderPage(page || 'menu');
track('menu_open');

modal.addEventListener('click', function (e) {
if (e.target.closest('#vk-modal-theme')) { toggleTheme(); return; }

var pg = e.target.closest('.vk-app-nav [data-page], .vk-app-body [data-page]');
if (pg) { renderPage(pg.dataset.page); return; }

var tab = e.target.closest('[data-vktab]');
if (tab) {
modal.querySelectorAll('.tab-btn').forEach(function (b) { b.classList.toggle('active', b === tab); });
modal.querySelectorAll('.tab-content').forEach(function (c) { c.classList.toggle('active', c.dataset.tabcontent === tab.dataset.vktab); });
return;
}

var act = e.target.closest('[data-action]');
if (act) {
var a = act.dataset.action;
if (a === 'contact') { openContactUnderMenu(); return; }
if (a === 'continue') { openContinue(); return; }
if (a === 'fav') {
if (hasBridge()) { vkBridge.send('VKWebAppAddToFavorites'); toast(VK_TEXT.fromFavToast); }
else toast(VK_TEXT.noBridgeToast);
closeAppModal();
return;
}
closeAppModal();
return;
}

var ch = e.target.closest('[data-ch]');
if (ch) {
var idx = parseInt(ch.dataset.ch, 10);
var list = safe(function () { return bookChapters; });
var el = document.querySelectorAll('#toc-list .toc-item')[idx];
openChapter(idx, (!list || !list.length) ? el : null);
return;
}

var bk = e.target.closest('[data-book]');
if (bk) { openBook(parseInt(bk.dataset.book, 10)); return; }

if (e.target === modal || e.target.closest('.vk-modal-close')) crossAction();
});

if (escHandler) document.removeEventListener('keydown', escHandler);
escHandler = function (ev) {
if (ev.key === 'Escape') crossAction();
};
document.addEventListener('keydown', escHandler);
}

function closeAppModal() {
if (!modal) return;
modal.remove();
modal = null;
currentPage = 'menu';
document.body.style.overflow = '';
if (escHandler) {
document.removeEventListener('keydown', escHandler);
escHandler = null;
}
/* при закрытии модалки — сразу восстановим скролл читалки */
setTimeout(restoreScroll, 30);
}

/* ========================================================
ОНБОРДИНГ (один раз)
======================================================== */
if (!lsGet('alba-mare-vk-onboarded')) {
setTimeout(function () { toast(VK_TEXT.onboarding); }, 1200);
lsSet('alba-mare-vk-onboarded', '1');
}

/* ========================================================
МЕНЮ — ТОЛЬКО ПО КНОПКЕ ☰ / Esc
======================================================== */
})();
