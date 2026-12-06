/* ==========================================================
   Альба-Маре — модалки читалки (modals.js)
   Разметка модалки «С возвращением» вставляется скриптом,
   поэтому в reader.html её больше нет. Логика обращается к
   глобальным функциям читалки (currentChapter, renderChapter).
   Подключается ПОСЛЕ reader.js.
   ========================================================== */

(function () {
    document.body.insertAdjacentHTML('beforeend', `
        <div class="modal-overlay" id="resume-modal" onclick="closeResumeModal(event)">
            <div class="modal-content" onclick="event.stopPropagation()">
                <span class="close-modal" onclick="closeResumeModal(event)">&times;</span>
                <h3>С возвращением!</h3>
                <p id="resume-text">Вы остановились на главе 2. Продолжить чтение?</p>
                <div style="display: flex; gap: 10px; justify-content: center;">
                    <button class="btn" onclick="resumeReading()">Продолжить</button>
                    <button class="btn" style="background: transparent; border-color: var(--border-color); color: var(--text-muted);" onclick="startFromBeginning()">Начать сначала</button>
                </div>
            </div>
        </div>
    `);

    window.showResumeModal = function (chapterIndex) {
        const modal = document.getElementById('resume-modal');
        const text = document.getElementById('resume-text');
        const chapterTitle = bookChapters[chapterIndex] ? bookChapters[chapterIndex].title : '';
        text.innerHTML = `Вы остановились на главе <strong>${chapterIndex + 1}</strong> (<em>${chapterTitle}</em>). Продолжить чтение?`;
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

    window.startFromBeginning = function () {
        const modal = document.getElementById('resume-modal');
        modal.style.display = 'none';
        currentChapter = 0;
        renderChapter();
    };
})();
