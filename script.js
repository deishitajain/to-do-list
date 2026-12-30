const CATEGORIES = ['Personal', 'College', 'Coding', 'Basketball', 'Shopping', 'Health', 'Other'];
const GROUPS = ['Late', 'Today', 'Next 7 days', 'Later', 'Any time', 'Done'];
const PRIORITIES = ['High', 'Medium', 'Low'];

const $ = id => document.getElementById(id);
let tasks = JSON.parse(localStorage.getItem('myday_tasks') || '[]');
let editing = null;

function save() {
  localStorage.setItem('myday_tasks', JSON.stringify(tasks));
  render();
}

function niceDate(text) {
  const [y, m, d] = text.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });
}

// Text goes in with textContent, so a task called "<b>" shows as "<b>".
function make(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text) el.textContent = text;
  return el;
}

function taskRow(task) {
  const row = make('li', task.completed ? 'done' : '');
  const box = make('input');
  box.type = 'checkbox';
  box.checked = task.completed;
  box.setAttribute('aria-label', `Done: ${task.title}`);
  box.addEventListener('change', () => {
    task.completed = box.checked;
    save();
  });

  const open = make('button', 'task');
  open.type = 'button';
  open.append(make('span', 'title', task.title));
  if (task.priority === 'High') open.append(make('span', 'high', 'High'));
  const details = [task.dueDate && niceDate(task.dueDate), task.category !== 'Other' && task.category].filter(Boolean);
  if (details.length) open.append(make('span', 'details', details.join(', ')));
  if (task.description) open.append(make('span', 'notes', task.description));
  open.addEventListener('click', () => openEdit(task));

  row.append(box, open);
  return row;
}

function render() {
  const words = $('search').value.trim().toLowerCase();
  const category = $('category').value;
  const shown = tasks.filter(t =>
    (!category || t.category === category) &&
    `${t.title} ${t.description || ''}`.toLowerCase().includes(words));

  const byDateThenPriority = (a, b) =>
    (a.dueDate || '').localeCompare(b.dueDate || '') ||
    PRIORITIES.indexOf(a.priority) - PRIORITIES.indexOf(b.priority);

  $('list').replaceChildren(...GROUPS.flatMap(name => {
    const group = shown.filter(t => groupOf(t) === name).sort(byDateThenPriority);
    if (!group.length) return [];
    const list = make('ul');
    list.append(...group.map(taskRow));
    if (name !== 'Done') return [make('h2', name === 'Late' ? 'late' : '', name), list];
    const done = make('details');
    done.append(make('summary', '', `Done (${group.length})`), list);
    done.open = render.doneOpen;
    done.addEventListener('toggle', () => { render.doneOpen = done.open; });
    return [done];
  }));

  if (!shown.length) $('list').append(make('p', 'empty', tasks.length ? 'Nothing matches.' : 'Nothing to do yet.'));
  $('date').textContent = new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' });
}

function openEdit(task) {
  editing = task;
  const form = $('edit').querySelector('form');
  for (const name of ['title', 'description', 'category', 'priority', 'dueDate']) form.elements[name].value = task[name] || '';
  $('edit').returnValue = '';
  $('edit').showModal();
}

$('edit').addEventListener('close', () => {
  const choice = $('edit').returnValue;
  const form = $('edit').querySelector('form');
  if (choice === 'save' && form.elements.title.value.trim()) {
    for (const name of ['title', 'description', 'category', 'priority', 'dueDate']) editing[name] = form.elements[name].value.trim();
    save();
  }
  if (choice === 'delete') {
    tasks = tasks.filter(t => t !== editing);
    save();
  }
});

$('add').addEventListener('submit', event => {
  event.preventDefault();
  const task = parseTask($('line').value, CATEGORIES);
  if (!task.title) return;
  tasks.unshift({ id: Date.now().toString(), description: '', completed: false, createdAt: new Date().toISOString(), ...task });
  $('line').value = '';
  $('preview').textContent = '';
  save();
});

$('line').addEventListener('input', () => {
  const task = parseTask($('line').value, CATEGORIES);
  $('preview').textContent = [
    task.dueDate && `Due ${niceDate(task.dueDate)}`,
    task.priority !== 'Medium' && `${task.priority} priority`,
    task.category !== 'Other' && task.category,
  ].filter(Boolean).join(', ');
});

function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  $('theme').textContent = theme === 'dark' ? 'Light' : 'Dark';
  localStorage.setItem('myday_theme', theme);
}

$('theme').addEventListener('click', () => setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'));
$('search').addEventListener('input', render);
$('category').addEventListener('change', render);
// Coming back to a tab left open overnight should show the new day.
document.addEventListener('visibilitychange', () => { if (!document.hidden) render(); });

$('category').append(new Option('Every category', ''), ...CATEGORIES.map(c => new Option(c)));
$('edit').querySelector('[name=category]').append(...CATEGORIES.map(c => new Option(c)));
setTheme(localStorage.getItem('myday_theme') || 'light');
render();
