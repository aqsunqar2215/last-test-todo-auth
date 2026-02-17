const API_URL = process.argv[2] || 'http://localhost:4000';
const email = `user_${Date.now()}@example.com`;
const password = 'secret123';

async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    method: options.method || 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  const text = await response.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }

  return { status: response.status, data };
}

function assert(condition, label, details) {
  if (!condition) {
    console.error(`FAIL: ${label}`);
    if (details !== undefined) {
      console.error(details);
    }
    process.exit(1);
  }
  console.log(`PASS: ${label}`);
}

const health = await request('/health');
assert(health.status === 200 && health.data?.ok === true, 'health endpoint is reachable', health);

const register = await request('/api/auth/register', {
  method: 'POST',
  body: { name: 'Demo User', email, password },
});
assert(register.status === 201, 'register returns 201', register);
assert(Boolean(register.data?.token), 'register returns token', register.data);

const token = register.data.token;

const login = await request('/api/auth/login', {
  method: 'POST',
  body: { email, password },
});
assert(login.status === 200, 'login returns 200', login);

const me = await request('/api/auth/me', { token });
assert(me.status === 200, 'auth/me returns 200', me);

const createTodo = await request('/api/todos', {
  method: 'POST',
  token,
  body: { title: 'Ship MVP' },
});
assert(createTodo.status === 201, 'create todo returns 201', createTodo);

const todoId = createTodo.data.todo.id;

const toggleTodo = await request(`/api/todos/${todoId}`, {
  method: 'PATCH',
  token,
  body: { completed: true },
});
assert(toggleTodo.status === 200, 'toggle todo returns 200', toggleTodo);

const listTodos = await request('/api/todos', { token });
assert(
  listTodos.status === 200 && Array.isArray(listTodos.data.todos) && listTodos.data.todos.length > 0,
  'list todos returns non-empty array',
  listTodos,
);

const deleteTodoResult = await request(`/api/todos/${todoId}`, {
  method: 'DELETE',
  token,
});
assert(deleteTodoResult.status === 204, 'delete todo returns 204', deleteTodoResult);

const invalidLogin = await request('/api/auth/login', {
  method: 'POST',
  body: { email, password: 'wrong-pass' },
});
assert(invalidLogin.status === 401, 'invalid login returns 401', invalidLogin);

console.log('API smoke completed successfully.');
