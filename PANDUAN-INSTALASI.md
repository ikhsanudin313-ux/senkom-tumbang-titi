# Panduan Instalasi SENKOM REG. TUMBANG TITI

## A. Backend (Google Apps Script)
1. Masuk dengan akun Google pemilik aplikasi, buka https://script.google.com → **Proyek baru**.
2. ⚙ **Setelan proyek** → centang **Tampilkan file manifes "appsscript.json"**.
3. Ganti isi `appsscript.json`. Ubah nama `Kode.gs` menjadi `Konfigurasi`, lalu buat `Db`, `Api`, `Modul`, `Berkas`, `Bulanan`, `Setup`. Tempel isi tiap berkas dan simpan.
4. Pilih fungsi `setupAppEnvironment` → **Jalankan** → izinkan akses.
5. Di Log eksekusi, **catat kata sandi akun `ketua`** (hanya tampil sekali).
6. **Deploy → Deployment baru → Aplikasi web**: Jalankan sebagai **Saya**, akses **Siapa saja**. Salin URL `/exec`.

## B. Frontend (GitHub Pages)
1. Ekstrak `senkom-frontend.zip`. Folder `senkom-frontend` (berisi `index.html`) adalah folder yang dikirim ke GitHub.
2. Buka `js/config.js`, ganti alamat contoh dengan URL `/exec`.
3. Buat repository **Public** baru di https://github.com/new (tanpa README).
4. Di dalam folder `senkom-frontend` jalankan satu per satu:
   ```
   git init
   git add .
   git commit -m "Upload pertama"
   git branch -M main
   git remote add origin https://github.com/USERNAME/NAMA-REPO.git
   git push -u origin main
   ```
   Bila diminta Password, pakai Personal Access Token (izin `repo`).
5. Repository → **Settings → Pages** → Deploy from a branch → `main` / `(root)` → Save. Pastikan **Enforce HTTPS**.

## C. Masuk pertama
Buka `https://USERNAME.github.io/NAMA-REPO/`, masuk sebagai `ketua`, ganti kata sandi, buat akun lain di **Manajemen Akun**, lalu isi kepengurusan dan anggota (bisa impor CSV).

### Laporan Bulanan (slide materi bulanan)
Menu **Laporan Bulanan** → pilih bulan. Slide terisi otomatis dari Kegiatan dan Dokumentasi bulan itu. Ketuk **Ubah isi** untuk instruksi, laporan kejadian, butir regu, dan penutup; pilih status **Final** agar terlihat oleh anggota. **Cetak / PDF** → *Simpan sebagai PDF* (matikan header/footer). Logo Senkom Mitra Polri ada di `logo.png` (dipakai slide, menu, halaman masuk); ikon HP dari `icon-192.png` dan `icon-512.png`.

### Laporan Tahunan
Menu **Laporan Tahunan** menyusun slide otomatis dari Januari sampai Desember (sampul, ringkasan, tiap kegiatan dengan foto, penutup). **Cetak / PDF** menyiapkan foto HD dulu; untuk setahun penuh butuh beberapa saat. **Ekspor Excel** tetap tersedia.

### Komunikasi (chat dan suara)
Menu **Komunikasi**: **Grup Senkom Tumbang Titi** untuk semua anggota, atau pilih satu orang untuk percakapan pribadi (hanya dibaca dua orang itu). Ketik pesan lalu kirim, atau ikon mikrofon untuk pesan suara (maks. 2 menit). Pesan baru diperiksa tiap ±6 detik (bukan real-time penuh); titik merah di menu = ada pesan belum dibaca. Pesan lebih dari 180 hari dapat dibersihkan dengan fungsi `bersihkanChatLama`.

### Ganti logo (khusus Ketua)
Menu **Manajemen Akun** → kartu **Logo aplikasi** → **Ganti logo** (PNG transparan paling baik). Logo baru tampil di menu, halaman masuk, dan semua laporan. **Kembalikan bawaan** menghapusnya. Ikon di layar HP tetap dari `icon-192.png` dan `icon-512.png`; ganti kedua berkas itu bila ingin ikon HP ikut berubah.

### Pengaturan, kartu anggota, dan materi pelatihan
- **Pengaturan** (Ketua): ubah nama aplikasi (dua baris), nama penandatangan kartu, masa berlaku; unggah **Lambang kartu** dan **Tanda tangan** (PNG transparan).
- **Anggota → Tambah/Ubah**: lengkapi tempat/tanggal lahir, golongan darah, jenis kelamin, jabatan; unggah **foto anggota** (latar merah) dan **foto KTA**. QR pada KTA dibaca otomatis dan dipakai di kartu baru; bila tidak terbaca, isi kolom QR manual (kosong = nomor KTA).
- Ikon kartu di tabel anggota membuka kartu depan dan belakang; **Cetak / PDF** menyiapkan ukuran kartu (85,6 x 54 mm).
- **Materi Pelatihan**: pengurus mengunggah PDF, Word, Excel, PowerPoint, gambar, zip, mp3/mp4 (maks. 100 MB, dibuka langsung di aplikasi untuk PDF/gambar/Word/Excel/teks/audio/video) atau tautan; semua anggota dapat mengunduh.

## D. Pasang di HP
Halaman masuk punya tombol **Pasang aplikasi ke HP**.
Android (Chrome): menu ⋮ → Instal aplikasi. iPhone (Safari): Bagikan → Tambahkan ke Layar Utama.

## Perawatan
| Keperluan | Fungsi di Apps Script |
|---|---|
| Lupa sandi Ketua | `resetSandiKetua` |
| Data diubah langsung di Sheets | `bersihkanCache` |
| Keluarkan semua pengguna | `rotasiSecretSesi` |
| Arsipkan suara > 1 tahun | `arsipkanSuaraLama` |

Mengubah kode backend: **Deploy → Kelola deployment → pensil → Versi baru**.
Mengubah frontend: naikkan `VERSI` di `sw.js` dan `?v=` di `index.html` + `sw.js`, lalu push.
Jangan membagikan spreadsheet database dan jangan menambah editor proyek Apps Script sembarangan.

## Memperbarui dari versi 1.0–1.5
1. Apps Script: ganti isi `Konfigurasi.gs`, `Db.gs`, `Api.gs`, `Modul.gs`, `Berkas.gs`, `Setup.gs`; tambah berkas baru `Bulanan.gs`, `Komunikasi.gs`, dan `Kartu.gs` (bila belum ada).
2. Jalankan `setupAppEnvironment` sekali lagi. Versi 1.6.0 membuat akun **admin**: catat username dan kata sandinya di Log eksekusi (hanya tampil sekali; lupa → jalankan `resetSandiAdmin`). Peran baru: Admin, Ketua, Sekretaris (pengaturan), Pengurus (operasional), Anggota; jabatan dan kecamatan bebas diisi di Manajemen Akun. (aman diulang; membuat tab baru `Pengaturan`, `Materi`, dan menambah kolom kartu di tab `Anggota`; pemicu penghangat menjadi tiap 1 menit).
3. **Deploy → Kelola deployment → pensil → Versi baru**.
4. Frontend: ganti isi folder dengan zip baru (simpan `js/config.js` Anda), lalu `git add .`, `git commit`, `git push`.


## Versi 1.6.1
- Laporan Kegiatan tanpa "Total kehadiran"; kecamatan: Tumbang Titi, Sungai Melayu Rayak, Pemahan, Nanga Tayap.
- Hapus anggota (Admin, Ketua, Sekretaris) beserta fotonya.
- Pratinjau PowerPoint dan Word lama (.doc, .ppt, .rtf, .odt, dll.) lewat konversi Drive; perlu `appsscript.json` dari paket 1.6.1.

## Versi 1.6.1
- Laporan Kegiatan tanpa "Total kehadiran"; kecamatan: Tumbang Titi, Sungai Melayu Rayak, Pemahan, Nanga Tayap.
- Hapus anggota (Admin, Ketua, Sekretaris) beserta fotonya.
- Pratinjau PowerPoint dan Word lama (.doc, .ppt, .rtf, .odt, dll.) lewat konversi Drive; perlu `appsscript.json` dari paket 1.6.1.
- Materi: kartu daftar tidak bertumpuk lagi pada nama panjang.

## Versi 1.6.0
- Peran Admin dan Pengurus; jabatan & kecamatan pada akun; hanya Admin/Ketua/Sekretaris mengakses Pengaturan.
- Materi: unggah sampai 100 MB (berpotongan) dan tombol Buka.
- Laporan Tahunan menjadi Laporan Kegiatan; "Rayon Tumbang Titi" mengikuti nama aplikasi; slide kegiatan: judul, foto, tanggal, deskripsi.
