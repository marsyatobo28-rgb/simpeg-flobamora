'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ScanLine, CalendarDays, ChevronRight, Wallet } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/components/AuthProvider';
import { Kartu, Badge, Memuat, Gelombang, cx } from '@/components/ui';
import { hariIniWITA, hariTanggal, jam, tanggal, periodeSekarang, rupiah, NAMA_BULAN } from '@/lib/format';

function sapaan() {
  const j = Number(new Date().toLocaleTimeString('en-GB', { timeZone: 'Asia/Makassar', hour: '2-digit' }));
  return j < 11 ? 'Selamat pagi' : j < 15 ? 'Selamat siang' : j < 18 ? 'Selamat sore' : 'Selamat malam';
}

export default function BerandaPegawai() {
  const { profil } = useAuth();
  const [data, setData] = useState(null);

  useEffect(() => {
    if (!profil?.pegawai_id) return;
    (async () => {
      const { bulan, tahun } = periodeSekarang();
      const [p, hariIni, rekap, cuti, gaji] = await Promise.all([
        supabase.from('pegawai').select('*, jabatan(nama), unit_kerja(nama)').eq('id', profil.pegawai_id).single(),
        supabase.from('absensi').select('*').eq('pegawai_id', profil.pegawai_id).eq('tanggal', hariIniWITA()).maybeSingle(),
        supabase.from('v_rekap_absensi').select('*').eq('pegawai_id', profil.pegawai_id).eq('bulan', bulan).eq('tahun', tahun).maybeSingle(),
        supabase.from('cuti').select('id').eq('pegawai_id', profil.pegawai_id).eq('status', 'Menunggu'),
        supabase.from('penggajian').select('id, bulan, tahun, total_gaji').eq('pegawai_id', profil.pegawai_id).order('tahun', { ascending: false }).order('bulan', { ascending: false }).limit(1),
      ]);
      setData({ p: p.data, hariIni: hariIni.data, rekap: rekap.data, cutiTunggu: cuti.data?.length || 0, gaji: gaji.data?.[0], bulan, tahun });
    })();
  }, [profil]);

  if (!data) return <Memuat />;
  const { p, hariIni: a, rekap } = data;
  const namaDepan = p?.nama.split(' ')[0];
  const inisial = p?.nama.split(' ').map((k) => k[0]).filter(Boolean).slice(0, 2).join('');

  // tombol scan menyesuaikan keadaan absen hari ini
  const bisaScan = !a || (a.jam_masuk && !a.jam_pulang);
  const labelScan = !a ? 'Scan absen masuk' : a.jam_masuk && !a.jam_pulang ? 'Scan absen pulang' : a.jam_masuk ? 'Absen hari ini lengkap' : `Hari ini tercatat ${a.status}`;

  return (
    <div className="mx-auto grid max-w-5xl grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-5">
      {/* Identitas */}
      <div className="flex items-center gap-3 lg:col-span-2">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-lime font-display font-extrabold text-brand">{inisial}</div>
        <div className="min-w-0 leading-tight">
          <p className="truncate text-xs text-ink-3">{p?.jabatan?.nama} · {p?.unit_kerja?.nama}</p>
          <p className="truncate font-display text-lg font-bold">{p?.nama}</p>
        </div>
      </div>

      {/* Banner sapaan */}
      <section className="relative overflow-hidden rounded-xl bg-brand px-5 pb-9 pt-5 text-on-brand lg:col-span-2 lg:px-7 lg:pb-12 lg:pt-7">
        <Gelombang className="h-12" />
        <span className="relative inline-block rounded-full bg-lime/15 px-3 py-1 text-xs font-bold text-lime">{hariTanggal(hariIniWITA())}</span>
        <h1 className="relative mt-2.5 font-display text-[28px] font-bold leading-tight lg:text-3xl">
          {sapaan()},<br className="lg:hidden" /> {namaDepan}!
        </h1>
      </section>

      {/* Absensi hari ini */}
      <Kartu className="p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-[17px] font-bold">Absensi hari ini</h2>
          <Badge>{a?.status || 'Belum Absen'}</Badge>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2.5">
          <div className={cx('rounded-lg px-3.5 py-3', a?.jam_masuk ? 'bg-lime text-brand' : 'bg-sunken')}>
            <p className={cx('text-xs font-bold', !a?.jam_masuk && 'text-ink-3')}>Masuk</p>
            <p className={cx('font-display text-[30px] font-extrabold tabular-nums', !a?.jam_masuk && 'text-ink-4')}>{a?.jam_masuk ? jam(a.jam_masuk) : '––:––'}</p>
          </div>
          <div className={cx('rounded-lg px-3.5 py-3', a?.jam_pulang ? 'bg-lime text-brand' : 'bg-sunken')}>
            <p className={cx('text-xs font-bold', !a?.jam_pulang && 'text-ink-3')}>Pulang</p>
            <p className={cx('font-display text-[30px] font-extrabold tabular-nums', !a?.jam_pulang && 'text-ink-4')}>{a?.jam_pulang ? jam(a.jam_pulang) : '––:––'}</p>
          </div>
        </div>
        {bisaScan ? (
          <Link href="/pegawai/absen" className="mt-3 flex h-[54px] items-center justify-center gap-2.5 rounded-full bg-brand font-display text-base font-bold text-on-brand transition-[background-color,transform] duration-150 hover:bg-brand-strong active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-lime/60">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-lime text-brand"><ScanLine className="h-[18px] w-[18px]" aria-hidden /></span>
            {labelScan}
          </Link>
        ) : (
          <p className="mt-3 flex h-[54px] items-center justify-center rounded-full bg-sunken text-sm font-semibold text-ink-3">{labelScan}</p>
        )}
      </Kartu>

      {/* Rekap bulan ini */}
      <Kartu className="p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-[17px] font-bold">{NAMA_BULAN[data.bulan - 1]} {data.tahun}</h2>
          <Link href="/pegawai/riwayat" className="text-xs font-bold text-hijau hover:text-brand">Riwayat</Link>
        </div>
        <div className="mt-3 grid grid-cols-4 gap-2 text-center">
          {[
            ['Hadir', (rekap?.hadir || 0) + (rekap?.terlambat || 0), true],
            ['Terlambat', rekap?.terlambat || 0],
            ['Izin/Sakit', (rekap?.izin || 0) + (rekap?.sakit || 0)],
            ['Alpa', rekap?.alpa || 0],
          ].map(([l, n, utama]) => (
            <div key={l} className={cx('rounded-md py-2.5', utama ? 'bg-brand-soft text-ok' : 'bg-sunken')}>
              <p className="font-display text-[22px] font-extrabold tabular-nums">{n}</p>
              <p className={cx('text-[11px] font-bold', !utama && 'text-ink-3')}>{l}</p>
            </div>
          ))}
        </div>
        {rekap?.cuti > 0 && <p className="mt-2.5 text-xs text-ink-3">Termasuk {rekap.cuti} hari cuti bulan ini.</p>}
      </Kartu>

      {/* Pintasan */}
      <Link href="/pegawai/cuti" className="flex items-center gap-3.5 rounded-xl bg-surface p-4 shadow-kartu transition-[background-color] duration-150 hover:bg-surface-2">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-warn-soft text-warn"><CalendarDays className="h-5 w-5" aria-hidden /></span>
        <span className="min-w-0 flex-1">
          <b className="block">Ajukan cuti</b>
          <span className="text-xs text-ink-3">{data.cutiTunggu ? `${data.cutiTunggu} pengajuan menunggu persetujuan` : 'Tahunan, sakit, atau alasan penting'}</span>
        </span>
        <ChevronRight className="h-5 w-5 text-ink-4" aria-hidden />
      </Link>
      <Link href={data.gaji ? `/slip/${data.gaji.id}` : '/pegawai/gaji'} className="flex items-center gap-3.5 rounded-xl bg-lime p-4 text-brand transition-[background-color] duration-150 hover:bg-lime/85">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-brand text-lime"><Wallet className="h-5 w-5" aria-hidden /></span>
        <span className="min-w-0 flex-1">
          <b className="block text-xs">{data.gaji ? `Gaji ${NAMA_BULAN[data.gaji.bulan - 1]} ${data.gaji.tahun}` : 'Slip gaji'}</b>
          <span className="font-display text-xl font-extrabold tabular-nums">{data.gaji ? rupiah(data.gaji.total_gaji) : 'Belum ada'}</span>
        </span>
        <ChevronRight className="h-5 w-5" aria-hidden />
      </Link>

      {/* Profil */}
      <Kartu className="p-5 lg:col-span-2">
        <h2 className="font-display text-[17px] font-bold">Profil saya</h2>
        <dl className="mt-3 grid grid-cols-1 gap-2 text-[13px] sm:grid-cols-2">
          {[
            ['NIP', p?.nip],
            ['Email', p?.email],
            ['No. HP', p?.no_hp],
            ['Tempat, tgl lahir', `${p?.tempat_lahir || '-'}, ${tanggal(p?.tanggal_lahir)}`],
            ['Tanggal masuk', tanggal(p?.tanggal_masuk)],
            ['Alamat', p?.alamat],
          ].map(([k, v]) => (
            <div key={k} className="rounded-md bg-surface-2 px-3.5 py-2.5">
              <dt className="text-xs text-ink-3">{k}</dt>
              <dd className={cx('font-semibold text-ink', k === 'NIP' && 'font-mono')}>{v || '-'}</dd>
            </div>
          ))}
        </dl>
      </Kartu>
    </div>
  );
}
