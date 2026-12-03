'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Calculator, Printer, Download, FileText, Search } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { Kartu, Metrik, JudulHalaman, Tombol, kelasInput, Memuat, Kosong, Galat, Tabel, th, td, barisTabel, useToast } from '@/components/ui';
import PilihPeriode from '@/components/PilihPeriode';
import KopCetak from '@/components/KopCetak';
import { rupiah, NAMA_BULAN, periodeSekarang, unduhCSV, pesanError } from '@/lib/format';
import LinkPegawai from '@/components/LinkPegawai';

export default function Penggajian() {
  const toast = useToast();
  const awal = periodeSekarang();
  const [periode, setPeriode] = useState(awal.bulan === 1 ? { bulan: 12, tahun: awal.tahun - 1 } : { bulan: awal.bulan - 1, tahun: awal.tahun });
  const [data, setData] = useState(null);
  const [cari, setCari] = useState('');
  const [proses, setProses] = useState(false);
  const [galat, setGalat] = useState('');

  const muat = useCallback(async () => {
    setData(null);
    const { data: d, error } = await supabase
      .from('penggajian')
      .select('*, pegawai(nip, nama, jabatan(nama), unit_kerja(nama))')
      .eq('bulan', periode.bulan)
      .eq('tahun', periode.tahun)
      .order('total_gaji', { ascending: false });
    setGalat(error ? pesanError(error) : '');
    setData(d || []);
  }, [periode]);

  useEffect(() => { muat(); }, [muat]);

  const tersaring = useMemo(() => {
    const k = cari.toLowerCase();
    return (data || []).filter((g) => !k || g.pegawai?.nama.toLowerCase().includes(k) || g.pegawai?.unit_kerja?.nama?.toLowerCase().includes(k));
  }, [data, cari]);

  const total = useMemo(
    () => tersaring.reduce((s, g) => ({ pokok: s.pokok + +g.gaji_pokok, tunj: s.tunj + +g.tunjangan, pot: s.pot + +g.potongan, total: s.total + +g.total_gaji }), { pokok: 0, tunj: 0, pot: 0, total: 0 }),
    [tersaring]
  );

  async function hitung() {
    const label = `${NAMA_BULAN[periode.bulan - 1]} ${periode.tahun}`;
    if (data?.length && !confirm(`Gaji ${label} sudah pernah dihitung. Hitung ulang berdasarkan data absensi terbaru?`)) return;
    setProses(true);
    const { data: n, error } = await supabase.rpc('hitung_gaji', { p_bulan: periode.bulan, p_tahun: periode.tahun });
    setProses(false);
    if (error) return toast(pesanError(error), 'gagal');
    toast(`Gaji ${label} berhasil dihitung untuk ${n} pegawai.`);
    muat();
  }

  function ekspor() {
    unduhCSV(
      `penggajian-${periode.tahun}-${String(periode.bulan).padStart(2, '0')}.csv`,
      ['NIP', 'Nama', 'Jabatan', 'Unit Kerja', 'Gaji Pokok', 'Tunjangan', 'Hadir', 'Terlambat', 'Alpa', 'Potongan', 'Total Gaji'],
      tersaring.map((g) => [g.pegawai?.nip, g.pegawai?.nama, g.pegawai?.jabatan?.nama, g.pegawai?.unit_kerja?.nama, g.gaji_pokok, g.tunjangan, g.jumlah_hadir, g.jumlah_terlambat, g.jumlah_alpa, g.potongan, g.total_gaji])
    );
  }

  const namaPeriode = `${NAMA_BULAN[periode.bulan - 1]} ${periode.tahun}`;

  return (
    <>
      <JudulHalaman
        judul="Penggajian"
        sub="Gaji = gaji pokok + tunjangan − potongan (terlambat Rp25.000/kali, alpa Rp100.000/hari)"
        aksi={
          <>
            <PilihPeriode {...periode} ubah={setPeriode} />
            <Tombol onClick={hitung} loading={proses}><Calculator className="h-4 w-4" /> {data?.length ? 'Hitung Ulang' : 'Hitung Gaji'}</Tombol>
          </>
        }
      />
      <KopCetak judul={`Daftar Gaji Pegawai Periode ${namaPeriode}`} />

      <Kartu className="mb-5 grid grid-cols-1 divide-y divide-line sm:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)] sm:divide-x sm:divide-y-0 print:hidden">
        <div className="p-5">
          <p className="text-sm font-semibold text-ink-3">Total pengeluaran gaji · {namaPeriode}</p>
          <p className="mt-1 font-display text-3xl font-bold tabular-nums text-ink">{rupiah(total.total)}</p>
        </div>
        <Metrik className="p-5" label="Pegawai digaji" nilai={tersaring.length} />
        <Metrik className="p-5" label="Total potongan" nilai={rupiah(total.pot)} ket="Keterlambatan & alpa" />
      </Kartu>

      <Kartu>
        <div className="flex flex-col gap-3 border-b border-line p-4 sm:flex-row sm:items-center sm:justify-between print:hidden">
          <div className="relative w-full max-w-sm">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-ink-4" />
            <input className={kelasInput + ' pl-9'} placeholder="Cari nama atau unit kerja…" value={cari} onChange={(e) => setCari(e.target.value)} />
          </div>
          <div className="flex gap-2">
            <Tombol varian="kedua" onClick={ekspor} disabled={!tersaring.length}><Download className="h-4 w-4" /> CSV</Tombol>
            <Tombol varian="kedua" onClick={() => window.print()} disabled={!tersaring.length}><Printer className="h-4 w-4" /> Cetak</Tombol>
          </div>
        </div>
        {galat ? <Galat pesan={galat} ulang={muat} /> : !data ? <Memuat /> : tersaring.length === 0 ? (
          <Kosong teks={`Gaji periode ${namaPeriode} belum dihitung. Klik “Hitung Gaji”.`} />
        ) : (
          <Tabel>
            <thead>
              <tr>
                <th className={th}>No</th><th className={th}>Pegawai</th><th className={th}>Jabatan</th>
                <th className={th + ' text-right'}>Gaji Pokok</th><th className={th + ' text-right'}>Tunjangan</th>
                <th className={th + ' text-center'}>H / T / A</th><th className={th + ' text-right'}>Potongan</th>
                <th className={th + ' text-right'}>Total Gaji</th><th className={th + ' print:hidden'}></th>
              </tr>
            </thead>
            <tbody>
              {tersaring.map((g, i) => (
                <tr key={g.id} className={barisTabel}>
                  <td className={td}>{i + 1}</td>
                  <td className={td}><LinkPegawai id={g.pegawai_id} nama={g.pegawai?.nama} tab="gaji" /><p className="text-xs text-ink-3">{g.pegawai?.unit_kerja?.nama}</p></td>
                  <td className={td}>{g.pegawai?.jabatan?.nama}</td>
                  <td className={td + ' text-right'}>{rupiah(g.gaji_pokok)}</td>
                  <td className={td + ' text-right'}>{rupiah(g.tunjangan)}</td>
                  <td className={td + ' text-center text-xs'}>{g.jumlah_hadir} / {g.jumlah_terlambat} / {g.jumlah_alpa}</td>
                  <td className={td + ' text-right text-bad'}>{+g.potongan ? '−' + rupiah(g.potongan) : '-'}</td>
                  <td className={td + ' text-right font-semibold text-ink'}>{rupiah(g.total_gaji)}</td>
                  <td className={td + ' print:hidden'}>
                    <Link href={`/slip/${g.id}`} className="inline-flex items-center gap-1 text-xs font-medium text-brand hover:underline"><FileText className="h-3.5 w-3.5" /> Slip</Link>
                  </td>
                </tr>
              ))}
              <tr className="bg-surface-2 font-semibold">
                <td className={td} colSpan={3}>TOTAL</td>
                <td className={td + ' text-right'}>{rupiah(total.pokok)}</td>
                <td className={td + ' text-right'}>{rupiah(total.tunj)}</td>
                <td className={td}></td>
                <td className={td + ' text-right text-bad'}>−{rupiah(total.pot)}</td>
                <td className={td + ' text-right text-ink'}>{rupiah(total.total)}</td>
                <td className={td + ' print:hidden'}></td>
              </tr>
            </tbody>
          </Tabel>
        )}
      </Kartu>
    </>
  );
}
