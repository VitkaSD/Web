const $ = (selector, root = document) => root.querySelector(selector);
const search = $('#search');
const noteList = $('#notes');
const editor = $('#editor');
const { title, description } = editor.elements;
const saveButton = $('#save-note'); // активна, только если есть несохранённые изменения
const deleteButton = $('#delete-note');
let activeId;

async function api(url, options) {
    const response = await fetch(url, options);
    if (!response.ok) throw new Error('сервер не смог выполнить запрос');
    return response;
}

async function loadNotes() {
    const query = search.value;
    const response = await api(`/api/notes?search=${encodeURIComponent(query.trim())}`);
    const notes = await response.json();
    if (query === search.value) renderNotes(notes); // пропускаем устаревший ответ
}

function renderNotes(notes) {
    noteList.replaceChildren();
    let currentMonth;

    notes.forEach(note => {
        const date = new Date(note.created_at);
        const month = `${date.toLocaleDateString('ru', { month: 'long' })} ${date.getFullYear()}`;

        if (month !== currentMonth) {
            currentMonth = month;
            const header = document.createElement('div');
            header.className = 'list-header';
            header.textContent = month;
            noteList.append(header);
        }

        const item = $('#note-template').content.firstElementChild.cloneNode(true);
        item.dataset.id = note.id;
        $('.date-num', item).textContent = date.getDate();
        $('.date-day', item).textContent = date.toLocaleDateString('ru', { weekday: 'short' });
        $('.note-title', item).textContent = note.title;
        $('.note-snippet', item).textContent = note.description;
        item.onclick = () => canLeave() && openNote(note);
        noteList.append(item);
    });
    highlightActive();
}

function highlightActive() {
    document.querySelectorAll('.note-item').forEach(item =>
        item.classList.toggle('active', item.dataset.id == activeId));
}

function openNote(note = {}) {
    activeId = note.id;
    title.value = note.title ?? '';
    description.value = note.description ?? '';
    saveButton.disabled = true;
    deleteButton.hidden = !activeId;
    highlightActive();
}

function canLeave() {
    return saveButton.disabled || confirm('Изменения не сохранены. Продолжить без сохранения?');
}

function newNote() {
    if (!canLeave()) return;
    openNote();
    title.focus();
}

async function saveNote(event) {
    event.preventDefault();
    saveButton.disabled = true; // защита от двойного нажатия
    const response = await api(`/api/notes/${activeId ?? ''}`, {
        method: activeId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: title.value.trim(), description: description.value })
    }).catch(error => {
        saveButton.disabled = false;
        throw error;
    });
    if (!activeId) search.value = ''; // чтобы новая заметка была видна в списке
    openNote(await response.json());
    await loadNotes();
}

async function deleteNote() {
    if (!confirm('Удалить заметку?')) return;
    await api(`/api/notes/${activeId}`, { method: 'DELETE' });
    openNote();
    await loadNotes();
}

function debounce(fn, delay) {
    let timer;
    return () => {
        clearTimeout(timer);
        timer = setTimeout(fn, delay);
    };
}

window.addEventListener('unhandledrejection', event => alert(`Ошибка: ${event.reason.message}`));
$('#sidebar-toggle').onclick = () => $('.note-list').classList.toggle('collapsed');
$('#add-note').onclick = newNote;
editor.oninput = () => saveButton.disabled = false;
editor.onsubmit = saveNote;
deleteButton.onclick = deleteNote;
search.oninput = debounce(loadNotes, 300);
openNote();
loadNotes();
