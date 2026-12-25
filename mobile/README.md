# Admin Sekolah Mobile

App Android/iOS (Expo) untuk mengelola konten website Sekolah Cakrawala Nusantara dari ponsel. Modul, aturan validasi, dan status **Tayang/Arsip** mengikuti CMS web; tema biru navy mengikuti `admin.css`. App punya dua mode:

- **Demo** (bawaan): memakai data contoh dari `src/demo.json` dan foto yang dibundel. Perubahan hanya tersimpan di ponsel.
- **Server**: masuk dengan akun CMS yang sama, lalu membaca dan menyimpan `cms-content.json` melalui `server.js`. Setiap penyimpanan membangun ulang halaman publik.

## Cakupan

| Tab | Modul |
| --- | --- |
| Ringkasan | Angka siswa, berita, pengumuman, agenda; akses cepat; agenda terdekat; berita terbaru |
| Konten | Identitas & Kontak, Beranda, Profil Sekolah, Pimpinan & Guru, Mata Pelajaran, Fasilitas, Berita & Kegiatan, Artikel & Jurnal, Galeri Foto |
| Akademik | Capaian Siswa, OSIS & Ekstrakurikuler, Data Siswa (dengan pratinjau grafik dan jumlah per kelas), Kalender Tahunan, Pengumuman, Pendaftaran |
| Lainnya | Hubungkan ke server, muat ulang data, Manajemen Akun (Administrator), kembalikan data demo |

Setiap daftar dapat ditambah, diedit, diarsipkan/ditayangkan, dinaikkan/diturunkan, dan dihapus, serta difilter per status, judul, dan tahun. Berita, artikel, dan pengumuman baru ditempatkan paling atas. ID URL berita/artikel dibuat otomatis dari judul bila dikosongkan. Akun **Pembaca** hanya bisa melihat.

## Menjalankan di Android

Perlu Node.js 22.13 atau lebih baru. Di folder `website-sekolah/mobile`:

~~~sh
npm install
npm run typecheck
npm run test:model
npm start
~~~

Pasang Expo Go untuk SDK 58 di ponsel, lalu pindai QR dari Terminal. Jika Expo Go dari Play Store tidak cocok versinya, unduh build SDK 58 dari [expo.dev/go](https://expo.dev/go). Mac dan ponsel sebaiknya di Wi-Fi yang sama. Mode demo tidak memerlukan server.

Alur peninjauan: Ringkasan → **+ Tambah berita**, simpan, lalu lihat berita di urutan teratas. Coba Akademik → Kalender Tahunan → tambah agenda, lalu Arsipkan. Coba Akademik → Data Siswa → Jumlah per kelas. Tutup dan buka lagi app untuk memastikan data demo tetap ada.

## Menghubungkan ke server CMS lokal

Server biasanya hanya mendengarkan `127.0.0.1`. Agar ponsel bisa terhubung, jalankan dengan `SEKOLAH_HOST`:

~~~sh
cd website-sekolah
SEKOLAH_HOST=0.0.0.0 node server.js
~~~

Buat akun lebih dulu lewat `http://127.0.0.1:3000/register.html` jika belum ada. Di app buka **Lainnya → Hubungkan ke CMS sekolah**, masukkan alamat IP Mac (misalnya `http://192.168.1.5:3000`), nama pengguna, dan kata sandi akun CMS. Tanda di kanan atas berubah menjadi **SERVER**.

- App memakai token sesi di header `Authorization` (bukan cookie) plus token CSRF. Token hanya disimpan di memori; setelah app dibuka ulang, masuk lagi lewat Lainnya. Sesi berakhir setelah 8 jam atau saat server dimulai ulang.
- Foto yang dipilih langsung diunggah ke `assets/uploads` di server (maksimal 4 MB).
- Jika konten sudah diubah dari CMS web atau perangkat lain, server menolak penyimpanan (HTTP 412). Pakai **Lainnya → Muat ulang data server**, lalu ulangi perubahan.
- Koneksi LAN memakai HTTP dan hanya untuk pengujian di Wi-Fi tepercaya. Untuk penggunaan internet diperlukan HTTPS dan server produksi.

## APK untuk peninjauan

Profil `preview` di `eas.json` membangun APK. Proses ini memerlukan akun Expo dan mengunggah kode app ke layanan build Expo:

~~~sh
npx eas-cli@latest login
npx eas-cli@latest build --platform android --profile preview
~~~

Data demo diambil dari `cms-content.json` saat app dibuat. Untuk memperbarui data awal app, salin ulang: `cp ../cms-content.json src/demo.json`.
