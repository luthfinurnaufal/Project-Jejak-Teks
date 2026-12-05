# JejakTeks

Website untuk membandingkan dua teks tugas. Skor dan rangkaian kata yang sama membantu peninjauan; hasilnya bukan bukti plagiarisme atau arah penyalinan.

## Cara kerja

- Teks ditempel atau diekstrak dari berkas dan dibandingkan langsung di browser.
- Berkas yang didukung: TXT, JPEG, PNG, PDF hingga 30 halaman, dan DOCX; ukuran maksimal 20 MB.
- Teks dan berkas tidak dikirim ke server atau disimpan setelah halaman ditutup.
- PDF, DOCX, dan OCR gambar memuat parser dari CDN saat diperlukan; koneksi internet dibutuhkan untuk pertama kali memakai tiap parser.
- Skor membandingkan frekuensi rangkaian lima kata yang sama. Sinonim dan kesamaan makna tidak dihitung.

## Struktur

- `public/index.html`: halaman pemeriksaan.
- `public/assets/css/`: gaya, komponen, dan tata letak responsif.
- `public/assets/js/app.js`: alur input, pemilihan berkas, dan hasil.
- `public/assets/js/core/` dan `public/pembanding.js`: tokenisasi dan perhitungan skor.
- `public/assets/js/features/file-extractor.js`: ekstraksi TXT, PDF, DOCX, serta OCR gambar.
- `server/index.js`: server file statis ringan untuk pengembangan lokal; tidak terhubung ke database atau API aplikasi.

## Menjalankan lokal

Gunakan Node.js 20 atau lebih baru. Tidak ada dependensi npm atau konfigurasi `.env` yang diperlukan.

```sh
npm start
```

Buka `http://localhost:3000`.

## Deploy ke Render

Repository menyertakan `render.yaml` untuk menerbitkan folder `public` sebagai static site. Hubungkan repository melalui **New > Blueprint** di Render. Tidak perlu database, environment variable, disk persisten, atau layanan email.
