// data.js — KasKeluarga: data awal anggaran rumah tangga (contoh keluarga nyata
// di Jakarta, November 2026). Semua angka dalam Rupiah. Data ini hanya titik
// awal: pengunjung bisa mengubah, menambah, dan menghapus baris di halaman
// Anggaran, dan semua halaman lain menghitung ulang dari data yang sama.

// Kategori pengeluaran. `kelompok` mengikuti aturan 50/30/20:
// "kebutuhan" (maks 50%), "keinginan" (maks 30%), "tabungan" (min 20%).
export const KATEGORI = [
  { id: "makanan", nama: "Makanan & Dapur", ikon: "🍚", warna: "#e07a3f", kelompok: "kebutuhan" },
  { id: "transport", nama: "Transportasi", ikon: "🛵", warna: "#3f7de0", kelompok: "kebutuhan" },
  { id: "tagihan", nama: "Tagihan & Utilitas", ikon: "💡", warna: "#e0b53f", kelompok: "kebutuhan" },
  { id: "cicilan", nama: "Cicilan & Kredit", ikon: "🏠", warna: "#9b5de5", kelompok: "kebutuhan" },
  { id: "kesehatan", nama: "Kesehatan & Anak", ikon: "🩺", warna: "#3fb27f", kelompok: "kebutuhan" },
  { id: "hiburan", nama: "Hiburan & Gaya Hidup", ikon: "🎬", warna: "#e05a7a", kelompok: "keinginan" },
  { id: "belanja", nama: "Belanja & Lainnya", ikon: "🛍️", warna: "#5ac8e0", kelompok: "keinginan" },
  { id: "tabungan", nama: "Tabungan & Investasi", ikon: "🐷", warna: "#2e9e5b", kelompok: "tabungan" },
];

export function kategoriById(id) {
  return KATEGORI.find((k) => k.id === id) || KATEGORI[KATEGORI.length - 1];
}

// Sumber pendapatan bulanan keluarga contoh: dua penghasilan tetap + sampingan.
export const PENDAPATAN_AWAL = [
  { id: "p1", nama: "Gaji Ayah (kantor logistik)", jumlah: 7200000 },
  { id: "p2", nama: "Gaji Ibu (guru honorer + les privat)", jumlah: 4100000 },
  { id: "p3", nama: "Jualan online (aksesoris HP)", jumlah: 1200000 },
];

// Baris anggaran: rencana vs realisasi per pos, per kategori.
export const ANGGARAN_AWAL = [
  { id: "a1", kategori: "makanan", nama: "Belanja pasar & supermarket mingguan", rencana: 1800000, realisasi: 1745000 },
  { id: "a2", kategori: "makanan", nama: "Beras, minyak, bumbu & gas LPG", rencana: 650000, realisasi: 612000 },
  { id: "a3", kategori: "makanan", nama: "Jajan anak & bekal sekolah", rencana: 400000, realisasi: 435000 },
  { id: "a4", kategori: "transport", nama: "Bensin motor (2 motor)", rencana: 450000, realisasi: 468000 },
  { id: "a5", kategori: "transport", nama: "Ojol & angkot", rencana: 250000, realisasi: 198000 },
  { id: "a6", kategori: "transport", nama: "Servis & pajak kendaraan", rencana: 200000, realisasi: 0 },
  { id: "a7", kategori: "tagihan", nama: "Listrik PLN (token 1.300 VA)", rencana: 450000, realisasi: 437000 },
  { id: "a8", kategori: "tagihan", nama: "Air PDAM", rencana: 120000, realisasi: 108500 },
  { id: "a9", kategori: "tagihan", nama: "Internet rumah + pulsa 2 nomor", rencana: 380000, realisasi: 380000 },
  { id: "a10", kategori: "tagihan", nama: "Iuran RT, sampah & keamanan", rencana: 75000, realisasi: 75000 },
  { id: "a11", kategori: "cicilan", nama: "KPR rumah (sisa 9 tahun)", rencana: 2350000, realisasi: 2350000 },
  { id: "a12", kategori: "cicilan", nama: "Cicilan motor (sisa 7 bulan)", rencana: 685000, realisasi: 685000 },
  { id: "a13", kategori: "kesehatan", nama: "BPJS Kesehatan (kelas 2, 4 orang)", rencana: 300000, realisasi: 300000 },
  { id: "a14", kategori: "kesehatan", nama: "SPP & buku anak (2 anak)", rencana: 550000, realisasi: 550000 },
  { id: "a15", kategori: "kesehatan", nama: "Vitamin & obat-obatan", rencana: 150000, realisasi: 96000 },
  { id: "a16", kategori: "hiburan", nama: "Makan di luar (2x sebulan)", rencana: 500000, realisasi: 545000 },
  { id: "a17", kategori: "hiburan", nama: "Langganan streaming & musik", rencana: 120000, realisasi: 120000 },
  { id: "a18", kategori: "hiburan", nama: "Jalan-jalan keluarga", rencana: 300000, realisasi: 150000 },
  { id: "a19", kategori: "belanja", nama: "Pakaian & sepatu", rencana: 250000, realisasi: 189000 },
  { id: "a20", kategori: "belanja", nama: "Perawatan diri & rumah", rencana: 200000, realisasi: 214000 },
  { id: "a21", kategori: "belanja", nama: "Hadiah & sosial (kondangan, arisan)", rencana: 300000, realisasi: 300000 },
  { id: "a22", kategori: "tabungan", nama: "Dana darurat (rekening terpisah)", rencana: 800000, realisasi: 800000 },
  { id: "a23", kategori: "tabungan", nama: "Reksa dana pasar uang", rencana: 500000, realisasi: 500000 },
  { id: "a24", kategori: "tabungan", nama: "Tabungan pendidikan anak", rencana: 400000, realisasi: 250000 },
];

// Target tabungan keluarga contoh.
export const TARGET_AWAL = [
  { id: "t1", nama: "Dana Darurat 6 Bulan", target: 30000000, terkumpul: 12750000, perBulan: 800000, warna: "#2e9e5b" },
  { id: "t2", nama: "Liburan ke Yogyakarta (4 orang)", target: 8500000, terkumpul: 3400000, perBulan: 500000, warna: "#3f7de0" },
  { id: "t3", nama: "Laptop untuk Anak Pertama", target: 6500000, terkumpul: 1950000, perBulan: 400000, warna: "#e07a3f" },
  { id: "t4", nama: "Renovasi Dapur", target: 15000000, terkumpul: 2100000, perBulan: 350000, warna: "#9b5de5" },
];

// Tips hemat spesifik dengan perkiraan penghematan per bulan (Rupiah).
export const TIPS_HEMAT = [
  { id: "h1", judul: "Masak 5 hari, bekal untuk anak", isi: "Ganti jajan dan makan siang di luar (rata-rata Rp25.000/porsi) dengan bekal dari rumah (sekitar Rp12.000/porsi). Untuk 2 anak selama 20 hari sekolah, selisihnya terasa sekali di akhir bulan.", hemat: 520000 },
  { id: "h2", judul: "Belanja mingguan dengan daftar, bukan harian", isi: "Belanja harian ke warung membuat harga satuan lebih mahal dan godaan jajan lebih besar. Satu kali belanja pasar tiap Minggu pagi dengan daftar tertulis memangkas belanja impulsif.", hemat: 300000 },
  { id: "h3", judul: "Matikan AC 2 jam lebih awal, pakai timer", isi: "AC 1 PK menyedot sekitar 800 watt. Mematikannya 2 jam lebih awal setiap malam dan memakai kipas setelahnya menghemat kurang lebih 45 kWh sebulan.", hemat: 75000 },
  { id: "h4", judul: "Audit langganan tiap 3 bulan", isi: "Streaming, aplikasi premium, dan membership gym yang jarang dipakai diam-diam menguras rekening. Coret yang tidak dipakai minimal 2 minggu terakhir.", hemat: 120000 },
  { id: "h5", judul: "Satu hari tanpa ojol tiap minggu", isi: "Ganti satu hari perjalanan ojol dengan angkot, bus kota, atau jalan kaki untuk jarak dekat. Selain hemat, badan ikut bergerak.", hemat: 160000 },
  { id: "h6", judul: "Beli kebutuhan pokok saat promo tanggal kembar", isi: "Beras, minyak, sabun, dan tisu tidak basi dalam sebulan. Beli stok 1 bulan saat promo 9.9, 10.10, dan seterusnya di e-commerce atau supermarket.", hemat: 110000 },
  { id: "h7", judul: "Aturan 24 jam untuk belanja non-pokok", isi: "Masukkan barang ke keranjang, tunggu 24 jam. Sebagian besar keinginan belanja hilang sendiri keesokan harinya — yang bertahan biasanya memang dibutuhkan.", hemat: 250000 },
  { id: "h8", judul: "Lunasi cicilan berbunga tertinggi dulu", isi: "Urutkan utang dari bunga tertinggi (biasanya kartu kredit dan pinjol legal). Setiap rupiah ekstra ke utang itu menghemat bunga bulan-bulan berikutnya.", hemat: 200000 },
  { id: "h9", judul: "Tantangan 'no spend weekend' 1x sebulan", isi: "Satu akhir pekan tanpa pengeluaran hiburan: piknik di taman kota, masak bersama, film dari langganan yang sudah dibayar. Anak-anak biasanya justru paling antusias.", hemat: 350000 },
  { id: "h10", judul: "Jual barang tak terpakai tiap kuartal", isi: "Pakaian, mainan, dan elektronik yang setahun tidak disentuh bisa jadi uang lewat marketplace. Hasilnya langsung masukkan ke dana darurat, jangan ke belanja lagi.", hemat: 150000 },
  { id: "h11", judul: "Tawar dan bandingkan sebelum servis besar", isi: "Servis motor, AC, atau perbaikan rumah: minta penawaran dari 2–3 bengkel/tukang dan tanya rincian biaya jasa vs suku cadang sebelum menyetujui.", hemat: 100000 },
  { id: "h12", judul: "Pisahkan rekening belanja dan tabungan", isi: "Begitu gaji masuk, pindahkan porsi tabungan ke rekening terpisah tanpa kartu ATM. Uang yang tidak terlihat jauh lebih jarang terpakai.", hemat: 400000 },
];
