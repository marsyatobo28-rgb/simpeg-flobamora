'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Camera, CheckCircle2, XCircle, ImageUp, Loader2, ScanLine } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { Tombol, Badge, cx } from '@/components/ui';
import { AWALAN_QR, hariTanggal, hariIniWITA, jam, pesanError } from '@/lib/format';

export default function ScanAbsen() {
  const [tahap, setTahap] = useState('siap'); // siap | memindai | memproses | hasil
  const [hasil, setHasil] = useState(null); // { sukses, judul, pesan, status }
  const pemindai = useRef(null);
  const sudahBaca = useRef(false);

  useEffect(() => () => { hentikan(); }, []);

  async function hentikan() {
    const s = pemindai.current;
    pemindai.current = null;
    if (s) {
      try { if (s.isScanning) await s.stop(); s.clear(); } catch {}
    }
  }

  async function prosesKode(teks) {
    if (sudahBaca.current) return;
    sudahBaca.current = true;
    await hentikan();
    setTahap('memproses');
    if (!teks?.startsWith(AWALAN_QR)) {
      setHasil({ sukses: false, judul: 'QR tidak dikenali', pesan: 'Kode yang dipindai bukan QR absensi SIMPEG Flobamora.' });
      setTahap('hasil');
      return;
    }
    const { data, error } = await supabase.rpc('absen_qr', { p_token: teks.slice(AWALAN_QR.length) });
    if (error) setHasil({ sukses: false, judul: 'Absen gagal', pesan: pesanError(error) });
    else
      setHasil({
        sukses: true,
        judul: data.jenis === 'masuk' ? 'Absen masuk berhasil' : 'Absen pulang berhasil',
        pesan: `Tercatat pukul ${jam(data.jam)} WITA. ${data.jenis === 'masuk' ? 'Selamat bekerja!' : 'Terima kasih, hati-hati di jalan!'}`,
        status: data.jenis === 'masuk' ? data.status : null,
      });
    setTahap('hasil');
  }

  async function mulai() {
    sudahBaca.current = false;
    setHasil(null);
    setTahap('memindai');
    try {
      const { Html5Qrcode } = await import('html5-qrcode');
      const s = new Html5Qrcode('pemindai-qr', { verbose: false });
      pemindai.current = s;
      await s.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: (w, h) => { const sisi = Math.floor(Math.min(w, h) * 0.75); return { width: sisi, height: sisi }; } },
        (teks) => prosesKode(teks),
        () => {}
      );
    } catch (e) {
      await hentikan();
      setHasil({
        sukses: false,
        judul: 'Kamera tidak dapat dibuka',
        pesan: 'Izinkan akses kamera di browser, atau gunakan tombol “Pilih foto QR”. (' + (e?.message || e) + ')',
      });
      setTahap('hasil');
    }
  }

  async function dariFoto(e) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    sudahBaca.current = false;
    await hentikan();
    setTahap('memproses');
    try {
      const { Html5Qrcode } = await import('html5-qrcode');
      const s = new Html5Qrcode('pemindai-file', { verbose: false });
      const teks = await s.scanFile(file, false);
      s.clear();
      await prosesKode(teks);
    } catch {
      setHasil({ sukses: false, judul: 'QR tidak terbaca', pesan: 'Pastikan foto memuat kode QR dengan jelas.' });
      setTahap('hasil');
    }
  }

  const sudut = 'pointer-events-none absolute h-[60px] w-[60px] border-lime';
  return (
    <div className="mx-auto max-w-md">
      <section className="overflow-hidden rounded-xl bg-brand text-on-brand">
        <div className="px-6 pt-6 text-center">
          <h1 className="font-display text-2xl font-bold">Scan QR Absen</h1>
          <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-on-brand-2">
            Arahkan kamera ke QR yang tampil di layar kantor. QR berganti setiap 30 detik.
          </p>
        </div>

        {/* Bidang kamera */}
        <div className="relative mx-auto my-6 aspect-square w-[min(78vw,300px)]">
          <div id="pemindai-qr" className="h-full w-full overflow-hidden rounded-xl bg-white/5" />
          <span className={cx(sudut, 'left-0 top-0 rounded-tl-[28px] border-l-[6px] border-t-[6px]')} aria-hidden />
          <span className={cx(sudut, 'right-0 top-0 rounded-tr-[28px] border-r-[6px] border-t-[6px]')} aria-hidden />
          <span className={cx(sudut, 'bottom-0 left-0 rounded-bl-[28px] border-b-[6px] border-l-[6px]')} aria-hidden />
          <span className={cx(sudut, 'bottom-0 right-0 rounded-br-[28px] border-b-[6px] border-r-[6px]')} aria-hidden />
          {tahap === 'memindai' && <span className="pointer-events-none absolute inset-x-8 top-1/2 h-[3px] animate-[garis-pindai_1.6s_ease-in-out_infinite_alternate] rounded-full bg-lime" aria-hidden />}
          {tahap === 'siap' && (
            <div className="absolute inset-0 flex items-center justify-center">
              <ScanLine className="h-16 w-16 text-on-brand-2" aria-hidden />
            </div>
          )}
          {tahap === 'memproses' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-sm text-on-brand-2" role="status">
              <Loader2 className="h-10 w-10 animate-spin text-lime" aria-hidden /> Mencatat absensi…
            </div>
          )}
        </div>

        {/* Hasil: lembar putih dari bawah */}
        {tahap === 'hasil' && hasil ? (
          <div className="rounded-t-xl bg-surface px-6 pb-6 pt-6 text-center text-ink" role="status">
            <div className={cx('mx-auto flex h-[60px] w-[60px] items-center justify-center rounded-full', hasil.sukses ? 'bg-lime text-brand' : 'bg-bad-soft text-bad')}>
              {hasil.sukses ? <CheckCircle2 className="h-8 w-8" aria-hidden /> : <XCircle className="h-8 w-8" aria-hidden />}
            </div>
            <h2 className="mt-3 font-display text-2xl font-bold">{hasil.judul}</h2>
            <p className="mt-1 text-sm text-ink-3">{hasil.pesan}</p>
            {hasil.status && <Badge className="mt-2.5">{hasil.status}</Badge>}
            <div className="mt-5 grid grid-cols-1 gap-2">
              {hasil.sukses ? (
                <Link href="/pegawai" className="flex h-12 items-center justify-center rounded-full bg-brand font-display font-bold text-on-brand transition-[background-color] duration-150 hover:bg-brand-strong">Kembali ke beranda</Link>
              ) : (
                <Tombol className="h-12 w-full" onClick={mulai}><Camera className="h-5 w-5" /> Scan lagi</Tombol>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-2 px-6 pb-6">
            {tahap === 'memindai' ? (
              <Tombol varian="kedua" className="h-12 w-full" onClick={async () => { await hentikan(); setTahap('siap'); }}>Batal</Tombol>
            ) : (
              <Tombol varian="aksen" className="h-12 w-full font-display text-base" onClick={mulai} disabled={tahap === 'memproses'}>
                <Camera className="h-5 w-5" /> Buka kamera &amp; scan
              </Tombol>
            )}
            <label className="flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full text-sm font-semibold text-on-brand-2 transition-[background-color,color] duration-150 hover:bg-white/10 hover:text-on-brand">
              <ImageUp className="h-4 w-4" aria-hidden /> Pilih foto QR
              <input type="file" accept="image/*" className="sr-only" onChange={dariFoto} />
            </label>
          </div>
        )}
      </section>
      <div id="pemindai-file" className="hidden" />
      <p className="mt-4 text-center text-xs text-ink-3">{hariTanggal(hariIniWITA())} · scan pertama = absen masuk, scan berikutnya = absen pulang. Batas jam masuk 08.00 WITA.</p>
    </div>
  );
}
