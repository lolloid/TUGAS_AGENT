# Workshop Task Tracker

Workshop Task Tracker adalah aplikasi web lokal untuk membantu pemilik bengkel, admin, dan mekanik bengkel mobil skala kecil mencatat, mengelola, dan memantau pekerjaan servis kendaraan pelanggan.

Aplikasi ini tidak memerlukan akun, server, database, pembayaran, atau kasir. Seluruh data pekerjaan disimpan di browser yang digunakan melalui LocalStorage.

## Teknologi

- HTML
- CSS
- JavaScript
- LocalStorage

Tidak ada framework, library tambahan, backend, atau database server.

## Struktur Folder

```text
workshop-task-tracker/
├── index.html
├── css/
│   └── style.css
├── js/
│   └── app.js
└── README.md
```

Fungsi setiap file:

- `index.html` — Struktur dashboard, kartu ringkasan, pencarian, filter tanggal, daftar pekerjaan, modal formulir, modal konfirmasi, dan area notifikasi.
- `css/style.css` — Desain dashboard, tabel desktop, kartu pekerjaan pada ponsel, modal, notifikasi, penanda status, fokus keyboard, dan tampilan responsif.
- `js/app.js` — Pengelolaan data, data contoh, LocalStorage, tambah/edit/hapus pekerjaan, perubahan status, perhitungan ringkasan, pencarian, filter, validasi, keamanan input, aksesibilitas modal, dan notifikasi.
- `README.md` — Dokumentasi dan petunjuk penggunaan aplikasi.

## Cara Menjalankan Secara Lokal

1. Ekstrak file ZIP aplikasi jika aplikasi diterima dalam bentuk ZIP.
2. Buka folder `workshop-task-tracker`.
3. Klik dua kali file `index.html`, atau buka file tersebut melalui browser modern seperti Chrome, Edge, Firefox, atau Safari.
4. Aplikasi langsung dapat digunakan tanpa instalasi dan tanpa server lokal.

Pastikan file `index.html`, folder `css`, dan folder `js` tetap berada dalam struktur yang sama. Jika hanya file `index.html` yang dipindahkan tanpa folder pendukungnya, tampilan dan fungsi aplikasi tidak akan berjalan dengan benar.

## Fitur

- Dashboard ringkasan:
  - Total seluruh pekerjaan.
  - Jumlah pekerjaan berstatus **Menunggu**.
  - Jumlah pekerjaan berstatus **Dikerjakan**.
  - Jumlah pekerjaan berstatus **Selesai**.
- Tambah pekerjaan servis melalui modal formulir.
- Edit pekerjaan servis melalui modal formulir.
- Hapus pekerjaan dengan konfirmasi.
- Ubah status secara manual melalui dropdown pada daftar pekerjaan atau modal edit.
- Pekerjaan berstatus **Selesai** dapat dikembalikan menjadi **Dikerjakan** atau **Menunggu**.
- Pencarian berdasarkan nama pelanggan atau nomor polisi kendaraan.
- Filter berdasarkan tanggal servis.
- Pencarian dan filter tanggal dapat digunakan secara bersamaan.
- Tombol **Reset** untuk menghapus pencarian dan filter.
- Validasi formulir dan pesan kesalahan pada kolom yang bermasalah.
- Konfirmasi sebelum membuang perubahan formulir yang belum disimpan.
- Notifikasi setelah pekerjaan ditambahkan, diperbarui, dihapus, status diubah, atau penyimpanan gagal.
- Tampilan tabel pada desktop dan kartu pada ponsel.
- Label formulir, nama tombol yang jelas, dukungan keyboard pada modal, tombol Escape, pengelolaan fokus, dan teks status yang tidak hanya dibedakan berdasarkan warna.
- Input pengguna ditampilkan sebagai teks biasa dan tidak dijalankan sebagai HTML atau JavaScript.
- Data tetap tersedia setelah halaman dimuat ulang selama LocalStorage browser tidak dihapus.

## Data Pekerjaan

Setiap pekerjaan memiliki data berikut:

| Kolom | Keterangan |
| --- | --- |
| ID | Identitas unik internal pekerjaan |
| Nama pelanggan | Nama pemilik atau pengguna kendaraan |
| Nomor polisi kendaraan | Nomor polisi/plat kendaraan |
| Jenis kendaraan | Merek dan/atau model kendaraan |
| Jenis servis | Pekerjaan servis yang dilakukan |
| Tanggal servis | Tanggal pekerjaan dalam format tahun-bulan-tanggal |
| Nama mekanik | Mekanik yang menangani pekerjaan |
| Status pekerjaan | `menunggu`, `dikerjakan`, atau `selesai` |

Pilihan status yang ditampilkan kepada pengguna adalah:

- **Menunggu**
- **Dikerjakan**
- **Selesai**

Semua kolom formulir wajib diisi. Status hanya diterima jika termasuk salah satu dari tiga pilihan tersebut.

## Data Contoh

Saat aplikasi pertama kali dibuka pada browser yang belum memiliki data Workshop Task Tracker, aplikasi menambahkan beberapa pekerjaan contoh fiktif untuk demonstrasi dan pengujian. Nama pelanggan, nomor polisi, kendaraan, mekanik, dan tanggal pada data contoh bersifat fiktif.

Data contoh hanya dibuat pada inisialisasi pertama. Membuka ulang halaman tidak akan menambahkan data contoh lagi. Jika seluruh pekerjaan dihapus melalui aplikasi, data contoh juga tidak akan muncul kembali hanya karena daftar pekerjaan menjadi kosong.

## Menghapus Data Contoh

Cara yang paling aman adalah menghapus pekerjaan contoh satu per satu melalui tombol **Hapus** pada daftar pekerjaan. Cara ini mempertahankan penanda inisialisasi aplikasi, sehingga data contoh tidak dibuat kembali.

### Menghapus seluruh data aplikasi dari LocalStorage

Data aplikasi disimpan dengan kunci LocalStorage berikut:

```text
workshopTaskTracker.v1
```

Untuk menghapus seluruh data aplikasi melalui Developer Tools browser:

1. Buka aplikasi di browser.
2. Buka Developer Tools.
3. Masuk ke bagian **Application** atau **Storage**.
4. Pilih **Local Storage** untuk alamat/file aplikasi yang sedang dibuka.
5. Hapus item `workshopTaskTracker.v1`.
6. Muat ulang halaman.

Perhatian: setelah kunci tersebut dihapus, aplikasi menganggap browser belum pernah diinisialisasi. Akibatnya, data contoh fiktif akan dibuat kembali saat halaman dibuka.

### Memulai dengan daftar kosong tanpa data contoh

Jika ingin menghapus seluruh pekerjaan dan memulai dengan daftar kosong tanpa membuat data contoh kembali, buka Console pada Developer Tools saat aplikasi terbuka, lalu jalankan perintah berikut:

```javascript
localStorage.setItem(
  "workshopTaskTracker.v1",
  JSON.stringify({ version: 1, initialized: true, tasks: [] })
);
location.reload();
```

Perintah tersebut menghapus seluruh pekerjaan yang tersimpan di browser saat ini, termasuk data yang bukan data contoh. Gunakan hanya jika seluruh data memang ingin dihapus.

## Penyimpanan Lokal dan Risiko Kehilangan Data

LocalStorage menyimpan data hanya pada browser dan perangkat yang sama. Oleh karena itu:

- Data tidak tersinkronisasi ke ponsel, komputer, atau browser lain.
- Data dapat hilang jika riwayat/data situs browser dibersihkan.
- Data pada mode privat atau incognito dapat hilang setelah jendela ditutup.
- Mengganti browser atau perangkat berarti aplikasi akan memulai dengan data contoh baru, kecuali data dipindahkan secara manual.
- LocalStorage memiliki batas kapasitas browser, walaupun kapasitas tersebut umumnya cukup untuk catatan pekerjaan bengkel skala kecil.
- Jika LocalStorage tidak tersedia atau gagal menyimpan, aplikasi menampilkan notifikasi kesalahan dan tidak mengklaim perubahan berhasil disimpan.
- Jika data tersimpan rusak atau formatnya tidak sesuai, aplikasi menampilkan peringatan dan tidak menampilkan data yang tidak valid sebagai pekerjaan.

Karena tidak ada server atau pencadangan otomatis, jangan menganggap LocalStorage sebagai satu-satunya arsip jangka panjang untuk data bengkel yang sangat penting.

## Batasan Aplikasi

Workshop Task Tracker sengaja dibuat sederhana dan tidak menyediakan:

- Login atau registrasi.
- Pembayaran.
- Kasir.
- Backend.
- Database server.
- Sinkronisasi antarperangkat.
- Framework atau library tambahan.
