# TaskFlow - Smart Task Management Web App

TaskFlow adalah aplikasi web untuk mengelola tugas harian secara efisien dan interaktif. Pengguna dapat membuat, mengedit, menghapus, dan menandai tugas sebagai selesai.

## 🧩 Teknologi Utama (SEAN Stack)

- **S**upabase untuk database & autentikasi
- **E**xpress.js untuk API backend
- **A**stro.js untuk frontend dengan typescript
- **N**ode.js sebagai runtime utama

## 🧠 Fitur Utama

- Autentikasi User (Register & login via Supabase Auth)
- Manajemen Tugas (Tambah, ubah, hapus, dan tampilkan daftar tugas)
- Tandai tugas sebagai completed / pending
- Filter berdasarkan status
- Integrasi API RESTful

## 📁 Struktur Folder

```
taskflow/
├── backend/
│   ├── src/
│   │   ├── server.js
│   │   └── routes/tasks.js
│   ├── package.json
│   └── .env
│
└── frontend/
    ├── src/
    │   ├── pages/
    │   │   ├── index.astro
    │   │   └── login.astro
    │   └── components/
    │       └── TaskList.astro
    ├── astro.config.mjs
    └── package.json
```

## 🚀 Cara Menjalankan Aplikasi

1. **Clone repository** (jika belum)

2. **Setup environment variables**
   - Di dalam folder `backend`, buat file `.env` dan tambahkan konfigurasi Supabase:
   ```
   SUPABASE_URL=your_supabase_url_here
   SUPABASE_ANON_KEY=your_supabase_anon_key_here
   PORT=3001
   ```

3. **Install dependencies**
   ```bash
   npm run install:all
   ```

4. **Jalankan aplikasi**
   - Untuk development (backend dan frontend secara bersamaan):
   ```bash
   npm run dev
   ```
   
   - Untuk menjalankan backend saja:
   ```bash
   cd backend && npm run dev
   ```
   
   - Untuk menjalankan frontend saja:
   ```bash
   cd frontend && npm run dev
   ```

## 🔄 Alur Kerja Aplikasi

1. **User Login/Register**
   - User mendaftar/login menggunakan Supabase Auth
   - Token disimpan di browser (untuk akses API)

2. **Fetch Task Data**
   - Frontend (Astro) memanggil GET /api/tasks dari Express
   - Express → query data dari Supabase → kirim JSON balik ke frontend

3. **Tambah / Edit / Hapus Task**
   - Form di frontend kirim POST/PUT/DELETE ke backend
   - Backend update database Supabase sesuai request

4. **Frontend Update**
   - Setelah aksi CRUD, daftar tugas direfresh otomatis

## 📝 API Endpoints

| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| GET    | /api/tasks | Ambil semua tugas user |
| POST   | /api/tasks | Tambah tugas baru |
| PUT    | /api/tasks/:id | Ubah tugas |
| DELETE | /api/tasks/:id | Hapus tugas |

## 🔧 Kontribusi

1. Fork repository
2. Buat branch fitur (`git checkout -b feature/fitur-baru`)
3. Commit perubahan (`git commit -m 'Tambah fitur baru'`)
4. Push ke branch (`git push origin feature/fitur-baru`)
5. Buat Pull Request

## 📄 Lisensi

Distributed under the MIT License. See `LICENSE` for more information.