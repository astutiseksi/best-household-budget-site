// charts.js — KasKeluarga: grafik SVG buatan sendiri (tanpa library).
// Setiap fungsi menerima data dan mengembalikan string SVG yang aman
// disisipkan ke halaman. Warna datang dari data kategori.

function potongBusur(cx, cy, r, sudutAwal, sudutAkhir) {
  const a0 = ((sudutAwal - 90) * Math.PI) / 180;
  const a1 = ((sudutAkhir - 90) * Math.PI) / 180;
  const x0 = cx + r * Math.cos(a0);
  const y0 = cy + r * Math.sin(a0);
  const x1 = cx + r * Math.cos(a1);
  const y1 = cy + r * Math.sin(a1);
  const busurBesar = sudutAkhir - sudutAwal > 180 ? 1 : 0;
  return { x0, y0, x1, y1, busurBesar };
}

// Grafik donat alokasi pengeluaran. `irisan`: [{label, nilai, warna}].
// Mengembalikan "" bila totalnya nol.
export function grafikDonat(irisan, ukuran = 220, labelTengah = "", subLabelTengah = "") {
  const total = irisan.reduce((a, s) => a + Math.max(0, s.nilai), 0);
  if (total <= 0) return "";
  const cx = ukuran / 2;
  const cy = ukuran / 2;
  const rLuar = ukuran / 2 - 4;
  const rDalam = rLuar * 0.62;
  let sudut = 0;
  const potongan = [];
  for (const s of irisan) {
    const nilai = Math.max(0, s.nilai);
    if (nilai <= 0) continue;
    const rentang = (nilai / total) * 360;
    const akhir = sudut + rentang;
    if (rentang >= 359.9) {
      potongan.push(`<circle cx="${cx}" cy="${cy}" r="${(rLuar + rDalam) / 2}" fill="none" stroke="${s.warna}" stroke-width="${rLuar - rDalam}"><title>${s.label}</title></circle>`);
    } else {
      const luar = potongBusur(cx, cy, rLuar, sudut, akhir);
      const dalam = potongBusur(cx, cy, rDalam, sudut, akhir);
      potongan.push(
        `<path d="M ${luar.x0.toFixed(1)} ${luar.y0.toFixed(1)} A ${rLuar} ${rLuar} 0 ${luar.busurBesar} 1 ${luar.x1.toFixed(1)} ${luar.y1.toFixed(1)} ` +
          `L ${dalam.x1.toFixed(1)} ${dalam.y1.toFixed(1)} A ${rDalam} ${rDalam} 0 ${luar.busurBesar} 0 ${dalam.x0.toFixed(1)} ${dalam.y0.toFixed(1)} Z" fill="${s.warna}"><title>${s.label}</title></path>`
      );
    }
    sudut = akhir;
  }
  const tengah = labelTengah
    ? `<text x="${cx}" y="${cy - 2}" text-anchor="middle" class="donat-angka">${labelTengah}</text>` +
      `<text x="${cx}" y="${cy + 18}" text-anchor="middle" class="donat-sub">${subLabelTengah}</text>`
    : "";
  return `<svg viewBox="0 0 ${ukuran} ${ukuran}" class="grafik-donat" role="img" aria-label="Grafik donat alokasi pengeluaran">${potongan.join("")}${tengah}</svg>`;
}

// Grafik batang horizontal rencana vs realisasi per kategori.
// `baris`: [{label, rencana, realisasi, warna}]. Lebar diskalakan ke nilai terbesar.
export function grafikBatang(baris, formatLabel) {
  const maks = Math.max(1, ...baris.map((b) => Math.max(b.rencana, b.realisasi)));
  const tinggiBar = 14;
  const jarak = 30;
  const lebar = 560;
  const tinggi = baris.length * (tinggiBar * 2 + jarak) + 8;
  const elemen = [];
  baris.forEach((b, i) => {
    const y = i * (tinggiBar * 2 + jarak) + 4;
    const wRencana = Math.max(2, (b.rencana / maks) * lebar);
    const wRealisasi = Math.max(2, (b.realisasi / maks) * lebar);
    const lewat = b.realisasi > b.rencana;
    elemen.push(`<text x="0" y="${y + 11}" class="batang-label">${b.label}</text>`);
    elemen.push(`<rect x="150" y="${y}" width="${wRencana.toFixed(1)}" height="${tinggiBar}" rx="4" fill="${b.warna}" opacity="0.35"><title>Rencana ${b.label}: ${formatLabel(b.rencana)}</title></rect>`);
    elemen.push(`<rect x="150" y="${y + tinggiBar + 3}" width="${wRealisasi.toFixed(1)}" height="${tinggiBar}" rx="4" fill="${lewat ? "#d64545" : b.warna}"><title>Realisasi ${b.label}: ${formatLabel(b.realisasi)}</title></rect>`);
    elemen.push(`<text x="${(150 + Math.max(wRencana, wRealisasi) + 8).toFixed(1)}" y="${y + tinggiBar + 14}" class="batang-nilai">${formatLabel(b.realisasi)}</text>`);
  });
  return `<svg viewBox="0 0 760 ${tinggi}" class="grafik-batang" role="img" aria-label="Grafik batang rencana versus realisasi per kategori">${elemen.join("")}</svg>`;
}

// Batang bertumpuk satu baris untuk aturan 50/30/20.
// `bagian`: [{label, persen, warna}] — persen dijumlahkan apa adanya (boleh > 100, dipotong tampilannya).
export function grafikTumpuk(bagian) {
  const lebar = 720;
  const tinggi = 44;
  let x = 0;
  const elemen = [];
  for (const b of bagian) {
    const w = Math.min(lebar - x, (b.persen / 100) * lebar);
    if (w <= 0) continue;
    elemen.push(`<rect x="${x.toFixed(1)}" y="0" width="${w.toFixed(1)}" height="${tinggi}" fill="${b.warna}"><title>${b.label}: ${b.persen.toFixed(1)}%</title></rect>`);
    if (w > 56) elemen.push(`<text x="${(x + w / 2).toFixed(1)}" y="${tinggi / 2 + 5}" text-anchor="middle" class="tumpuk-label">${b.persen.toFixed(0)}%</text>`);
    x += w;
    if (x >= lebar) break;
  }
  // Penanda batas ideal 50% dan 80% (50+30).
  elemen.push(`<line x1="${lebar * 0.5}" y1="-4" x2="${lebar * 0.5}" y2="${tinggi + 4}" class="tumpuk-tanda"/>`);
  elemen.push(`<line x1="${lebar * 0.8}" y1="-4" x2="${lebar * 0.8}" y2="${tinggi + 4}" class="tumpuk-tanda"/>`);
  return `<svg viewBox="-2 -6 ${lebar + 4} ${tinggi + 12}" class="grafik-tumpuk" role="img" aria-label="Grafik alokasi aturan 50 30 20">${elemen.join("")}</svg>`;
}

// Bilah kemajuan sederhana (dipakai kartu target tabungan).
export function bilahKemajuan(persen, warna) {
  const p = Math.max(0, Math.min(100, persen));
  return `<div class="kemajuan" role="progressbar" aria-valuenow="${p.toFixed(0)}" aria-valuemin="0" aria-valuemax="100"><div class="kemajuan-isi" style="width:${p.toFixed(1)}%;background:${warna}"></div></div>`;
}
