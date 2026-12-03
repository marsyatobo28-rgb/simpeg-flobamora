'use client';

import { useEffect, useMemo, useState } from 'react';
import { Printer, Download } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { Kartu, JudulHalaman, Tombol, Memuat, Kosong, Tabel, th, td, cx, Segmen } from '@/components/ui';
import PilihPeriode from '@/components/PilihPeriode';
import KopCetak from '@/components/KopCetak';
import { rupiah, NAMA_BULAN, periodeSekarang, unduhCSV, tanggalPendek } from '@/lib/format';
import LinkPegawai from '@/components/LinkPegawai';

const JENIS = [
  { id: 'absensi', label: 'Rekap Kehadiran', pendek: 'Kehadiran' },
  { id: 'gaji', label: 'Rekap Gaji per Unit', pendek: 'Gaji per Unit' },
  { id: 'pegawai', label: 'Daftar Pegawai', pendek: 'Pegawai' },
];

export default function Laporan() {
  const awal = periodeSekarang();
  const [jenis, setJenis] = useState('absensi');
  const [periode, setPeriode] = useState(awal.bulan === 1 ? { bulan: 12, tahun: awal.tahun - 1 } : { bulan: awal.bulan - 1, tahun: awal.tahun });
  const [pegawai, setPegawai] = useState(null);
  const [rekap, setRekap] = useState(null);
  const [gaji, setGaji] = useState(null);

  useEffect(() => {
    supabase.from('pegawai').select('*, jabatan(nama), unit_kerja(nama)').order('nip').then(({ data }) => setPegawai(data || []));
  }, []);

  useEffect(() => {
    setRekap(null);
    setGaji(null);
    supabase.from('v_rekap_absensi').select('*').eq('bulan', periode.bulan).eq('tahun', periode.tahun).then(({ data }) => setRekap(data || []));
    supabase.from('penggajian').select('*, pegawai(unit_kerja(nama))').eq('bulan', periode.bulan).eq('tahun', periode.tahun).then(({ data }) => setGaji(data || []));
  }, [periode]);

  const namaPeriode = `${NAMA_BULAN[periode.bulan - 1]} ${periode.tahun}`;
  const judulCetak = {
    absensi: `Rekapitulasi Kehadiran Pegawai Periode ${namaPeriode}`,
    gaji: `Rekapitulasi Gaji per Unit Kerja Periode ${namaPeriode}`,
    pegawai: 'Daftar Pegawai PT Flobamora Karya Mandiri',
  }[jenis];

  const barisAbsensi = useMemo(() => {
    if (!pegawai || !rekap) return null;
    const peta = Object.fromEntries(rekap.map((r) => [r.pegawai_id, r]));
    return pegawai
      .filter((p) => peta[p.id])
      .map((p) => {
        const r = peta[p.id];
        const kerja = r.total_hari - r.cuti;
        return { ...p, r, persen: kerja ? Math.round(((r.hadir + r.terlambat) / kerja) * 100) : null };
      });
  }, [pegawai, rekap]);

  const barisGaji = useMemo(() => {
    if (!gaji) return null;
    const g = {};
    gaji.forEach((x) => {
      const u = x.pegawai?.unit_kerja?.nama || 'Tanpa unit';
      g[u] ??= { unit: u, jumlah: 0, pokok: 0, tunj: 0, pot: 0, total: 0 };
      g[u].jumlah++;
      g[u].pokok += +x.gaji_pokok;
      g[u].tunj += +x.tunjangan;
      g[u].pot += +x.potongan;
      g[u].total += +x.total_gaji;
    });
    return Object.values(g).sort((a, b) => b.total - a.total);
  }, [gaji]);

  function ekspor() {
    if (jenis === 'absensi')
      unduhCSV(`rekap-kehadiran-${periode.tahun}-${periode.bulan}.csv`, ['NIP', 'Nama', 'Unit', 'Hadir', 'Terlambat', 'Izin', 'Sakit', 'Cuti', 'Alpa', '% Kehadiran'],
        barisAbsensi.map((p) => [p.nip, p.nama, p.unit_kerja?.nama, p.r.hadir, p.r.terlambat, p.r.izin, p.r.sakit, p.r.cuti, p.r.alpa, p.persen ?? '-']));
    else if (jenis === 'gaji')
      unduhCSV(`rekap-gaji-unit-${periode.tahun}-${periode.bulan}.csv`, ['Unit Kerja', 'Jumlah Pegawai', 'Gaji Pokok', 'Tunjangan', 'Potongan', 'Total'],
        barisGaji.map((g) => [g.unit, g.jumlah, g.pokok, g.tunj, g.pot, g.total]));
    else
      unduhCSV('daftar-pegawai.csv', ['NIP', 'Nama', 'L/P', 'Jabatan', 'Unit Kerja', 'Status', 'Tanggal Masuk', 'Email', 'No HP'],
        pegawai.map((p) => [p.nip, p.nama, p.jenis_kelamin, p.jabatan?.nama, p.unit_kerja?.nama, p.status_kepegawaian, p.tanggal_masuk, p.email, p.no_hp]));
  }

  const siap = jenis === 'absensi' ? barisAbsensi : jenis === 'gaji' ? barisGaji : pegawai;

  return (
    <>
      <JudulHalaman
        judul="Laporan"
        sub="Rekapitulasi data kepegawaian yang dapat dicetak atau diunduh (CSV/Excel)"
        aksi={
          <>
            {jenis !== 'pegawai' && <PilihPeriode {...periode} ubah={setPeriode} />}
            <Tombol varian="kedua" onClick={ekspor} disabled={!siap?.length}><Download className="h-4 w-4" /> CSV</Tombol>
            <Tombol onClick={() => window.print()} disabled={!siap?.length}><Printer className="h-4 w-4" /> Cetak</Tombol>
          </>
        }
      />

      <Segmen kolomHp={3} className="mb-4 print:hidden" label="Jenis laporan" nilai={jenis} ubah={setJenis} pilihan={JENIS} />

      <KopCetak judul={judulCetak} />

      <Kartu>
        {!siap ? <Memuat /> : siap.length === 0 ? <Kosong teks={`Belum ada data untuk periode ${namaPeriode}.`} /> : jenis === 'absensi' ? (
          <Tabel>
            <thead>
              <tr>
                <th className={th}>No</th><th className={th}>NIP</th><th className={th}>Nama</th><th className={th}>Unit Kerja</th>
                {['Hadir', 'Terlambat', 'Izin', 'Sakit', 'Cuti', 'Alpa'].map((s) => <th key={s} className={th + ' text-center'}>{s}</th>)}
                <th className={th + ' text-center'}>% Hadir</th>
              </tr>
            </thead>
            <tbody>
              {barisAbsensi.map((p, i) => (
                <tr key={p.id}>
                  <td className={td}>{i + 1}</td><td className={td + ' font-mono text-xs'}>{p.nip}</td><td className={td}><LinkPegawai id={p.id} nama={p.nama} tab="absensi" /></td><td className={td}>{p.unit_kerja?.nama}</td>
                  {['hadir', 'terlambat', 'izin', 'sakit', 'cuti', 'alpa'].map((k) => <td key={k} className={td + ' text-center'}>{p.r[k]}</td>)}
                  <td className={cx(td, 'text-center font-semibold', p.persen === null ? 'text-ink-4' : p.persen < 90 ? 'text-bad' : 'text-ok')}>{p.persen === null ? '–' : `${p.persen}%`}</td>
                </tr>
              ))}
            </tbody>
          </Tabel>
        ) : jenis === 'gaji' ? (
          <Tabel>
            <thead>
              <tr>
                <th className={th}>No</th><th className={th}>Unit Kerja</th><th className={th + ' text-center'}>Pegawai</th>
                <th className={th + ' text-right'}>Gaji Pokok</th><th className={th + ' text-right'}>Tunjangan</th><th className={th + ' text-right'}>Potongan</th><th className={th + ' text-right'}>Total</th>
              </tr>
            </thead>
            <tbody>
              {barisGaji.map((g, i) => (
                <tr key={g.unit}>
                  <td className={td}>{i + 1}</td><td className={td}>{g.unit}</td><td className={td + ' text-center'}>{g.jumlah}</td>
                  <td className={td + ' text-right'}>{rupiah(g.pokok)}</td><td className={td + ' text-right'}>{rupiah(g.tunj)}</td>
                  <td className={td + ' text-right text-bad'}>{rupiah(g.pot)}</td><td className={td + ' text-right font-semibold'}>{rupiah(g.total)}</td>
                </tr>
              ))}
              <tr className="bg-surface-2 font-semibold">
                <td className={td} colSpan={2}>TOTAL</td>
                <td className={td + ' text-center'}>{barisGaji.reduce((s, g) => s + g.jumlah, 0)}</td>
                {['pokok', 'tunj', 'pot', 'total'].map((k) => <td key={k} className={td + ' text-right'}>{rupiah(barisGaji.reduce((s, g) => s + g[k], 0))}</td>)}
              </tr>
            </tbody>
          </Tabel>
        ) : (
          <Tabel>
            <thead>
              <tr>
                <th className={th}>No</th><th className={th}>NIP</th><th className={th}>Nama</th><th className={th}>L/P</th><th className={th}>Jabatan</th>
                <th className={th}>Unit Kerja</th><th className={th}>Status</th><th className={th}>Tgl Masuk</th><th className={th}>No. HP</th>
              </tr>
            </thead>
            <tbody>
              {pegawai.map((p, i) => (
                <tr key={p.id}>
                  <td className={td}>{i + 1}</td><td className={td + ' font-mono text-xs'}>{p.nip}</td><td className={td}><LinkPegawai id={p.id} nama={p.nama} /></td><td className={td}>{p.jenis_kelamin}</td>
                  <td className={td}>{p.jabatan?.nama}</td><td className={td}>{p.unit_kerja?.nama}</td><td className={td}>{p.status_kepegawaian}</td>
                  <td className={td + ' whitespace-nowrap'}>{tanggalPendek(p.tanggal_masuk)}</td><td className={td}>{p.no_hp}</td>
                </tr>
              ))}
            </tbody>
          </Tabel>
        )}
      </Kartu>

      <div className="kop-cetak mt-12">
        <div className="ml-auto w-64 text-center text-sm">
          <p>Kupang, .....................…</p>
          <p>Manajer Sumber Daya Manusia</p>
          <div className="h-20" />
          <p className="font-semibold underline">(.................................)</p>
        </div>
      </div>
    </>
  );
}
