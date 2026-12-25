<p align="center"><img src="docs/gambar/banner.webp" width="100%" alt="Capy Journal di HP: halaman yang sedang dihias dan rak jurnal"></p>

<p align="center"><a href="https://musa-cmyk.github.io/capy-journal/"><img src="docs/gambar/tombol-buka.webp" height="62" alt="Buka aplikasi"></a></p>

# Capy Journal

Jurnal yang dihias sendiri dengan stiker, foto, pita washi, tulisan, dan coretan. Berjalan di browser HP dan laptop, gratis dan tanpa iklan. Siapa pun bisa melihat-lihat, dan membuat karya cukup dengan akun Google. Isi jurnal tersimpan di perangkat pemakainya.

Dibuat oleh **musa-cmyk · Ruang Digital** · [Dukung pengembangan](https://saweria.co/pixeldev) · [Lisensi GPL-3.0-or-later + NOTICE](#lisensi)

## Cara pakai

| 1. Pilih template | 2. Hias halamannya | 3. Simpan di rak | 4. Cetak |
|:---:|:---:|:---:|:---:|
| <img src="docs/gambar/template.webp" width="200" alt="Delapan template dengan pilihan tema"> | <img src="docs/gambar/editor.webp" width="200" alt="Stiker sedang diatur di halaman jurnal"> | <img src="docs/gambar/beranda.webp" width="200" alt="Beranda berisi halaman terakhir dan rak jurnal"> | <img src="docs/gambar/cetak.webp" width="200" alt="Pilihan ukuran kertas untuk mencetak"> |
| Atau mulai dari halaman kosong | Seret, perbesar, dan putar dengan jari | Tersimpan otomatis | Kertas A4, F4, A5, atau ukuran bebas |

## Tampilan di laptop

<img src="docs/gambar/laptop.webp" width="100%" alt="Menghias kartu pos di laptop, dengan alat di kiri dan lapisan di kanan">

## Tema dan maskot

| Sampul buatan sendiri | Jadikan buku | Template mendatar |
|:---:|:---:|:---:|
| <img src="docs/gambar/sampul.webp" width="220" alt="Layar sampul berisi dua sampul buatan sendiri dan pilihan template sampul"> | <img src="docs/gambar/buku.webp" width="220" alt="Buku terbuka dua halaman yang bisa dibolak-balik"> | <img src="docs/gambar/mendatar.webp" width="220" alt="Delapan template dalam bentuk mendatar"> |

| Foto, sticky note, dan washi | Tema Malam | Dua belas maskot |
|:---:|:---:|:---:|
| <img src="docs/gambar/tempelan.webp" width="220" alt="Halaman berisi foto berbingkai film dan perangko, sticky note, dan pita washi"> | <img src="docs/gambar/malam.webp" width="220" alt="Beranda dengan tema Malam dan maskot kucing"> | <img src="docs/gambar/maskot.webp" width="220" alt="Layar pilih maskot"> |

<sub>Layar diambil dari aplikasinya langsung. Nama, tulisan, dan gambarnya contoh buatan sendiri.</sub>

## Fitur

| | |
|---|---|
| Hiasan | 20 stiker, 12 maskot hewan, 24 pita washi, 8 bentuk sticky note, tulisan dengan 15 huruf, coretan |
| Foto | Dipotong, diberi 8 bingkai, atau dihapus latarnya lalu diberi garis putus-putus dan efek tepi lain |
| Coretan jadi teks | Tulisan tangan dibaca di perangkat, lalu diganti dengan huruf pilihan |
| Template | 8 susunan dan halaman kosong, tegak atau mendatar, masing-masing bisa memakai 8 tema. Arahnya bisa diganti kapan saja |
| Sampul | 6 template sampul dengan warna dan motif pilihan sendiri, atau dari halaman yang sudah ada. Dipasang di jurnal, di buku, atau sebelum halaman pilihan |
| Buku | A5, B5, A4, F4, atau ukuran bebas, dengan jilid staples, lem, atau spiral. Bisa dibolak-balik di layar, lalu diunduh sebagai PDF isi, PDF sampul, dan PDF untuk dibaca |
| Tampilan aplikasi | 6 tema siap pakai atau warna, pola, dan huruf buatan sendiri |
| Suasana | 3 musik latar yang menyala otomatis, musik milik sendiri, latar bergerak, dan efek suara. Volumenya bisa diatur dan semuanya bisa dimatikan |
| Menghapus | Penghapus dengan ukuran yang bisa diatur, atau pilih sendiri bagian yang dihapus |
| Cetak | A4, F4, A5, atau ukuran bebas, 1 sampai 4 halaman per lembar, langsung atau jadi PDF |
| Aman | Simpan otomatis, Sampah 30 hari, dan berkas cadangan |
| Bahasa | Indonesia dan Inggris. Isi jurnal boleh bahasa apa pun |
| Tanpa internet | Bisa, setelah dibuka sekali |

Fotonya tidak pernah diunggah. Alat penghapus latar dan pembaca tulisan diunduh sekali saat pertama dipakai, lalu bekerja di perangkat.

Yang sedang disiapkan: aplikasi Android dan laptop, bahasa lain, rekap setahun dalam bentuk video, dan penyimpanan di Google Drive milik pemakai.

## Memasang di layar utama

1. Buka [Capy Journal](https://musa-cmyk.github.io/capy-journal/) di Chrome.
2. Di HP, buka menu titik tiga lalu pilih **Tambahkan ke layar utama**. Di laptop, klik ikon pasang di ujung kolom alamat.
3. Di iPhone, buka lewat Safari, tekan **Bagikan**, lalu **Tambah ke Layar Utama**.

Karya hanya ada di perangkat itu, belum di Google Drive. Sebelum ganti HP atau menghapus data browser, buat berkas lewat **Lainnya, Cadangan**.

<details>
<summary>Untuk pengembang</summary>

Dibuat dengan TypeScript, React, dan Vite. Membutuhkan Node 22.

```bash
npm ci
npm run dev       # menjalankan di komputer sendiri
npm test          # uji logika
npm run build
npm run e2e       # uji di browser
npm run potret    # memperbarui gambar README, caranya di alat/potret.mts
```

Setiap perubahan di `main` diuji lalu diterbitkan ke GitHub Pages.

Masuk dengan Google aktif jika `VITE_ID_KLIEN` di `.env.production` diisi ID klien web dari Google Cloud. Jika kosong, aplikasi berjalan tanpa masuk. Salinan di alamat lain harus memakai ID klien sendiri.

- `src/model`: bentuk data halaman dan operasinya
- `src/gambar`: satu komponen SVG yang dipakai untuk layar, contoh, dan cetak
- `src/tema`: tema aplikasi, tema template, dan susunan halaman
- `src/foto`: penghapus latar, garis tepi, dan pembaca tulisan
- `src/simpan`: penyimpanan di perangkat dan cadangan
- `src/cetak`, `src/suara`, `src/bahasa`, `src/layar`

</details>

## Lisensi

[GPL-3.0-or-later](LICENSE) dengan ketentuan atribusi di [NOTICE](NOTICE). Pustaka dan huruf yang dipakai ada di [LISENSI-PUSTAKA.md](LISENSI-PUSTAKA.md). Stiker, maskot, dan musiknya buatan sendiri. Halaman jurnal yang dibuat pemakai adalah milik pemakainya.
