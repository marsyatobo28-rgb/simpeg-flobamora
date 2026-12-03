'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard, Users, Briefcase, Building2, CalendarCheck, QrCode, CalendarDays,
  Wallet, FileBarChart, LogOut, Menu, X, ScanLine, History, Home, AlertTriangle,
} from 'lucide-react';
import { useAuth, berandaPeran } from '@/components/AuthProvider';
import { supabase } from '@/lib/supabase';
import { Memuat, Tombol, TombolIkon, Label, cx } from '@/components/ui';

const MENU = {
  admin: [
    { href: '/admin', label: 'Dashboard', ikon: LayoutDashboard },
    { href: '/admin/pegawai', label: 'Data Pegawai', ikon: Users },
    { href: '/admin/jabatan', label: 'Jabatan', ikon: Briefcase },
    { href: '/admin/unit-kerja', label: 'Unit Kerja', ikon: Building2 },
    { href: '/admin/absensi', label: 'Absensi', ikon: CalendarCheck },
    { href: '/admin/qr', label: 'QR Absensi', ikon: QrCode },
    { href: '/admin/cuti', label: 'Pengajuan Cuti', ikon: CalendarDays },
    { href: '/admin/penggajian', label: 'Penggajian', ikon: Wallet },
    { href: '/admin/laporan', label: 'Laporan', ikon: FileBarChart },
  ],
  pegawai: [
    { href: '/pegawai', label: 'Beranda', ikon: Home },
    { href: '/pegawai/absen', label: 'Scan QR Absen', ikon: ScanLine },
    { href: '/pegawai/riwayat', label: 'Riwayat Absensi', ikon: History },
    { href: '/pegawai/cuti', label: 'Pengajuan Cuti', ikon: CalendarDays },
    { href: '/pegawai/gaji', label: 'Slip Gaji', ikon: Wallet },
  ],
};

export function Logo({ terang }) {
  return (
    <div className="flex items-center gap-2.5">
      <div className={cx('flex h-10 w-10 shrink-0 items-center justify-center rounded-md font-display text-base font-extrabold', terang ? 'bg-lime text-brand' : 'bg-brand text-lime')}>FK</div>
      <div className="min-w-0 leading-tight">
        <p className={cx('font-display text-base font-bold', terang ? 'text-on-brand' : 'text-ink')}>SIMPEG Flobamora</p>
        <p className={cx('truncate text-xs', terang ? 'text-on-brand-2' : 'text-ink-3')}>PT Flobamora Karya Mandiri</p>
      </div>
    </div>
  );
}

/** Melindungi halaman: hanya peran tertentu yang boleh masuk. peran = 'admin' | 'pegawai' | 'semua' */
export function Penjaga({ peran, children }) {
  const { loading, session, profil, keluar } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!session) router.replace('/login');
    else if (profil && peran !== 'semua' && profil.peran !== peran) router.replace(berandaPeran(profil.peran));
  }, [loading, session, profil, peran, router]);

  if (loading || !session) return <Memuat teks="Memeriksa sesi login..." />;
  if (!profil)
    return (
      <div className="mx-auto mt-24 max-w-md rounded-xl bg-surface p-6 text-center shadow-kartu">
        <AlertTriangle className="mx-auto h-6 w-6 text-warn" aria-hidden />
        <p className="mt-3 font-semibold text-ink">Akun belum terdaftar di SIMPEG</p>
        <p className="mt-1 text-sm text-ink-3">Hubungi admin agar akun Anda dihubungkan dengan data pegawai.</p>
        <Tombol className="mt-4" varian="kedua" onClick={keluar}>Keluar</Tombol>
      </div>
    );
  if (peran !== 'semua' && profil.peran !== peran) return <Memuat />;
  return children;
}

export default function AppShell({ peran, children }) {
  return (
    <Penjaga peran={peran}>
      <Kerangka peran={peran}>{children}</Kerangka>
    </Penjaga>
  );
}

const MENU_BAWAH = [
  { href: '/pegawai', label: 'Beranda', ikon: Home },
  { href: '/pegawai/riwayat', label: 'Riwayat', ikon: History },
  { href: '/pegawai/absen', label: 'Scan', ikon: QrCode, utama: true },
  { href: '/pegawai/cuti', label: 'Cuti', ikon: CalendarDays },
  { href: '/pegawai/gaji', label: 'Gaji', ikon: Wallet },
];

function Kerangka({ peran, children }) {
  const { profil, session, keluar } = useAuth();
  const path = usePathname();
  const [buka, setBuka] = useState(false);
  const [cutiTunggu, setCutiTunggu] = useState(0);
  const menu = MENU[peran];
  const nama = profil?.pegawai?.nama || (profil?.peran === 'admin' ? 'Administrator' : session?.user?.email);

  useEffect(() => setBuka(false), [path]);
  useEffect(() => {
    if (peran !== 'admin') return;
    supabase.from('cuti').select('id', { count: 'exact', head: true }).eq('status', 'Menunggu').then(({ count }) => setCutiTunggu(count || 0));
  }, [peran, path]);

  const aktif = (href) => (href === '/admin' || href === '/pegawai' ? path === href : path.startsWith(href));

  return (
    <div className="min-h-screen bg-canvas">
      {/* Sidebar hijau tua yang mengambang */}
      <aside
        className={cx(
          'fixed inset-y-0 left-0 z-40 flex w-sidebar p-4 pr-0 transition-transform duration-200 ease-keluar lg:translate-x-0 print:hidden',
          buka ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className={cx('flex min-w-0 flex-1 flex-col rounded-xl bg-brand px-3.5 py-5', buka && 'shadow-angkat')}>
          <div className="flex items-center justify-between px-2 pb-5">
            <Logo terang />
            <TombolIkon label="Tutup menu" className="text-on-brand hover:bg-white/10 hover:text-on-brand lg:hidden" onClick={() => setBuka(false)}>
              <X className="h-5 w-5" />
            </TombolIkon>
          </div>
          <nav className="flex-1 overflow-y-auto" aria-label="Menu utama">
            <ul className="space-y-1">
              {menu.map(({ href, label, ikon: Ikon }) => {
                const ya = aktif(href);
                return (
                  <li key={href}>
                    <Link
                      href={href}
                      aria-current={ya ? 'page' : undefined}
                      className={cx(
                        'flex h-11 items-center gap-3 rounded-md px-3.5 text-sm transition-[background-color,color] duration-150',
                        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime',
                        ya ? 'bg-lime font-bold text-brand' : 'font-medium text-on-brand-2 hover:bg-white/[0.07] hover:text-on-brand'
                      )}
                    >
                      <Ikon className="h-[19px] w-[19px] shrink-0" aria-hidden />
                      {label}
                      {href === '/admin/cuti' && cutiTunggu > 0 && (
                        <span className="ml-auto rounded-full bg-amber px-2 py-0.5 text-2xs font-extrabold tabular-nums text-on-amber">{cutiTunggu}</span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          {peran === 'admin' && (
            <div className="mt-4 rounded-lg bg-brand-2 p-4">
              <p className="font-display text-[15px] font-bold text-on-brand">QR absensi</p>
              <p className="mb-3 mt-1 text-xs text-on-brand-2">Tampilkan di layar kantor setiap pagi.</p>
              <Link href="/admin/qr" className="flex h-10 items-center justify-center rounded-full bg-lime text-[13px] font-bold text-brand transition-[background-color] duration-150 hover:bg-lime/85">
                Buka QR
              </Link>
            </div>
          )}

          <div className="mt-4 flex items-center gap-3 border-t border-white/10 px-2 pt-4">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-lime font-display text-sm font-bold text-brand">
              {(nama || '?').charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1 leading-tight">
              <p className="truncate text-sm font-semibold text-on-brand">{nama}</p>
              <p className="truncate text-xs text-on-brand-2">{profil?.peran === 'admin' ? 'Administrator' : profil?.pegawai?.jabatan?.nama || 'Pegawai'}</p>
            </div>
            <TombolIkon label="Keluar" className="text-on-brand-2 hover:bg-white/10 hover:text-on-brand" onClick={keluar}>
              <LogOut className="h-[18px] w-[18px]" />
            </TombolIkon>
          </div>
        </div>
      </aside>
      {buka && <div className="fixed inset-0 z-30 bg-ink/40 lg:hidden" onClick={() => setBuka(false)} aria-hidden />}

      {/* Konten */}
      <div className="lg:pl-sidebar print:pl-0">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 bg-canvas/90 px-4 backdrop-blur lg:hidden print:hidden">
          <TombolIkon label="Buka menu" className="bg-surface" onClick={() => setBuka(true)}>
            <Menu className="h-5 w-5" />
          </TombolIkon>
          <Logo />
        </header>
        <main className={cx('mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8 lg:py-7 print:max-w-none print:p-0', peran === 'pegawai' && 'pb-28 lg:pb-7')}>{children}</main>
      </div>

      {/* Menu bawah pegawai (HP) */}
      {peran === 'pegawai' && (
        <nav aria-label="Menu pegawai" className="fixed inset-x-0 bottom-0 z-30 flex items-end justify-around rounded-t-[30px] bg-surface px-3 pb-[max(14px,env(safe-area-inset-bottom))] pt-2.5 shadow-angkat lg:hidden print:hidden">
          {MENU_BAWAH.map(({ href, label, ikon: Ikon, utama }) => {
            const ya = aktif(href);
            return utama ? (
              <Link key={href} href={href} aria-label="Scan QR absen" className="-mt-9 flex h-[62px] w-[62px] items-center justify-center rounded-full bg-lime text-brand shadow-[0_0_0_6px_rgb(var(--surface)),0_10px_22px_rgb(var(--brand)/0.3)] transition-transform duration-150 active:scale-95">
                <Ikon className="h-[26px] w-[26px]" aria-hidden />
              </Link>
            ) : (
              <Link key={href} href={href} aria-current={ya ? 'page' : undefined} className={cx('flex min-w-[52px] flex-col items-center gap-1 py-1 text-[11px] font-bold', ya ? 'text-brand' : 'text-ink-3')}>
                <Ikon className="h-[22px] w-[22px]" aria-hidden />
                {label}
              </Link>
            );
          })}
        </nav>
      )}
    </div>
  );
}
