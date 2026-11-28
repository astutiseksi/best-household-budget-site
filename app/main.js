// main.js — KasKeluarga: router hash + state bersama + semua interaksi.
// State hidup di memori halaman (tanpa jaringan, tanpa penyimpanan luar);
// mengubah angka di halaman mana pun merender ulang halaman aktif dengan
// data terbaru.

import { PENDAPATAN_AWAL, ANGGARAN_AWAL, TARGET_AWAL } from "./data.js";
import { parseRupiah, bulanKeTarget, labelBulanTercapai, formatRupiah } from "./format.js";
import { renderRingkasan, renderAnggaran, renderAturan, renderTabungan, renderTips } from "./views.js";

const state = {
  pendapatan: PENDAPATAN_AWAL.map((p) => ({ ...p })),
  anggaran: ANGGARAN_AWAL.map((b) => ({ ...b })),
  target: TARGET_AWAL.map((t) => ({ ...t })),
  persenIdeal: { kebutuhan: 50, keinginan: 30, tabungan: 20 },
  tipsDipilih: new Set(["h1", "h4", "h12"]),
};

let nomorBaru = 100;
function idBaru(prefix) {
  nomorBaru += 1;
  return prefix + nomorBaru;
}

const HALAMAN = {
  "/ringkasan": { judul: "Ringkasan", render: renderRingkasan },
  "/anggaran": { judul: "Anggaran", render: renderAnggaran },
  "/aturan": { judul: "Aturan 50/30/20", render: renderAturan },
  "/tabungan": { judul: "Tabungan", render: renderTabungan },
  "/tips": { judul: "Tips Hemat", render: renderTips },
};

function ruteSaatIni() {
  const hash = window.location.hash.replace(/^#/, "");
  return HALAMAN[hash] ? hash : "/ringkasan";
}

function render() {
  const rute = ruteSaatIni();
  const utama = document.getElementById("app");
  utama.innerHTML = HALAMAN[rute].render(state);
  document.querySelectorAll(".nav-link").forEach((a) => {
    a.classList.toggle("nav-aktif", a.getAttribute("href") === "#" + rute);
  });
  document.title = "KasKeluarga — " + HALAMAN[rute].judul;
  if (rute === "/aturan") perbaruiRingkasanGeser();
  window.scrollTo(0, 0);
}

// Ringkasan teks di bawah penggeser 50/30/20 (dihitung dari pendapatan saat ini).
function perbaruiRingkasanGeser() {
  const el = document.getElementById("ringkasan-geser");
  if (!el) return;
  const total = state.pendapatan.reduce((a, p) => a + p.jumlah, 0);
  const { kebutuhan, keinginan, tabungan } = state.persenIdeal;
  const jumlahPersen = kebutuhan + keinginan + tabungan;
  el.innerHTML =
    `Pembagian rancangan: kebutuhan <strong>${formatRupiah((total * kebutuhan) / 100)}</strong> · ` +
    `keinginan <strong>${formatRupiah((total * keinginan) / 100)}</strong> · ` +
    `tabungan <strong>${formatRupiah((total * tabungan) / 100)}</strong> ` +
    `(total ${jumlahPersen}%${jumlahPersen === 100 ? "" : " — geser sampai totalnya 100%"})`;
}

const PETA_GESER = {
  "geser-kebutuhan": ["kebutuhan", "keluaran-kebutuhan"],
  "geser-keinginan": ["keinginan", "keluaran-keinginan"],
  "geser-tabungan": ["tabungan", "keluaran-tabungan"],
};

// Satu pendengar klik terpusat untuk semua tombol dinamis.
document.addEventListener("click", (ev) => {
  const t = ev.target.closest("[data-tambah-anggaran],[data-hapus-anggaran],[data-hapus-pendapatan],[data-toggle-tips],#tambah-pendapatan");
  if (!t) return;
  if (t.id === "tambah-pendapatan") {
    state.pendapatan.push({ id: idBaru("p"), nama: "Sumber pendapatan baru", jumlah: 0 });
    render();
    return;
  }
  if (t.dataset.tambahAnggaran) {
    state.anggaran.push({ id: idBaru("a"), kategori: t.dataset.tambahAnggaran, nama: "Pos pengeluaran baru", rencana: 0, realisasi: 0 });
    render();
    return;
  }
  if (t.dataset.hapusAnggaran) {
    state.anggaran = state.anggaran.filter((b) => b.id !== t.dataset.hapusAnggaran);
    render();
    return;
  }
  if (t.dataset.hapusPendapatan) {
    state.pendapatan = state.pendapatan.filter((p) => p.id !== t.dataset.hapusPendapatan);
    render();
    return;
  }
  if (t.dataset.toggleTips) {
    const id = t.dataset.toggleTips;
    if (state.tipsDipilih.has(id)) state.tipsDipilih.delete(id);
    else state.tipsDipilih.add(id);
    render();
  }
});

// Perubahan isian: perbarui state. Untuk angka, render ulang ditunda sampai
// isian selesai diubah (change) agar fokus tidak hilang saat mengetik nama.
document.addEventListener("change", (ev) => {
  const el = ev.target;
  const d = el.dataset || {};
  if (d.pendapatanNama) {
    const p = state.pendapatan.find((x) => x.id === d.pendapatanNama);
    if (p) p.nama = el.value;
    return;
  }
  if (d.pendapatanJumlah) {
    const p = state.pendapatan.find((x) => x.id === d.pendapatanJumlah);
    if (p) p.jumlah = parseRupiah(el.value);
    render();
    return;
  }
  if (d.anggaranNama) {
    const b = state.anggaran.find((x) => x.id === d.anggaranNama);
    if (b) b.nama = el.value;
    return;
  }
  if (d.anggaranRencana || d.anggaranRealisasi) {
    const b = state.anggaran.find((x) => x.id === (d.anggaranRencana || d.anggaranRealisasi));
    if (b) {
      if (d.anggaranRencana) b.rencana = parseRupiah(el.value);
      else b.realisasi = parseRupiah(el.value);
    }
    render();
    return;
  }
  if (d.targetTarget || d.targetTerkumpul || d.targetPerbulan) {
    const t = state.target.find((x) => x.id === (d.targetTarget || d.targetTerkumpul || d.targetPerbulan));
    if (t) {
      if (d.targetTarget) t.target = parseRupiah(el.value);
      else if (d.targetTerkumpul) t.terkumpul = parseRupiah(el.value);
      else t.perBulan = parseRupiah(el.value);
    }
    render();
  }
});

// Simulasi tabungan: mengetik tambahan setoran langsung menunjukkan hasilnya
// tanpa merender ulang (agar fokus tetap di isian).
document.addEventListener("input", (ev) => {
  const el = ev.target;
  if (el.id && PETA_GESER[el.id]) {
    const [kunci, keluaranId] = PETA_GESER[el.id];
    state.persenIdeal[kunci] = Number(el.value);
    const keluaran = document.getElementById(keluaranId);
    if (keluaran) keluaran.textContent = el.value + "%";
    perbaruiRingkasanGeser();
    return;
  }
  const d = el.dataset || {};
  if (d.targetSimulasi) {
    const t = state.target.find((x) => x.id === d.targetSimulasi);
    const hasil = document.querySelector(`[data-simulasi-hasil="${d.targetSimulasi}"]`);
    if (!t || !hasil) return;
    const tambahan = parseRupiah(el.value);
    if (tambahan <= 0) {
      hasil.textContent = "Isi tambahan setoran untuk melihat target tercapai lebih cepat berapa bulan.";
      return;
    }
    const bulanBiasa = bulanKeTarget(t.target, t.terkumpul, t.perBulan);
    const bulanBaru = bulanKeTarget(t.target, t.terkumpul, t.perBulan + tambahan);
    if (!isFinite(bulanBiasa) || !isFinite(bulanBaru)) {
      hasil.textContent = "Isi dulu setoran per bulan di atas agar simulasinya bisa dihitung.";
      return;
    }
    hasil.innerHTML = `Dengan tambahan ${formatRupiah(tambahan)}/bulan, target tercapai <strong>${labelBulanTercapai(bulanBaru)}</strong> — <strong class="angka-hijau">${bulanBiasa - bulanBaru} bulan lebih cepat</strong>.`;
  }
});

window.addEventListener("hashchange", render);
render();
