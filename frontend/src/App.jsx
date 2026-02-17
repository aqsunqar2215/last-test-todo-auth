import { useEffect, useMemo, useState } from 'react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:43000';

async function api(path, options = {}) {
  const { method = 'GET', token, body } = options;
  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  if (response.status === 204) {
    return null;
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || 'Unexpected error');
  }
  return data;
}

function App() {
  const [token, setToken] = useState(() => localStorage.getItem('todo_token') || '');
  const [user, setUser] = useState(null);
  const [todos, setTodos] = useState([]);
  const [authMode, setAuthMode] = useState('login');
  const [authForm, setAuthForm] = useState({ name: '', email: '', password: '' });
  const [newTodo, setNewTodo] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const nowLabel = useMemo(
    () =>
      new Date().toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'short',
        day: 'numeric',
      }),
    [],
  );

  useEffect(() => {
    if (!token) {
      setUser(null);
      setTodos([]);
      return;
    }

    let active = true;
    async function bootstrap() {
      try {
        setLoading(true);
        const [meData, todoData] = await Promise.all([
          api('/api/auth/me', { token }),
          api('/api/todos', { token }),
        ]);
        if (!active) return;
        setUser(meData.user);
        setTodos(todoData.todos);
      } catch {
        if (!active) return;
        localStorage.removeItem('todo_token');
        setToken('');
      } finally {
        if (active) setLoading(false);
      }
    }
    bootstrap();
    return () => {
      active = false;
    };
  }, [token]);

  async function handleAuthSubmit(event) {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const path = authMode === 'login' ? '/api/auth/login' : '/api/auth/register';
      const payload =
        authMode === 'login'
          ? { email: authForm.email, password: authForm.password }
          : { name: authForm.name, email: authForm.email, password: authForm.password };
      const data = await api(path, { method: 'POST', body: payload });
      localStorage.setItem('todo_token', data.token);
      setToken(data.token);
      setUser(data.user);
      setAuthForm({ name: '', email: '', password: '' });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function addTodo(event) {
    event.preventDefault();
    setError('');
    try {
      const data = await api('/api/todos', {
        method: 'POST',
        token,
        body: { title: newTodo },
      });
      setTodos((prev) => [data.todo, ...prev]);
      setNewTodo('');
    } catch (err) {
      setError(err.message);
    }
  }

  async function toggleTodo(todo) {
    setError('');
    try {
      const data = await api(`/api/todos/${todo.id}`, {
        method: 'PATCH',
        token,
        body: { completed: !todo.completed },
      });
      setTodos((prev) => prev.map((item) => (item.id === todo.id ? data.todo : item)));
    } catch (err) {
      setError(err.message);
    }
  }

  async function removeTodo(todoId) {
    setError('');
    try {
      await api(`/api/todos/${todoId}`, { method: 'DELETE', token });
      setTodos((prev) => prev.filter((item) => item.id !== todoId));
    } catch (err) {
      setError(err.message);
    }
  }

  function logout() {
    localStorage.removeItem('todo_token');
    setToken('');
    setUser(null);
    setTodos([]);
  }

  const doneCount = todos.filter((todo) => todo.completed).length;

  if (!token) {
    return (
      <main className="app-shell">
        <section className="auth-card" data-testid="auth-card">
          <p className="auth-eyebrow">Quiet Productivity</p>
          <h1>Keep life in one clean list.</h1>
          <p className="auth-copy">
            A calm todo app with real account auth. Register once, log in any time, and keep
            everything synced.
          </p>

          <form className="auth-form" onSubmit={handleAuthSubmit}>
            {authMode === 'register' && (
              <label>
                Name
                <input
                  required
                  value={authForm.name}
                  onChange={(event) =>
                    setAuthForm((prev) => ({ ...prev, name: event.target.value }))
                  }
                  placeholder="Alya"
                />
              </label>
            )}
            <label>
              Email
              <input
                required
                type="email"
                value={authForm.email}
                onChange={(event) =>
                  setAuthForm((prev) => ({ ...prev, email: event.target.value }))
                }
                placeholder="you@email.com"
              />
            </label>
            <label>
              Password
              <input
                required
                type="password"
                minLength={6}
                value={authForm.password}
                onChange={(event) =>
                  setAuthForm((prev) => ({ ...prev, password: event.target.value }))
                }
                placeholder="min 6 chars"
              />
            </label>
            <button type="submit" disabled={loading}>
              {loading ? 'Please wait...' : authMode === 'login' ? 'Log in' : 'Create account'}
            </button>
          </form>

          <button
            className="ghost-switch"
            type="button"
            onClick={() => setAuthMode((prev) => (prev === 'login' ? 'register' : 'login'))}
          >
            {authMode === 'login'
              ? 'Need an account? Register'
              : 'Already have an account? Log in'}
          </button>

          {error && (
            <p className="error-line" data-testid="auth-error">
              {error}
            </p>
          )}
        </section>
      </main>
    );
  }

  return (
    <main className="app-shell">
      <section className="todo-layout" data-testid="todo-layout">
        <aside className="date-rail">
          <span>{nowLabel}</span>
          <strong>{doneCount}</strong>
          <small>done</small>
        </aside>

        <div className="todo-card">
          <header className="todo-header">
            <div>
              <p className="auth-eyebrow">Welcome back</p>
              <h2>{user?.name || 'User'}</h2>
            </div>
            <button className="ghost-switch" onClick={logout}>
              Log out
            </button>
          </header>

          <form className="todo-create" onSubmit={addTodo}>
            <input
              placeholder="Add a new task..."
              value={newTodo}
              onChange={(event) => setNewTodo(event.target.value)}
              required
            />
            <button type="submit">Add</button>
          </form>

          <ul className="todo-list">
            {todos.map((todo) => (
              <li key={todo.id} className={todo.completed ? 'is-done' : ''}>
                <button
                  className="check-toggle"
                  onClick={() => toggleTodo(todo)}
                  aria-label={todo.completed ? 'Mark as not done' : 'Mark as done'}
                >
                  {todo.completed ? '●' : '○'}
                </button>
                <span>{todo.title}</span>
                <button className="delete-btn" onClick={() => removeTodo(todo.id)}>
                  Delete
                </button>
              </li>
            ))}
          </ul>

          {!todos.length && !loading && (
            <p className="empty-state">No tasks yet. Add your first one.</p>
          )}

          {error && <p className="error-line">{error}</p>}
        </div>
      </section>
    </main>
  );
}

export default App;
