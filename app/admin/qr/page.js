'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Maximize, RefreshCw, LogIn, LogOut } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { Kartu, JudulHalaman, Tombol, Badge, Kosong } from '@/components/ui';
import { hariIniWITA, hariTanggal, jam, pesanError, PERUSAHAAN, AWALAN_QR } from '@/lib/format';
import LinkPegawai from '@/components/LinkPegawai';

const INTERVAL = 30; // QR berganti tiap 30 detik (token berlaku 60 detik)

export default function QRAbsensi() {
  const [token, setToken] = useState('');
  const [sisa, setSisa] = useState(INTERVAL);
  const [galat, setGalat] = useState('');
  const [terbaru, setTerbaru] = useState([]);
  const [jamSekarang, setJamSekarang] = useState('');
  const kotak = useRef(null);

  const perbarui = useCallback(async () => {
    const { data, error } = await supabase.rpc('buat_qr_token', { p_detik: INTERVAL * 2 });
    if (error) return setGalat(pesanError(error));
    setGalat('');
    setToken(data);
    setSisa(INTERVAL);
  }, []);

  const muatTerbaru = useCallback(async () => {
    const { data } = await supabase
      .from('absensi')
      .select('id, pegawai_id, jam_masuk, jam_pulang, status, pegawai(nama, unit_kerja(nama))')
      .eq('tanggal', hariIniWITA())
      .eq('metode', 'QR')
      .order('jam_pulang', { ascending: false, nullsFirst: false })
      .order('jam_masuk', { ascending: false })
      .limit(50);
    // urutkan berdasarkan aktivitas terakhir (masuk atau pulang)
    const urut = (data || [])
      .map((a) => ({ ...a, waktu: a.jam_pulang && a.jam_pulang > a.jam_masuk ? a.jam_pulang : a.jam_masuk, jenis: a.jam_pulang ? 'pulang' : 'masuk' }))
      .sort((a, b) => (a.waktu < b.waktu ? 1 : -1))
      .slice(0, 8);
    setTerbaru(urut);
  }, []);

  useEffect(() => {
    perbarui();
    muatTerbaru();
    const t1 = setInterval(() => {
      setSisa((s) => s - 1);
      setJamSekarang(new Date().toLocaleTimeString('id-ID', { timeZone: 'Asia/Makassar', hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    }, 1000);
    const t2 = setInterval(muatTerbaru, 8000);
    return () => { clearInterval(t1); clearInterval(t2); };
  }, [perbarui, muatTerbaru]);

  useEffect(() => {
    if (sisa <= 0) perbarui();
  }, [sisa, perbarui]);

  const layarPenuh = () => kotak.current?.requestFullscreen?.();

  return (
    <>
      <JudulHalaman
        judul="QR Absensi"
        sub="Tampilkan halaman ini di layar/monitor kantor. Pegawai scan QR dari menu “Scan QR Absen” di HP masing-masing."
        aksi={
          <>
            <Tombol varian="kedua" onClick={perbarui}><RefreshCw className="h-4 w-4" /> Ganti QR</Tombol>
            <Tombol onClick={layarPenuh}><Maximize className="h-4 w-4" /> Layar Penuh</Tombol>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <div ref={kotak} className="flex flex-col items-center justify-center rounded-md bg-surface p-8 shadow-kartu lg:col-span-3 [&:fullscreen]:bg-surface">
          <p className="text-sm font-semibold uppercase tracking-widest text-brand">{PERUSAHAAN.nama}</p>
          <h2 className="mt-1 font-display text-2xl font-bold text-ink">Scan untuk Absen Masuk / Pulang</h2>
          <p className="mt-1 text-ink-3">{hariTanggal(hariIniWITA())} · <span className="font-mono">{jamSekarang} WITA</span></p>
          <div className="my-6 rounded-lg border-8 border-brand bg-surface p-4">
            {token ? <QRCodeSVG value={AWALAN_QR + token} size={300} level="M" /> : <div className="flex h-[300px] w-[300px] items-center justify-center text-ink-4">Membuat QR…</div>}
          </div>
          {galat ? (
            <p className="rounded-sm bg-bad-soft px-3 py-2 text-sm text-bad">{galat}</p>
          ) : (
            <>
              <div className="h-2 w-72 overflow-hidden rounded-full bg-surface-2">
                <div className="h-2 origin-left bg-brand transition-transform duration-1000 ease-linear" style={{ transform: `scaleX(${Math.max(sisa, 0) / INTERVAL})` }} />
              </div>
              <p className="mt-2 text-sm text-ink-3">QR berganti otomatis dalam <b>{Math.max(sisa, 0)}</b> detik</p>
            </>
          )}
          <p className="mt-4 max-w-md text-center text-xs text-ink-4">Batas jam masuk 08.00 WITA. Scan pertama = absen masuk, scan berikutnya = absen pulang.</p>
        </div>

        <Kartu className="p-5 lg:col-span-2">
          <h3 className="font-display text-lg font-bold text-ink">Aktivitas scan terbaru</h3>
          <p className="text-xs text-ink-3">Diperbarui otomatis setiap 8 detik</p>
          {terbaru.length === 0 ? (
            <Kosong teks="Belum ada yang scan hari ini." />
          ) : (
            <ul className="mt-3 divide-y divide-line">
              {terbaru.map((a) => (
                <li key={a.id} className="flex items-center gap-3 py-3">
                  <span className={a.jenis === 'masuk' ? 'rounded-sm bg-ok-soft p-2 text-ok' : 'rounded-sm bg-surface-2 p-2 text-ink-2'}>
                    {a.jenis === 'masuk' ? <LogIn className="h-4 w-4" /> : <LogOut className="h-4 w-4" />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm"><LinkPegawai id={a.pegawai_id} nama={a.pegawai?.nama} tab="absensi" /></p>
                    <p className="text-xs text-ink-3">{a.jenis === 'masuk' ? 'Masuk' : 'Pulang'} · {jam(a.waktu)} · {a.pegawai?.unit_kerja?.nama}</p>
                  </div>
                  {a.jenis === 'masuk' && <Badge>{a.status}</Badge>}
                </li>
              ))}
            </ul>
          )}
        </Kartu>
      </div>
    </>
  );
}
