// views.js — KasKeluarga: render setiap halaman (hash route) sebagai string
// HTML dari state bersama. Halaman: Ringkasan, Anggaran, Aturan 50/30/20,
// Tabungan, Tips Hemat. Semua angka dihitung ulang dari state saat dirender.

import { KATEGORI, kategoriById, TIPS_HEMAT } from "./data.js";
import { formatRupiah, formatRupiahSingkat, formatPersen, totalKolom, totalPendapatan, bulanKeTarget, labelBulanTercapai } from "./format.js";
import { grafikDonat, grafikBatang, grafikTumpuk, bilahKemajuan } from "./charts.js";

function esc(teks) {
  return String(teks ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

// Agregat per kategori dari state.
export function agregatKategori(state) {
  return KATEGORI.map((k) => {
    const baris = state.anggaran.filter((b) => b.kategori === k.id);
    return {
      ...k,
      rencana: totalKolom(baris, "rencana"),
      realisasi: totalKolom(baris, "realisasi"),
      jumlahBaris: baris.length,
    };
  });
}

// Agregat per kelompok 50/30/20 berdasarkan realisasi.
export function agregatKelompok(state) {
  const hasil = { kebutuhan: 0, keinginan: 0, tabungan: 0 };
  for (const b of state.anggaran) hasil[kategoriById(b.kategori).kelompok] += Number(b.realisasi) || 0;
  return hasil;
}

// Skor kesehatan anggaran 0–100: campuran kepatuhan 50/30/20, realisasi vs
// rencana, dan apakah masih ada sisa pendapatan.
export function skorKesehatan(state) {
  const pendapatan = totalPendapatan(state.pendapatan);
  if (pendapatan <= 0) return 0;
  const kelompok = agregatKelompok(state);
  const totalRealisasi = totalKolom(state.anggaran, "realisasi");
  const totalRencana = totalKolom(state.anggaran, "rencana");
  const pKebutuhan = (kelompok.kebutuhan / pendapatan) * 100;
  const pKeinginan = (kelompok.keinginan / pendapatan) * 100;
  const pTabungan = (kelompok.tabungan / pendapatan) * 100;
  let skor = 100;
  if (pKebutuhan > 50) skor -= Math.min(30, (pKebutuhan - 50) * 1.2);
  if (pKeinginan > 30) skor -= Math.min(25, (pKeinginan - 30) * 1.5);
  if (pTabungan < 20) skor -= Math.min(25, (20 - pTabungan) * 1.5);
  if (totalRencana > 0 && totalRealisasi > totalRencana) skor -= Math.min(15, ((totalRealisasi - totalRencana) / totalRencana) * 100);
  if (totalRealisasi > pendapatan) skor -= 15;
  return Math.max(0, Math.round(skor));
}

function labelSkor(skor) {
  if (skor >= 85) return "Sangat sehat 💪";
  if (skor >= 70) return "Cukup sehat 👍";
  if (skor >= 50) return "Perlu perhatian ⚠️";
  return "Kritis — ayo bereskan 🚨";
}

// ---------- Halaman Ringkasan ----------
export function renderRingkasan(state) {
  const pendapatan = totalPendapatan(state.pendapatan);
  const totalRencana = totalKolom(state.anggaran, "rencana");
  const totalRealisasi = totalKolom(state.anggaran, "realisasi");
  const sisa = pendapatan - totalRealisasi;
  const agregat = agregatKategori(state).filter((a) => a.realisasi > 0 || a.rencana > 0);
  const skor = skorKesehatan(state);
  const donat = grafikDonat(
    agregat.map((a) => ({ label: a.nama, nilai: a.realisasi, warna: a.warna })),
    220,
    formatRupiahSingkat(totalRealisasi),
    "terpakai bulan ini"
  );
  const batang = grafikBatang(
    agregat.map((a) => ({ label: a.nama, rencana: a.rencana, realisasi: a.realisasi, warna: a.warna })),
    formatRupiahSingkat
  );
  const legenda = agregat
    .map((a) => {
      const persen = totalRealisasi > 0 ? (a.realisasi / totalRealisasi) * 100 : 0;
      const status = a.realisasi > a.rencana ? `<span class="lencana lencana-merah">lewat ${formatRupiah(a.realisasi - a.rencana)}</span>` : `<span class="lencana lencana-hijau">aman</span>`;
      return `<li class="legenda-item"><span class="titik" style="background:${a.warna}"></span><span class="legenda-nama">${a.ikon} ${esc(a.nama)}</span><span class="legenda-angka">${formatRupiah(a.realisasi)} · ${formatPersen(persen)}</span>${status}</li>`;
    })
    .join("");
  const sumberPendapatan = state.pendapatan
    .map((p) => `<li><span>${esc(p.nama)}</span><strong>${formatRupiah(p.jumlah)}</strong></li>`)
    .join("");
  return `
  <section class="hero">
    <div>
      <h1>Anggaran Keluarga Bulan November 2026</h1>
      <p class="hero-sub">Keluarga contoh: 2 dewasa, 2 anak, tinggal di Jakarta. Semua angka di situs ini bisa diubah — buka halaman <a href="#/anggaran">Anggaran</a> dan ketik angka Anda sendiri.</p>
    </div>
    <div class="skor-kartu">
      <div class="skor-angka">${skor}<small>/100</small></div>
      <div class="skor-label">Skor kesehatan anggaran<br><strong>${labelSkor(skor)}</strong></div>
    </div>
  </section>
  <section class="kartu-grid">
    <article class="kartu-stat"><h3>Total Pendapatan</h3><p class="stat-angka">${formatRupiah(pendapatan)}</p><p class="stat-sub">dari ${state.pendapatan.length} sumber</p></article>
    <article class="kartu-stat"><h3>Rencana Pengeluaran</h3><p class="stat-angka">${formatRupiah(totalRencana)}</p><p class="stat-sub">${formatPersen(pendapatan > 0 ? (totalRencana / pendapatan) * 100 : 0)} dari pendapatan</p></article>
    <article class="kartu-stat"><h3>Realisasi Pengeluaran</h3><p class="stat-angka">${formatRupiah(totalRealisasi)}</p><p class="stat-sub">${totalRealisasi <= totalRencana ? "di bawah rencana 👍" : "di atas rencana ⚠️"}</p></article>
    <article class="kartu-stat ${sisa < 0 ? "kartu-stat-merah" : ""}"><h3>Sisa Bulan Ini</h3><p class="stat-angka">${formatRupiah(sisa)}</p><p class="stat-sub">${sisa >= 0 ? "bisa ditambah ke tabungan" : "pengeluaran melebihi pendapatan!"}</p></article>
  </section>
  <section class="dua-kolom">
    <article class="kartu">
      <h2>Alokasi Pengeluaran</h2>
      <div class="donat-bungkus">${donat}</div>
      <ul class="legenda">${legenda}</ul>
    </article>
    <article class="kartu">
      <h2>Sumber Pendapatan</h2>
      <ul class="daftar-pendapatan">${sumberPendapatan}</ul>
      <p class="catatan">Pendapatan bisa ditambah dan diubah di halaman <a href="#/anggaran">Anggaran</a>.</p>
      <h2>Rencana vs Realisasi</h2>
      <p class="catatan">Bar pucat = rencana · bar penuh = realisasi · merah = lewat anggaran.</p>
      ${batang}
    </article>
  </section>`;
}

// ---------- Halaman Anggaran ----------
export function renderAnggaran(state) {
  const pendapatan = totalPendapatan(state.pendapatan);
  const totalRencana = totalKolom(state.anggaran, "rencana");
  const totalRealisasi = totalKolom(state.anggaran, "realisasi");
  const blokPendapatan = state.pendapatan
    .map(
      (p) => `<div class="baris-form">
        <input class="input-nama" data-pendapatan-nama="${p.id}" value="${esc(p.nama)}" aria-label="Nama sumber pendapatan">
        <input class="input-angka" data-pendapatan-jumlah="${p.id}" type="number" min="0" step="1000" value="${p.jumlah}" aria-label="Jumlah pendapatan">
        <button class="tombol tombol-hapus" data-hapus-pendapatan="${p.id}" title="Hapus sumber ini">✕</button>
      </div>`
    )
    .join("");
  const blokKategori = KATEGORI.map((k) => {
    const baris = state.anggaran.filter((b) => b.kategori === k.id);
    const subRencana = totalKolom(baris, "rencana");
    const subRealisasi = totalKolom(baris, "realisasi");
    const persenPakai = subRencana > 0 ? (subRealisasi / subRencana) * 100 : 0;
    const barisHtml = baris
      .map(
        (b) => `<tr>
          <td><input class="input-nama" data-anggaran-nama="${b.id}" value="${esc(b.nama)}" aria-label="Nama pos"></td>
          <td><input class="input-angka" data-anggaran-rencana="${b.id}" type="number" min="0" step="1000" value="${b.rencana}" aria-label="Rencana"></td>
          <td><input class="input-angka" data-anggaran-realisasi="${b.id}" type="number" min="0" step="1000" value="${b.realisasi}" aria-label="Realisasi"></td>
          <td class="${b.realisasi - b.rencana > 0 ? "angka-merah" : "angka-hijau"}">${formatRupiah(b.realisasi - b.rencana)}</td>
          <td><button class="tombol tombol-hapus" data-hapus-anggaran="${b.id}" title="Hapus pos ini">✕</button></td>
        </tr>`
      )
      .join("");
    return `<article class="kartu kartu-kategori">
      <header class="kategori-head">
        <h2><span class="titik titik-besar" style="background:${k.warna}"></span>${k.ikon} ${esc(k.nama)}</h2>
        <div class="kategori-total">Rencana <strong>${formatRupiah(subRencana)}</strong> · Terpakai <strong>${formatRupiah(subRealisasi)}</strong> (${formatPersen(persenPakai)} dari rencana)</div>
      </header>
      ${bilahKemajuan(persenPakai, subRealisasi > subRencana ? "#d64545" : k.warna)}
      <table class="tabel-anggaran">
        <thead><tr><th>Pos Pengeluaran</th><th>Rencana (Rp)</th><th>Realisasi (Rp)</th><th>Selisih</th><th></th></tr></thead>
        <tbody>${barisHtml || `<tr><td colspan="5" class="sel-kosong">Belum ada pos. Tambahkan pos pertama di bawah.</td></tr>`}</tbody>
      </table>
      <button class="tombol" data-tambah-anggaran="${k.id}">+ Tambah pos di ${esc(k.nama)}</button>
    </article>`;
  }).join("");
  return `
  <section class="hero"><div><h1>Perencana Anggaran Bulanan</h1>
  <p class="hero-sub">Ubah angka langsung di tabel — ringkasan, grafik, aturan 50/30/20, dan skor kesehatan ikut berubah seketika. Selisih merah berarti realisasi melewati rencana.</p></div></section>
  <article class="kartu">
    <h2>💰 Pendapatan Bulanan</h2>
    ${blokPendapatan}
    <button class="tombol" id="tambah-pendapatan">+ Tambah sumber pendapatan</button>
    <p class="total-baris">Total pendapatan: <strong>${formatRupiah(pendapatan)}</strong> · Total rencana: <strong>${formatRupiah(totalRencana)}</strong> · Total realisasi: <strong>${formatRupiah(totalRealisasi)}</strong> · Sisa: <strong class="${pendapatan - totalRealisasi < 0 ? "angka-merah" : "angka-hijau"}">${formatRupiah(pendapatan - totalRealisasi)}</strong></p>
  </article>
  ${blokKategori}`;
}

// ---------- Halaman Aturan 50/30/20 ----------
export function renderAturan(state) {
  const pendapatan = totalPendapatan(state.pendapatan);
  const kelompok = agregatKelompok(state);
  const pKeb = pendapatan > 0 ? (kelompok.kebutuhan / pendapatan) * 100 : 0;
  const pKei = pendapatan > 0 ? (kelompok.keinginan / pendapatan) * 100 : 0;
  const pTab = pendapatan > 0 ? (kelompok.tabungan / pendapatan) * 100 : 0;
  const tumpukAktual = grafikTumpuk([
    { label: "Kebutuhan", persen: pKeb, warna: "#e07a3f" },
    { label: "Keinginan", persen: pKei, warna: "#5ac8e0" },
    { label: "Tabungan", persen: pTab, warna: "#2e9e5b" },
  ]);
  const tumpukIdeal = grafikTumpuk([
    { label: "Kebutuhan", persen: 50, warna: "#e07a3f" },
    { label: "Keinginan", persen: 30, warna: "#5ac8e0" },
    { label: "Tabungan", persen: 20, warna: "#2e9e5b" },
  ]);
  function kartuHitung(judul, persenAktual, batas, jumlahAktual, mode) {
    const target = (pendapatan * batas) / 100;
    const selisih = jumlahAktual - target;
    const pesan =
      mode === "maks"
        ? selisih > 0
          ? `Melebihi batas ideal sebesar <strong class="angka-merah">${formatRupiah(selisih)}</strong>. Geser sebagian ke tabungan.`
          : `Masih di dalam batas ideal. Sisa ruang: <strong class="angka-hijau">${formatRupiah(-selisih)}</strong>.`
        : selisih < 0
          ? `Kurang <strong class="angka-merah">${formatRupiah(-selisih)}</strong> dari target minimal. Tambahkan sedikit demi sedikit tiap bulan.`
          : `Sudah melewati target minimal sebesar <strong class="angka-hijau">${formatRupiah(selisih)}</strong>. Pertahankan!`;
    return `<article class="kartu kartu-aturan">
      <h3>${judul}</h3>
      <p class="aturan-persen">${formatPersen(persenAktual, 1)} <small>dari pendapatan</small></p>
      <p>Aktual: <strong>${formatRupiah(jumlahAktual)}</strong><br>Ideal (${batas}%): <strong>${formatRupiah(target)}</strong></p>
      <p>${pesan}</p>
    </article>`;
  }
  return `
  <section class="hero"><div><h1>Kalkulator Aturan 50/30/20</h1>
  <p class="hero-sub">Aturan praktis membagi pendapatan bersih: maksimal <strong>50% kebutuhan</strong>, maksimal <strong>30% keinginan</strong>, minimal <strong>20% tabungan &amp; investasi</strong>. Geser penggeser di bawah untuk merancang ulang pembagian ideal keluarga Anda — angka rupiahnya dihitung langsung.</p></div></section>
  <article class="kartu">
    <h2>Rancang Pembagian Anda</h2>
    <div class="geser-baris">
      <label for="geser-kebutuhan">Kebutuhan <output id="keluaran-kebutuhan">${state.persenIdeal.kebutuhan}%</output></label>
      <input type="range" id="geser-kebutuhan" min="30" max="70" step="1" value="${state.persenIdeal.kebutuhan}">
    </div>
    <div class="geser-baris">
      <label for="geser-keinginan">Keinginan <output id="keluaran-keinginan">${state.persenIdeal.keinginan}%</output></label>
      <input type="range" id="geser-keinginan" min="5" max="50" step="1" value="${state.persenIdeal.keinginan}">
    </div>
    <div class="geser-baris">
      <label for="geser-tabungan">Tabungan <output id="keluaran-tabungan">${state.persenIdeal.tabungan}%</output></label>
      <input type="range" id="geser-tabungan" min="5" max="50" step="1" value="${state.persenIdeal.tabungan}">
    </div>
    <p id="ringkasan-geser" class="total-baris"></p>
    <p class="catatan">Pembagian standar 50/30/20 adalah titik awal, bukan hukum. Keluarga dengan KPR besar di kota besar wajar memakai 60/20/20 dulu, lalu bergerak perlahan ke 50/30/20.</p>
  </article>
  <article class="kartu">
    <h2>Pembagian Aktual Bulan Ini</h2>
    ${tumpukAktual}
    <div class="tumpuk-legenda"><span><i class="titik" style="background:#e07a3f"></i>Kebutuhan ${formatPersen(pKeb, 1)}</span><span><i class="titik" style="background:#5ac8e0"></i>Keinginan ${formatPersen(pKei, 1)}</span><span><i class="titik" style="background:#2e9e5b"></i>Tabungan ${formatPersen(pTab, 1)}</span></div>
    <h2 class="judul-dalam">Pembagian Ideal 50/30/20</h2>
    ${tumpukIdeal}
    <div class="tumpuk-legenda"><span>Garis penanda di 50% dan 80%</span></div>
  </article>
  <section class="kartu-grid kartu-grid-3">
    ${kartuHitung("🧺 Kebutuhan (maks 50%)", pKeb, 50, kelompok.kebutuhan, "maks")}
    ${kartuHitung("🎬 Keinginan (maks 30%)", pKei, 30, kelompok.keinginan, "maks")}
    ${kartuHitung("🐷 Tabungan (min 20%)", pTab, 20, kelompok.tabungan, "min")}
  </section>
  <article class="kartu">
    <h2>Apa yang masuk ke mana?</h2>
    <div class="tiga-kolom-teks">
      <div><h3>Kebutuhan</h3><p>Beras dan lauk, sewa/KPR, listrik, air, transport kerja, BPJS, SPP anak, cicilan pokok. Pengeluaran yang tetap jalan walau penghasilan turun.</p></div>
      <div><h3>Keinginan</h3><p>Makan di luar, streaming, jalan-jalan, pakaian mengikuti tren, gadget baru. Enak, tapi bisa ditunda tanpa mengganggu hidup.</p></div>
      <div><h3>Tabungan</h3><p>Dana darurat, reksa dana, tabungan pendidikan, tambahan modal usaha. Dibayar pertama kali saat gaji masuk — bukan dari sisa.</p></div>
    </div>
  </article>`;
}

// ---------- Halaman Tabungan ----------
export function renderTabungan(state) {
  const kartu = state.target
    .map((t) => {
      const persen = t.target > 0 ? (t.terkumpul / t.target) * 100 : 0;
      const bulan = bulanKeTarget(t.target, t.terkumpul, t.perBulan);
      return `<article class="kartu kartu-target">
        <header class="target-head"><h3>${esc(t.nama)}</h3><span class="lencana" style="background:${t.warna}">${formatPersen(persen)} tercapai</span></header>
        ${bilahKemajuan(persen, t.warna)}
        <p class="target-angka">Terkumpul <strong>${formatRupiah(t.terkumpul)}</strong> dari <strong>${formatRupiah(t.target)}</strong><br>
        Sisa ${formatRupiah(Math.max(0, t.target - t.terkumpul))} · Setoran ${formatRupiah(t.perBulan)}/bulan · Perkiraan tercapai: <strong>${labelBulanTercapai(bulan)}</strong></p>
        <div class="baris-form">
          <label class="label-kecil">Target (Rp)<input class="input-angka" type="number" min="0" step="100000" value="${t.target}" data-target-target="${t.id}"></label>
          <label class="label-kecil">Terkumpul (Rp)<input class="input-angka" type="number" min="0" step="50000" value="${t.terkumpul}" data-target-terkumpul="${t.id}"></label>
          <label class="label-kecil">Setoran/bulan (Rp)<input class="input-angka" type="number" min="0" step="50000" value="${t.perBulan}" data-target-perbulan="${t.id}"></label>
        </div>
        <div class="baris-form">
          <label class="label-kecil">Simulasi tambah setoran (Rp)<input class="input-angka" type="number" min="0" step="50000" value="0" data-target-simulasi="${t.id}"></label>
          <p class="simulasi-hasil" data-simulasi-hasil="${t.id}">Isi tambahan setoran untuk melihat target tercapai lebih cepat berapa bulan.</p>
        </div>
      </article>`;
    })
    .join("");
  const totalTarget = state.target.reduce((a, t) => a + t.target, 0);
  const totalTerkumpul = state.target.reduce((a, t) => a + t.terkumpul, 0);
  const totalSetoran = state.target.reduce((a, t) => a + t.perBulan, 0);
  return `
  <section class="hero"><div><h1>Target Tabungan Keluarga</h1>
  <p class="hero-sub">Empat target berjalan bersamaan. Ubah angka target, tabungan terkumpul, atau setoran bulanan — perkiraan bulan tercapainya dihitung ulang seketika. Coba juga simulasi menambah setoran.</p></div></section>
  <section class="kartu-grid kartu-grid-3">
    <article class="kartu-stat"><h3>Total Semua Target</h3><p class="stat-angka">${formatRupiah(totalTarget)}</p></article>
    <article class="kartu-stat"><h3>Sudah Terkumpul</h3><p class="stat-angka">${formatRupiah(totalTerkumpul)}</p><p class="stat-sub">${formatPersen(totalTarget > 0 ? (totalTerkumpul / totalTarget) * 100 : 0, 1)} dari total target</p></article>
    <article class="kartu-stat"><h3>Total Setoran / Bulan</h3><p class="stat-angka">${formatRupiah(totalSetoran)}</p></article>
  </section>
  <section class="dua-kolom">${kartu}</section>
  <article class="kartu">
    <h2>Urutan prioritas yang disarankan</h2>
    <ol class="daftar-nomor">
      <li><strong>Dana darurat dulu sampai 3 bulan pengeluaran</strong> (keluarga contoh: sekitar Rp15 juta), baru naikkan ke 6 bulan.</li>
      <li><strong>Target bertenggat tetap</strong> (SPP, laptop anak untuk sekolah) menyusul, karena tanggalnya tidak bisa digeser.</li>
      <li><strong>Target gaya hidup</strong> (liburan, renovasi) terakhir — dan boleh dipotong sementara saat ada kebutuhan mendesak.</li>
    </ol>
  </article>`;
}

// ---------- Halaman Tips Hemat ----------
export function renderTips(state) {
  const dipilih = TIPS_HEMAT.filter((t) => state.tipsDipilih.has(t.id));
  const totalHemat = dipilih.reduce((a, t) => a + t.hemat, 0);
  const kartu = TIPS_HEMAT.map((t) => {
    const aktif = state.tipsDipilih.has(t.id);
    return `<article class="kartu kartu-tips ${aktif ? "kartu-tips-aktif" : ""}">
      <header class="tips-head"><h3>${esc(t.judul)}</h3><span class="lencana lencana-hijau">hemat ±${formatRupiah(t.hemat)}/bln</span></header>
      <p>${esc(t.isi)}</p>
      <button class="tombol ${aktif ? "tombol-aktif" : ""}" data-toggle-tips="${t.id}">${aktif ? "✓ Sedang diterapkan — klik untuk batal" : "Terapkan tips ini"}</button>
    </article>`;
  }).join("");
  return `
  <section class="hero"><div><h1>Tips Hemat yang Benar-Benar Kepakai</h1>
  <p class="hero-sub">Dua belas kebiasaan konkret dengan perkiraan penghematan per bulan untuk keluarga contoh. Tandai yang sedang Anda terapkan — total potensi hematnya dihitung di bawah.</p></div></section>
  <article class="kartu kartu-total-hemat">
    <h2>Potensi hemat dari tips yang diterapkan: <strong class="angka-hijau">${formatRupiah(totalHemat)} / bulan</strong></h2>
    <p>${dipilih.length} dari ${TIPS_HEMAT.length} tips aktif. Setahun penuh, itu setara <strong>${formatRupiah(totalHemat * 12)}</strong> — cukup untuk menutup target Liburan ke Yogyakarta dan Laptop Anak sekaligus. Arahkan hasil hematnya ke halaman <a href="#/tabungan">Tabungan</a>, jangan biarkan menguap jadi belanja lain.</p>
  </article>
  <section class="dua-kolom">${kartu}</section>`;
}
