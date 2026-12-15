# JejakTeks

Website untuk membandingkan dua teks tugas. Skor dan rangkaian kata yang sama membantu peninjauan; hasilnya bukan bukti plagiarisme atau arah penyalinan.

## Cara kerja

- Teks ditempel atau diekstrak dari berkas dan dibandingkan langsung di browser.
- Berkas yang didukung: TXT, JPEG, PNG, PDF hingga 30 halaman, dan DOCX; ukuran maksimal 20 MB.
- Teks dan berkas tidak dikirim ke server atau disimpan setelah halaman ditutup.
- PDF, DOCX, dan OCR gambar memuat parser dari CDN saat diperlukan; koneksi internet dibutuhkan untuk pertama kali memakai tiap parser.
- Skor membandingkan frekuensi rangkaian kata yang sama (sampai lima kata, mengikuti teks yang lebih pendek). Sinonim dan kesamaan makna tidak dihitung.
