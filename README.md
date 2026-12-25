# Sekolah Cakrawala Nusantara

Situs publik sekolah Indonesia fiktif dengan sepuluh halaman HTML terpisah. Semua teks, angka, agenda, berita, alamat, dan informasi kontak adalah data dummy. Foto pada `assets/images` dibuat khusus untuk konsep ini.

## Menjalankan situs dan CMS

Jalankan `node server.js`, lalu buka `http://127.0.0.1:3000/admin.html` untuk CMS dan `http://127.0.0.1:3000/` untuk situs publik. Tidak ada paket tambahan yang perlu dipasang. Jika belum ada akun, CMS mengarahkan Anda ke halaman **Daftar akun**. Isi nama, nama pengguna, kata sandi, dan ulangi kata sandi. Setelah pendaftaran berhasil, dashboard langsung terbuka. Akun pertama menjadi **Administrator**; akun berikutnya yang mendaftar sendiri menjadi **Editor**. Gunakan nama pengguna dan kata sandi yang sama untuk masuk lagi melalui halaman login.

Halaman login menyediakan tombol **Daftar akun baru** untuk membuat akun lain. Jika kata sandi Administrator hilang dan Anda perlu memulihkan akses Administrator, hentikan server dan jalankan `node server.js --reset-admin` untuk membuat kata sandi baru, lalu jalankan `node server.js` lagi. Data akun tersimpan di `cms-users.json` (diabaikan oleh Git). Akun lama yang sebelumnya memakai email otomatis mendapat nama pengguna dari bagian sebelum `@`; kata sandinya tetap berlaku. Sesi login berakhir saat server dimulai ulang atau setelah delapan jam.

CMS menyediakan modul untuk identitas dan kontak, beranda, profil, guru dan mata pelajaran, capaian, OSIS dan ekstrakurikuler, data siswa, kalender, pengumuman, fasilitas, berita, artikel/jurnal, galeri, serta pendaftaran. Setiap modul membuka halaman daftar. Pilih **Tambah Baru** atau **Edit data** untuk membuka halaman formulir pada URL tersendiri. Gambar JPG, PNG, dan WebP dapat diunggah (maksimal 4 MB). Tombol **Simpan data** memperbarui `cms-content.json` dan membangun ulang sepuluh halaman publik. Perubahan berlaku untuk situs yang dijalankan dari folder ini.

Daftar konten memakai tab **Tayang** dan **Arsip**. Konten Tayang terlihat pada situs publik; konten Arsip tetap ada di CMS tetapi disembunyikan dari situs publik. Admin bisa mencari berdasarkan judul/nama dan memfilter tahun pada modul yang memiliki tanggal atau tahun. Tombol **Arsipkan** dan **Tayangkan** mengubah status tanpa menghapus data.

Peran akun: **Administrator** dapat mengelola konten dan pengguna; **Editor** dapat mengelola konten; **Pembaca** hanya dapat melihat daftar konten. Administrator dapat menambah, mengedit, mengubah peran, mengganti kata sandi, dan menonaktifkan akun melalui modul **Manajemen Akun**. API memeriksa sesi, peran, dan token keamanan pada setiap perubahan.

Server tetap ditujukan untuk **demo lokal** dan hanya mendengarkan `127.0.0.1`. Untuk memasangnya secara publik, gunakan HTTPS, penyimpanan sesi yang sesuai untuk server produksi, serta tinjau konfigurasi keamanan dan operasionalnya.

## Demo admin di browser

Jalankan `node server.js`, lalu buka `http://127.0.0.1:3000/admin.html?demo=1`. Pada kunjungan pertama, halaman **Buat ruang demo** terbuka. Isi nama dan nama pengguna sebagai penanda lokal; mode ini tidak memakai kata sandi atau akun server. Setelah masuk, edit konten dari admin dan buka halaman publik di browser yang sama untuk melihat pratinjau. Tombol **Demo baru** membuat ruang terpisah, **Reset data** mengembalikan konten awal, dan **Keluar** memungkinkan memilih ruang demo sebelumnya.

Setiap ruang demo memakai salinan `demo-content.json` dan menyimpan perubahan, termasuk foto, di penyimpanan browser selama 24 jam. Browser atau perangkat lain tetap melihat data awalnya sendiri. Data demo tidak dikirim ke API CMS. Hapus data situs di browser jika ingin menghapus semua ruang demo lebih cepat. Mode CMS server lama tetap tersedia melalui `http://127.0.0.1:3000/login.html?server=1` atau `register.html?server=1` jika belum ada akun.

Mode browser yang sama tersedia pada hasil build statis. Data awal demo publik berasal dari `demo-content.json` yang dilacak Git. Mengubah `cms-content.json` melalui CMS server lokal tidak mengubah data awal demo yang dipublish.

## Publish melalui GitHub dan Cloudflare Pages

Jalankan `npm run build:demo` untuk memeriksa hasil di folder `dist`. Build ini membuat sepuluh halaman publik serta admin demo dari `demo-content.json`, lalu hanya menyalin aset yang diperlukan browser. Jangan gunakan folder akar proyek sebagai output Cloudflare Pages karena berisi kode server, CMS lokal, dan aplikasi mobile.

Setelah membuat repo GitHub dan push branch `main`, pilih **Cloudflare Pages → Import an existing Git repository**. Isi **Framework preset** `None`, **Build command** `npm run build:demo`, **Build output directory** `dist`, dan biarkan **Root directory** kosong. Push berikutnya ke `main` akan memicu deploy baru. Jika sebelumnya Cloudflare diberi akses hanya ke repo tertentu, tambahkan repo sekolah melalui pengaturan GitHub App **Cloudflare Workers and Pages**.

## Mengubah konten

Gunakan CMS untuk konten yang tersedia dalam modul. Konten statis lain dapat diubah di `site.js`, kemudian jalankan `node build.js`. Gaya situs publik ada di `styles.css`; gaya panel admin ada di `admin.css`.

## App mobile

Folder [mobile/](mobile/README.md) berisi app Android/iOS (Expo) **Admin Sekolah** untuk mengelola modul CMS yang sama dari ponsel, dengan mode demo lokal dan mode server. Agar ponsel di Wi-Fi yang sama dapat terhubung, jalankan `SEKOLAH_HOST=0.0.0.0 node server.js`. App masuk dengan akun CMS biasa; server mengirim token sesi hanya untuk permintaan login dari app, sedangkan CMS web tetap memakai cookie. `GET /api/content` mengirim `ETag`, dan `PUT /api/content` menolak penyimpanan dengan `If-Match` yang sudah usang agar perubahan dari web dan app tidak saling menimpa.
