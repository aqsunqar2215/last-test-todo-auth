const fs = require('fs');
const path = require('path');

const dataDir = path.resolve(__dirname, '../data');
const dataFile = path.resolve(dataDir, 'db.json');

let store;

function loadStore() {
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  if (!fs.existsSync(dataFile)) {
    const initial = {
      users: [],
      todos: [],
      counters: {
        userId: 1,
        todoId: 1,
      },
    };
    fs.writeFileSync(dataFile, JSON.stringify(initial, null, 2));
  }
  const raw = fs.readFileSync(dataFile, 'utf-8');
  store = JSON.parse(raw);
}

function saveStore() {
  fs.writeFileSync(dataFile, JSON.stringify(store, null, 2));
}

function initDatabase() {
  loadStore();
}

function createUser({ name, email, passwordHash }) {
  const user = {
    id: store.counters.userId++,
    name,
    email,
    password_hash: passwordHash,
    created_at: new Date().toISOString(),
  };
  store.users.push(user);
  saveStore();
  return { id: user.id, name: user.name, email: user.email };
}

function findUserByEmail(email) {
  return store.users.find((user) => user.email === email) || null;
}

function findUserById(userId) {
  const user = store.users.find((item) => item.id === userId);
  if (!user) return null;
  return { id: user.id, name: user.name, email: user.email };
}

function listTodos(userId) {
  return store.todos
    .filter((todo) => todo.user_id === userId)
    .sort((a, b) => (a.created_at < b.created_at ? 1 : -1));
}

function createTodo(userId, title) {
  const todo = {
    id: store.counters.todoId++,
    user_id: userId,
    title,
    completed: false,
    created_at: new Date().toISOString(),
  };
  store.todos.push(todo);
  saveStore();
  return todo;
}

function updateTodo(todoId, userId, patch) {
  const target = store.todos.find((todo) => todo.id === todoId && todo.user_id === userId);
  if (!target) return null;
  if (patch.title !== undefined) target.title = patch.title;
  if (patch.completed !== undefined) target.completed = patch.completed;
  saveStore();
  return target;
}

function deleteTodo(todoId, userId) {
  const index = store.todos.findIndex((todo) => todo.id === todoId && todo.user_id === userId);
  if (index === -1) return false;
  store.todos.splice(index, 1);
  saveStore();
  return true;
}

module.exports = {
  initDatabase,
  createUser,
  findUserByEmail,
  findUserById,
  listTodos,
  createTodo,
  updateTodo,
  deleteTodo,
};
