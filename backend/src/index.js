const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');

const {
  initDatabase,
  createUser,
  findUserByEmail,
  findUserById,
  listTodos,
  createTodo,
  updateTodo,
  deleteTodo,
} = require('./db');
const { requireAuth, signToken } = require('./auth');

dotenv.config();

if (!process.env.JWT_SECRET) {
  throw new Error('Missing JWT_SECRET');
}

const app = express();
app.use(cors());
app.use(express.json());

function cleanEmail(value) {
  return String(value || '')
    .trim()
    .toLowerCase();
}

function cleanName(value) {
  const fallback = 'User';
  const name = String(value || '')
    .trim()
    .slice(0, 40);
  return name || fallback;
}

function cleanTitle(value) {
  return String(value || '')
    .trim()
    .slice(0, 140);
}

function sendServerError(res, error) {
  console.error(error);
  return res.status(500).json({ error: 'Internal server error' });
}

app.get('/health', (_req, res) => {
  res.json({ ok: true });
});

app.post('/api/auth/register', async (req, res) => {
  try {
    const email = cleanEmail(req.body.email);
    const password = String(req.body.password || '');
    const name = cleanName(req.body.name);

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    if (password.length < 6) {
      return res
        .status(400)
        .json({ error: 'Password must contain at least 6 characters' });
    }

    if (findUserByEmail(email)) {
      return res.status(409).json({ error: 'Email already registered' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = createUser({ name, email, passwordHash });
    const token = signToken(user.id);

    return res.status(201).json({ token, user });
  } catch (error) {
    return sendServerError(res, error);
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const email = cleanEmail(req.body.email);
    const password = String(req.body.password || '');

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const user = findUserByEmail(email);
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const passwordOk = await bcrypt.compare(password, user.password_hash);
    if (!passwordOk) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = signToken(user.id);
    return res.json({
      token,
      user: { id: user.id, name: user.name, email: user.email },
    });
  } catch (error) {
    return sendServerError(res, error);
  }
});

app.get('/api/auth/me', requireAuth, (req, res) => {
  try {
    const user = findUserById(req.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    return res.json({ user });
  } catch (error) {
    return sendServerError(res, error);
  }
});

app.get('/api/todos', requireAuth, (req, res) => {
  try {
    return res.json({ todos: listTodos(req.userId) });
  } catch (error) {
    return sendServerError(res, error);
  }
});

app.post('/api/todos', requireAuth, (req, res) => {
  try {
    const title = cleanTitle(req.body.title);
    if (!title) {
      return res.status(400).json({ error: 'Title is required' });
    }

    const todo = createTodo(req.userId, title);
    return res.status(201).json({ todo });
  } catch (error) {
    return sendServerError(res, error);
  }
});

app.patch('/api/todos/:id', requireAuth, (req, res) => {
  try {
    const todoId = Number(req.params.id);
    if (!Number.isInteger(todoId)) {
      return res.status(400).json({ error: 'Invalid todo id' });
    }

    const hasTitle = req.body.title !== undefined;
    const hasCompleted = req.body.completed !== undefined;
    if (!hasTitle && !hasCompleted) {
      return res.status(400).json({ error: 'Nothing to update' });
    }

    const patch = {};
    if (hasTitle) {
      const title = cleanTitle(req.body.title);
      if (!title) {
        return res.status(400).json({ error: 'Title cannot be empty' });
      }
      patch.title = title;
    }
    if (hasCompleted) {
      patch.completed = Boolean(req.body.completed);
    }

    const todo = updateTodo(todoId, req.userId, patch);
    if (!todo) {
      return res.status(404).json({ error: 'Todo not found' });
    }

    return res.json({ todo });
  } catch (error) {
    return sendServerError(res, error);
  }
});

app.delete('/api/todos/:id', requireAuth, (req, res) => {
  try {
    const todoId = Number(req.params.id);
    if (!Number.isInteger(todoId)) {
      return res.status(400).json({ error: 'Invalid todo id' });
    }

    const removed = deleteTodo(todoId, req.userId);
    if (!removed) {
      return res.status(404).json({ error: 'Todo not found' });
    }

    return res.status(204).send();
  } catch (error) {
    return sendServerError(res, error);
  }
});

const port = Number(process.env.PORT || 4000);

function start() {
  initDatabase();
  app.listen(port, () => {
    console.log(`API listening on http://localhost:${port}`);
  });
}

start();
