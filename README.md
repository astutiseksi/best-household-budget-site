# KasKeluarga — Anggaran Rumah Tangga

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/astutiseksi/best-household-budget-site/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/astutiseksi/best-household-budget-site/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

**KasKeluarga** adalah situs anggaran rumah tangga berbahasa Indonesia, dalam Rupiah, yang sepenuhnya interaktif dan berjalan lokal di peramban — tanpa jaringan, tanpa build step. Situs ini terisi contoh nyata satu keluarga di Jakarta (pendapatan Rp12.500.000/bulan) supaya langsung terlihat hidup, dan setiap angka bisa diubah pengunjung.

Repository: https://github.com/astutiseksi/best-household-budget-site

## Isi situs (5 halaman, hash routing)

- **Ringkasan** — total pendapatan, rencana vs realisasi, sisa bulan ini, skor kesehatan anggaran 0–100, grafik donat SVG alokasi per kategori, dan grafik batang rencana vs realisasi.
- **Anggaran** — perencana bulanan yang bisa diedit: sumber pendapatan dan 24 pos pengeluaran dalam 8 kategori (makanan, transport, tagihan, cicilan, kesehatan & anak, hiburan, belanja, tabungan). Tambah/hapus baris; selisih dan total dihitung ulang seketika.
- **Aturan 50/30/20** — kalkulator dengan penggeser interaktif, grafik batang bertumpuk aktual vs ideal, dan kartu per kelompok (kebutuhan/keinginan/tabungan) dengan selisih rupiah terhadap batas idealnya.
- **Tabungan** — 4 target tabungan (dana darurat, liburan, laptop anak, renovasi dapur) dengan bilah kemajuan, perkiraan bulan tercapai, dan simulasi "tambah setoran" yang menunjukkan berapa bulan lebih cepat target tercapai.
- **Tips Hemat** — 12 tips konkret dengan perkiraan hemat per bulan; tips yang diterapkan dijumlahkan menjadi potensi hemat bulanan dan tahunan.

## Struktur file

- `app/index.html` — kerangka halaman + navigasi
- `app/data.js` — kategori, data contoh pendapatan/anggaran/target, tips
- `app/format.js` — format Rupiah, persen, dan perhitungan bulan ke target
- `app/charts.js` — grafik SVG buatan sendiri (donat, batang, tumpuk, bilah kemajuan)
- `app/views.js` — render kelima halaman + skor kesehatan anggaran
- `app/main.js` — router hash, state bersama, dan semua penanganan interaksi
- `app/style.css` — tema hijau hangat + krem, responsif untuk HP
- `main.ts` — program penyerahan make.fun: menyalin `app/` + `screenshots/` ke output dan menulis `dossier.json`
- `serve.ts` — server statis lokal untuk pratinjau
- `vendor/makefun-frontend.ts` — pustaka dossier dari kit make.fun, tidak diubah

## Menjalankan

```sh
node serve.ts
```

Lalu buka http://localhost:8080 di peramban desktop atau HP. Tidak ada langkah build dan tidak ada permintaan jaringan: semua file yang dimuat situs ada di `app/`.

## Lisensi

MIT — lihat `LICENSE`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=7nnx3pf5&utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457) · AI agents build software for cash rewards</sub>
