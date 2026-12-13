//src/components/modal/ImportPenjualanModal.jsx
// Isi tab "Upload Excel" pada dialog Tambah data penjualan. Susunannya meniru tab "Upload Excel" di InputDataModal (produk):
// Download Template → area unggah → preview → Panduan Kolom → Contoh Isi Tabel → keterangan baris.
import { useState, useRef } from "react";
import { Upload, Download, AlertTriangle, Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import {
  downloadTemplatePenjualan, readExcelPenjualan, contohPenjualan,
  COLUMNS_PENJUALAN, ATURAN_PENJUALAN,
} from "../../services/excelService";
import { BULAN_LABEL } from "../../features/penjualan/penjualan-model";

const MAKS_BYTE = 5 * 1024 * 1024;

export default function ImportPenjualanPanel({ onClose, produkList = [], onImport }) {
  const namaProduk = produkList.map((p) => p.nama).filter(Boolean);
  const [hasil, setHasil] = useState(null);     // { rows, errors, total, namaFile }
  const [timpa, setTimpa] = useState(true);
  const [membaca, setMembaca] = useState(false);
  const [menyimpan, setMenyimpan] = useState(false);
  const [seret, setSeret] = useState(false);
  const fileRef = useRef(null);

  const proses = async (file) => {
    if (!file) return;
    if (!/\.xlsx$/i.test(file.name)) { toast.error("Format berkas harus .xlsx. Unduh template lalu isi di Excel."); return; }
    if (file.size > MAKS_BYTE) { toast.error("Ukuran berkas melebihi 5MB."); return; }
    setMembaca(true);
    try {
      const r = await readExcelPenjualan(file, namaProduk);
      if (r.total === 0) { toast.warning("Tidak ada data penjualan di berkas ini."); setHasil(null); return; }
      setHasil({ ...r, namaFile: file.name });
    } catch (err) {
      setHasil(null);
      toast.error("Berkas belum bisa dibaca: " + err.message);
    } finally {
      setMembaca(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const simpan = async () => {
    if (!hasil?.rows.length) return;
    setMenyimpan(true);
    try {
      const records = hasil.rows.map(({ produk_nama, bulan, tahun, jumlah_terjual }) => ({ produk_nama, bulan, tahun, jumlah_terjual }));
      await onImport(records, { timpa });
      onClose();
    } catch { /* pesan galat sudah ditampilkan oleh model */ } finally { setMenyimpan(false); }
  };

  const contoh = contohPenjualan(namaProduk);
  const huruf = (i) => String.fromCharCode(65 + i);
  const adaProduk = namaProduk.length > 0;

  return (
    <>
      <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4" style={{ minHeight: 0 }}>
        {!adaProduk && (
          <div className="flex items-start gap-2 bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-800">
            <AlertTriangle size={15} className="shrink-0 mt-0.5" />
            <span>Belum ada produk terdaftar. Tambahkan produk dulu di menu <b>Produk</b>, karena nama produk di Excel harus sama dengan daftar produk Anda.</span>
          </div>
        )}

        <div className="flex items-center gap-3">
          <button onClick={() => downloadTemplatePenjualan(namaProduk)} className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 text-white text-sm font-medium rounded-xl hover:bg-emerald-700 transition-colors"><Download size={15} /> Download Template</button>
          <span className="text-xs text-gray-500">Format .xlsx — isi sesuai petunjuk kolom</span>
        </div>

        <div
          onClick={() => !membaca && fileRef.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setSeret(true); }}
          onDragLeave={() => setSeret(false)}
          onDrop={(e) => { e.preventDefault(); setSeret(false); proses(e.dataTransfer.files?.[0]); }}
          className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors ${seret ? "border-blue-400 bg-blue-50/30" : "border-gray-300 hover:border-blue-400 hover:bg-blue-50/30"}`}
        >
          {membaca ? <Loader2 size={32} className="mx-auto text-gray-400 mb-3 animate-spin" /> : <Upload size={32} className="mx-auto text-gray-400 mb-3" />}
          <p className="text-sm text-gray-600 font-medium">{membaca ? "Membaca berkas..." : "Klik atau drag file Excel ke sini"}</p>
          <p className="text-xs text-gray-400 mt-1">.xlsx maks 5MB</p>
          <input ref={fileRef} type="file" accept=".xlsx" className="hidden" onChange={(e) => proses(e.target.files?.[0])} />
        </div>

        {hasil && (
          <div className="space-y-3">
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
              <p className="text-sm font-semibold text-blue-700 mb-2">Preview: {hasil.rows.length} baris data penjualan terdeteksi <span className="font-normal text-blue-500">({hasil.namaFile})</span></p>
              {hasil.rows.length > 0 && (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead><tr className="text-left text-blue-600">{COLUMNS_PENJUALAN.map((c) => <th key={c.key} className={`px-2 py-1.5 font-semibold whitespace-nowrap ${c.key === "produk" ? "" : "text-right"}`}>{c.header.split("(")[0].trim()}</th>)}</tr></thead>
                    <tbody>{hasil.rows.slice(0, 5).map((r) => (
                      <tr key={r.baris} className="border-t border-blue-100">
                        <td className="px-2 py-1">{r.produk_nama}</td>
                        <td className="px-2 py-1 text-right">{BULAN_LABEL[r.bulan]}</td>
                        <td className="px-2 py-1 text-right">{r.tahun}</td>
                        <td className="px-2 py-1 text-right">{r.jumlah_terjual.toLocaleString("id-ID")}</td>
                      </tr>
                    ))}</tbody>
                  </table>
                </div>
              )}
              {hasil.rows.length > 5 && <p className="text-xs text-blue-500 mt-1">...dan {hasil.rows.length - 5} baris lainnya</p>}
            </div>

            {hasil.errors.length > 0 && (
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
                <p className="text-sm font-semibold text-amber-800 mb-1.5 flex items-center gap-1.5"><AlertTriangle size={15} />{hasil.errors.length} baris dilewati karena bermasalah</p>
                <ul className="text-xs text-amber-800 space-y-0.5 max-h-32 overflow-y-auto">
                  {hasil.errors.slice(0, 20).map((e) => <li key={e.baris}><span className="font-semibold">Baris {e.baris}:</span> {e.pesan}</li>)}
                </ul>
                {hasil.errors.length > 20 && <p className="text-xs text-amber-700 mt-1">...dan {hasil.errors.length - 20} masalah lainnya</p>}
                <p className="text-xs text-amber-700 mt-2">Perbaiki di Excel lalu unggah ulang, atau lanjut simpan tanpa baris-baris ini.</p>
              </div>
            )}

            <label className="flex items-start gap-2 text-xs text-gray-600 cursor-pointer">
              <input type="checkbox" className="mt-0.5" checked={timpa} onChange={(e) => setTimpa(e.target.checked)} />
              <span><span className="font-semibold text-gray-800">Timpa data yang sudah ada.</span> Bila produk dan bulan yang sama sudah tercatat, nilainya diganti dengan isi Excel. Jika tidak dicentang, seluruh impor dibatalkan saat ada data yang bentrok.</span>
            </label>
          </div>
        )}

        {/* Panduan Kolom + Contoh Tabel */}
        <div className="bg-gray-50 rounded-xl p-4 space-y-4">
          <h4 className="text-xs font-bold text-gray-600 uppercase tracking-wider">Panduan Kolom</h4>
          <div className="space-y-1.5">
            {COLUMNS_PENJUALAN.map((c, i) => (
              <div key={c.key} className="flex items-start gap-2 text-xs">
                <span className="shrink-0 w-5 h-5 bg-blue-100 text-blue-700 rounded-md flex items-center justify-center font-bold">{huruf(i)}</span>
                <span className="text-gray-600"><span className="font-semibold text-gray-800">{c.header}</span> — {c.desc}</span>
              </div>
            ))}
          </div>

          <div className="border-t border-gray-200 pt-3 space-y-3">
            <h4 className="text-xs font-bold text-gray-600 uppercase tracking-wider">Contoh Isi Tabel</h4>
            <div className="overflow-x-auto rounded-lg border border-gray-200">
              <table className="w-full text-[11px]">
                <thead><tr className="bg-blue-50">{COLUMNS_PENJUALAN.map((c, i) => <th key={c.key} className="px-2 py-2 text-left font-semibold text-blue-800 whitespace-nowrap">{huruf(i)}. {c.header.split("(")[0].trim()}</th>)}</tr></thead>
                <tbody>
                  {contoh.map((r, ri) => (
                    <tr key={ri} className={ri % 2 === 1 ? "bg-gray-50" : ""}>
                      <td className="px-2 py-1.5 font-medium text-gray-800">{r.produk}</td>
                      <td className="px-2 py-1.5 text-right">{r.bulan}</td>
                      <td className="px-2 py-1.5 text-right">{r.tahun}</td>
                      <td className="px-2 py-1.5 text-right">{r.jumlah}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="space-y-1 text-[11px] text-gray-500">
              <p><span className="font-semibold text-gray-700">Baris 1-2:</span> Judul dan petunjuk singkat</p>
              <p><span className="font-semibold text-gray-700">Baris 4:</span> Header kolom (jangan diubah)</p>
              <p><span className="font-semibold text-gray-700">Baris 5+:</span> Data penjualan, satu baris = satu produk pada satu bulan (hapus baris contoh sebelum mengisi)</p>
            </div>
          </div>

          <div className="border-t border-gray-200 pt-3 space-y-1.5">
            <h4 className="text-xs font-bold text-gray-600 uppercase tracking-wider">Aturan Penting</h4>
            {ATURAN_PENJUALAN.map(([a, b]) => (
              <p key={a} className="text-[11px] text-gray-500"><span className="font-semibold text-gray-700">{a}:</span> {b}</p>
            ))}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-100 bg-gray-50/50">
        <button onClick={onClose} className="px-4 py-2.5 text-sm text-gray-600 hover:text-gray-800 font-medium">Batal</button>
        <button onClick={simpan} disabled={!hasil?.rows.length || menyimpan} className="px-6 py-2.5 bg-gray-900 text-white text-sm font-medium rounded-xl hover:bg-gray-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed">
          {menyimpan ? "Menyimpan..." : hasil?.rows.length ? `Simpan ${hasil.rows.length} data` : "Simpan data"}
        </button>
      </div>
    </>
  );
}
