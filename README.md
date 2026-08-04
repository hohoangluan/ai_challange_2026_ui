# AIC UI

Giao diện web của AI Challenge, viết bằng React 19 + Vite 8 + Tailwind CSS v4.
Đây là frontend tĩnh: không gọi backend, không cần Ollama hay Python để chạy.
---

## 1. Yêu cầu cài đặt

| Thành phần | Phiên bản | Ghi chú |
|---|---|---|
| Node.js | >= 20.19.0 (khuyến nghị 22 hoặc 24 LTS) | Vite 8 yêu cầu Node 20.19+ |
| pnpm | >= 10 (đã test 11.8.0) | Repo dùng `pnpm-lock.yaml` |
| Bash | bất kỳ | Chỉ cần nếu chạy `run.sh` (Git Bash / WSL trên Windows) |

Kiểm tra:

```bash
node -v
pnpm -v
```

Nếu chưa có pnpm:

```bash
corepack enable
corepack prepare pnpm@11.8.0 --activate
```

Không có pnpm cũng chạy được bằng `npm`, nhưng lockfile sẽ không được tôn trọng
và version dependency có thể lệch.

---

## 2. Cài dependencies

```bash
pnpm install --frozen-lockfile
```

Dùng `--frozen-lockfile` để cài đúng version đã pin trong `pnpm-lock.yaml`.
Bỏ flag này khi cố ý thêm/nâng package.

---

## 3. Chạy

### Cách 1: script `run.sh`

```bash
./run.sh            # dev server (mặc định)
./run.sh dev        # dev server
./run.sh build      # build production vào dist/
./run.sh preview    # serve bản build
```

- Mặc định bind port `8443`, đổi bằng biến môi trường `PORT`:

  ```bash
  PORT=3000 ./run.sh dev
  ```

- Script tự `cd` về thư mục chứa nó nên gọi được từ bất kỳ đâu.
- Tự chạy `install` nếu `node_modules` chưa tồn tại.
- Tự chọn `pnpm`, fallback sang `npm` nếu không có pnpm.

Nếu file chưa có quyền thực thi:

```bash
chmod +x run.sh
```

### Cách 2: gọi thẳng package script

```bash
pnpm dev                    # vite --host 0.0.0.0
pnpm dev -- --port 3000
pnpm build
pnpm preview
pnpm format                 # oxfmt
```

Mở `http://localhost:8443` sau khi dev server khởi động.

---

## 4. Cấu trúc thư mục

```text
UI/
├── index.html          # HTML shell của Vite, chứa #root
├── run.sh              # script chạy dev/build/preview
├── vite.config.ts      # React + Tailwind v4 + alias @ -> src
├── tsconfig.json
├── package.json
└── src/
    ├── main.tsx        # entrypoint, import index.css, mount App vào #root
    ├── App.tsx         # component chính
    ├── index.css       # global CSS + `@import 'tailwindcss'`
    ├── ui.css
    ├── feature.css
    ├── assets/         # ảnh, sprite
    └── imports/        # tài liệu spec kèm theo
```

Alias `@` trỏ tới `src`, ví dụ `import App from "@/App"`.

---

## 5. Build production

```bash
./run.sh build
```

Output nằm ở `dist/`, là static asset thuần nên deploy được lên bất kỳ static
host nào (nginx, GitHub Pages, Netlify...). Kiểm tra bản build tại chỗ:

```bash
./run.sh preview
```

---

## 6. Xử lý sự cố

| Triệu chứng | Nguyên nhân / cách xử lý |
|---|---|
| `Vite requires Node.js version 20.19+` | Node quá cũ, nâng lên Node 22/24 |
| `pnpm: command not found` | Chạy `corepack enable` hoặc dùng `npm install` |
| `Port 8443 is already in use` | Chạy với `PORT=<port khác> ./run.sh` |
| `ERR_PNPM_OUTDATED_LOCKFILE` | `package.json` lệch lockfile, chạy `pnpm install` không kèm `--frozen-lockfile` |
| Sửa file mà trình duyệt không đổi | Hard refresh, hoặc restart dev server |
| Build lỗi vì dấu nháy | Chuỗi có dấu `'` phải dùng nháy kép hoặc escape, xem `AGENTS.md` |
