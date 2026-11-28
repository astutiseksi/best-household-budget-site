// format.js — KasKeluarga: pemformatan angka Rupiah dan persen, plus
// perhitungan ringkas anggaran yang dipakai semua halaman.

// "Rp12.500.000" — format mata uang Indonesia dengan pemisah ribuan titik.
export function formatRupiah(nilai) {
  const bulat = Math.round(Number(nilai) || 0);
  const negatif = bulat < 0;
  const teks = String(Math.abs(bulat)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return (negatif ? "-Rp" : "Rp") + teks;
}

// Versi ringkas untuk label grafik: "Rp1,25 jt", "Rp850 rb".
export function formatRupiahSingkat(nilai) {
  const n = Number(nilai) || 0;
  if (Math.abs(n) >= 1000000) {
    const jt = n / 1000000;
    return "Rp" + (jt % 1 === 0 ? String(jt) : jt.toFixed(2).replace(".", ",").replace(/0$/, "")) + " jt";
  }
  if (Math.abs(n) >= 1000) return "Rp" + Math.round(n / 1000) + " rb";
  return "Rp" + Math.round(n);
}

// Baca masukan pengguna: terima "1.500.000", "1500000", "Rp 1,5 jt" sederhana.
export function parseRupiah(teks) {
  if (typeof teks === "number") return teks;
  const bersih = String(teks || "").replace(/[^0-9]/g, "");
  return bersih === "" ? 0 : parseInt(bersih, 10);
}

export function formatPersen(nilai, desimal = 0) {
  return (Number(nilai) || 0).toFixed(desimal).replace(".", ",") + "%";
}

// Total satu kolom ("rencana" / "realisasi") dari daftar baris anggaran.
export function totalKolom(baris, kolom) {
  return baris.reduce((acc, b) => acc + (Number(b[kolom]) || 0), 0);
}

export function totalPendapatan(pendapatan) {
  return pendapatan.reduce((acc, p) => acc + (Number(p.jumlah) || 0), 0);
}

// Jumlah bulan yang dibutuhkan untuk mencapai target dengan setoran tetap.
export function bulanKeTarget(target, terkumpul, perBulan) {
  const sisa = target - terkumpul;
  if (sisa <= 0) return 0;
  if (perBulan <= 0) return Infinity;
  return Math.ceil(sisa / perBulan);
}

// Perkiraan tanggal tercapai, ditulis dalam Bahasa Indonesia.
const NAMA_BULAN = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
export function labelBulanTercapai(jumlahBulan, dari = new Date(2026, 10, 1)) {
  if (!isFinite(jumlahBulan)) return "— (isi setoran per bulan dulu)";
  if (jumlahBulan <= 0) return "Sudah tercapai 🎉";
  const d = new Date(dari.getFullYear(), dari.getMonth() + jumlahBulan, 1);
  return NAMA_BULAN[d.getMonth()] + " " + d.getFullYear();
}
