import { validateTitle, countRemaining } from './utils.js';

// VITE_API_URL được "nhúng" vào lúc build (xem bước build trong workflow)
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const $status = document.getElementById('status');
const $form = document.getElementById('todo-form');
const $input = document.getElementById('todo-input');
const $error = document.getElementById('error');
const $list = document.getElementById('todo-list');

let todos = [];

function render() {
  $list.innerHTML = '';
  for (const todo of todos) {
    const li = document.createElement('li');
    li.textContent = todo.title;
    if (todo.done) li.classList.add('done');
    li.addEventListener('click', () => toggleTodo(todo.id));
    $list.appendChild(li);
  }
  $status.textContent = `✅ Đã kết nối backend • Còn ${countRemaining(todos)} việc`;
}

async function loadTodos() {
  try {
    const res = await fetch(`${API_URL}/api/todos`);
    todos = await res.json();
    render();
  } catch {
    $status.textContent = `❌ Không kết nối được backend (${API_URL})`;
  }
}

async function toggleTodo(id) {
  const res = await fetch(`${API_URL}/api/todos/${id}/toggle`, { method: 'PATCH' });
  const updated = await res.json();
  todos = todos.map((t) => (t.id === id ? updated : t));
  render();
}

$form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const error = validateTitle($input.value);
  $error.textContent = error || '';
  if (error) return;

  const res = await fetch(`${API_URL}/api/todos`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: $input.value }),
  });
  todos.push(await res.json());
  $input.value = '';
  render();
});

loadTodos();
