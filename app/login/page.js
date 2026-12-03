'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth, berandaPeran } from '@/components/AuthProvider';
import { Logo } from '@/components/AppShell';
import { Tombol, Isian, kelasInput } from '@/components/ui';

export default function HalamanLogin() {
  const { loading, session, profil } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [sandi, setSandi] = useState('');
  const [proses, setProses] = useState(false);
  const [galat, setGalat] = useState('');

  useEffect(() => {
    if (!loading && session && profil) router.replace(berandaPeran(profil.peran));
  }, [loading, session, profil, router]);

  async function masuk(e) {
    e.preventDefault();
    setGalat('');
    setProses(true);
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password: sandi });
    setProses(false);
    if (error) setGalat(error.message === 'Invalid login credentials' ? 'Email atau kata sandi salah.' : error.message);
  }

  return (
    <div className="flex min-h-screen flex-wrap gap-5 bg-canvas p-4 sm:p-5">
      {/* Panel ilustrasi suasana kantor */}
      <section className="hidden min-h-[560px] flex-[1_1_520px] flex-col overflow-hidden rounded-xl bg-brand-soft p-10 md:flex">
        <span className="self-start rounded-full bg-surface px-3.5 py-1.5 text-[13px] font-bold text-brand">Kantor pusat · Kupang, NTT</span>
        <h2 className="mt-5 max-w-[460px] font-display text-[38px] font-bold leading-[1.1] tracking-tight text-brand">Semua urusan kepegawaian, dalam satu tempat.</h2>
        <p className="mt-3 max-w-[420px] text-[15px] leading-relaxed text-ink-2">Absen dengan scan QR, ajukan cuti, dan lihat slip gaji dari kantor maupun dari HP.</p>
        {/* Ilustrasi: unDraw (Katerina Limpitsouni), warna disesuaikan dengan tema SIMPEG */}
        <img src="/ilustrasi/kantor-kolaborasi.svg" alt="Ilustrasi dua pegawai bekerja bersama dengan laptop di meja kantor" className="mx-auto mt-auto block h-auto w-full max-w-[640px] pt-8" />
      </section>

      {/* Form */}
      <main className="flex flex-[1_1_380px] items-center justify-center py-6">
        <div className="w-full max-w-[420px] rounded-xl bg-surface p-8 shadow-angkat sm:p-9">
          <Logo />
          <h1 className="mt-7 font-display text-3xl font-bold text-ink">Halo, selamat datang!</h1>
          <p className="mt-1.5 text-sm text-ink-3">Silakan masuk ke SIMPEG Flobamora.</p>

          <form onSubmit={masuk} className="mt-6 space-y-4">
            <Isian label="Email">
              <input type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} className={kelasInput} placeholder="nama@flobamora.test" />
            </Isian>
            <Isian label="Kata sandi">
              <input type="password" autoComplete="current-password" required value={sandi} onChange={(e) => setSandi(e.target.value)} className={kelasInput} />
            </Isian>
            {galat && (
              <p className="rounded-md bg-bad-soft px-4 py-2.5 text-sm font-semibold text-bad" role="alert">
                {galat}
              </p>
            )}
            <Tombol type="submit" loading={proses} className="!mt-6 h-[52px] w-full font-display text-base">
              Masuk
              {!proses && (
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-lime text-brand">
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </span>
              )}
            </Tombol>
          </form>
        </div>
      </main>
    </div>
  );
}
