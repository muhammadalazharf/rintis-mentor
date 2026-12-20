# RINTIS Mentor Usaha

Prototipe web untuk memilih usaha dan menentukan tindakan berikutnya berdasarkan profil, kendala, laporan lapangan, dan angka mingguan pemilik usaha.

## Menjalankan dari kode sumber

Gunakan Node.js 22 atau lebih baru dan npm. Jalankan perintah berikut dari direktori utama repositori.

```sh
npm ci
npm run dev
```

Buka http://127.0.0.1:4173. Jalankan ulang server setelah menyunting sumber. Gunakan `npm run build` untuk menghasilkan situs di `dist/`. Untuk uji otomatis, gunakan `npm test` dengan Google Chrome terpasang atau tentukan lokasi executable melalui variabel lingkungan `CHROME_PATH`.

## Peta kode

| Lokasi | Tanggung jawab |
| --- | --- |
| `src/profile/` | Wawancara, validasi profil, rekomendasi kandidat usaha dan syarat pendaftaran |
| `src/avatar/` | Studio avatar, pemrosesan foto lokal, geometri Three.js dan perlengkapan |
| `src/mentor/decision.js` | Aturan prioritas, kondisi usaha dan arahan |
| `src/mentor/actions.js` | Pengolahan laporan, status hambatan, perubahan data mingguan dan jurnal |
| `src/mentor/views.js` | Formulir dan tampilan mentor |
| `src/core/` | Katalog, validasi, penyimpanan dan perhitungan pendukung |
| `src/ui/`, `src/styles/` | Antarmuka dan CSS |
| `src/legacy/` | Implementasi prototipe sebelumnya. Sejumlah fungsi dan konstanta masih dipakai bersama. Alur aktif berawal di `src/boot.js`. |
| `src/order.json`, `scripts/build.mjs` | Urutan penggabungan berkas, dependensi dan model wajah |
| `tests/mentor.test.mjs` | Uji alur pengguna melalui Chrome |

Berkas JavaScript digabung sesuai `src/order.json`. Kelompok `core` berbagi lingkup skrip, sedangkan kelompok `app` berbagi lingkup penutupan QH. Jika menambah berkas modul biasa, daftarkan pada kelompok yang benar. Build hanya menyalin keluaran situs ke `dist/`.

## Alur wajib

1. Pengguna menyelesaikan wawancara dan meninjau profil.
2. Pengguna membuat avatar dan mengonfirmasi identitas.
3. Mentor mengusulkan usaha atau menerima usaha yang sudah berjalan.
4. Pengguna mengonfirmasi produk dan kelompok pelanggan. Sesudah itu arahan pertama dapat muncul.

## Kolaborasi tim

Setelah menerima undangan GitHub, buat branch untuk setiap perubahan. Contoh untuk anggota tim mentor setelah melakukan clone dan membuka folder proyek.

```sh
git switch main
git pull --ff-only
git switch -c fitur/diagnosis-mentor
# Edit kode dan jalankan pengujian
npm ci
npm test
git add src/mentor
git commit -m "Perbaiki prioritas saat ada pesanan tertunda"
git push -u origin fitur/diagnosis-mentor
```

Buka pull request ke `main` dan jelaskan skenario yang diuji. Jangan commit berkas .env, kunci akses, foto, jurnal pelanggan, node_modules atau dist. Tinjau perubahan aturan dan dampaknya terhadap tahap pengguna sebelum merge.

## Vercel

Gunakan folder akar proyek, konfigurasi `vercel.json`, branch produksi `main`, dan keluaran `dist`. Setelah repositori terhubung, periksa deployment pada commit yang sama. Jalankan uji awal dari jendela privat untuk memastikan pengguna baru masuk ke wawancara.

## Batas prototipe

Analisis kondisi memakai aturan lokal. Profil dan jurnal disimpan dalam peramban pada origin situs masing-masing. Data file HTML lokal tidak tersalin otomatis ke domain Vercel. Pemilihan profil lokal belum memiliki autentikasi server. Hindari data pelanggan yang sensitif dan gunakan data contoh saat demonstrasi tim.

Pustaka Three.js, face-api dan dua model wajah berasal dari paket npm yang dikunci dalam package-lock.json. Model untuk foto berjalan di browser. Lisensi dependensi disediakan di `/licenses.txt`. Belum ada backend bersama, basis data daring, maupun layanan LLM.
