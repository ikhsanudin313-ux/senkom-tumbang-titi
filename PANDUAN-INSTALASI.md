# Panduan Instalasi SENKOM REG. TUMBANG TITI

## A. Backend (Google Apps Script)
1. Masuk dengan akun Google pemilik aplikasi, buka https://script.google.com → **Proyek baru**.
2. ⚙ **Setelan proyek** → centang **Tampilkan file manifes "appsscript.json"**.
3. Ganti isi `appsscript.json`. Ubah nama `Kode.gs` menjadi `Konfigurasi`, lalu buat `Db`, `Api`, `Modul`, `Berkas`, `Setup`. Tempel isi tiap berkas dan simpan.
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

## D. Pasang di HP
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
