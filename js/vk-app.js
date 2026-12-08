/* ==========================================================
   Альба-Маре — интерфейс мини-приложения ВК (vk-app.js)
   Версия 5.2 — кнопка «Меню» открывает модалку с вкладками
   (оглавление, коллекция, книги, автор, о проекте, поддержка).
   Модалка — в книжном стиле: бумага, золото, морские акценты.
   Справа — «Продолжить», «В избранное», инструменты чтения.
   В полноэкранном режиме справа — рекламный блок.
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
aboutLead: '«Альба-Маре» — в переводе с латыни «белое море». Так называется час рассвета над водой: когда ночь уже отпустила берег, а день ещё не наступил. Между этими двумя светами и живёт вся история цикла.',
aboutBody: 'Внутри — «Свет, рождённый морем»: повествование о пути Августа, мальчика с гитарой, который потерял всё, что его формировало, и отправился вдоль северного берега. По дороге — странники и барды, моряки и северные охотники, города и шторма, люди, которых раньше считал врагами, а теперь учится слушать. Это история о музыке, которая сильнее ненависти, и о тишине, в которой слышно самое главное. О том, что дом — это не стены, а те, кто ждёт. И о голосе, который оказывается сильнее любого оружия.',
aboutFree: 'Книги читаются бесплатно, без регистрации, подписок и рекламы. Просто откройте — с телефона, планшета или компьютера. Прочитанные главы оживляют коллекцию: в тексте спрятаны артефакты, персонажи, города и места — некоторые открываются только самым внимательным читателям. Проект написан и собран автором вручную, от текста до последней строчки кода — по одной ноте.',
aboutHelp: 'Если история отозвалась — скажите об этом: напишите автору, поделитесь книгой с тем, кому она может пригодиться, или поддержите проект. Именно так продолжения и рождаются.',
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
.vk-mode #site-header, .vk-mode .floating-controls, .vk-mode .site-footer { display: none !important; }

.vk-mode::-webkit-scrollbar, html::-webkit-scrollbar, body::-webkit-scrollbar,
.book-reading::-webkit-scrollbar, .book-right::-webkit-scrollbar,
.book-reading .chapter-content::-webkit-scrollbar { width: 0; height: 0; display: none; }
html, body, .vk-mode, .book-reading, .book-right { scrollbar-width: none; -ms-overflow-style: none; }
.vk-mode .book-reading { overflow-y: auto; overscroll-behavior: contain; }

.vk-mode {
display: flex; flex-direction: column; height: 100vh; height: 100dvh;
padding-top: 46px; overflow: hidden; box-sizing: border-box;
}
.vk-mode .book-reading { flex: 1 1 auto; min-height: 0; margin: 8px auto 0; overflow-y: auto; }
.vk-mode .book-reading .book-right { padding: 26px 44px 40px; }

/* --- Верхняя панель --- */
.vk-reader-bar {
position: fixed; top: 0; left: 0; right: 0; height: 46px;
display: none; align-items: center; gap: 6px; padding: 0 10px;
background: var(--bg-sand); border-bottom: 1px solid var(--border-color);
z-index: 4400; box-sizing: border-box;
}
.dark-mode .vk-reader-bar { background: #0e2130; border-bottom-color: #2a3f4d; }
.vk-mode .vk-reader-bar { display: flex; }
.vk-mode #progress-container { top: 0; z-index: 4401; }

/* слева — «Меню» */
.vk-bar-menu-btn {
display: flex; align-items: center; gap: 7px;
height: 32px; padding: 0 14px;
border: 1px solid var(--border-color); border-radius: 6px;
background: var(--bg-paper); color: var(--accent-sea);
font-family: 'Cormorant Garamond', serif; font-size: 15px; font-weight: 700;
cursor: pointer; white-space: nowrap; transition: all .2s;
}
.vk-bar-menu-btn:hover { border-color: var(--accent-sea); }
.dark-mode .vk-bar-menu-btn { background: #1a2f3a; border-color: #2a3f4d; color: var(--accent-sand); }
.dark-mode .vk-bar-menu-btn:hover { border-color: var(--accent-sand); }

/* центр — прогресс */
.vk-bar-title {
flex: 1; min-width: 0; text-align: center;
font-family: 'Cormorant Garamond', serif; font-size: 13px; font-weight: 600;
color: var(--text-main); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.dark-mode .vk-bar-title { color: #b8c6d4; }

/* справа — продолжить, избранное, инструменты */
.vk-bar-actions { flex: 0 0 auto; display: flex; gap: 4px; }
.vk-bar-tools { flex: 0 0 auto; display: flex; gap: 4px; }
.vk-bar-actions button, .vk-bar-tools button {
min-width: 32px; height: 32px; padding: 0 4px;
border: 1px solid var(--border-color); border-radius: 6px;
background: var(--bg-paper); color: var(--text-main);
font-size: 14px; cursor: pointer; transition: all .2s;
}
.vk-bar-actions button.vk-continue { color: var(--accent-sea); font-weight: 600; }
.vk-bar-tools button.on { background: var(--accent-sea); border-color: var(--accent-sea); color: #fff; }
.dark-mode .vk-bar-actions button, .dark-mode .vk-bar-tools button { background: #1a2f3a; border-color: #2a3f4d; color: var(--accent-sand); }
.dark-mode .vk-bar-actions button.vk-continue { color: var(--accent-sand); }
.dark-mode .vk-bar-tools button.on { background: var(--accent-sand); border-color: var(--accent-sand); color: #0e2130; }

@media (max-width: 580px) {
.vk-bar-title { font-size: 11px; }
.vk-bar-menu-btn { padding: 0 10px; font-size: 13px; }
.vk-bar-actions button, .vk-bar-tools button { min-width: 28px; padding: 0 3px; font-size: 12px; }
}

/* --- Рекламный блок в полноэкранном режиме (справа) --- */
.vk-fs-ad-rail {
display: none;
position: fixed; top: 46px; right: 0; bottom: 0;
width: 240px; box-sizing: border-box;
padding: 14px 12px;
z-index: 400;
overflow-y: auto; scrollbar-width: none;
}
.vk-fs-ad-rail::-webkit-scrollbar { display: none; }
.vk-fs .vk-fs-ad-rail { display: block; }
.vk-fs .book-reading { margin-right: 250px; }

.vk-ad-card {
background: linear-gradient(160deg, var(--bg-paper) 55%, var(--bg-sand));
border: 1px solid var(--border-color); border-radius: 6px;
box-shadow: inset 0 0 0 1px rgba(194,154,91,.25), 0 8px 20px rgba(0,0,0,.12);
padding: 16px 14px; text-align: center;
}
.vk-ad-card .vk-ad-tag {
font-family: 'Montserrat', sans-serif; font-size: 9px;
letter-spacing: 2px; text-transform: uppercase;
color: var(--text-muted); margin-bottom: 10px;
}
.vk-ad-card .vk-ad-slot {
font-family: 'Cormorant Garamond', serif; font-style: italic;
font-size: 14px; line-height: 1.5; color: var(--text-muted);
min-height: 200px; display: flex; align-items: center; justify-content: center;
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
.vk-fs .book-reading { margin-right: 0; }
}

/* ==========================================================
МОДАЛКА «МЕНЮ» — КНИЖНЫЙ СТИЛЬ, ОКНО ПО ЦЕНТРУ
========================================================== */
.vk-app-overlay {
position: fixed; inset: 0; z-index: 5000;
background: rgba(31, 26, 18, 0.55); backdrop-filter: blur(3px); -webkit-backdrop-filter: blur(3px);
display: flex; align-items: center; justify-content: center; padding: 20px; overflow-y: auto;
}
.vk-app-modal {
position: relative; box-sizing: border-box; overflow: hidden;
margin: auto; /* строго по центру на любом экране */
width: min(560px, calc(100% - 40px)); height: min(88vh, 760px);
background: linear-gradient(160deg, var(--bg-paper) 55%, var(--bg-sand));
border: 1px solid var(--border-color); border-radius: 6px;
box-shadow:
inset 0 0 0 1px rgba(194, 154, 91, .25),
inset 0 0 40px rgba(194, 154, 91, .06),
0 18px 50px rgba(0, 0, 0, .18);
padding: 14px 22px 18px;
overflow-y: auto; overscroll-behavior: contain; scrollbar-width: none;
animation: vk-page-turn .6s cubic-bezier(.3, .7, .3, 1);
color: var(--text-main);
}
.vk-app-modal::-webkit-scrollbar { display: none; }
.dark-mode .vk-app-modal {
background: linear-gradient(160deg, #12222e 55%, #0e2130);
border-color: #2a3f4d;
box-shadow:
inset 0 0 0 1px rgba(194, 154, 91, .18),
inset 0 0 40px rgba(0, 0, 0, .35),
0 18px 50px rgba(0, 0, 0, .45);
color: #e0e0e0;
}
@keyframes vk-page-turn {
0% { transform: rotateY(-85deg); opacity: .25; }
60% { transform: rotateY(6deg); opacity: 1; }
100% { transform: rotateY(0deg); opacity: 1; }
}

.vk-modal-close {
position: absolute; top: 10px; right: 12px; z-index: 6;
width: 38px; height: 38px; border-radius: 50%;
background: var(--accent-red); color: #fff; border: 2px solid rgba(255,255,255,.85);
font-size: 17px; font-weight: 700; line-height: 1; font-family: 'Montserrat', sans-serif;
cursor: pointer; box-shadow: 0 4px 14px rgba(0,0,0,.35); transition: transform .2s, background .2s;
}
.vk-modal-close:hover { transform: scale(1.1); background: #9c3320; }

/* Вкладки меню — липкие сверху, в стиле вкладок сайта */
.vk-app-tabs {
position: sticky; top: 0; z-index: 5;
display: flex; flex-wrap: wrap; gap: 4px; justify-content: center;
padding: 8px 46px 10px; margin: 0 -8px 14px;
background: linear-gradient(180deg, rgba(252,250,245,.97), rgba(252,250,245,.88));
border-bottom: 1px solid var(--border-color);
}
.dark-mode .vk-app-tabs {
background: linear-gradient(180deg, rgba(14,33,48,.97), rgba(14,33,48,.88));
border-bottom-color: #2a3f4d;
}
.vk-app-tab {
padding: 8px 12px; cursor: pointer;
border: none; border-bottom: 2px solid transparent;
background: none;
font-family: 'Cormorant Garamond', serif; font-size: 15px; font-weight: 600;
color: var(--text-muted); white-space: nowrap; transition: all .25s;
}
.vk-app-tab:hover { color: var(--accent-sea); }
.vk-app-tab.active { color: var(--accent-sea); border-bottom-color: var(--accent-sand); }
.dark-mode .vk-app-tab { color: #a0b2c6; }
.dark-mode .vk-app-tab:hover { color: var(--accent-sand); }
.dark-mode .vk-app-tab.active { color: var(--accent-sand); border-bottom-color: var(--accent-sand); }

.vk-modal-caption { font-family: 'Cormorant Garamond', serif; font-style: italic; font-size: 15px; color: var(--text-muted); text-align: center; margin-bottom: 16px; }

.vk-page-title { font-family: 'Cinzel', serif; font-size: 26px; color: var(--accent-sea); text-align: center; margin: 2px 0 4px; }
.dark-mode .vk-page-title { color: var(--accent-sand); }
.vk-page-sub { font-family: 'Cormorant Garamond', serif; font-style: italic; font-size: 15px; color: var(--text-muted); text-align: center; margin-bottom: 16px; }

/* Оглавление */
.vk-toc-search { width: 100%; box-sizing: border-box; padding: 10px 12px; margin-bottom: 14px; border: 1px solid var(--border-color); border-radius: 8px; background: var(--bg-paper); color: var(--text-main); font-family: 'Montserrat', sans-serif; font-size: 14px; }
.vk-toc-search::placeholder { color: var(--text-muted); }
.vk-toc-search:focus { outline: none; border-color: var(--accent-sea); }
.dark-mode .vk-toc-search { background: #12222e; color: #e0e0e0; }
.dark-mode .vk-toc-search:focus { border-color: var(--accent-sand); }
.vk-toc-list { display: grid; grid-template-columns: 1fr 1fr; gap: 8px 14px; }
.vk-toc-item { display: flex; align-items: center; gap: 10px; padding: 9px 12px; border: 1px solid var(--border-color); border-radius: 6px; background: var(--bg-paper); font-family: 'Cormorant Garamond', serif; font-size: 15px; font-weight: 600; color: var(--text-main); text-align: left; cursor: pointer; transition: all .25s; }
.vk-toc-item:hover { border-color: var(--accent-sea); color: var(--accent-sea); }
.vk-toc-item.vk-current { border-color: var(--accent-sand); box-shadow: 0 0 0 1px rgba(212,175,55,.5) inset; }
.vk-toc-item.vk-hidden { display: none; }
.dark-mode .vk-toc-item { background: #12222e; color: #e0e0e0; }
.dark-mode .vk-toc-item:hover { border-color: var(--accent-sand); color: var(--accent-sand); }
.vk-toc-num { font-family: 'Cormorant Garamond', serif; font-size: 17px; color: var(--accent-sand); min-width: 24px; text-align: right; }
.vk-toc-name { flex: 1; min-width: 0; }
.vk-toc-mark { font-size: 14px; flex: 0 0 auto; }
.vk-toc-top { position: sticky; bottom: 0; float: right; width: 44px; height: 44px; border-radius: 50%; border: 2px solid var(--accent-sea); background: var(--bg-paper); color: var(--accent-sea); font-size: 20px; font-weight: 700; cursor: pointer; box-shadow: 0 4px 14px rgba(0,0,0,.2); display: none; margin-top: 10px; }
.vk-toc-top.show { display: block; }
.dark-mode .vk-toc-top { background: #12222e; border-color: var(--accent-sand); color: var(--accent-sand); }

/* Коллекция — стили сайта применяются как есть, только позиции */
.vk-app-modal .cards-grid { gap: 12px; }
.vk-app-modal .collection-tabs { margin-bottom: 24px; }
.vk-note { font-family: 'Montserrat', sans-serif; font-size: 13.5px; line-height: 1.6; color: var(--text-muted); }

/* Книги — те же крышки, что на сайте */
.vk-app-modal .books-list { max-width: none; margin: 0 auto 20px; }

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

/* О проекте */
.vk-about p { font-family: 'Cormorant Garamond', serif; font-size: 16px; line-height: 1.7; color: var(--text-main); margin: 0 0 12px; }
.vk-about-lead { font-style: italic; font-size: 18px; color: var(--accent-sea); }
.dark-mode .vk-about-lead { color: var(--accent-sand); }
.vk-about details { margin-bottom: 12px; }
.vk-about summary { font-family: 'Cormorant Garamond', serif; font-style: italic; font-size: 17px; color: var(--accent-sand); cursor: pointer; padding: 6px 0; }

/* Toast & Spinner */
.vk-toast { position: fixed; bottom: 30px; left: 50%; transform: translateX(-50%); background: var(--bg-paper); border: 2px solid var(--accent-sea); padding: 12px 20px; border-radius: 8px; z-index: 6000; font-family: 'Montserrat', sans-serif; font-size: 14px; color: var(--text-main); box-shadow: 0 6px 24px rgba(0,0,0,.3); animation: fadeIn .25s ease; }
.dark-mode .vk-toast { background: #112233; border-color: var(--accent-sand); color: #b8c6d4; }
@keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }

.vk-loading { position: fixed; inset: 0; z-index: 5500; display: flex; align-items: center; justify-content: center; background: rgba(11, 26, 38, 0.25); pointer-events: none; opacity: 0; transition: opacity .15s; }
.vk-loading.show { opacity: 1; }
.vk-loading::after { content: ''; width: 38px; height: 38px; border: 3px solid rgba(255,255,255,.35); border-top-color: #fff; border-radius: 50%; animation: vk-spin .8s linear infinite; }
@keyframes vk-spin { to { transform: rotate(360deg); } }

@media (max-width: 640px) {
.vk-app-modal { padding: 12px 14px 14px; height: calc(100dvh - 32px); }
.vk-app-tabs {
padding: 6px 42px 8px;
gap: 2px;
flex-wrap: nowrap;
justify-content: flex-start;
overflow-x: auto;
scrollbar-width: none;
}
.vk-app-tabs::-webkit-scrollbar { display: none; }
.vk-app-tab { font-size: 14px; padding: 7px 9px; flex: 0 0 auto; }
.vk-toc-list { grid-template-columns: 1fr; }
.vk-app-modal .cards-grid { grid-template-columns: repeat(auto-fill, minmax(110px, 1fr)); gap: 10px; }
.vk-app-modal .card-image { min-height: 120px; }
}

/* Fullscreen */
.vk-fs .vk-app-overlay { padding: 75px; }
.vk-fs .vk-app-modal { width: 100%; max-width: none; height: calc(100dvh - 150px); max-height: none; padding: 24px 48px 28px; }
.vk-fs .vk-app-tab { font-size: 18px; padding: 10px 20px; }
.vk-fs .vk-page-title { font-size: 36px; margin-bottom: 8px; }
.vk-fs .vk-page-sub { font-size: 19px; margin-bottom: 24px; }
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
.vk-fs .vk-app-modal .books-list { max-width: none; }
.vk-fs .vk-about { max-width: 900px; margin: 0 auto; }
.vk-fs .vk-about p { font-size: 21px; line-height: 1.75; margin-bottom: 18px; }
.vk-fs .vk-about-lead { font-size: 24px; }
.vk-fs .vk-note { font-size: 16px; }
.vk-fs .vk-modal-caption { font-size: 19px; margin-bottom: 22px; }
.vk-fs .vk-modal-close { top: 18px; right: 18px; }
@media (max-width: 640px) {
.vk-fs .vk-app-overlay { padding: 20px; }
.vk-fs .vk-app-modal { height: calc(100dvh - 40px); padding: 16px 16px 16px; }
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
}
function toggleTheme() { applyTheme(!isDark()); }
updateThemeColor();

/* ========================================================
ВЕРХНЯЯ ПАНЕЛЬ
Слева — «Меню». Справа — «Продолжить», «В избранное»,
инструменты чтения.
======================================================== */
var bar = document.createElement('div');
bar.className = 'vk-reader-bar';
bar.innerHTML =
'<button type="button" class="vk-bar-menu-btn" data-vkact="menu" title="Меню — оглавление, коллекция, книги и сведения о проекте">☰ Меню</button>' +
'<span class="vk-bar-title">Альба-Маре</span>' +
'<span class="vk-bar-actions">' +
'<button type="button" data-vkact="continue" id="vk-continue-btn" title="Читать с начала">▶</button>' +
'<button type="button" data-vkact="fav" title="Добавить в избранное">☆</button>' +
'</span>' +
'<span class="vk-bar-tools">' +
'<button type="button" data-vkact="fontminus">A−</button>' +
'<button type="button" data-vkact="fontplus">A+</button>' +
'<button type="button" data-vkact="bold" id="vk-bold-btn">B</button>' +
'<button type="button" data-vkact="theme" id="vk-theme-btn" title="День/ночь">🌙</button>' +
'<button type="button" data-vkact="fullscreen" id="vk-fs-btn" title="Полный экран">⛶</button>' +
'</span>';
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
    var done = read ? read.size : 0;
    var pct = total > 0 ? Math.round(done / total * 100) : 0;

    var t = '';
    if (total > 0) t = 'Глава ' + cur + '/' + total + ' (' + pct + '%)';
    else t = 'Альба-Маре';

    bar.querySelector('.vk-bar-title').textContent = t;

    var cont = document.getElementById('vk-continue-btn');
    if (cont) {
        var cp = getCheckpoint();
        cont.title = cp >= 0 ? ('Продолжить: глава ' + (cp + 1)) : 'Читать с начала';
    }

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
var observer = new MutationObserver(function () {
    updateBarTitle();
    if (readerScroller) { readerScroller.scrollTop = 0; restoreScroll(); }
});
if (readerEl) observer.observe(readerEl, { childList: true, subtree: true, characterData: true });
window.addEventListener('pagehide', function () { if (observer) observer.disconnect(); });

/* ========================================================
FULLSCREEN, TOAST, LOADING
======================================================== */
var fsTimer = null;
function applyFsClass(on) {
    document.body.classList.toggle('vk-fs', on);
    var fsBtn = document.getElementById('vk-fs-btn');
    if (fsBtn) fsBtn.textContent = on ? '⤢' : '⛶';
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
    if (act === 'continue') { openContinue(); return; }
    if (act === 'fav') {
        if (hasBridge()) { vkBridge.send('VKWebAppAddToFavorites'); toast(VK_TEXT.fromFavToast); }
        else toast(VK_TEXT.noBridgeToast);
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
Esc в модалке обрабатывает собственный escHandler,
здесь — только прокрутка стрелками и пробелом.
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
function openChapter(index, el) {
    closeAppModal(); showLoading();
    setTimeout(function () {
        var ok = safe(function () { currentChapter = index; renderChapter(); return true; });
        if (!ok && el) el.click();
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
function openContinue() {
    var ch = getCheckpoint(); if (ch < 0) ch = 0; openChapter(ch);
}

/* ========================================================
КОНТАКТ ПОВЕРХ МЕНЮ
Открывает контакт-модалку из footer.js, на время прячет
меню под неё и возвращает обратно после закрытия контакта.
======================================================== */
function visibleOverlays(exceptEl) {
    return Array.prototype.filter.call(document.querySelectorAll('[class*="overlay"], [class*="modal"]'), function (el) {
        if (exceptEl && el === exceptEl) return false;
        return !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length);
    });
}
function openContactUnderMenu() {
    if (!modal) return;
    var ours = modal;
    ours.style.zIndex = 4450;
    var before = visibleOverlays(ours);
    if (window.openContactModal) safe(function () { window.openContactModal(); });
    else toast(VK_TEXT.noBridgeToast);
    var t = setInterval(function () {
        var now = visibleOverlays(ours);
        var contactStillOpen = now.some(function (el) { return before.indexOf(el) === -1; });
        if (!contactStillOpen) { clearInterval(t); if (ours.isConnected) ours.style.zIndex = ''; }
    }, 250);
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

var MENU_TABS = [
{ page: 'toc',        label: 'Оглавление' },
{ page: 'collection', label: 'Коллекция'  },
{ page: 'books',      label: 'Книги'      },
{ page: 'contact',    label: 'Автор'      },
{ page: 'about',      label: 'О проекте'  },
{ page: 'support',    label: 'Поддержать' }
];

function buildToc() {
    return cached('toc', function () {
        var chapters = getChapters();
        var cur = currentChapterIndex();
        var read = safe(function () { return readChapters; });
        var checkpoint = getCheckpoint();
        var rows = chapters.map(function (ch, i) {
            var isRead = read ? read.has(i) : false;
            var isCheckpoint = checkpoint === i;
            var clean = (ch.title || ('Глава ' + (i + 1))).replace(/^(Глава|Chapter)\s*\d+\.?\s*/i, '');
            var cls = 'vk-toc-item' + (i === cur ? ' vk-current' : '');
            var marks = (isCheckpoint ? '<span class="vk-toc-mark">⭐</span>' : '') + (isRead ? '<span class="vk-toc-mark">✔️</span>' : '');
            return '<button type="button" class="' + cls + '" data-ch="' + i + '" data-search="' + esc(clean.toLowerCase()) + '">' +
                '<span class="vk-toc-num">' + (i + 1) + '.</span><span class="vk-toc-name">' + esc(clean) + '</span>' + marks + '</button>';
        }).join('');
        return '<h3 class="vk-page-title">Оглавление</h3><div class="vk-page-sub">Выберите главу для чтения</div>' +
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
    return '<div class="card-item ' + (isOpen ? 'unlocked' : 'locked') + '"><div class="card-frame">' +
        '<div class="card-image"' + imgStyle + '></div><div class="card-caption">' +
        '<div class="card-name">' + esc(isOpen ? name : '???') + '</div>' +
        '<span class="card-role">' + esc(isOpen ? (role || '') : 'Неизвестно') + '</span>' +
        '<div class="card-quote">' + esc(isOpen ? (desc || '') : cfg.emptyRu) + '</div>' +
        '</div></div></div>';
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

function pageAbout() {
    return cached('about', function () {
        return '<h3 class="vk-page-title">О проекте</h3><div class="vk-page-sub">' + VK_TEXT.caption + '</div><div class="vk-about">' +
            '<p class="vk-about-lead">' + VK_TEXT.aboutLead + '</p>' +
            '<details><summary>Сюжет</summary><p>' + VK_TEXT.aboutBody + '</p></details>' +
            '<details><summary>Бесплатно и коллекция</summary><p>' + VK_TEXT.aboutFree + '</p></details>' +
            '<details><summary>Как помочь</summary><p>' + VK_TEXT.aboutHelp + '</p></details>' +
            '</div>';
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
МОДАЛКА «МЕНЮ»
Вкладки сверху, страницы переключаются без закрытия.
Окно отцентрировано flex-ом с margin:auto.
======================================================== */
var escHandler = null;
var currentPage = 'toc';

function tabsHtml(active) {
    return '<div class="vk-app-tabs">' +
        MENU_TABS.map(function (t) {
            return '<button type="button" class="vk-app-tab' + (t.page === active ? ' active' : '') + '" data-vkpage="' + t.page + '">' + t.label + '</button>';
        }).join('') +
        '</div>';
}

function renderPage(name) {
    if (!modal) return;
    currentPage = name;
    var body = modal.querySelector('.vk-app-body');
    var tabs = modal.querySelector('.vk-app-tabs');
    if (tabs) tabs.querySelectorAll('.vk-app-tab').forEach(function (t) {
        t.classList.toggle('active', t.dataset.vkpage === name);
    });

    if (name === 'contact') { openContactUnderMenu(); return; }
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
            top.addEventListener('click', function () { modal.querySelector('.vk-app-modal').scrollTo({ top: 0, behavior: 'smooth' }); });
            modal.querySelector('.vk-app-modal').addEventListener('scroll', function () { top.classList.toggle('show', this.scrollTop > 300); }, { passive: true });
        }
    }
    modal.querySelector('.vk-app-modal').scrollTop = 0;
}

function openAppModal(page) {
    if (modal) { renderPage(page); return; }
    modal = document.createElement('div');
    modal.className = 'vk-app-overlay';
    modal.innerHTML = '<div class="vk-app-modal">' +
        '<button class="vk-modal-close" type="button" title="Закрыть">✕</button>' +
        tabsHtml(page || 'toc') +
        '<div class="vk-app-body"></div></div>';
    document.body.appendChild(modal);
    document.body.style.overflow = 'hidden';

    renderPage(page || 'toc');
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
            var idx = parseInt(ch.dataset.ch, 10);
            var list = safe(function () { return bookChapters; });
            var el = document.querySelectorAll('#toc-list .toc-item')[idx];
            openChapter(idx, (!list || !list.length) ? el : null);
            return;
        }

        var bk = e.target.closest('[data-book]');
        if (bk) { openBook(parseInt(bk.dataset.book, 10)); return; }

        if (e.target === modal || e.target.closest('.vk-modal-close')) closeAppModal();
    });

    if (escHandler) document.removeEventListener('keydown', escHandler);
    escHandler = function (ev) { if (ev.key === 'Escape') closeAppModal(); };
    document.addEventListener('keydown', escHandler);
}

function closeAppModal() {
    if (!modal) return;
    modal.remove();
    modal = null;
    currentPage = 'toc';
    document.body.style.overflow = '';
    if (escHandler) { document.removeEventListener('keydown', escHandler); escHandler = null; }
    setTimeout(restoreScroll, 30);
}

/* ========================================================
ОНБОРДИНГ
======================================================== */
if (!lsGet('alba-mare-vk-onboarded')) {
    setTimeout(function () { toast(VK_TEXT.onboarding); }, 1200);
    lsSet('alba-mare-vk-onboarded', '1');
}

})();
