/* ==========================================================
   Альба-Маре — интерфейс мини-приложения ВК (vk-app.js)
   Версия 6.13 — исправлена мобильная адаптация панели,
   глав и книг (сдвиг под ВК-бар, 2 в ряд).
   ========================================================== */

(function () {
'use strict';

if (location.search.indexOf('vk_app_id=') === -1) return;

/* ==========================================================
   ЖДЁМ ГОТОВНОСТИ ЧИТАЛКИ
   ========================================================== */
function whenReaderReady(cb) {
    if (document.getElementById('reader-text') && window.readerReady) return cb();
    var fired = false;
    function fire() { if (fired) return; fired = true; cb(); }

    function waitForReaderText() {
        if (document.getElementById('reader-text')) return onReaderText();
        var mo = new MutationObserver(function () {
            if (document.getElementById('reader-text')) {
                mo.disconnect();
                onReaderText();
            }
        });
        mo.observe(document.documentElement, { childList: true, subtree: true });
        setTimeout(function () { mo.disconnect(); onReaderText(); }, 5000);
    }

    function onReaderText() {
        if (window.readerReady) return fire();
        document.addEventListener('reader:ready', function once() {
            document.removeEventListener('reader:ready', once);
            fire();
        });
        var tries = 0;
        var t = setInterval(function () {
            if (window.readerReady || ++tries > 25) {
                clearInterval(t);
                fire();
            }
        }, 200);
    }

    waitForReaderText();
}

whenReaderReady(boot);

function boot() {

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
======================================================== */
var style = document.createElement('style');
style.textContent = `
.vk-mode #site-header, .vk-mode .floating-controls, .vk-mode .site-footer { display: none !important; }
.vk-mode #book-overlay { display: none !important; }
.vk-mode #resume-modal { display: none !important; }
.vk-mode .chapter-banner, .vk-mode .chapter-splash-overlay { display: none !important; }

.vk-mode::-webkit-scrollbar, html::-webkit-scrollbar, body::-webkit-scrollbar,
.book-reading::-webkit-scrollbar, .book-right::-webkit-scrollbar,
.book-reading .chapter-content::-webkit-scrollbar { width: 0; height: 0; display: none; }
html, body, .vk-mode, .book-reading, .book-right { scrollbar-width: none; -ms-overflow-style: none; }
.vk-mode .book-reading { overflow-y: auto; overscroll-behavior: contain; }

.vk-mode {
display: flex; flex-direction: column; height: 100vh; height: 100dvh;
padding-top: 88px; overflow: hidden; box-sizing: border-box;
}
.vk-mode .book-reading { flex: 1 1 auto; min-height: 0; margin: auto; overflow-y: auto; }
.vk-mode .book-reading .book-right { padding: 26px 44px 40px; }

/* ==========================================================
ВЕРХНЯЯ ПАНЕЛЬ — СТИЛЬ «ШТУРВАЛ»
========================================================== */
.vk-reader-bar {
position: fixed; top: 0; left: 0; right: 0; height: 88px;
display: none; align-items: center; justify-content: center;
padding: 12px 16px; box-sizing: border-box;
z-index: 4400;
}
.vk-mode .vk-reader-bar { display: flex; }
.vk-mode #progress-container { display: none; }

.vk-bar-pill {
display: flex; align-items: center; gap: 16px;
max-width: min(1040px, 100%); width: 100%; justify-content: center;
padding: 12px 24px;
background: var(--bg-paper);
border: 1px solid var(--border-color); border-radius: 16px;
box-shadow: 0 6px 18px rgba(0,0,0,.14);
box-sizing: border-box;
}
.dark-mode .vk-bar-pill { background: #1a2f3a; border-color: #2a3f4d; box-shadow: 0 6px 18px rgba(0,0,0,.4); }

.vk-bar-fav {
width: 52px; height: 48px; flex: 0 0 auto;
border: 1px dashed var(--border-color); border-radius: 10px;
background: transparent; color: var(--accent-red);
font-size: 22px; line-height: 1; cursor: pointer; transition: all .2s;
}
.vk-bar-fav:hover { border-color: var(--accent-red); border-style: solid; transform: scale(1.06); }
.dark-mode .vk-bar-fav { color: var(--accent-red); }

.vk-bar-menu-btn {
height: 48px; padding: 0 22px; flex: 0 0 auto;
border: 1px solid var(--border-color); border-radius: 10px;
background: transparent; color: var(--accent-sea);
font-family: 'Cormorant Garamond', serif; font-size: 22px; font-weight: 700;
cursor: pointer; white-space: nowrap; transition: all .2s;
}
.vk-bar-menu-btn:hover { background: rgba(42,110,124,.08); border-color: var(--accent-sea); }
.dark-mode .vk-bar-menu-btn { color: var(--accent-sand); border-color: #2a3f4d; }
.dark-mode .vk-bar-menu-btn:hover { background: rgba(212,175,55,.1); border-color: var(--accent-sand); }

.vk-bar-progress {
flex: 0 1 300px; min-width: 180px;
text-align: center; cursor: default; user-select: none;
}
.vk-bar-progress .vk-bar-label {
font-family: 'Cormorant Garamond', serif; font-size: 19px; font-weight: 600;
color: var(--text-main); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.vk-bar-progress .vk-bar-track {
display: block; height: 5px; margin-top: 6px; border-radius: 3px;
background: rgba(203,165,110,.35); overflow: hidden;
}
.vk-bar-progress .vk-bar-fill {
display: block; height: 100%; width: 0; border-radius: 3px;
background: linear-gradient(90deg, var(--accent-sea), var(--support-gold));
transition: width .4s ease;
}
.dark-mode .vk-bar-progress .vk-bar-label { color: #b8c6d4; }
.dark-mode .vk-bar-progress .vk-bar-track { background: rgba(212,175,55,.2); }

.vk-bar-tools { flex: 0 0 auto; display: flex; gap: 5px; }
.vk-bar-tools button {
min-width: 46px; height: 48px; padding: 0 6px;
border: none; border-radius: 10px; background: transparent;
color: var(--text-muted); font-size: 19px; cursor: pointer; transition: all .2s;
}
.vk-bar-tools button:hover { color: var(--accent-sea); background: rgba(42,110,124,.08); }
.vk-bar-tools button.on { background: var(--support-gold); color: #fff; }
.dark-mode .vk-bar-tools button { color: #8aa0b5; }
.dark-mode .vk-bar-tools button:hover { color: var(--accent-sand); background: rgba(212,175,55,.1); }
.dark-mode .vk-bar-tools button.on { background: var(--support-gold); color: #0e2130; }

/* ==========================================================
МОБИЛЬНАЯ ПАНЕЛЬ (max-width: 580px)
На телефоне ВК-бар (крестик, ...) занимает ~48px сверху.
Сдвигаем панель вниз, чтобы не перекрывала.
========================================================== */
@media (max-width: 580px) {
.vk-reader-bar {
    top: calc(env(safe-area-inset-top, 0px) + 48px);
    height: 60px;
    padding: 4px 6px;
}
.vk-mode {
    padding-top: calc(env(safe-area-inset-top, 0px) + 48px + 60px);
}
.vk-bar-pill { padding: 4px 8px; gap: 4px; border-radius: 10px; }
.vk-bar-fav { width: 34px; height: 32px; font-size: 14px; border-radius: 8px; }
.vk-bar-menu-btn { height: 32px; padding: 0 8px; font-size: 13px; border-radius: 8px; }
.vk-bar-progress { min-width: 0; flex: 1 1 auto; }
.vk-bar-progress .vk-bar-label { font-size: 12px; }
.vk-bar-progress .vk-bar-track { height: 3px; margin-top: 2px; }
.vk-bar-tools { gap: 2px; }
/* A−/A+/B на телефоне скрыты — они есть в меню «Настройки» (TODO) */
.vk-bar-tools button[data-vkact="fontminus"],
.vk-bar-tools button[data-vkact="fontplus"],
.vk-bar-tools button[data-vkact="bold"] { display: none; }
.vk-bar-tools button { min-width: 32px; height: 32px; font-size: 14px; padding: 0 4px; border-radius: 8px; }
}

/* ==========================================================
МЕНЮ — КНИЖНЫЙ ОВЕРЛЕЙ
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

.vk-app-overlay .book-overlay-right {
scrollbar-width: none; -ms-overflow-style: none;
flex: 1 1 auto; min-width: 0;
}

.vk-app-tabsbar {
display: flex; gap: 10px; justify-content: center;
position: relative; z-index: 3;
max-width: calc(100vw - 32px);
overflow-x: auto; scrollbar-width: none;
transform: translateX(calc(min(1240px, 96vw) * .15 + 7px));
}
.vk-app-tabsbar::-webkit-scrollbar { display: none; }
.vk-app-tabsbar .book-tab { flex: 0 0 auto; }

.vk-page-title { font-family: 'Cinzel', serif; font-size: 26px; color: var(--accent-sea); text-align: center; margin: 2px 0 4px; }
.dark-mode .vk-page-title { color: var(--accent-sand); }
.vk-page-sub { font-family: 'Cormorant Garamond', serif; font-style: italic; font-size: 15px; color: var(--text-muted); text-align: center; margin-bottom: 14px; }

/* ==========================================================
   ФОН МЕНЮ — ЯВНЫЙ, НЕ ПРОЗРАЧНЫЙ
   ========================================================== */
.vk-app-overlay .book-overlay-book {
border: 1px solid var(--border-color);
border-radius: 14px;
box-shadow: 0 24px 60px rgba(10, 30, 40, .35);
background: var(--bg-paper, #fcfaf5);
}
.dark-mode .vk-app-overlay .book-overlay-book {
border-color: #2a3f4d;
box-shadow: 0 24px 60px rgba(0, 0, 0, .5);
background: #1a2f3a;
}

.vk-app-overlay .book-overlay-right {
background: var(--bg-paper, #fcfaf5);
}
.dark-mode .vk-app-overlay .book-overlay-right {
background: #1a2f3a;
}

.vk-app-overlay .book-left {
background: linear-gradient(160deg, #14324a, #0e2130);
color: #e8dcc0;
}

/* ==========================================================
ОГЛАВЛЕНИЕ — ПЛИТКИ ЗМЕЙКОЙ (фиксированная ширина)
========================================================== */
.vk-ch-board { display: flex; flex-direction: column; gap: 12px; width: 100%; align-items: center; }
.vk-ch-row { display: flex; gap: 10px; justify-content: center; width: 100%; }
.vk-ch-row.rev { flex-direction: row-reverse; }

.vk-ch-cell {
width: 124px; height: 104px; flex: 0 0 auto;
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

.book-overlay-right .vk-app-body .cards-grid {
grid-template-columns: repeat(4, 1fr);
gap: 20px 14px;
}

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

.vk-toast { position: fixed; bottom: 30px; left: 50%; transform: translateX(-50%); background: var(--bg-paper); border: 2px solid var(--accent-sea); padding: 12px 20px; border-radius: 8px; z-index: 6000; font-family: 'Montserrat', sans-serif; font-size: 14px; color: var(--text-main); box-shadow: 0 6px 24px rgba(0,0,0,.3); animation: fadeIn .25s ease; }
.dark-mode .vk-toast { background: #112233; border-color: var(--accent-sand); color: #b8c6d4; }
@keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }

.vk-loading { position: fixed; inset: 0; z-index: 5500; display: flex; align-items: center; justify-content: center; background: rgba(11, 26, 38, 0.25); pointer-events: none; opacity: 0; transition: opacity .15s; }
.vk-loading.show { opacity: 1; }
.vk-loading::after { content: ''; width: 38px; height: 38px; border: 3px solid rgba(255,255,255,.35); border-top-color: #fff; border-radius: 50%; animation: vk-spin .8s linear infinite; }
@keyframes vk-spin { to { transform: rotate(360deg); } }

/* ==========================================================
МОБИЛЬНАЯ ВЁРСТКА МЕНЮ (max-width: 760px)
========================================================== */
@media (max-width: 760px) {
.vk-app-inner { padding: 8px; }

.vk-app-tabsbar {
    transform: none;
    gap: 6px;
    max-width: calc(100vw - 16px);
    flex-wrap: nowrap;
    justify-content: flex-start;
    padding: 0 4px;
}
.vk-app-tabsbar .book-tab { font-size: 12px; padding: 7px 12px 9px; margin-top: 8px; }
.vk-app-tabsbar .book-tab.active { margin-top: 0; padding-top: 10px; }

.book-overlay-book {
    height: calc(100dvh - 48px - 60px - 60px);
    min-height: 0;
    max-height: calc(100dvh - 48px - 60px - 60px);
}
.vk-app-overlay .book-overlay-book { width: auto !important; border-radius: 10px; }

.book-left { padding: 12px 8px; }
.left-series { font-size: 8px; letter-spacing: 1.5px; }
.left-title { font-size: 16px; }
.left-subtitle { font-size: 11px; }
.left-booknum { font-size: 11px; }
.left-ornament { font-size: 14px; margin-top: 6px; }
.book-left-august { max-height: 16vh; max-width: 50%; width: auto; margin: 6px auto 0; }

.book-overlay-right { padding: 14px 12px 24px; }

.vk-page-title { font-size: 20px; }
.vk-page-sub { font-size: 13px; margin-bottom: 12px; }

/* --- ГЛАВЫ: 2 в ряд, компактные --- */
.vk-ch-cell { width: 100px; height: 88px; padding: 6px 4px; gap: 5px; border-radius: 8px; }
.vk-ch-num { width: 26px; height: 26px; font-size: 12px; border-width: 1.5px; }
.vk-ch-name { font-size: 10px; line-height: 1.25; -webkit-line-clamp: 3; }
.vk-ch-flag { font-size: 8px; }
.vk-ch-board { gap: 8px; }
.vk-ch-row { gap: 6px; }

/* --- КНИГИ: 2 в ряд (grid) --- */
.vk-app-body .books-list {
    display: grid !important;
    grid-template-columns: repeat(2, 1fr) !important;
    gap: 12px 8px !important;
    flex-direction: unset !important;
    flex-wrap: unset !important;
    margin: 0 auto 20px !important;
}
.vk-app-body .book-cover-card {
    width: 100% !important;
    max-width: 100% !important;
    height: 170px !important;
    padding: 10px 8px !important;
}
.vk-app-body .book-cover-card.open .bc-num { font-size: 24px; }
.vk-app-body .book-cover-card.open .bc-title { font-size: 12px; }
.vk-app-body .book-cover-card.open .bc-orn { font-size: 9px; letter-spacing: 3px; text-indent: 3px; }
.vk-app-body .book-cover-card.locked .bc-title { font-size: 11px; }
.vk-app-body .book-cover-card.locked .bc-mark { font-size: 18px; }
.vk-app-body .book-cover-card.locked .bc-brand { font-size: 7px; bottom: 8px; letter-spacing: 1.5px; }

/* --- КОЛЛЕКЦИЯ: 2 в ряд (как было) --- */
.book-overlay-right .vk-app-body .cards-grid { grid-template-columns: repeat(2, 1fr); gap: 12px 8px; }
.card-name { font-size: 12px; }
.card-quote { font-size: 10px; }

.vk-support-btn { padding: 10px 24px; font-size: 13px; }
.vk-note { font-size: 12px; }

.book-close { top: 4px; right: 4px; width: 32px; height: 32px; font-size: 15px; }
}

/* ==========================================================
ОЧЕНЬ УЗКИЕ ЭКРАНЫ (max-width: 380px)
========================================================== */
@media (max-width: 380px) {
.vk-reader-bar { top: calc(env(safe-area-inset-top, 0px) + 48px); height: 56px; padding: 4px 6px; }
.vk-mode { padding-top: calc(env(safe-area-inset-top, 0px) + 48px + 56px); }
.vk-bar-pill { padding: 4px 6px; gap: 3px; }
.vk-bar-fav { width: 30px; height: 28px; font-size: 13px; }
.vk-bar-menu-btn { height: 28px; padding: 0 6px; font-size: 12px; }
.vk-bar-tools button { min-width: 28px; height: 28px; font-size: 12px; }

.vk-app-overlay .book-overlay-book { height: calc(100dvh - 48px - 56px - 56px); max-height: calc(100dvh - 48px - 56px - 56px); }
.vk-app-tabsbar .book-tab { font-size: 11px; padding: 6px 10px 8px; }
.vk-page-title { font-size: 18px; }
.vk-page-sub { font-size: 12px; margin-bottom: 10px; }

.vk-ch-cell { width: 84px; height: 80px; padding: 4px 3px; gap: 4px; }
.vk-ch-num { width: 22px; height: 22px; font-size: 11px; }
.vk-ch-name { font-size: 9px; -webkit-line-clamp: 2; }
.book-overlay-right .vk-app-body .cards-grid { grid-template-columns: repeat(2, 1fr); gap: 10px 6px; }
.card-name { font-size: 11px; }
.card-quote { font-size: 9px; }
}

/* ==========================================================
ПОЛНОЭКРАННЫЙ РЕЖИМ
========================================================== */
.vk-fs .book-overlay-book { height: calc(100dvh - 100px); }
.vk-fs .book-overlay-right .vk-app-body .cards-grid { gap: 24px 18px; }
.vk-fs .vk-page-title { font-size: 30px; }
.vk-fs .vk-page-sub { font-size: 17px; margin-bottom: 20px; }
.vk-fs .vk-ch-cell { height: 110px; }
.vk-fs .vk-ch-num { width: 34px; height: 34px; font-size: 17px; }
.vk-fs .vk-ch-name { font-size: 13px; }
.vk-fs .vk-note { font-size: 15px; }
.vk-fs .vk-app-tabsbar .book-tab { font-size: 14px; padding: 10px 24px 12px; margin-top: 12px; }
.vk-fs .vk-app-tabsbar .book-tab.active { margin-top: 0; padding-top: 14px; }

@media (max-width: 760px) {
.vk-fs .vk-app-overlay { padding: 12px; }
.vk-fs .book-overlay-book { height: calc(100dvh - 20px); }
.vk-fs .vk-page-title { font-size: 22px; }
.vk-fs .vk-page-sub { font-size: 14px; margin-bottom: 14px; }
.vk-fs .vk-ch-cell { width: 100px; height: 96px; }
.vk-fs .vk-ch-num { width: 28px; height: 28px; font-size: 13px; }
.vk-fs .vk-ch-name { font-size: 11px; }
.vk-fs .vk-app-tabsbar .book-tab { font-size: 12px; padding: 8px 16px 10px; }
}

@media (max-width: 380px) {
.vk-fs .book-overlay-book { height: calc(100dvh - 12px); }
.vk-fs .vk-page-title { font-size: 20px; }
.vk-fs .vk-ch-cell { width: 84px; height: 84px; }
}
`;
document.head.appendChild(style);

/* ========================================================
ДАННЫЕ ЧИТАЛКИ
======================================================== */
function getChapters() {
    var list = safe(function () { return window.bookChapters; });
    if (Array.isArray(list) && list.length) return list;
    var out = [];
    var toc = document.getElementById('toc-list');
    if (toc) {
        toc.querySelectorAll('.toc-item').forEach(function (el, i) {
            var title = el.querySelector('.toc-title');
            out.push({ title: title ? title.textContent.trim() : ('Глава ' + (i + 1)), el: el });
        });
        if (out.length) return out;
        toc.querySelectorAll('.vk-ch-cell').forEach(function (el, i) {
            var numEl = el.querySelector('.vk-ch-num');
            var nameEl = el.querySelector('.vk-ch-name');
            out.push({
                title: nameEl ? (numEl ? numEl.textContent + '. ' : '') + nameEl.textContent.trim() : ('Глава ' + (i + 1)),
                el: el
            });
        });
    }
    return out;
}

function getCheckpoint() {
    return safe(function () {
        var BOOKS = window.BOOKS;
        var cb = window.currentBook || 1;
        if (!BOOKS || !BOOKS[cb]) return -1;
        var s = localStorage.getItem(BOOKS[cb].progressKey);
        return (s !== null && parseInt(s) > 0) ? parseInt(s) : -1;
    });
}

var COLL = [
{ key: 'artifacts', title: 'Артефакты', roleRu: 'Артефакт', emptyRu: 'Продолжайте читать, чтобы найти этот артефакт.', data: function () { return safe(function () { return window.artifactsData; }); }, set: function () { return safe(function () { return window.foundArtifacts; }); } },
{ key: 'characters', title: 'Персонажи', roleRu: '', emptyRu: 'Продолжайте читать, чтобы встретить этого персонажа.', data: function () { return safe(function () { return window.charactersData; }); }, set: function () { return safe(function () { return window.unlockedCharacters; }); } },
{ key: 'cities', title: 'Города', roleRu: '', emptyRu: 'Продолжайте читать, чтобы открыть этот город.', data: function () { return safe(function () { return window.citiesData; }); }, set: function () { return safe(function () { return window.unlockedCities; }); } },
{ key: 'places', title: 'Места', roleRu: '', emptyRu: 'Продолжайте читать, чтобы открыть это место.', data: function () { return safe(function () { return window.placesData; }); }, set: function () { return safe(function () { return window.unlockedPlaces; }); } }
];

function collectionConfig() {
    var out = [];
    COLL.forEach(function (c) {
        var data = c.data();
        if (data && Object.keys(data).length) out.push({ key: c.key, title: c.title, data: data, set: c.set(), roleRu: c.roleRu, emptyRu: c.emptyRu });
    });
    return out;
}

function currentChapterIndex() {
    var fn = safe(function () { return window.getCurrentChapter; });
    if (typeof fn === 'function') {
        var v = safe(fn);
        if (typeof v === 'number') return v;
    }
    var idx = safe(function () { return window.currentChapter; });
    if (typeof idx === 'number') return idx;
    var active = document.querySelector('#toc-list .vk-ch-cell.current, #toc-list .toc-item.active');
    if (active) {
        var all = Array.prototype.slice.call(document.querySelectorAll('#toc-list .vk-ch-cell, #toc-list .toc-item'));
        return all.indexOf(active);
    }
    return 0;
}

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
    if (modal) syncBookWithReader();
}
function toggleTheme() { applyTheme(!isDark()); }
updateThemeColor();

/* ========================================================
ЛЕНИВЫЙ ДОСТУП К .book-reading
======================================================== */
function getReaderScroller() {
    return document.querySelector('.book-reading') || document.documentElement;
}

/* ========================================================
ВЕРХНЯЯ ПАНЕЛЬ «ШТУРВАЛ»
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

function updateBarTitle() {
    var chapters = getChapters();
    var total = chapters.length;
    var cur = currentChapterIndex() + 1;
    var read = safe(function () { return window.readChapters; });
    var done = 0;
    if (read) {
        if (typeof read.size === 'number') done = read.size;
        else if (typeof read.length === 'number') done = read.length;
    }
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
    if (boldBtn && reader) {
        var fw = reader.style.fontWeight;
        boldBtn.classList.toggle('on', fw === '700' || fw === 'bold');
    }
}
updateBarTitle();
document.addEventListener('reader:ready', function () { updateBarTitle(); });

/* ========================================================
СКРОЛЛ
======================================================== */
function scrollKey(book, ch) { return 'alba-mare-pos-' + (book || 1) + '-' + (ch || 0); }
function saveScroll() {
    var sc = getReaderScroller();
    if (!sc || sc === document.documentElement) return;
    lsSet(scrollKey(safe(function () { return window.currentBook; }) || 1, currentChapterIndex()), sc.scrollTop);
}
function restoreScroll() {
    var sc = getReaderScroller();
    if (!sc || sc === document.documentElement) return;
    var pos = parseInt(lsGet(scrollKey(safe(function () { return window.currentBook; }) || 1, currentChapterIndex())) || '0', 10);
    sc.scrollTop = pos || 0;
}
(function bindScroll() {
    var sc = getReaderScroller();
    if (sc && sc !== document.documentElement) {
        sc.addEventListener('scroll', saveScroll, { passive: true });
    }
})();

var readerEl = document.getElementById('reader-text');
var scrollResetTimer = null;
var observer = new MutationObserver(function () {
    updateBarTitle();
    var sc = getReaderScroller();
    if (!sc || sc === document.documentElement) return;
    clearTimeout(scrollResetTimer);
    scrollResetTimer = setTimeout(function () {
        sc.scrollTop = 0;
        restoreScroll();
    }, 50);
});
if (readerEl) observer.observe(readerEl, { childList: true, subtree: true });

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
    if (act === 'fontminus') { if (window.changeFontSize) window.changeFontSize(-2); return; }
    if (act === 'fontplus') { if (window.changeFontSize) window.changeFontSize(2); return; }
    if (act === 'bold') { if (window.toggleFontWeight) { window.toggleFontWeight(); updateBarTitle(); } return; }
    if (act === 'theme') { toggleTheme(); return; }
    if (act === 'fullscreen') { toggleFullscreen(); return; }
});

/* ========================================================
СВАЙПЫ
======================================================== */
(function bindSwipe() {
    var sc = getReaderScroller();
    if (!sc || sc === document.documentElement) return;
    var startY = 0, startX = 0, startT = 0, active = false;
    sc.addEventListener('touchstart', function (e) {
        if (e.touches.length !== 1) { active = false; return; }
        active = true; startY = e.touches[0].clientY; startX = e.touches[0].clientX; startT = Date.now();
    }, { passive: true });
    sc.addEventListener('touchend', function (e) {
        if (!active) return;
        active = false;
        var t = e.changedTouches[0];
        var dy = t.clientY - startY, dx = t.clientX - startX, dt = Date.now() - startT;
        if (dt > 600 || Math.abs(dy) < 50 || Math.abs(dy) < Math.abs(dx) * 1.5) return;
        var step = Math.round(sc.clientHeight * 0.85);
        sc.scrollBy({ top: dy < 0 ? step : -step, behavior: 'smooth' });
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
    var sc = getReaderScroller();
    if (!sc || sc === document.documentElement) return;
    var step = Math.round(sc.clientHeight * 0.85);
    if (ev.key === 'ArrowDown' || ev.key === ' ' || ev.code === 'Space') { ev.preventDefault(); sc.scrollBy({ top: step, behavior: 'smooth' }); }
    else if (ev.key === 'ArrowUp') { ev.preventDefault(); sc.scrollBy({ top: -step, behavior: 'smooth' }); }
});

/* ========================================================
ДЕЙСТВИЯ
======================================================== */
function openChapter(index) {
    closeAppModal(); showLoading();
    function go() {
        setTimeout(function () {
            var ok = safe(function () {
                if (typeof window.setCurrentChapter === 'function') {
                    window.setCurrentChapter(index);
                } else {
                    window.currentChapter = index;
                }
                if (typeof window.renderChapter === 'function') {
                    window.renderChapter();
                    return true;
                }
                return false;
            });
            if (!ok) {
                var items = document.querySelectorAll('#toc-list .vk-ch-cell, #toc-list .toc-item');
                if (items[index]) items[index].click();
            }
            setTimeout(hideLoading, 250); track('chapter_open');
        }, 60);
    }
    if (!window.bookChapters || !window.bookChapters.length) {
        whenReaderReady(go);
        return;
    }
    go();
}
function openBook(n) {
    closeAppModal(); showLoading();
    function go() {
        setTimeout(function () {
            var ok = safe(function () { window.switchBook(n); return true; });
            if (!ok) { var el = document.querySelector('#books-page .book-switcher-btn[data-book="' + n + '"]'); if (el) el.click(); }
            setTimeout(hideLoading, 250); track('book_switch');
        }, 60);
    }
    if (!window.bookChapters || !window.bookChapters.length) {
        whenReaderReady(go);
        return;
    }
    go();
}

/* ========================================================
ДОНАТ ЧЕРЕЗ VK PAY
======================================================== */
function sendDonate() {
    if (!hasBridge()) { toast(VK_TEXT.noBridgeToast); return; }
    safe(function () {
        vkBridge.send('VKWebAppShowOrderBox', {
            type: 'item',
            item: 'sale_item_id_1' /* ← замените на реальный ID товара из настроек приложения */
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
    var read = safe(function () { return window.readChapters; });
    var size = 0;
    if (read) {
        if (typeof read.size === 'number') size = read.size;
        else if (typeof read.length === 'number') size = read.length;
    }
    var bk = safe(function () { return window.currentBook; }) || 1;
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
{ page: 'toc',        label: 'Главы'      },
{ page: 'collection', label: 'Коллекция'  },
{ page: 'books',      label: 'Книги'      },
{ page: 'support',    label: 'Поддержать' }
];

/* ==========================================================
   РАЗМЕРЫ ПЛИТОК ОГЛАВЛЕНИЯ — АДАПТИВНЫЕ
   ========================================================== */
function tocTileWidth() {
    var w = window.innerWidth;
    if (w <= 380) return 84;
    if (w <= 760) return 100;
    return 124;
}
var TOC_GAP = 10;
var lastTocCols = 0;

function tocColsCount(rightEl) {
    var mobile = window.innerWidth <= 760;
    var pad = mobile ? 24 : 88;
    var tileW = tocTileWidth();
    var w = rightEl ? rightEl.clientWidth : 640;
    if (w <= 0) w = 640;
    return Math.max(2, Math.floor((w - pad - TOC_GAP) / (tileW + TOC_GAP)));
}

function buildToc() {
    var chapters = getChapters();
    var cur = currentChapterIndex();
    var read = safe(function () { return window.readChapters; });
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
            var isRead = read ? (typeof read.has === 'function' ? read.has(i) : (read.indexOf ? read.indexOf(i) !== -1 : false)) : false;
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
======================================================== */
var READER_EXTRA = 60;

function syncBookWithReader() {
    if (!modal) return;
    var bookEl = modal.querySelector('.book-overlay-book');
    var page = document.querySelector('.book-reading .book-right');
    if (!bookEl || !page) return;

    var rect = page.getBoundingClientRect();
    if (rect.width < 50) return;

    var cs = getComputedStyle(page);
    var isPaper = cs.backgroundImage && cs.backgroundImage !== 'none';
    var bg = isPaper ? cs.background : cs.backgroundColor;

    if (!bg || bg === 'rgba(0, 0, 0, 0)' || bg === 'transparent' || bg === 'none') {
        bg = isDark() ? '#1a2f3a' : 'var(--bg-paper, #fcfaf5)';
    }
    var r = parseInt(cs.borderTopLeftRadius, 10) || 10;

    if (window.innerWidth > 760) {
        var maxW = Math.min(window.innerWidth, 1240) - 32;
        var w = Math.min(Math.round(rect.width + READER_EXTRA), maxW);
        bookEl.style.width = w + 'px';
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

    var right = modal.querySelector('.book-overlay-right');
    if (right) {
        if (bg && bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent' && bg !== 'none') {
            right.style.background = bg;
        } else {
            right.style.background = isDark() ? '#1a2f3a' : 'var(--bg-paper, #fcfaf5)';
        }
    }
}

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
    for (var id in c.data) html += cardHtml(c.data[id], c.set ? (typeof c.set.has === 'function' ? c.set.has(id) : false) : false, c);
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
        var b = safe(function () { return window.BOOKS; });
        var roman = safe(function () { return window.ROMAN; }) || { 1: 'I', 2: 'II', 3: 'III' };
        var curBook = safe(function () { return window.currentBook; }) || 1;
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
МОДАЛКА «МЕНЮ»
======================================================== */
var escHandler = null;
var currentPage = 'toc';

function updateLeftPage() {
    if (!modal) return;
    var b = safe(function () { return window.BOOKS[window.currentBook]; }) || {};
    var roman = safe(function () { return window.ROMAN; }) || { 1: 'I', 2: 'II', 3: 'III' };
    var cb = safe(function () { return window.currentBook; }) || 1;
    var series = modal.querySelector('.left-series');
    var title = modal.querySelector('.left-title');
    var num = modal.querySelector('.left-booknum');
    var sub = modal.querySelector('.left-subtitle');
    if (series) series.textContent = 'Альба-Маре · ' + VK_TEXT.caption;
    if (title) title.textContent = b.titleRu || 'Альба-Маре';
    if (num) num.textContent = 'Книга ' + (roman[cb] || cb);
    if (sub) sub.textContent = 'Книга ' + (roman[cb] || cb);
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
    setTimeout(syncBookWithReader, 100);
    setTimeout(syncBookWithReader, 300);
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

} /* boot() */
})();
