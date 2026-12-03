export const PERUSAHAAN = {
  nama: 'PT Flobamora Karya Mandiri',
  aplikasi: 'SIMPEG Flobamora',
  alamat: 'Jl. El Tari No. 88, Kel. Oebobo, Kota Kupang, Nusa Tenggara Timur',
  telepon: '(0380) 821 088',
};

// Awalan isi QR absensi (dibaca oleh halaman scan pegawai)
export const AWALAN_QR = 'SIMPEG-FKM:';

export const NAMA_BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

export const STATUS_ABSENSI = ['Hadir', 'Terlambat', 'Izin', 'Sakit', 'Cuti', 'Alpa'];
export const JENIS_CUTI = ['Tahunan', 'Sakit', 'Melahirkan', 'Alasan Penting'];

export const rupiah = (n) => 'Rp' + Number(n || 0).toLocaleString('id-ID');

export function tanggal(d, opsi = { day: 'numeric', month: 'long', year: 'numeric' }) {
  if (!d) return '-';
  const dt = typeof d === 'string' && d.length === 10 ? new Date(d + 'T00:00:00') : new Date(d);
  return dt.toLocaleDateString('id-ID', opsi);
}

export const tanggalPendek = (d) => tanggal(d, { day: '2-digit', month: 'short', year: 'numeric' });
export const hariTanggal = (d) => tanggal(d, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
export const jam = (t) => (t ? String(t).slice(0, 5) : '-');

// Tanggal hari ini menurut WITA (Kupang), format YYYY-MM-DD
export const hariIniWITA = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Makassar' });

export function periodeSekarang() {
  const [t, b] = hariIniWITA().split('-').map(Number);
  return { bulan: b, tahun: t };
}

export function rentangBulan(bulan, tahun) {
  const awal = `${tahun}-${String(bulan).padStart(2, '0')}-01`;
  const akhirHari = new Date(tahun, bulan, 0).getDate();
  const akhir = `${tahun}-${String(bulan).padStart(2, '0')}-${String(akhirHari).padStart(2, '0')}`;
  return { awal, akhir };
}

export function unduhCSV(namaFile, header, baris) {
  const esc = (v) => {
    const s = v === null || v === undefined ? '' : String(v);
    return /[",;\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  };
  const isi = [header, ...baris].map((r) => r.map(esc).join(',')).join('\n');
  const blob = new Blob(['﻿' + isi], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = namaFile;
  a.click();
  URL.revokeObjectURL(a.href);
}

export function pesanError(error) {
  if (!error) return '';
  return error.message || String(error);
}
