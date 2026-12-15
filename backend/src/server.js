// server.js: chỉ có nhiệm vụ khởi động server
import { createApp } from './app.js';

const PORT = process.env.PORT || 3000;

createApp().listen(PORT, () => {
  console.log(`Backend đang chạy tại http://localhost:${PORT}`);
});
