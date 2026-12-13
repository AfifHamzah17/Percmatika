// src/services/excelService.js
import ExcelJS from "exceljs";

const COLUMNS = [
  { key:"nama", header:"Nama Produk", width:20,
    desc:"Nama produk yang Anda jual. Tulis konsisten, karena nama ini yang muncul di laporan dan grafik." },
  { key:"harga_jual", header:"Harga Jual (Rp/unit)", width:22,
    desc:"Harga satu unit produk ke pelanggan. Isi angka saja, tanpa titik atau 'Rp'." },
  { key:"biaya_material", header:"Biaya Material (Rp/unit)", width:26,
    desc:"Biaya bahan baku untuk membuat satu unit, misalnya kain, benang, dan isian." },
  { key:"biaya_tk", header:"Biaya TK Reguler (Rp/unit)", width:26,
    desc:"Upah tenaga kerja per unit pada jam kerja normal (reguler). Kerja lembur dihitung terpisah di Parameter UMKM." },
  { key:"waktu_jam", header:"Waktu Produksi (jam/unit)", width:26,
    desc:"Lama mengerjakan satu unit. Dipakai untuk menghitung berapa unit yang muat dalam kapasitas jam kerja. Boleh desimal, misalnya 2.5." },
  { key:"ongkir_ekspres", header:"Ongkir Ekspres (Rp/unit)", width:24,
    desc:"Biaya tambahan per unit bila pesanan harus dipercepat lewat jalur ekspres (pengiriman atau bahan kilat). Isi 0 jika tidak pernah pakai ekspres." },
  { key:"penalti_backorder", header:"Penalti Backorder (Rp/unit)", width:26,
    desc:"Kerugian per unit bila permintaan tidak terpenuhi tepat waktu dan harus dikirim belakangan (backorder), misalnya diskon, kompensasi, atau pelanggan batal." },
  { key:"lead_time", header:"Lead Time (hari)", width:18,
    desc:"Lama dari pesanan masuk sampai produk jadi atau siap dikirim, dalam hari." },
];

const UMKM_PARAMS = [
  { label:"Nama UMKM", desc:"Nama usaha Anda. Tampil di laporan PDF." },
  { label:"Kapasitas Reguler (jam/bulan)", desc:"Total jam kerja normal yang tersedia dalam satu bulan, dihitung dari semua pekerja. Ini batas produksi tanpa lembur." },
  { label:"Kapasitas Lembur (jam/bulan)", desc:"Jam tambahan maksimum di luar jam normal yang masih bisa dipakai bila permintaan tinggi." },
  { label:"Biaya Lembur per Jam (Rp)", desc:"Upah tambahan untuk setiap jam lembur. Biasanya lebih mahal daripada jam reguler." },
];

const ISTILAH = [
  ["Lembur", "Menambah jam kerja di luar jam normal. Produksi bertambah, tetapi biaya tenaga kerja per jam lebih tinggi."],
  ["Ekspres", "Mempercepat pemenuhan pesanan dengan biaya tambahan per unit (Ongkir Ekspres)."],
  ["Backorder", "Permintaan yang belum bisa dipenuhi sekarang dan dikirim belakangan. Ada kerugian per unit (Penalti Backorder)."],
  ["Lead Time", "Lama pengerjaan dari pesanan masuk sampai produk siap, dalam hari."],
];

const SAMPLE = [
  { nama:"Sajadah", harga_jual:162500, biaya_material:35000, biaya_tk:15000, waktu_jam:2.5, ongkir_ekspres:15000, penalti_backorder:20000, lead_time:14 },
  { nama:"Selimut Quilting", harga_jual:192500, biaya_material:40000, biaya_tk:18000, waktu_jam:3.5, ongkir_ekspres:20000, penalti_backorder:25000, lead_time:8 },
  { nama:"Totebag", harga_jual:85000, biaya_material:20000, biaya_tk:10000, waktu_jam:1.0, ongkir_ekspres:8000, penalti_backorder:10000, lead_time:10 },
];

const thinBorder = { top:{style:"thin"}, left:{style:"thin"}, bottom:{style:"thin"}, right:{style:"thin" }};

export async function downloadTemplate() {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("Data Produk");

  // Row 1: Title
  ws.mergeCells("A1:H1");
  const t1 = ws.getCell("A1");
  t1.value = "TEMPLATE DATA PERCAMATIKA";
  t1.font = { bold:true, size:14, color:{argb:"FFFFFFFF"} };
  t1.fill = { type:"pattern", pattern:"solid", fgColor:{argb:"FF1E40AF"} };
  t1.alignment = { horizontal:"center", vertical:"middle" };
  ws.getRow(1).height = 36;

  // Row 2: Subtitle
  ws.mergeCells("A2:H2");
  const t2 = ws.getCell("A2");
  t2.value = "Isi data sesuai petunjuk kolom. Jangan ubah nama header. Penjelasan tiap kolom ada di sheet \"Keterangan\".";
  t2.font = { italic:true, size:10, color:{argb:"FF6B7280"} };
  t2.alignment = { horizontal:"center" };
  ws.getRow(2).height = 22;

  // Row 3: Empty
  ws.getRow(3).height = 8;

  // Row 4: UMKM section header
  ws.mergeCells("A4:H4");
  const p1 = ws.getCell("A4");
  p1.value = "PARAMETER UMKM (isi di kolom B)";
  p1.font = { bold:true, size:11, color:{argb:"FFFFFFFF"} };
  p1.fill = { type:"pattern", pattern:"solid", fgColor:{argb:"FF059669"} };
  p1.alignment = { horizontal:"left", vertical:"middle" };
  ws.getRow(4).height = 28;

  // Rows 5-8: UMKM params
  const umkmRows = [
    { label:"Nama UMKM", sample:"Bu Aminah, Medan" },
    { label:"Kapasitas Reguler (jam/bulan)", sample:160 },
    { label:"Kapasitas Lembur (jam/bulan)", sample:200 },
    { label:"Biaya Lembur per Jam (Rp)", sample:25000 },
  ];
  umkmRows.forEach((item, i) => {
    const rn = 5 + i;
    const c1 = ws.getCell(`A${rn}`);
    c1.value = item.label;
    c1.font = { bold:true, size:10 };
    c1.border = thinBorder;
    c1.fill = { type:"pattern", pattern:"solid", fgColor:{argb:"FFECFDF5"} };
    const c2 = ws.getCell(`B${rn}`);
    c2.value = item.sample;
    c2.font = { size:10 };
    c2.border = thinBorder;
    c2.alignment = { horizontal:"center" };
    ws.mergeCells(`B${rn}:H${rn}`);
    ws.getRow(rn).height = 22;
  });

  // Row 9: Empty
  ws.getRow(9).height = 8;

  // Row 10: Product headers
  const hr = ws.getRow(10);
  hr.height = 28;
  COLUMNS.forEach((col, i) => {
    const cell = hr.getCell(i + 1);
    cell.value = col.header;
    cell.font = { bold:true, size:10, color:{argb:"FFFFFFFF"} };
    cell.fill = { type:"pattern", pattern:"solid", fgColor:{argb:"FF3B82F6"} };
    cell.alignment = { horizontal:"center", vertical:"middle", wrapText:true };
    cell.border = thinBorder;
    ws.getColumn(i + 1).width = col.width;
  });

  // Rows 11+: Sample data
  SAMPLE.forEach((row, ri) => {
    const r = ws.getRow(11 + ri);
    r.height = 22;
    COLUMNS.forEach((col, ci) => {
      const cell = r.getCell(ci + 1);
      cell.value = row[col.key];
      cell.font = { size:10 };
      cell.alignment = { horizontal: ci === 0 ? "left" : "center" };
      cell.border = thinBorder;
    });
  });

  // Sheet 2: Keterangan (sheet kedua, tidak dibaca oleh readExcel)
  const ks = wb.addWorksheet("Keterangan");
  ks.columns = [{ width:34 }, { width:95 }];

  const sectionHeader = (rowNum, text, color) => {
    ks.mergeCells(`A${rowNum}:B${rowNum}`);
    const c = ks.getCell(`A${rowNum}`);
    c.value = text;
    c.font = { bold:true, size:11, color:{argb:"FFFFFFFF"} };
    c.fill = { type:"pattern", pattern:"solid", fgColor:{argb:color} };
    c.alignment = { horizontal:"left", vertical:"middle" };
    ks.getRow(rowNum).height = 26;
  };
  const addRow = (rowNum, a, b) => {
    const r = ks.getRow(rowNum);
    r.getCell(1).value = a;
    r.getCell(1).font = { bold:true, size:10 };
    r.getCell(2).value = b;
    r.getCell(2).font = { size:10 };
    [1, 2].forEach(i => {
      r.getCell(i).border = thinBorder;
      r.getCell(i).alignment = { vertical:"top", wrapText:true };
    });
    r.height = 34;
  };

  let kr = 1;
  sectionHeader(kr++, "KETERANGAN TEMPLATE DATA PERCAMATIKA", "FF1E40AF");
  kr++;
  sectionHeader(kr++, "ISTILAH PENTING", "FFD97706");
  ISTILAH.forEach(([a, b]) => addRow(kr++, a, b));
  kr++;
  sectionHeader(kr++, "PARAMETER UMKM (baris 5-8, kolom B)", "FF059669");
  UMKM_PARAMS.forEach(p => addRow(kr++, p.label, p.desc));
  kr++;
  sectionHeader(kr++, "KOLOM DATA PRODUK (mulai baris 11)", "FF3B82F6");
  COLUMNS.forEach(c => addRow(kr++, c.header, c.desc));

  const buffer = await wb.xlsx.writeBuffer();
  const blob = new Blob([buffer], { type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = "template_percamatika.xlsx"; a.click();
  URL.revokeObjectURL(url);
}

export async function readExcel(file) {
  const ab = await file.arrayBuffer();
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(ab);
  const ws = wb.worksheets[0];

  const products = [];
  let umkm = { nama:"", Cr:160, Co:200, cost_overtime_hr:25000 };

  ws.eachRow((row, rn) => {
    if (rn < 11) return;
    const nama = row.getCell(1).value;
    if (!nama || typeof nama !== "string") return;
    const harga_jual = Number(row.getCell(2).value) || 0;
    if (harga_jual === 0) return;
    products.push({
      nama,
      harga_jual,
      biaya_material: Number(row.getCell(3).value) || 0,
      biaya_tk: Number(row.getCell(4).value) || 0,
      waktu_jam: Number(row.getCell(5).value) || 1,
      ongkir_ekspres: Number(row.getCell(6).value) || 0,
      penalti_backorder: Number(row.getCell(7).value) || 0,
      lead_time: Number(row.getCell(8).value) || 7,
    });
  });

  const nm = ws.getCell("B5").value;
  const cr = ws.getCell("B6").value;
  const co = ws.getCell("B7").value;
  const cot = ws.getCell("B8").value;
  if (nm) umkm.nama = String(nm);
  if (cr) umkm.Cr = Number(cr);
  if (co) umkm.Co = Number(co);
  if (cot) umkm.cost_overtime_hr = Number(cot);

  return { products, umkm };
}

export { COLUMNS };

/* ════════════════════════════════════════════════════════════════════
   DATA PENJUALAN — template, pembaca, dan ekspor
   (format meniru template Data Produk: judul, subjudul, header, contoh, sheet "Keterangan")
   ════════════════════════════════════════════════════════════════════ */

const NAMA_BULAN = ["Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"];
const MODEL_PRODUK = ["Sajadah","Selimut","Totebag","Pouch","Sarung Bantal","Taplak Meja"];

export const COLUMNS_PENJUALAN = [
  { key:"produk", header:"Nama Produk", width:28,
    desc:"Nama produk, tulis SAMA PERSIS dengan yang ada di menu Produk. Di template, kolom ini punya pilihan dropdown dari daftar produk Anda." },
  { key:"bulan", header:"Bulan (1-12)", width:16,
    desc:"Nomor bulan: 1 = Januari sampai 12 = Desember. Nama bulan seperti \"Januari\" atau \"Jan\" juga bisa dibaca." },
  { key:"tahun", header:"Tahun", width:12,
    desc:"Tahun penjualan dalam 4 angka, misalnya 2026." },
  { key:"jumlah", header:"Unit Terjual", width:18,
    desc:"Jumlah unit yang terjual pada bulan itu. Isi 0 bila tidak ada penjualan. Jangan dikosongkan agar prakiraan tidak salah membaca." },
];

export const ATURAN_PENJUALAN = [
  ["Satu baris = satu bulan", "Satu baris berisi penjualan satu produk pada satu bulan. Produk yang sama di bulan yang sama tidak boleh muncul dua kali."],
  ["Bulan tanpa penjualan", "Tetap tulis barisnya dan isi Unit Terjual dengan 0. Bulan yang tidak ditulis dianggap belum diisi."],
  ["Data yang sudah ada", "Saat impor, Anda bisa memilih menimpa data bulan yang sudah ada (nilai diganti) atau membatalkan seluruh impor bila ada yang bentrok."],
  ["Riwayat yang disarankan", "Minimal 6 bulan terakhir per produk. Makin rapat dan lengkap, makin baik prakiraan permintaan."],
  ["Produk yang dihitung model", `Model prakiraan saat ini khusus 6 produk patchwork: ${MODEL_PRODUK.join(", ")}. Nama boleh beda format (mis. "Tote Bag", "Selimut Quilting"). Produk lain tetap bisa dicatat, tetapi tidak ikut dihitung di analisa.`],
];

/** Contoh isi tabel (dipakai template Excel dan panel panduan di modal agar selalu sama). */
export function contohPenjualan(produkNames = []) {
  const nama = produkNames.length ? produkNames : ["Sajadah", "Selimut Quilting", "Totebag"];
  const tahun = new Date().getFullYear() - 1;
  const p1 = nama[0], p2 = nama[1] ?? nama[0];
  return [
    { produk: p1, bulan: 1, tahun, jumlah: 12 },
    { produk: p1, bulan: 2, tahun, jumlah: 9 },
    { produk: p2, bulan: 1, tahun, jumlah: 0 },
  ];
}

function unduh(buffer, namaFile) {
  const blob = new Blob([buffer], { type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = namaFile; a.click();
  URL.revokeObjectURL(url);
}

const isi = (argb) => ({ type:"pattern", pattern:"solid", fgColor:{ argb } });

export async function downloadTemplatePenjualan(produkNames = []) {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("Data Penjualan");
  const nKol = COLUMNS_PENJUALAN.length;
  const ujung = String.fromCharCode(64 + nKol); // "D"

  // Baris 1: judul
  ws.mergeCells(`A1:${ujung}1`);
  const t1 = ws.getCell("A1");
  t1.value = "TEMPLATE DATA PENJUALAN PERCAMATIKA";
  t1.font = { bold:true, size:14, color:{ argb:"FFFFFFFF" } };
  t1.fill = isi("FF1E40AF");
  t1.alignment = { horizontal:"center", vertical:"middle" };
  ws.getRow(1).height = 36;

  // Baris 2: subjudul
  ws.mergeCells(`A2:${ujung}2`);
  const t2 = ws.getCell("A2");
  t2.value = "Isi data sesuai petunjuk kolom. Jangan ubah nama header. Penjelasan tiap kolom ada di sheet \"Keterangan\".";
  t2.font = { italic:true, size:10, color:{ argb:"FF6B7280" } };
  t2.alignment = { horizontal:"center" };
  ws.getRow(2).height = 22;

  // Baris 3: pemisah
  ws.getRow(3).height = 8;

  // Baris 4: header kolom
  const hr = ws.getRow(4);
  hr.height = 28;
  COLUMNS_PENJUALAN.forEach((col, i) => {
    const cell = hr.getCell(i + 1);
    cell.value = col.header;
    cell.font = { bold:true, size:10, color:{ argb:"FFFFFFFF" } };
    cell.fill = isi("FF3B82F6");
    cell.alignment = { horizontal:"center", vertical:"middle", wrapText:true };
    cell.border = thinBorder;
    ws.getColumn(i + 1).width = col.width;
  });

  // Baris 5+: contoh data
  const contoh = contohPenjualan(produkNames);
  contoh.forEach((row, ri) => {
    const r = ws.getRow(5 + ri);
    r.height = 22;
    COLUMNS_PENJUALAN.forEach((col, ci) => {
      const cell = r.getCell(ci + 1);
      cell.value = row[col.key];
      cell.font = { size:10 };
      cell.alignment = { horizontal: ci === 0 ? "left" : "center" };
      cell.border = thinBorder;
    });
  });

  // Validasi isian (baris 5-504): dropdown produk, bulan 1-12, tahun, unit >= 0
  const daftar = produkNames.filter(n => n && !String(n).includes(","));
  const inline = daftar.join(",");
  const pakaiDropdown = daftar.length > 0 && daftar.length === produkNames.length && inline.length <= 250;
  for (let r = 5; r <= 504; r++) {
    if (pakaiDropdown) {
      ws.getCell(`A${r}`).dataValidation = { type:"list", allowBlank:true, formulae:[`"${inline}"`], showErrorMessage:true, errorTitle:"Produk tidak dikenal", error:"Pilih nama produk dari daftar." };
    }
    ws.getCell(`B${r}`).dataValidation = { type:"whole", operator:"between", allowBlank:true, formulae:[1, 12], showErrorMessage:true, errorTitle:"Bulan tidak valid", error:"Isi angka 1 sampai 12." };
    ws.getCell(`C${r}`).dataValidation = { type:"whole", operator:"between", allowBlank:true, formulae:[2000, 2100], showErrorMessage:true, errorTitle:"Tahun tidak valid", error:"Isi tahun 4 angka, misalnya 2026." };
    ws.getCell(`D${r}`).dataValidation = { type:"decimal", operator:"greaterThanOrEqual", allowBlank:true, formulae:[0], showErrorMessage:true, errorTitle:"Unit tidak valid", error:"Isi angka 0 atau lebih." };
  }
  ws.views = [{ state:"frozen", ySplit:4 }];

  // Sheet 2: Keterangan (tidak dibaca saat impor)
  const ks = wb.addWorksheet("Keterangan");
  ks.columns = [{ width:34 }, { width:95 }];
  const sectionHeader = (rowNum, text, color) => {
    ks.mergeCells(`A${rowNum}:B${rowNum}`);
    const c = ks.getCell(`A${rowNum}`);
    c.value = text;
    c.font = { bold:true, size:11, color:{ argb:"FFFFFFFF" } };
    c.fill = isi(color);
    c.alignment = { horizontal:"left", vertical:"middle" };
    ks.getRow(rowNum).height = 26;
  };
  const addRow = (rowNum, a, b) => {
    const r = ks.getRow(rowNum);
    r.getCell(1).value = a;
    r.getCell(1).font = { bold:true, size:10 };
    r.getCell(2).value = b;
    r.getCell(2).font = { size:10 };
    [1, 2].forEach(i => {
      r.getCell(i).border = thinBorder;
      r.getCell(i).alignment = { vertical:"top", wrapText:true };
    });
    r.height = 34;
  };

  let kr = 1;
  sectionHeader(kr++, "KETERANGAN TEMPLATE DATA PENJUALAN PERCAMATIKA", "FF1E40AF");
  kr++;
  sectionHeader(kr++, "ATURAN PENTING", "FFD97706");
  ATURAN_PENJUALAN.forEach(([a, b]) => addRow(kr++, a, b));
  kr++;
  sectionHeader(kr++, "KOLOM DATA PENJUALAN (header baris 4, data mulai baris 5)", "FF3B82F6");
  COLUMNS_PENJUALAN.forEach(c => addRow(kr++, c.header, c.desc));
  kr++;
  sectionHeader(kr++, "NOMOR BULAN", "FF059669");
  NAMA_BULAN.forEach((b, i) => addRow(kr++, String(i + 1), b));
  if (produkNames.length) {
    kr++;
    sectionHeader(kr++, "PRODUK TERDAFTAR ANDA (tulis persis seperti ini)", "FF059669");
    produkNames.forEach((n, i) => addRow(kr++, String(i + 1), n));
  }

  unduh(await wb.xlsx.writeBuffer(), "template_penjualan_percamatika.xlsx");
}

/* ── pembaca ── */
const norm = (s) => String(s ?? "").toLowerCase().replace(/[^a-z0-9]/g, "");

function nilaiSel(cell) {
  let v = cell?.value;
  if (v && typeof v === "object") {
    if (Array.isArray(v.richText)) v = v.richText.map(t => t.text).join("");
    else if ("result" in v) v = v.result;
    else if ("text" in v) v = v.text;
  }
  return v ?? null;
}

function parseBulan(v) {
  if (v == null || v === "") return null;
  if (v instanceof Date) return v.getMonth() + 1;
  const n = Number(v);
  if (Number.isInteger(n) && n >= 1 && n <= 12) return n;
  const s = norm(v);
  if (s.length < 3) return null;
  const alias = { ags: 8, agt: 8, sept: 9, nop: 11, nov: 11, des: 12, dec: 12 };
  if (alias[s]) return alias[s];
  const i = NAMA_BULAN.findIndex(b => norm(b).startsWith(s)); // "jan", "feb", "maret", "agustus", ...
  return i >= 0 ? i + 1 : null;
}

/**
 * Baca berkas penjualan. Header dicari otomatis (boleh dari template ini, atau hasil Ekspor Excel di halaman ini).
 * Kembalikan { rows, errors, total }:
 *   rows   = [{ baris, produk_nama, bulan, tahun, jumlah_terjual }]  (sudah valid, nama produk disesuaikan ke daftar Anda)
 *   errors = [{ baris, pesan }]                                       (baris yang dilewati beserta alasannya)
 */
export async function readExcelPenjualan(file, produkNames = []) {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(await file.arrayBuffer());
  const ws = wb.worksheets[0];
  if (!ws) throw new Error("Berkas tidak berisi lembar kerja.");

  // cari baris header di 15 baris pertama
  let hdr = null; const kol = {};
  for (let rn = 1; rn <= Math.min(15, ws.rowCount) && !hdr; rn++) {
    const peta = {};
    ws.getRow(rn).eachCell({ includeEmpty:false }, (cell, cn) => {
      const h = norm(nilaiSel(cell));
      if (h === "produk" || h === "namaproduk") peta.produk = cn;
      else if (h.startsWith("bulan")) peta.bulan = cn;
      else if (h.startsWith("tahun")) peta.tahun = cn;
      else if (h === "jumlahterjual" || h === "unitterjual" || h === "jumlah" || h === "terjual") peta.jumlah = cn;
    });
    if (peta.produk && peta.bulan && peta.tahun && peta.jumlah) { hdr = rn; Object.assign(kol, peta); }
  }
  if (!hdr) throw new Error("Header kolom tidak ditemukan. Pakai template yang diunduh dari tombol Download Template (kolom: Nama Produk, Bulan, Tahun, Unit Terjual).");

  const petaProduk = new Map(produkNames.map(n => [norm(n), n]));
  const rows = [], errors = [], terlihat = new Map();
  let total = 0;

  for (let rn = hdr + 1; rn <= ws.rowCount; rn++) {
    const row = ws.getRow(rn);
    const vp = nilaiSel(row.getCell(kol.produk)), vb = nilaiSel(row.getCell(kol.bulan)),
          vt = nilaiSel(row.getCell(kol.tahun)), vj = nilaiSel(row.getCell(kol.jumlah));
    if ([vp, vb, vt, vj].every(v => v == null || String(v).trim() === "")) continue; // baris kosong
    total++;
    const gagal = (pesan) => errors.push({ baris: rn, pesan });

    const namaCocok = petaProduk.get(norm(vp));
    if (!String(vp ?? "").trim()) { gagal("Nama produk kosong."); continue; }
    if (!namaCocok) { gagal(`Produk "${String(vp).trim()}" tidak ada di daftar produk Anda.`); continue; }

    const bulan = parseBulan(vb);
    if (!bulan) { gagal(`Bulan "${vb ?? ""}" tidak valid (isi 1-12 atau nama bulan).`); continue; }

    const tahun = vt instanceof Date ? vt.getFullYear() : Number(vt);
    if (!Number.isInteger(tahun) || tahun < 2000 || tahun > 2100) { gagal(`Tahun "${vt ?? ""}" tidak valid.`); continue; }

    if (vj == null || String(vj).trim() === "") { gagal("Unit terjual kosong (isi 0 bila tidak ada penjualan)."); continue; }
    const jumlah = Number(typeof vj === "string" ? vj.trim().replace(",", ".") : vj);
    if (!Number.isFinite(jumlah) || jumlah < 0) { gagal(`Unit terjual "${vj}" tidak valid (harus angka 0 atau lebih).`); continue; }

    const kunci = `${namaCocok}|${tahun}|${bulan}`;
    if (terlihat.has(kunci)) { gagal(`Dobel dengan baris ${terlihat.get(kunci)} (${namaCocok}, ${NAMA_BULAN[bulan - 1]} ${tahun}).`); continue; }
    terlihat.set(kunci, rn);

    rows.push({ baris: rn, produk_nama: namaCocok, bulan, tahun, jumlah_terjual: Number.isInteger(jumlah) ? jumlah : Math.round(jumlah * 100) / 100 });
  }
  return { rows, errors, total };
}

/* ── ekspor generik (dipakai tombol Excel di halaman Data Penjualan) ── */
export async function exportToExcel(rows, namaFile = "Data_PercaMatika") {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("Data");
  const keys = Object.keys(rows[0] ?? {});
  const hr = ws.getRow(1);
  hr.height = 26;
  keys.forEach((k, i) => {
    const cell = hr.getCell(i + 1);
    cell.value = k;
    cell.font = { bold:true, size:10, color:{ argb:"FFFFFFFF" } };
    cell.fill = isi("FF3B82F6");
    cell.alignment = { horizontal:"center", vertical:"middle" };
    cell.border = thinBorder;
    ws.getColumn(i + 1).width = Math.max(12, k.length + 4);
  });
  rows.forEach((row, ri) => {
    const r = ws.getRow(2 + ri);
    keys.forEach((k, ci) => {
      const cell = r.getCell(ci + 1);
      cell.value = row[k];
      cell.font = { size:10 };
      cell.alignment = { horizontal: typeof row[k] === "number" ? "center" : "left" };
      cell.border = thinBorder;
    });
  });
  ws.views = [{ state:"frozen", ySplit:1 }];
  unduh(await wb.xlsx.writeBuffer(), `${namaFile}.xlsx`);
}
