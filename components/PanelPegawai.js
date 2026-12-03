'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { Segmen, Memuat, Badge, Gelombang, cx } from '@/components/ui';
import { tanggal, tanggalPendek, jam, rupiah, NAMA_BULAN, pesanError } from '@/lib/format';

const TAB = [
  { id: 'absensi', label: 'Absensi' },
  { id: 'profil', label: 'Profil' },
  { id: 'cuti', label: 'Cuti' },
  { id: 'gaji', label: 'Gaji' },
];
const titik = { Hadir: 'bg-hijau', Terlambat: 'bg-amber', Alpa: 'bg-bad', Izin: 'bg-ink-4', Sakit: 'bg-ink-4', Cuti: 'bg-brand' };

/** Panel ringkas profil & riwayat pegawai (dipakai di halaman Data Pegawai) */
export default function PanelPegawai({ pegawai: p }) {
  const [tab, setTab] = useState('absensi');
  const [d, setD] = useState(null);
  const [galat, setGalat] = useState('');

  useEffect(() => {
    if (!p) return;
    setD(null);
    setGalat('');
    Promise.all([
      supabase.from('v_rekap_absensi').select('*').eq('pegawai_id', p.id).order('tahun', { ascending: false }).order('bulan', { ascending: false }).limit(1),
      supabase.from('absensi').select('id, tanggal, jam_masuk, jam_pulang, status').eq('pegawai_id', p.id).lte('tanggal', new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Makassar' })).order('tanggal', { ascending: false }).limit(6),
      supabase.from('cuti').select('id, jenis_cuti, tanggal_mulai, tanggal_selesai, lama_hari, status').eq('pegawai_id', p.id).order('tanggal_mulai', { ascending: false }).limit(5),
      supabase.from('penggajian').select('id, bulan, tahun, total_gaji').eq('pegawai_id', p.id).order('tahun', { ascending: false }).order('bulan', { ascending: false }).limit(4),
    ]).then((h) => {
      const err = h.find((x) => x.error)?.error;
      if (err) return setGalat(pesanError(err));
      setD({ rekap: h[0].data?.[0], absen: h[1].data || [], cuti: h[2].data || [], gaji: h[3].data || [] });
    });
  }, [p]);

  if (!p) return null;
  const inisial = p.nama.split(' ').map((k) => k[0]).filter(Boolean).slice(0, 2).join('');
  const r = d?.rekap;
  const kerja = r ? r.total_hari - r.cuti : 0;
  const persen = kerja ? Math.round(((r.hadir + r.terlambat) / kerja) * 100) : null;
  const keliling = 2 * Math.PI * 48;

  return (
    <aside className="overflow-hidden rounded-xl bg-surface shadow-kartu" aria-label={`Ringkasan ${p.nama}`}>
      <div className="relative overflow-hidden bg-brand px-6 pb-6 pt-6 text-on-brand">
        <Gelombang className="h-11" />
        <div className="relative flex items-center gap-3.5">
          <span className="flex h-[60px] w-[60px] shrink-0 items-center justify-center rounded-full bg-lime font-display text-xl font-extrabold text-brand">{inisial}</span>
          <div className="min-w-0 leading-snug">
            <p className="truncate font-display text-[22px] font-bold">{p.nama}</p>
            <p className="truncate text-[13px] text-on-brand-2">{p.jabatan?.nama} · {p.unit_kerja?.nama}</p>
          </div>
        </div>
        <div className="relative mt-4 flex flex-wrap gap-2 text-xs">
          <span className="rounded-full bg-white/[0.12] px-2.5 py-1 font-mono">{p.nip}</span>
          <span className="rounded-full bg-white/[0.12] px-2.5 py-1">Masuk {tanggalPendek(p.tanggal_masuk)}</span>
        </div>
      </div>

      <div className="p-5">
        <Segmen className="!flex w-full [&>button]:flex-1" label="Riwayat pegawai" nilai={tab} ubah={setTab} pilihan={TAB} />

        {galat ? (
          <p className="mt-4 rounded-md bg-bad-soft px-4 py-3 text-sm text-bad">{galat}</p>
        ) : !d ? (
          <Memuat />
        ) : tab === 'absensi' ? (
          <>
            <div className="mt-4 flex items-center gap-4">
              <div className="relative h-[84px] w-[84px] shrink-0">
                <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90" aria-hidden>
                  <circle cx="60" cy="60" r="48" fill="none" className="stroke-sunken" strokeWidth="16" />
                  <circle cx="60" cy="60" r="48" fill="none" className="stroke-hijau" strokeWidth="16" strokeLinecap="round" strokeDasharray={`${((persen || 0) / 100) * keliling} ${keliling}`} />
                </svg>
                <span className="absolute inset-0 flex items-center justify-center font-display font-extrabold tabular-nums">{persen === null ? '–' : `${persen}%`}</span>
              </div>
              <div className="text-[13px] leading-relaxed text-ink-2">
                {r ? (
                  <>
                    <b className="text-sm text-ink">{NAMA_BULAN[r.bulan - 1]} {r.tahun}</b>
                    <br />
                    {r.hadir} hadir · {r.terlambat} terlambat
                    <br />
                    {r.izin + r.sakit} izin/sakit · {r.cuti} cuti · {r.alpa} alpa
                  </>
                ) : (
                  'Belum ada absensi.'
                )}
              </div>
            </div>
            <ul className="mt-4 space-y-1.5">
              {d.absen.map((a) => (
                <li key={a.id} className="flex items-center gap-2.5 rounded-md bg-surface-2 px-3 py-2.5 text-[13px]">
                  <span className={cx('h-2 w-2 shrink-0 rounded-full', titik[a.status])} aria-hidden />
                  <span className="flex-1 font-semibold">{tanggal(a.tanggal, { weekday: 'short', day: 'numeric', month: 'short' })}</span>
                  <span className="tabular-nums text-ink-2">{a.jam_masuk ? `${jam(a.jam_masuk)} – ${a.jam_pulang ? jam(a.jam_pulang) : '…'}` : '–'}</span>
                  <Badge>{a.status}</Badge>
                </li>
              ))}
            </ul>
          </>
        ) : tab === 'profil' ? (
          <dl className="mt-4 space-y-1.5 text-[13px]">
            {[
              ['Tempat, tanggal lahir', `${p.tempat_lahir || '-'}, ${tanggal(p.tanggal_lahir)}`],
              ['Alamat', p.alamat || '-'],
              ['No. HP · Email', `${p.no_hp || '-'} · ${p.email}`],
              ['Status', `${p.status_kepegawaian}${p.aktif ? '' : ' (nonaktif)'}`],
            ].map(([k, v]) => (
              <div key={k} className="rounded-md bg-surface-2 px-3.5 py-2.5">
                <dt className="text-xs text-ink-3">{k}</dt>
                <dd className="font-semibold text-ink">{v}</dd>
              </div>
            ))}
          </dl>
        ) : tab === 'cuti' ? (
          d.cuti.length === 0 ? (
            <p className="mt-5 text-sm text-ink-3">Belum pernah mengajukan cuti.</p>
          ) : (
            <ul className="mt-4 space-y-1.5">
              {d.cuti.map((c) => (
                <li key={c.id} className="flex items-center justify-between gap-3 rounded-md bg-surface-2 px-3.5 py-2.5 text-[13px]">
                  <span>
                    <b className="font-semibold">Cuti {c.jenis_cuti}</b>
                    <br />
                    <span className="text-ink-3">{tanggalPendek(c.tanggal_mulai)} · {c.lama_hari} hari</span>
                  </span>
                  <Badge>{c.status}</Badge>
                </li>
              ))}
            </ul>
          )
        ) : d.gaji.length === 0 ? (
          <p className="mt-5 text-sm text-ink-3">Belum ada data gaji.</p>
        ) : (
          <ul className="mt-4 space-y-1.5">
            {d.gaji.map((g) => (
              <li key={g.id}>
                <Link href={`/slip/${g.id}`} className="flex items-center justify-between rounded-md bg-surface-2 px-3.5 py-3 text-sm transition-[background-color] duration-150 hover:bg-brand-soft">
                  <span>{NAMA_BULAN[g.bulan - 1]} {g.tahun}</span>
                  <b className="font-display tabular-nums">{rupiah(g.total_gaji)}</b>
                </Link>
              </li>
            ))}
          </ul>
        )}

        <Link href={`/admin/pegawai/${p.id}?tab=${tab}`} className="mt-4 flex h-11 items-center justify-center gap-1.5 rounded-full bg-canvas text-sm font-bold text-brand transition-[background-color] duration-150 hover:bg-brand-soft">
          Buka halaman lengkap <ArrowUpRight className="h-4 w-4" aria-hidden />
        </Link>
      </div>
    </aside>
  );
}
