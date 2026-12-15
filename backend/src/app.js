// app.js: định nghĩa API (tách khỏi server.js để test được mà không cần mở cổng thật)
import express from 'express';
import cors from 'cors';

export function createApp() {
  const app = express();
  app.use(cors());
  app.use(express.json());

  // Dữ liệu lưu tạm trong bộ nhớ (đủ để học CI/CD, không cần database)
  const todos = [{ id: 1, title: 'Học GitHub Actions', done: false }];
  let nextId = 2;

  // Health check: dùng để kiểm tra server còn sống (Docker/K8s/Load balancer hay gọi)
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', version: process.env.APP_VERSION || 'dev' });
  });

  app.get('/api/todos', (req, res) => {
    res.json(todos);
  });

  app.post('/api/todos', (req, res) => {
    const title = (req.body?.title || '').trim();
    if (!title) {
      return res.status(400).json({ error: 'title là bắt buộc' });
    }
    const todo = { id: nextId++, title, done: false };
    todos.push(todo);
    res.status(201).json(todo);
  });

  app.patch('/api/todos/:id/toggle', (req, res) => {
    const todo = todos.find((t) => t.id === Number(req.params.id));
    if (!todo) return res.status(404).json({ error: 'Không tìm thấy' });
    todo.done = !todo.done;
    res.json(todo);
  });

  return app;
}
