
# HargaPasar Aceh

HargaPasar Aceh merupakan aplikasi web berbasis crowdsourcing yang membantu masyarakat memantau, membandingkan, dan melaporkan harga kebutuhan pokok di pasar tradisional Banda Aceh. Aplikasi ini dilengkapi dengan deteksi anomali harga, verifikasi laporan oleh admin, serta notifikasi kenaikan harga.

Project ini dikembangkan untuk memenuhi Ujian Akhir Semester Praktikum Basis Data Lanjut, Program Studi Informatika, Universitas Syiah Kuala, Semester Ganjil 2026/2027.

## Tangkapan Layar

![Dashboard HargaPasar Aceh](docs/dashboard.png)

## Live Demo

Aplikasi saat ini dijalankan secara lokal dan belum tersedia melalui layanan hosting publik.

## Latar Belakang

Informasi harga kebutuhan pokok di pasar tradisional sering kali sulit diperoleh secara cepat dan terpusat. Perbedaan harga antar pasar juga membuat masyarakat kesulitan menentukan pilihan tempat berbelanja.

HargaPasar Aceh hadir sebagai solusi untuk memudahkan masyarakat memperoleh informasi harga, membandingkan harga antar pasar, serta berpartisipasi dalam pelaporan harga. Sistem dilengkapi dengan mekanisme deteksi anomali dan verifikasi untuk membantu menjaga kewajaran data yang ditampilkan.

## Target Pengguna

- Masyarakat yang ingin mengetahui harga kebutuhan pokok.
- Pembeli yang ingin membandingkan harga antar pasar.
- Pengguna yang ingin berkontribusi dalam pelaporan harga.
- Admin yang bertugas melakukan verifikasi laporan harga.

## Fitur Utama

1. Registrasi dan autentikasi pengguna.
2. Dashboard informasi harga komoditas terbaru.
3. Pelaporan harga berbasis crowdsourcing.
4. Deteksi otomatis terhadap anomali harga.
5. Perbandingan harga antar pasar.
6. Grafik riwayat perubahan harga harian.
7. Riwayat laporan dan status verifikasi pengguna.
8. Langganan komoditas pilihan.
9. Notifikasi kenaikan harga komoditas.
10. Verifikasi dan penolakan laporan oleh admin.

## Tech Stack

| Komponen | Teknologi |
|---|---|
| Frontend | HTML, CSS, JavaScript |
| Visualisasi Data | Chart.js |
| Backend | Node.js, Express.js |
| Database | Oracle Database XE |
| Database Driver | node-oracledb |
| Autentikasi | JSON Web Token (JWT) |
| Password Hashing | bcryptjs |
| Database Management | DBeaver |
| Version Control | Git dan GitHub |
| Code Editor | Visual Studio Code |

## Alasan Pemilihan Teknologi

- Oracle Database XE mendukung implementasi index, trigger, stored subprogram, view, dan transaction yang menjadi fokus Praktikum Basis Data Lanjut.
- Node.js dan Express.js memudahkan pengembangan REST API serta integrasi dengan database Oracle.
- HTML, CSS, dan JavaScript digunakan untuk membangun antarmuka yang sederhana dan mudah digunakan.
- Chart.js digunakan untuk memvisualisasikan perbandingan dan perkembangan harga.
- JWT dan bcryptjs digunakan untuk mendukung autentikasi serta penyimpanan password secara lebih aman.
- GitHub digunakan untuk kolaborasi dan pencatatan kontribusi anggota kelompok.

## Arsitektur Sistem

```mermaid
flowchart TD
    A[Pengguna dan Admin] --> B[Frontend Website]
    B -->|HTTP REST API| C[Backend Express.js]
    C -->|node-oracledb| D[Oracle Database XE]
    D --> E[Tables dan Constraints]
    D --> F[Trigger dan Stored Subprogram]
    D --> G[Views dan Index]
```

## Struktur Project

```text
HargaPasarAceh/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── routes/
│   ├── utils/
│   ├── app.js
│   ├── server.js
│   ├── package.json
│   └── package-lock.json
├── database/
│   ├── schema.sql
│   ├── seed_data.sql
│   ├── index.sql
│   ├── trigger.sql
│   ├── procedure.sql
│   ├── view.sql
│   ├── transaction.sql
│   └── test_query.sql
├── docs/
│   ├── ERD.png
│   └── dashboard.png
├── frontend/
│   ├── assets/
│   ├── css/
│   ├── js/
│   ├── index.html
│   ├── login.html
│   ├── register.html
│   ├── dashboard.html
│   ├── lapor-harga.html
│   ├── grafik.html
│   ├── perbandingan.html
│   ├── peringatan.html
│   └── admin.html
├── .gitignore
└── README.md
```

## Entity Relationship Diagram (ERD)

![ERD HargaPasar Aceh](docs/ERD.png)

Database HargaPasar Aceh terdiri dari delapan tabel yang saling berhubungan melalui primary key dan foreign key.

| Tabel | Fungsi |
|---|---|
| pengguna | Menyimpan data akun pengguna dan admin |
| pasar | Menyimpan informasi pasar |
| komoditas | Menyimpan informasi komoditas |
| harga_acuan | Menyimpan harga referensi komoditas |
| laporan_harga | Menyimpan laporan harga pengguna |
| log_anomali | Mencatat laporan harga yang terdeteksi janggal |
| langganan_komoditas | Menyimpan langganan komoditas pengguna |
| peringatan_harga | Menyimpan notifikasi kenaikan harga |

## Data Pengujian

Database dilengkapi dengan data awal berupa:

- 10 akun pengguna simulasi.
- 2 pasar tradisional.
- 8 jenis komoditas.
- 16 data harga acuan.
- 5.000 laporan harga simulasi.
- 3 data langganan komoditas.

Data laporan harga historis merupakan data simulasi yang dibangkitkan berdasarkan harga acuan dengan variasi harga tertentu. Data tersebut digunakan untuk keperluan pengujian dan bukan merupakan hasil survei harga pasar secara langsung.

## Implementasi Fitur Basis Data

### 1. Index

Composite index `idx_laporan_kom_pasar_tgl` diterapkan pada tabel `laporan_harga` menggunakan kolom `id_komoditas`, `id_pasar`, dan `tanggal_laporan`.

Index digunakan untuk mengoptimalkan pencarian laporan harga berdasarkan komoditas, pasar, dan periode waktu. Pengujian dilakukan menggunakan EXPLAIN PLAN sebelum dan sesudah pembuatan index.

### 2. Trigger

Trigger `trg_deteksi_anomali` menggunakan compound trigger Oracle untuk memeriksa kewajaran harga yang dilaporkan.

Harga laporan dibandingkan dengan rata-rata harga terverifikasi selama tujuh hari sebelumnya. Apabila data historis tidak tersedia, sistem menggunakan harga acuan yang berlaku.

Laporan dengan selisih lebih dari 20% dicatat sebagai anomali dan menunggu verifikasi admin. Laporan dengan harga wajar dapat terverifikasi secara otomatis apabila tersedia harga pembanding yang valid.

### 3. Stored Subprogram

| Nama | Jenis | Fungsi |
|---|---|---|
| fn_harga_pembanding | Function | Menghitung harga pembanding |
| sp_lapor_harga | Procedure | Memproses laporan harga pengguna |
| sp_buat_peringatan | Procedure | Membuat notifikasi kenaikan harga |
| sp_verifikasi_laporan | Procedure | Memproses verifikasi laporan oleh admin |

Notifikasi diberikan kepada pengguna yang berlangganan komoditas apabila harga terverifikasi mengalami kenaikan minimal 10% dari harga pembanding.

### 4. View

| Nama View | Fungsi |
|---|---|
| vw_harga_terbaru | Menampilkan harga terverifikasi terbaru |
| vw_rata_rata_harga | Menampilkan rata-rata harga tujuh hari terakhir |
| vw_riwayat_harga | Menampilkan riwayat rata-rata harga harian |

### 5. Transaction

Pengujian transaksi dilakukan menggunakan COMMIT dan ROLLBACK untuk memastikan konsistensi data laporan harga, log anomali, dan peringatan harga.

COMMIT digunakan untuk menyimpan perubahan secara permanen, sedangkan ROLLBACK digunakan untuk membatalkan perubahan yang belum disimpan.

## Prasyarat

Sebelum menjalankan aplikasi, pastikan perangkat berikut sudah tersedia:

- Git.
- Node.js versi LTS dan npm.
- Oracle Database XE.
- DBeaver atau SQL Editor Oracle.
- Visual Studio Code.
- Python atau Live Server untuk menjalankan frontend.
- Web browser.

## Instalasi dan Konfigurasi

### 1. Clone Repository

```bash
git clone https://github.com/annisazzuhra/HargaPasarAceh.git
cd HargaPasarAceh
```

### 2. Persiapan Database

Buat schema pengguna pada Oracle Database XE dengan hak akses yang diperlukan.

Jalankan file SQL berikut secara berurutan pada schema tersebut:

1. database/schema.sql
2. database/seed_data.sql
3. database/index.sql
4. database/trigger.sql
5. database/procedure.sql
6. database/view.sql

Script pengujian berikut dapat dijalankan secara terpisah pada database simulasi:

- database/test_query.sql
- database/transaction.sql

Gunakan mode Manual Commit pada pengujian transaksi dan jalankan setiap skenario sesuai urutannya.

### 3. Instalasi Backend

```bash
cd backend
npm ci
```

Untuk Windows PowerShell, apabila eksekusi npm dibatasi, gunakan:

```powershell
npm.cmd ci
```

### 4. Environment Variables

Buat file `.env` secara lokal di dalam folder `backend` dengan format berikut:

```env
PORT=
DB_USER=
DB_PASSWORD=
DB_CONNECT_STRING=
JWT_SECRET=
CORS_ORIGIN=
```

| Variabel | Keterangan |
|---|---|
| PORT | Port server backend |
| DB_USER | Username schema Oracle |
| DB_PASSWORD | Password schema Oracle |
| DB_CONNECT_STRING | Informasi koneksi Oracle |
| JWT_SECRET | Kunci rahasia autentikasi JWT |
| CORS_ORIGIN | Alamat frontend yang diizinkan |

Isi konfigurasi sesuai lingkungan lokal masing-masing.

File `.env` tidak boleh diunggah ke repository karena berisi informasi konfigurasi dan kredensial aplikasi.

### 5. Menjalankan Backend

```bash
npm start
```

Untuk Windows PowerShell:

```powershell
npm.cmd start
```

Pastikan koneksi Oracle berhasil dan server API berjalan sebelum membuka frontend.

### 6. Menjalankan Frontend

Buka terminal atau jendela Visual Studio Code baru pada folder `frontend`.

Jalankan frontend menggunakan Live Server atau Python HTTP Server dengan port lokal yang tersedia.

Pastikan alamat frontend sesuai dengan konfigurasi CORS_ORIGIN dan alamat API pada file frontend/js/main.js sesuai dengan backend yang dijalankan.

Buka halaman index.html melalui browser.

### 7. Membuat Akun Admin

Daftarkan akun melalui halaman registrasi website. Administrator database kemudian dapat mengubah peran akun demo menjadi admin melalui Oracle.

Login kembali menggunakan akun tersebut untuk mengakses halaman verifikasi laporan.

## Dokumentasi REST API

| Method | Endpoint | Fungsi |
|---|---|---|
| POST | /api/auth/register | Registrasi pengguna |
| POST | /api/auth/login | Login pengguna |
| GET | /api/pasar | Daftar pasar |
| GET | /api/komoditas | Daftar komoditas |
| GET | /api/terbaru | Harga terbaru |
| GET | /api/rata-rata | Rata-rata harga |
| GET | /api/riwayat | Riwayat harga harian |
| POST | /api/laporan | Mengirim laporan harga |
| GET | /api/laporan-saya | Riwayat laporan pengguna |
| GET | /api/langganan | Daftar langganan |
| POST | /api/langganan | Menambahkan langganan |
| DELETE | /api/langganan/:id | Menghapus langganan |
| GET | /api/peringatan | Daftar notifikasi |
| PATCH | /api/peringatan/:id/baca | Menandai notifikasi dibaca |
| GET | /api/admin/laporan-menunggu | Daftar laporan menunggu verifikasi |
| PATCH | /api/admin/laporan/:id/verifikasi | Verifikasi laporan oleh admin |

Endpoint pelaporan, langganan, peringatan, dan riwayat laporan memerlukan autentikasi JWT. Endpoint admin hanya dapat diakses oleh pengguna dengan peran admin.

## Pengujian Aplikasi

Pengujian database dilakukan melalui 37 skenario yang tersedia pada file `database/test_query.sql`, meliputi:

- Pengujian struktur tabel dan constraint.
- Pengujian data awal.
- Pengujian index.
- Pengujian trigger.
- Pengujian function dan procedure.
- Pengujian view.
- Pemeriksaan konsistensi database.

Pengujian integrasi aplikasi dilakukan melalui browser dan DBeaver, meliputi:

- Koneksi backend dengan Oracle.
- Pengambilan data melalui REST API.
- Registrasi dan login pengguna.
- Pelaporan harga wajar dan harga janggal.
- Perbandingan harga antar pasar.
- Grafik riwayat harga.
- Riwayat laporan pengguna.
- Langganan komoditas.
- Notifikasi kenaikan harga.
- Verifikasi laporan oleh admin.

## Tantangan dan Pembelajaran

Selama pengembangan, terdapat beberapa tantangan teknis, antara lain:

1. Penyesuaian struktur database dan query dari PostgreSQL ke Oracle Database XE.
2. Implementasi compound trigger untuk menghindari permasalahan mutating table pada Oracle.
3. Penyesuaian parameter bind variable pada backend agar kompatibel dengan Oracle.
4. Integrasi frontend, backend, dan database melalui REST API.
5. Pengelolaan transaksi agar data laporan, log anomali, dan notifikasi tetap konsisten.

Melalui project ini, anggota kelompok memperoleh pemahaman mengenai penerapan konsep basis data lanjut dalam aplikasi web serta pentingnya kolaborasi dan pengujian sistem secara bertahap.

## Roadmap Pengembangan

- Penambahan pasar dan jenis komoditas.
- Integrasi sumber data harga resmi secara berkala.
- Pengembangan visualisasi tren harga yang lebih lengkap.
- Penambahan fitur pencarian pasar berdasarkan lokasi.
- Deployment aplikasi agar dapat diakses oleh masyarakat secara luas.

## Anggota Kelompok

| Nama | NPM | Pembagian Tugas |
|---|---|---|
| Annisa Azzuhra Maghfirah | 250810701100045 | Database, integrasi sistem, dan dokumentasi |
| Farisha Tara Ushna Dinatama | 250810701100105 | Backend Development |
| Zahir Muhtaram Gayoni | 250810701100116 | Frontend Development |

---

UAS Praktikum Basis Data Lanjut Kelas A

Program Studi Informatika

Fakultas Matematika dan Ilmu Pengetahuan Alam

Universitas Syiah Kuala

2026
