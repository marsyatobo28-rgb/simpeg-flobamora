'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Printer, ArrowLeft } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { Penjaga } from '@/components/AppShell';
import { useAuth } from '@/components/AuthProvider';
import { Tombol, Memuat } from '@/components/ui';
import { rupiah, NAMA_BULAN, PERUSAHAAN, tanggal, hariIniWITA } from '@/lib/format';
import LogoTanda from '@/components/LogoTanda';

export default function HalamanSlip() {
  return (
    <Penjaga peran="semua">
      <Slip />
    </Penjaga>
  );
}

function Slip() {
  const { id } = useParams();
  const router = useRouter();
  const { profil } = useAuth();
  const [g, setG] = useState(undefined);

  useEffect(() => {
    supabase
      .from('penggajian')
      .select('*, pegawai(nip, nama, status_kepegawaian, jabatan(nama), unit_kerja(nama))')
      .eq('id', id)
      .maybeSingle()
      .then(({ data }) => setG(data));
  }, [id]);

  if (g === undefined) return <Memuat />;
  if (!g) return <p className="p-10 text-center text-ink-3">Slip gaji tidak ditemukan atau Anda tidak memiliki akses.</p>;

  const baris = (label, nilai, minus) => (
    <div className="flex justify-between py-1.5">
      <span className="text-ink-2">{label}</span>
      <span className={minus ? 'text-bad' : 'text-ink'}>{minus ? '−' : ''}{rupiah(nilai)}</span>
    </div>
  );

  return (
    <div className="min-h-screen bg-surface-2 py-8 print:bg-surface print:py-0">
      <div className="mx-auto mb-4 flex max-w-2xl justify-between px-4 print:hidden">
        <Tombol varian="kedua" onClick={() => router.push(profil?.peran === 'admin' ? '/admin/penggajian' : '/pegawai/gaji')}>
          <ArrowLeft className="h-4 w-4" /> Kembali
        </Tombol>
        <Tombol onClick={() => window.print()}><Printer className="h-4 w-4" /> Cetak / Simpan PDF</Tombol>
      </div>

      <div className="mx-auto max-w-2xl bg-surface p-8 shadow-kartu print:shadow-none">
        <div className="flex items-center gap-4 border-b-4 border-double border-ink pb-4">
          <LogoTanda className="h-14 w-14 shrink-0" judul="Logo SIMPEG Flobamora" />
          <div>
            <p className="text-lg font-bold uppercase">{PERUSAHAAN.nama}</p>
            <p className="text-xs text-ink-2">{PERUSAHAAN.alamat}</p>
          </div>
        </div>
        <h1 className="mt-5 text-center text-lg font-bold">SLIP GAJI PEGAWAI</h1>
        <p className="text-center text-sm text-ink-2">Periode {NAMA_BULAN[g.bulan - 1]} {g.tahun}</p>

        <dl className="mt-6 grid grid-cols-[120px_minmax(0,1fr)] sm:grid-cols-[140px_minmax(0,1fr)] gap-y-1 text-sm">
          <dt className="text-ink-3">Nama</dt><dd className="font-semibold">: {g.pegawai?.nama}</dd>
          <dt className="text-ink-3">NIP</dt><dd>: {g.pegawai?.nip}</dd>
          <dt className="text-ink-3">Jabatan</dt><dd>: {g.pegawai?.jabatan?.nama}</dd>
          <dt className="text-ink-3">Unit Kerja</dt><dd>: {g.pegawai?.unit_kerja?.nama}</dd>
          <dt className="text-ink-3">Status</dt><dd>: {g.pegawai?.status_kepegawaian}</dd>
        </dl>

        <div className="mt-6 grid grid-cols-1 gap-6 text-sm sm:grid-cols-2 print:grid-cols-2">
          <div>
            <p className="mb-1 border-b border-line pb-1 font-semibold">Pendapatan</p>
            {baris('Gaji pokok', g.gaji_pokok)}
            {baris('Tunjangan jabatan', g.tunjangan)}
          </div>
          <div>
            <p className="mb-1 border-b border-line pb-1 font-semibold">Potongan</p>
            {baris(`Terlambat (${g.jumlah_terlambat}× Rp25.000)`, g.jumlah_terlambat * 25000, g.jumlah_terlambat > 0)}
            {baris(`Alpa (${g.jumlah_alpa}× Rp100.000)`, g.jumlah_alpa * 100000, g.jumlah_alpa > 0)}
          </div>
        </div>

        <div className="mt-6 flex items-center justify-between rounded-sm bg-brand-soft px-4 py-3">
          <span className="font-semibold text-brand-strong">GAJI DITERIMA</span>
          <span className="text-xl font-bold text-brand-strong">{rupiah(g.total_gaji)}</span>
        </div>
        <p className="mt-2 text-xs text-ink-3">Kehadiran: {g.jumlah_hadir} hari hadir, {g.jumlah_terlambat} kali terlambat, {g.jumlah_alpa} hari alpa.</p>

        <div className="mt-10 flex justify-between text-center text-sm">
          <div className="w-48">
            <p>Penerima,</p>
            <div className="h-16" />
            <p className="font-semibold underline">{g.pegawai?.nama}</p>
          </div>
          <div className="w-48">
            <p>Kupang, {tanggal(hariIniWITA())}</p>
            <p>Bagian Keuangan</p>
            <div className="h-11" />
            <p className="font-semibold underline">(.......................)</p>
          </div>
        </div>
      </div>
    </div>
  );
}
