'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowUpRight, Bell, Search, Users, Wallet, Clock } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { Kartu, JudulKartu, Memuat, Galat, Gelombang, cx } from '@/components/ui';
import { hariIniWITA, hariTanggal, tanggal, rupiah, NAMA_BULAN, pesanError } from '@/lib/format';

const jutaan = (n) => 'Rp' + (n / 1e6).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + ' jt';

function sapaan() {
  const j = Number(new Date().toLocaleTimeString('en-GB', { timeZone: 'Asia/Makassar', hour: '2-digit' }));
  return j < 11 ? 'Selamat pagi' : j < 15 ? 'Selamat siang' : j < 18 ? 'Selamat sore' : 'Selamat malam';
}

export default function Dashboard() {
  const router = useRouter();
  const [data, setData] = useState(null);
  const [galat, setGalat] = useState('');
  const [cari, setCari] = useState('');

  const muat = useCallback(async () => {
    setGalat('');
    setData(null);
    const hariIni = hariIniWITA();
    const hasil = await Promise.all([
      supabase.from('pegawai').select('id', { count: 'exact', head: true }).eq('aktif', true),
      supabase.from('absensi').select('status').eq('tanggal', hariIni),
      supabase.from('cuti').select('id, pegawai_id, pegawai(nama)').eq('status', 'Menunggu').order('diajukan_pada'),
      supabase.from('v_absensi_harian').select('*').lte('tanggal', hariIni).order('tanggal', { ascending: false }).limit(10),
      supabase.from('penggajian').select('bulan, tahun, total_gaji, potongan').order('tahun', { ascending: false }).order('bulan', { ascending: false }).limit(1000),
      supabase.from('unit_kerja').select('nama, pegawai(count)').order('id'),
    ]);
    const err = hasil.find((h) => h.error)?.error;
    if (err) return setGalat(pesanError(err));
    const [peg, absHariIni, cutiTunggu, harian, gaji, unit] = hasil;

    const hitung = (s) => (absHariIni.data || []).filter((a) => s.includes(a.status)).length;
    let periode = null;
    let totalGaji = 0;
    let totalPotongan = 0;
    if (gaji.data?.length) {
      periode = { bulan: gaji.data[0].bulan, tahun: gaji.data[0].tahun };
      gaji.data
        .filter((g) => g.bulan === periode.bulan && g.tahun === periode.tahun)
        .forEach((g) => {
          totalGaji += Number(g.total_gaji);
          totalPotongan += Number(g.potongan);
        });
    }
    const total = peg.count || 0;
    setData({
      hariIni,
      total,
      tepat: hitung(['Hadir']),
      terlambat: hitung(['Terlambat']),
      belum: Math.max(total - (absHariIni.data || []).length, 0),
      cuti: cutiTunggu.data || [],
      harian: (harian.data || []).reverse(),
      periode,
      totalGaji,
      totalPotongan,
      unit: (unit.data || []).map((u) => ({ nama: u.nama, jumlah: u.pegawai?.[0]?.count || 0 })),
    });
  }, []);

  useEffect(() => { muat(); }, [muat]);

  if (galat) return <Kartu><Galat pesan={galat} ulang={muat} /></Kartu>;
  if (!data) return <Memuat />;

  const hadir = data.tepat + data.terlambat;
  const persen = data.total ? Math.round((hadir / data.total) * 100) : 0;
  const keliling = 2 * Math.PI * 50;
  const maksHarian = Math.max(1, ...data.harian.map((h) => h.hadir + h.terlambat));
  const inisial = (n) => n.split(' ').map((k) => k[0]).filter(Boolean).slice(0, 2).join('');
  const namaDepan = data.cuti.slice(0, 3).map((c) => c.pegawai?.nama.split(' ')[0]);
  const periodeLabel = data.periode ? `${NAMA_BULAN[data.periode.bulan - 1]}` : '-';

  return (
    <div className="space-y-5">
      {/* Kepala halaman */}
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <div className="min-w-0 sm:mr-auto">
          <h1 className="font-display text-[28px] font-bold leading-tight text-ink sm:text-3xl">{sapaan()}, Admin</h1>
          <p className="mt-1 text-sm text-ink-3">{hariTanggal(data.hariIni)}<span className="hidden sm:inline"> · ringkasan kepegawaian hari ini</span></p>
        </div>
        {/* Cari + notifikasi selalu satu baris */}
        <div className="flex items-center gap-2.5">
          <form
            role="search"
            onSubmit={(e) => {
              e.preventDefault();
              router.push(`/admin/pegawai${cari.trim() ? `?cari=${encodeURIComponent(cari.trim())}` : ''}`);
            }}
            className="flex h-12 min-w-0 flex-1 items-center gap-2 rounded-full bg-surface px-4 text-ink-3 shadow-kartu sm:w-64 sm:flex-none"
          >
            <Search className="h-[17px] w-[17px] shrink-0" aria-hidden />
            <input aria-label="Cari pegawai" value={cari} onChange={(e) => setCari(e.target.value)} placeholder="Cari pegawai…" className="w-full min-w-0 bg-transparent text-base text-ink outline-none placeholder:text-ink-4 sm:text-sm" />
          </form>
          <Link href="/admin/cuti" aria-label={`Pengajuan cuti menunggu: ${data.cuti.length}`} className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-surface text-brand shadow-kartu transition-[background-color] duration-150 hover:bg-surface-2">
            <Bell className="h-5 w-5" aria-hidden />
            {data.cuti.length > 0 && <span className="absolute right-3 top-3 h-2 w-2 rounded-full bg-amber" />}
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        {/* Fokus: kehadiran hari ini */}
        <section className="relative flex min-h-[250px] min-w-0 flex-col gap-6 overflow-hidden rounded-xl bg-brand p-6 text-on-brand sm:flex-row sm:items-center sm:justify-between sm:p-7 xl:col-span-2">
          <Gelombang className="h-[90px]" />
          <div className="relative min-w-0">
            <span className="inline-block rounded-full bg-lime/15 px-3 py-1.5 text-xs font-bold text-lime">Kehadiran hari ini</span>
            <p className="mt-3.5 font-display text-[60px] font-extrabold leading-none tabular-nums sm:text-display">
              {hadir}
              <span className="text-xl font-semibold text-on-brand-2 sm:text-2xl"> / {data.total} pegawai</span>
            </p>
            <div className="mt-4 flex flex-wrap gap-2 text-[13px] font-bold">
              <span className="rounded-full bg-surface px-3 py-1.5 text-brand">{data.tepat} tepat waktu</span>
              <span className="rounded-full bg-amber px-3 py-1.5 text-on-amber">{data.terlambat} terlambat</span>
              <span className="rounded-full bg-white/15 px-3 py-1.5">{data.belum} belum absen</span>
            </div>
          </div>
          <Link href="/admin/absensi" className="group relative h-[150px] w-[150px] shrink-0 self-center rounded-full sm:h-[170px] sm:w-[170px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime" aria-label={`${persen} persen hadir, lihat absensi`}>
            <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90" aria-hidden>
              <circle cx="60" cy="60" r="50" fill="none" className="stroke-white/[0.12]" strokeWidth="14" />
              <circle cx="60" cy="60" r="50" fill="none" className="stroke-lime" strokeWidth="14" strokeLinecap="round" strokeDasharray={`${(persen / 100) * keliling} ${keliling}`} />
            </svg>
            <span className="absolute inset-0 flex flex-col items-center justify-center gap-1">
              <span className="font-display text-[32px] font-extrabold leading-none tabular-nums">{persen}%</span>
              <span className="text-xs leading-none text-on-brand-2 [@media(hover:hover)]:group-hover:underline">hadir</span>
            </span>
          </Link>
        </section>

        {/* Cuti menunggu */}
        <section className="flex min-w-0 flex-col gap-2.5 rounded-xl bg-lime p-6 text-brand">
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold">Cuti menunggu</span>
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand text-lime" aria-hidden>
              <ArrowUpRight className="h-4 w-4" />
            </span>
          </div>
          <p className="font-display text-[56px] font-extrabold leading-none tabular-nums">{data.cuti.length}</p>
          {data.cuti.length > 0 ? (
            <div className="flex min-w-0 items-center">
              {data.cuti.slice(0, 3).map((c, i) => (
                <span key={c.id} className={cx('flex h-9 w-9 items-center justify-center rounded-full border-[3px] border-lime text-xs font-bold text-on-brand', i ? '-ml-2.5' : '', ['bg-brand', 'bg-hijau', 'bg-brand-2'][i])}>
                  {inisial(c.pegawai?.nama || '?')}
                </span>
              ))}
              <span className="ml-2.5 min-w-0 truncate text-[13px] font-semibold">{namaDepan.join(', ')}{data.cuti.length > 3 ? ', …' : ''}</span>
            </div>
          ) : (
            <p className="text-[13px] font-semibold">Semua pengajuan sudah diproses.</p>
          )}
          <Link href="/admin/cuti" className="mt-auto flex h-11 items-center justify-center rounded-full bg-brand text-sm font-bold text-on-brand transition-[background-color] duration-150 hover:bg-brand-strong">
            Proses pengajuan
          </Link>
        </section>
      </div>

      {/* Metrik kecil */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        {[
          { ikon: Users, label: 'Pegawai aktif', nilai: data.total, warna: 'bg-brand-soft text-hijau' },
          { ikon: Wallet, label: `Gaji ${periodeLabel}`, nilai: jutaan(data.totalGaji), warna: 'bg-brand-soft text-hijau' },
          { ikon: Clock, label: `Potongan ${periodeLabel}`, nilai: jutaan(data.totalPotongan), warna: 'bg-warn-soft text-warn' },
        ].map(({ ikon: Ikon, label, nilai, warna }) => (
          <Kartu key={label} className="flex min-w-0 items-center gap-3.5 px-5 py-4 sm:py-5">
            <span className={cx('flex h-12 w-12 shrink-0 items-center justify-center rounded-md', warna)}>
              <Ikon className="h-[22px] w-[22px]" aria-hidden />
            </span>
            <div className="min-w-0">
              <p className="text-[13px] font-semibold text-ink-3">{label}</p>
              <p className="truncate font-display text-2xl font-bold tabular-nums text-ink">{nilai}</p>
            </div>
          </Kartu>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        {/* Tren kehadiran */}
        <Kartu className="flex min-w-0 flex-col pb-6 xl:col-span-2">
          <JudulKartu judul="Tren kehadiran" className="px-5 sm:px-6" aksi={<span className="rounded-full bg-canvas px-3.5 py-2 text-[13px] font-semibold text-ink-2">10 hari kerja terakhir</span>} />
          {data.harian.length === 0 ? (
            <p className="px-6 py-12 text-center text-sm text-ink-3">Belum ada data absensi.</p>
          ) : (
            <div className="mt-4 flex min-h-[200px] flex-1 items-end gap-1.5 px-5 sm:min-h-[230px] sm:gap-3 sm:px-6">
              {data.harian.map((h) => {
                const n = h.hadir + h.terlambat;
                const ini = h.tanggal === data.hariIni;
                return (
                  <div key={h.tanggal} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2" title={`${tanggal(h.tanggal)}: ${n} hadir (${h.terlambat} terlambat)`}>
                    {ini && <span className="whitespace-nowrap rounded-[10px] bg-brand px-1.5 py-1 text-xs font-bold tabular-nums text-lime sm:px-2">{n}<span className="hidden sm:inline"> hadir</span></span>}
                    <div className={cx('w-full max-w-[44px] rounded-full', ini ? 'bg-hijau' : 'bg-line')} style={{ height: `${Math.max((n / maksHarian) * 70, 3)}%` }} />
                    <span className={cx('whitespace-nowrap text-center text-xs leading-tight tabular-nums', ini ? 'font-bold text-ink' : 'text-ink-3')}>
                      {/* HP: tanggal di atas, bulan di bawah supaya tidak terpotong */}
                      <span className="block sm:inline">{tanggal(h.tanggal, { day: '2-digit' })}</span>
                      <span className="block text-2xs sm:inline sm:text-xs"> {tanggal(h.tanggal, { month: 'short' })}</span>
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </Kartu>

        {/* Unit kerja */}
        <Kartu className="min-w-0 pb-6">
          <JudulKartu judul="Unit kerja" className="px-5 sm:px-6" />
          <ul className="mt-3 space-y-2 px-5 sm:px-6">
            {data.unit.map((u) => (
              <li key={u.nama} className="flex items-center justify-between rounded-md bg-surface-2 px-3.5 py-2.5 text-sm">
                <span className="min-w-0 truncate text-ink-2">{u.nama}</span>
                <span className="shrink-0 rounded-full bg-surface px-2.5 py-0.5 font-display font-bold tabular-nums text-ink">{u.jumlah}</span>
              </li>
            ))}
          </ul>
        </Kartu>
      </div>
    </div>
  );
}
