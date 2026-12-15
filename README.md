# Todo App: học CI/CD với GitHub Actions

Dự án nhỏ gồm:

| Phần | Công nghệ | Deploy tới |
|------|-----------|------------|
| **Backend** (`backend/`) | Node.js + Express, test bằng `node --test` | Docker image trên **GitHub Container Registry (ghcr.io)** |
| **Frontend** (`frontend/`) | Vite + JavaScript thuần, test bằng Vitest | **GitHub Pages** |
| **Pipeline** (`.github/workflows/ci-cd.yml`) | GitHub Actions | |

---

## 1. Chạy thử trên máy

```bash
# Terminal 1: backend
cd backend
npm install
npm run dev          # http://localhost:3000/api/todos

# Terminal 2: frontend
cd frontend
npm install
npm run dev          # mở link Vite in ra (thường là http://localhost:5173)
```

Những lệnh mà CI sẽ chạy (bạn chạy được y hệt trên máy):

```bash
npm run lint   # kiểm tra code
npm test       # chạy test
npm run build  # (frontend) build ra dist/
```

> **Mẹo quan trọng:** trước khi push, hãy chạy `lint` + `test` ở máy. Nếu máy pass thì CI gần như chắc chắn pass.

---

## 2. Các khái niệm GitHub Actions cần nắm

```
Workflow  (file .yml trong .github/workflows/)
 └── Job  (chạy trên 1 máy ảo riêng, ví dụ ubuntu-latest)
      └── Step  (1 lệnh `run:` hoặc 1 action có sẵn `uses:`)
```

| Khái niệm | Giải thích | Trong file |
|-----------|------------|------------|
| **Trigger** (`on`) | Sự kiện làm workflow chạy | `push` lên main, `pull_request`, bấm tay `workflow_dispatch` |
| **Job** | Một nhóm step, chạy trên **máy ảo riêng**. Các job mặc định chạy **song song** | `lint`, `test-backend`, ... |
| **needs** | Bắt job này **chờ** job khác thành công. Đây là cách tạo các **stage nối tiếp** | `needs: lint` |
| **Step** | Từng bước trong job, chạy **tuần tự** từ trên xuống | `- name: ...` |
| **uses** | Dùng action người khác viết sẵn | `actions/checkout@v4` |
| **run** | Chạy lệnh shell | `run: npm test` |
| **matrix** | 1 định nghĩa job → sinh ra nhiều job với tham số khác nhau | `app: [backend, frontend]` |
| **if** | Điều kiện để job/step chạy | chỉ deploy khi push lên main |
| **artifact** | File chuyển giữa các job (vì mỗi job là 1 máy riêng) | `frontend-dist` |
| **cache** | Lưu `node_modules`/layer Docker để lần sau nhanh hơn | `cache: npm`, `type=gha` |
| **secrets / vars** | Biến bí mật / biến thường cấu hình trên GitHub | `secrets.GITHUB_TOKEN`, `vars.API_URL` |
| **environment** | Môi trường deploy, có thể bắt buộc người duyệt | `github-pages` |
| **permissions** | Quyền của token tự động `GITHUB_TOKEN` | `packages: write`, `pages: write` |

---

## 3. Luồng pipeline của dự án

```
 Stage 1           Stage 2              Stage 3                    Stage 4               Stage 5
 LINT              TEST                 BUILD                      DEPLOY                SUMMARY

┌──────────────┐   ┌───────────────┐    ┌─────────────────────┐
│lint(backend) │─┬▶│ test-backend  │───▶│ build-backend-image │──┐
└──────────────┘ │ └───────────────┘    └─────────────────────┘  │   ┌─────────────────┐   ┌─────────┐
┌──────────────┐ │ ┌───────────────┐    ┌─────────────────────┐  ├──▶│ deploy-frontend │──▶│ summary │
│lint(frontend)│─┴▶│ test-frontend │───▶│ build-frontend      │──┘   └─────────────────┘   └─────────┘
└──────────────┘   └───────────────┘    └─────────────────────┘
```

**Diễn giải:**
1. **Lint**: 2 job song song (nhờ `matrix`). Nếu 1 trong 2 fail thì **dừng toàn bộ**.
2. **Test**: chỉ chạy khi lint pass (`needs: lint`). Test BE và FE chạy song song.
3. **Build**:
   - `build-frontend`: `vite build` ra `dist/` rồi **upload artifact**.
   - `build-backend-image`: build Docker image. Nếu là push lên main thì **push lên ghcr.io**, với PR thì chỉ build để kiểm tra.
4. **Deploy**: chỉ khi push lên `main`. Tải artifact `dist/` về và deploy lên GitHub Pages.
5. **Summary**: `if: always()` nên **luôn chạy**, kể cả khi job trước fail, và ghi bảng kết quả ra trang Summary.

**Pull Request và push lên main khác nhau thế nào:**

| Job | Pull Request | Push lên main |
|-----|:---:|:---:|
| Lint, Test | ✅ | ✅ |
| Build frontend | ✅ | ✅ |
| Build Docker image | ✅ (chỉ build) | ✅ build **+ push** |
| Deploy | ⏭️ bỏ qua | ✅ |

---

## 4. Đưa lên GitHub và xem pipeline chạy

### Bước 1: Tạo repo và push code

```bash
cd DeployGithubAction
git init
git add .
git commit -m "Init todo app with CI/CD"
git branch -M main
git remote add origin https://github.com/<username>/<ten-repo>.git
git push -u origin main
```

### Bước 2: Bật GitHub Pages (chỉ làm 1 lần)

Vào repo → **Settings → Pages → Build and deployment → Source** → chọn **GitHub Actions**.

> Nếu chưa bật, job `deploy-frontend` sẽ fail. Bật xong vào tab **Actions** bấm **Re-run failed jobs**.

### Bước 3: Xem pipeline

Vào tab **Actions** → bấm vào lần chạy mới nhất → bạn sẽ thấy sơ đồ các job nối với nhau. Bấm vào từng job để xem log từng step.

### Bước 4: Kiểm tra kết quả

- **Frontend**: `https://<username>.github.io/<ten-repo>/`
- **Backend image**: trang repo → mục **Packages** bên phải. Chạy thử:
  ```bash
  docker run -p 3000:3000 ghcr.io/<username>/<ten-repo>/backend:latest
  ```
  Lần đầu package ở chế độ private: vào package → *Package settings* → đổi sang Public nếu muốn pull không cần đăng nhập.

> **Lưu ý:** GitHub Pages chỉ host file tĩnh nên frontend online sẽ báo *"Không kết nối được backend"* cho đến khi bạn chạy backend ở đâu đó (Render, Railway, VPS...). Khi đã có URL backend, vào **Settings → Secrets and variables → Actions → tab Variables** → tạo biến `API_URL` = URL đó, rồi chạy lại workflow. Frontend sẽ được build với URL mới.

---

## 5. Bài tập để hiểu sâu hơn

1. **Làm pipeline fail ở stage Lint**: thêm `const x = 1;` (biến không dùng) vào `backend/src/app.js`, push lên. Kết quả: Test, Build, Deploy đều bị **skip**.
2. **Làm fail ở stage Test**: sửa `'ok'` thành `'okk'` trong `app.js`. Kết quả: lint pass, test fail.
3. **Thử Pull Request**: tạo nhánh `feature/x`, push, mở PR vào main. Kết quả: không có bước deploy.
4. **Thêm người duyệt trước khi deploy**: Settings → Environments → `github-pages` → **Required reviewers** → thêm chính bạn. Kết quả: pipeline dừng ở Deploy và chờ bạn bấm *Approve*.
5. **Mở rộng matrix**: thử thêm `node: [20, 24]` vào matrix của job test để test trên 2 phiên bản Node.

---

## 6. Cấu trúc thư mục

```
.
├── .github/workflows/ci-cd.yml   ← pipeline (đọc kỹ comment trong file)
├── backend/
│   ├── src/app.js                ← định nghĩa API
│   ├── src/server.js             ← khởi động server
│   ├── test/app.test.js          ← test API
│   ├── Dockerfile
│   └── eslint.config.js
└── frontend/
    ├── index.html
    ├── src/main.js               ← gọi API, hiển thị
    ├── src/utils.js              ← hàm thuần (dễ test)
    ├── src/utils.test.js
    └── vite.config.js
```
