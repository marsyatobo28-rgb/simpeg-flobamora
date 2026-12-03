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
    <div className="flex min-h-screen flex-wrap content-start gap-4 bg-canvas p-4 sm:gap-5 sm:p-5 md:content-stretch">
      {/* Panel ilustrasi suasana kantor — di HP tampil ringkas di atas form */}
      <section className="flex flex-[1_1_520px] flex-col overflow-hidden rounded-xl bg-brand-soft px-6 pb-5 pt-6 sm:p-8 md:min-h-[560px] md:p-10">
        <span className="self-start rounded-full bg-surface px-3.5 py-1.5 text-xs font-bold text-brand sm:text-[13px]">Kantor pusat · Kupang, NTT</span>
        <h2 className="mt-3.5 max-w-[460px] font-display text-[24px] font-bold leading-[1.15] tracking-tight text-brand sm:text-[30px] md:mt-5 md:text-[38px] md:leading-[1.1]">Semua urusan kepegawaian, dalam satu tempat.</h2>
        <p className="mt-3 hidden max-w-[420px] text-[15px] leading-relaxed text-ink-2 sm:block">Absen dengan scan QR, ajukan cuti, dan lihat slip gaji dari kantor maupun dari HP.</p>
        {/* Ilustrasi: unDraw (Katerina Limpitsouni), warna disesuaikan dengan tema SIMPEG */}
        <img src="/ilustrasi/kantor-kolaborasi.svg" alt="Ilustrasi dua pegawai bekerja bersama dengan laptop di meja kantor" className="mx-auto mt-auto block h-auto w-full max-w-[330px] pt-5 sm:max-w-[460px] md:max-w-[640px] md:pt-8" />
      </section>

      {/* Form */}
      <main className="flex flex-[1_1_380px] items-center justify-center pb-4 md:py-6">
        <div className="w-full max-w-[420px] rounded-xl bg-surface p-6 shadow-angkat sm:p-9">
          <Logo />
          <h1 className="mt-6 font-display text-[28px] font-bold leading-tight text-ink sm:mt-7 sm:text-3xl">Halo, selamat datang!</h1>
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
