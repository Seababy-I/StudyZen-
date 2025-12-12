const $ = sel => document.querySelector(sel);
const $$ = sel => document.querySelectorAll(sel);

const todoForm = $('#todo-form');
const todoInput = $('#todo-input');
const todoList = $('#todo-list');
const CLEAR_COMPLETED = $('#clear-completed');
const CLEAR_ALL = $('#clear-all');

let todos = JSON.parse(localStorage.getItem('todos_v1') || '[]');

function saveTodos() {
  localStorage.setItem('todos_v1', JSON.stringify(todos));
}

function createTodoElement(todo, idx) {
  const li = document.createElement('li');
  li.className = todo.done ? 'completed' : '';

  const left = document.createElement('div');
  left.style.display = 'flex';
  left.style.alignItems = 'center';
  left.style.gap = '10px';

  const cb = document.createElement('input');
  cb.type = 'checkbox';
  cb.checked = todo.done;
  cb.setAttribute('aria-label', `Mark "${todo.text}" as done`);
  cb.addEventListener('change', () => {
    todos[idx].done = cb.checked;
    saveTodos();
    renderTodos();
  });

  const span = document.createElement('span');
  span.textContent = todo.text;
  span.style.cursor = 'text';
  span.title = 'Double-click to edit';
  span.tabIndex = 0;

  function enableEdit() {
    const input = document.createElement('input');
    input.type = 'text';
    input.value = todo.text;
    input.style.padding = '6px';
    input.style.borderRadius = '8px';
    input.style.border = '1px solid #e7d4d7';
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') input.blur();
    });
    input.addEventListener('blur', () => {
      const v = input.value.trim();
      if (v) todos[idx].text = v;
      saveTodos();
      renderTodos();
    });
    left.replaceChild(input, span);
    input.focus();
    input.select();
  }

  span.addEventListener('dblclick', enableEdit);
  span.addEventListener('keydown', (e) => { if (e.key === 'Enter') enableEdit(); });

  left.appendChild(cb);
  left.appendChild(span);

  const del = document.createElement('button');
  del.textContent = '✕';
  del.title = 'Delete task';
  del.setAttribute('aria-label', 'Delete task');
  del.addEventListener('click', () => {
    todos.splice(idx, 1);
    saveTodos();
    renderTodos();
  });

  li.appendChild(left);
  li.appendChild(del);
  return li;
}

function renderTodos() {
  todoList.innerHTML = '';
  if (todos.length === 0) {
    const hint = document.createElement('p');
    hint.style.color = 'var(--muted)';
    hint.style.fontSize = '14px';
    hint.textContent = 'No tasks yet, add your first one above!';
    todoList.appendChild(hint);
    return;
  }
  todos.forEach((t, i) => {
    const el = createTodoElement(t, i);
    todoList.appendChild(el);
  });
}

todoForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const v = todoInput.value.trim();
  if (!v) return;
  todos.unshift({ text: v, done: false });
  todoInput.value = '';
  saveTodos();
  renderTodos();
});

todoInput.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') todoInput.value = '';
});

CLEAR_COMPLETED.addEventListener('click', () => {
  todos = todos.filter(t => !t.done);
  saveTodos();
  renderTodos();
});

CLEAR_ALL.addEventListener('click', () => {
  if (!todos.length) return;
  if (confirm('Clear ALL tasks? This cannot be undone.')) {
    todos = [];
    saveTodos();
    renderTodos();
  }
});

renderTodos();

const minutesEl = $('#minutes');
const secondsEl = $('#seconds');
const startBtn = $('#start-pom');
const pauseBtn = $('#pause-pom');
const resetBtn = $('#reset-pom');

const DEFAULT_MINUTES = 25;

let pomMinutes = DEFAULT_MINUTES;
let pomSeconds = 0;
let pomInterval = null;
let pomRunning = false;

function updateTimerDisplay() {
  minutesEl.textContent = String(pomMinutes).padStart(2, '0');
  secondsEl.textContent = String(pomSeconds).padStart(2, '0');
}

function pomTick() {
  if (pomSeconds === 0) {
    if (pomMinutes === 0) {
      clearInterval(pomInterval);
      pomRunning = false;

      alert('Pomodoro finished! Time for a short break.');
      return;
    }
    pomMinutes--;
    pomSeconds = 59;
  } else {
    pomSeconds--;
  }
  updateTimerDisplay();
}

startBtn.addEventListener('click', () => {
  if (pomRunning) return;
  pomRunning = true;
  pomInterval = setInterval(pomTick, 1000);
});

pauseBtn.addEventListener('click', () => {
  if (pomInterval) {
    clearInterval(pomInterval);
    pomRunning = false;
    pomInterval = null;
  }
});

resetBtn.addEventListener('click', () => {
  if (confirm('Reset timer to 25:00?')) {
    if (pomInterval) clearInterval(pomInterval);
    pomRunning = false;
    pomMinutes = DEFAULT_MINUTES;
    pomSeconds = 0;
    updateTimerDisplay();
  }
});

updateTimerDisplay();

const quoteEl = $('#quote');
const newQuoteBtn = $('#new-quote');

const quotes = [
  "Start where you are. Use what you have. Do what you can.",
  "Focus on being productive instead of busy.",
  "Small progress is still progress.",
  "You don’t have to be great to start, but you have to start to be great.",
  "Discipline is choosing between what you want now and what you want most.",
  "The secret of getting ahead is getting started.",
  "One step at a time is enough.",
  "Do the difficult things while they are easy and do the great things while they are small."
];

function showQuote() {
  const q = quotes[Math.floor(Math.random() * quotes.length)];
  quoteEl.textContent = q;
}

if (!localStorage.getItem('quote_shown_v1')) {
  showQuote();
  localStorage.setItem('quote_shown_v1', '1');
}

newQuoteBtn.addEventListener('click', showQuote);

document.addEventListener('keydown', (e) => {

  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
  
    e.preventDefault();
    todoInput.focus();
    todoInput.select();
  }
});

