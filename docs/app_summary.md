# **🧭 App Summary – TaskFlow (SEAN Stack Fullstack App)**

## **📛 Nama Aplikasi:**

TaskFlow – Smart Task Management Web App

## **💡 Deskripsi Singkat**

TaskFlow adalah aplikasi web untuk mengelola tugas harian secara efisien dan interaktif.

Pengguna dapat membuat, mengedit, menghapus, dan menandai tugas sebagai selesai.

Aplikasi ini dibuat menggunakan **SEAN Stack**:

* **S**upabase untuk database & autentikasi  
* **E**xpress.js untuk API backend  
* **A**stro.js untuk frontend dengan typescript  
* **N**ode.js sebagai runtime utama

Framework CSS yang digunakan adalah **Tailwind CSS**.

Tujuannya adalah memberikan pengalaman *task management* yang cepat, sederhana, dan modern, dengan desain antarmuka minimalis dan performa tinggi.

## **⚙️ Teknologi Utama (SEAN Stack)**

| Layer | Teknologi | Fungsi |
| :---- | :---- | :---- |
| 🗄️ Database | Supabase (PostgreSQL) | Menyimpan data user dan tugas |
| 🔧 Backend | Express.js | Menyediakan REST API untuk CRUD task dan autentikasi |
| 🖥️ Frontend | Astro.js | Menyajikan tampilan web statis & dinamis |
| 🌐 Runtime | Node.js | Menjalankan backend & proses build frontend |

## **🧠 Fitur Utama**

### **🔐 Autentikasi User**

* Register & login via Supabase Auth  
* Token session tersimpan di localStorage
* Integrasi antara Supabase Auth dan tabel users kustom
* Proteksi akses data dengan Row Level Security (RLS)

### **📝 Manajemen Tugas**

* Tambah, ubah, hapus, dan tampilkan daftar tugas  
* Tandai tugas sebagai completed / pending  
* Filter berdasarkan status

### **🧩 Integrasi API**

Express menyediakan endpoint RESTful:

* GET /api/tasks  
* POST /api/tasks  
* PUT /api/tasks/:id  
* DELETE /api/tasks/:id

### **🌈 Frontend Interaktif**

* Astro render daftar tugas secara dinamis  
* Komponen modern dengan animasi ringan (misal fade-in atau slide-up)  
* Responsive layout (mobile & desktop)

### **☁️ Database Realtime (Opsional)**

* Gunakan Supabase Realtime untuk update daftar tugas otomatis tanpa reload (bonus)

## **🧩 Struktur Folder**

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

## **🔄 Alur Kerja Aplikasi**

1. **User Login/Register**  
   * User mendaftar/login menggunakan Supabase Auth.  
   * Token disimpan di browser (untuk akses API).  
2. **Fetch Task Data**  
   * Frontend (Astro) memanggil GET /api/tasks dari Express.  
   * Express → query data dari Supabase → kirim JSON balik ke frontend.  
3. **Tambah / Edit / Hapus Task**  
   * Form di frontend kirim POST/PUT/DELETE ke backend.  
   * Backend update database Supabase sesuai request.  
4. **Frontend Update**  
   * Setelah aksi CRUD, daftar tugas direfresh otomatis (atau realtime jika pakai Supabase Realtime).

## **🎨 Konsep Desain**

* Tema minimalis & clean (putih, abu, aksen biru).  
* Font modern (misal Inter dari Google Fonts).  
* UI sederhana, tanpa distraksi.  
* Transisi lembut saat tugas ditambah atau dihapus.

## **🚀 Rencana Pengembangan**

| Tahap | Target | Status |
| :---- | :---- | :---- |
| Tahap 1 | Setup struktur proyek (backend \+ frontend) | ✅ |
| Tahap 2 | Integrasi Supabase ke Express (CRUD Tasks) | ✅ |
| Tahap 3 | Implementasi frontend Astro (fetch API & display) | ✅ |
| Tahap 4 | Tambah Auth (Supabase Auth) | ✅ |
| Tahap 5 | Tambah fitur Realtime & UI polishing | ⏳ |

## **🧩 Contoh API Endpoint**

**Request:**

GET    /api/tasks         \# ambil semua tugas user  
POST   /api/tasks         \# tambah tugas baru  
PUT    /api/tasks/:id     \# ubah tugas  
DELETE /api/tasks/:id     \# hapus tugas

**Contoh Response JSON:**

{  
  "id": 1,  
  "title": "Bikin laporan UAS",  
  "completed": false,  
  "user\_id": "uuid"  
}

## **📦 Tools & Library Pendukung**

* **Supabase:** @supabase/supabase-js  
* **Backend:** cors, dotenv, express  
* **Frontend:** astro, astro-icon, tailwindcss  
* **Development:** nodemon (live reload backend)

## **🧾 Kesimpulan**

TaskFlow adalah aplikasi manajemen tugas yang dikembangkan menggunakan arsitektur modern **SEAN Stack**, menggabungkan kekuatan Supabase sebagai *backend-as-a-service*, Express sebagai API Gateway, Astro sebagai frontend yang cepat dan efisien, serta Node.js sebagai pondasi runtime.

Dengan desain modular, performa cepat, dan integrasi autentikasi siap pakai, TaskFlow cocok sebagai proyek portofolio maupun bahan pembelajaran pengembangan aplikasi fullstack modern.