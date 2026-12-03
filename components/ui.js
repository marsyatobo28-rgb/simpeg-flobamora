'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { X, Loader2, CheckCircle2, AlertCircle, RotateCw, MoveHorizontal } from 'lucide-react';

export function cx(...c) {
  return c.filter(Boolean).join(' ');
}

/* ---------- Tombol ----------
   Tinggi 40px (kecil 32px + area sentuh diperluas ke 40px).
   Transisi hanya warna & transform; cincin fokus tidak dianimasikan. */
const dasarTombol =
  'relative inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full font-semibold ' +
  'transition-[background-color,color,transform] duration-150 ease-keluar active:scale-[0.97] ' +
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-canvas ' +
  'disabled:pointer-events-none disabled:opacity-50';

const varianTombol = {
  utama: 'bg-brand text-on-brand hover:bg-brand-strong',
  aksen: 'bg-lime text-brand hover:bg-lime/80',
  kedua: 'bg-surface text-brand ring-1 ring-inset ring-line hover:bg-surface-2',
  bahaya: 'bg-bad text-on-brand hover:bg-bad/90',
  sukses: 'bg-hijau text-on-brand hover:bg-hijau/90',
  hantu: 'text-ink-2 hover:bg-surface-2 hover:text-ink',
};

export function Tombol({ varian = 'utama', kecil, className, loading, children, ...props }) {
  return (
    <button
      type="button"
      {...props}
      disabled={props.disabled || loading}
      aria-busy={loading || undefined}
      className={cx(
        dasarTombol,
        kecil ? 'h-9 px-4 text-xs after:absolute after:-inset-0.5 after:content-[""]' : 'h-11 px-5 text-sm',
        varianTombol[varian],
        className
      )}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
      {children}
    </button>
  );
}

/** Tombol ikon persegi 36px (area sentuh 40px). Wajib diberi label. */
export function TombolIkon({ label, varian = 'hantu', className, children, ...props }) {
  return (
    <button
      type="button"
      {...props}
      aria-label={label}
      title={label}
      className={cx(dasarTombol, 'h-10 w-10', varianTombol[varian], className)}
    >
      {children}
    </button>
  );
}

/* ---------- Kontrol segmen (tab/filter) ---------- */
/* Segmen (tab pil). Di HP, bila pilihannya tidak muat, deretan bisa DIGESER ke samping:
   scrollbar disembunyikan, ada bayangan pudar di tepi sebagai petunjuk masih ada pilihan lain,
   dan tab yang aktif otomatis digeser agar terlihat. */
export function Segmen({ pilihan, nilai, ubah, label, className }) {
  const ref = useRef(null);
  const [tepi, setTepi] = useState({ kiri: false, kanan: false });

  const cek = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    setTepi({ kiri: el.scrollLeft > 4, kanan: el.scrollLeft + el.clientWidth < el.scrollWidth - 4 });
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    cek();
    const ro = new ResizeObserver(cek);
    ro.observe(el);
    return () => ro.disconnect();
  }, [cek]);

  // geser tab aktif ke tengah area yang terlihat (hanya secara horizontal, halaman tidak ikut bergulir)
  useEffect(() => {
    const el = ref.current;
    const aktif = el?.querySelector('[aria-selected="true"]');
    if (!el || !aktif || el.scrollWidth <= el.clientWidth) return;
    const target = aktif.offsetLeft - (el.clientWidth - aktif.offsetWidth) / 2;
    el.scrollTo({ left: Math.max(0, target), behavior: 'smooth' });
  }, [nilai]);

  return (
    <div
      ref={ref}
      role="tablist"
      aria-label={label}
      onScroll={cek}
      className={cx(
        'inline-flex max-w-full snap-x gap-1 overflow-x-auto overscroll-x-contain rounded-full bg-surface p-1 shadow-kartu',
        '[scrollbar-width:none] [&::-webkit-scrollbar]:hidden',
        className
      )}
    >
      {tepi.kiri && <span aria-hidden className="pointer-events-none sticky left-0 z-10 -mr-8 w-8 shrink-0 rounded-l-full bg-gradient-to-r from-surface to-surface/0" />}
      {pilihan.map((o) => {
        const ya = o.id === nilai;
        return (
          <button
            key={o.id}
            type="button"
            role="tab"
            aria-selected={ya}
            onClick={() => ubah(o.id)}
            className={cx(
              'flex h-9 shrink-0 snap-start scroll-ml-1 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 text-[13px] font-semibold transition-[background-color,color] duration-150 sm:px-4 sm:text-sm',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand',
              ya ? 'bg-brand text-on-brand' : 'text-ink-2 hover:bg-surface-2 hover:text-ink'
            )}
          >
            {o.pendek ? (
              <>
                <span className="sm:hidden">{o.pendek}</span>
                <span className="hidden sm:inline">{o.label}</span>
              </>
            ) : (
              o.label
            )}
            {o.jumlah !== undefined && <span className={cx('text-xs tabular-nums', ya ? 'text-lime' : 'text-ink-4')}>{o.jumlah}</span>}
          </button>
        );
      })}
      {tepi.kanan && <span aria-hidden className="pointer-events-none sticky right-0 z-10 -ml-8 w-8 shrink-0 rounded-r-full bg-gradient-to-l from-surface to-surface/0" />}
    </div>
  );
}

/* ---------- Kartu & judul halaman ---------- */
export function Kartu({ className, children, as: Tag = 'div', ...props }) {
  return (
    <Tag {...props} className={cx('rounded-xl bg-surface shadow-kartu', className)}>
      {children}
    </Tag>
  );
}

export function JudulKartu({ judul, sub, aksi, className }) {
  return (
    <div className={cx('flex flex-wrap items-start justify-between gap-3 px-6 pb-2 pt-5', className)}>
      <div className="min-w-0">
        <h2 className="font-display text-xl font-bold text-ink">{judul}</h2>
        {sub && <p className="mt-0.5 text-xs text-ink-3">{sub}</p>}
      </div>
      {aksi}
    </div>
  );
}

export function JudulHalaman({ judul, sub, aksi }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between print:hidden">
      <div className="min-w-0">
        <h1 className="font-display text-3xl font-bold text-ink">{judul}</h1>
        {sub && <p className="mt-1 max-w-2xl text-sm text-ink-3">{sub}</p>}
      </div>
      {aksi && <div className="flex flex-wrap items-center gap-2">{aksi}</div>}
    </div>
  );
}

/** Label kecil huruf kapital (tracking positif) */
export function Label({ children, className }) {
  return <p className={cx('text-sm font-semibold text-ink-3', className)}>{children}</p>;
}

/** Metrik sekunder: label kecil + angka tabular. Tanpa ikon warna-warni. */
export function Metrik({ label, nilai, ket, className }) {
  return (
    <div className={cx('min-w-0', className)}>
      <Label>{label}</Label>
      <p className="mt-1 truncate font-display text-2xl font-bold tabular-nums text-ink">{nilai}</p>
      {ket && <p className="mt-0.5 text-xs text-ink-3">{ket}</p>}
    </div>
  );
}

/* ---------- Gelombang bukit di kartu hijau tua (ciri khas Variasi B) ---------- */
export function Gelombang({ className = 'h-16' }) {
  return (
    <svg aria-hidden viewBox="0 0 800 120" preserveAspectRatio="none" className={cx('pointer-events-none absolute inset-x-0 bottom-0 w-full', className)}>
      <path d="M0 70C140 30 260 40 400 70S660 110 800 60V120H0Z" className="fill-brand-2/70" />
      <path d="M0 95C180 70 360 80 520 100S720 115 800 100V120H0Z" className="fill-brand-2" />
    </svg>
  );
}

/* ---------- Badge status (warna hanya untuk status) ---------- */
const warnaBadge = {
  Hadir: 'bg-ok-soft text-ok',
  Disetujui: 'bg-ok-soft text-ok',
  Aktif: 'bg-ok-soft text-ok',
  Terlambat: 'bg-warn-soft text-warn',
  Menunggu: 'bg-warn-soft text-warn',
  Alpa: 'bg-bad-soft text-bad',
  Ditolak: 'bg-bad-soft text-bad',
  Nonaktif: 'bg-bad-soft text-bad',
  Cuti: 'bg-brand-soft text-brand',
  Tetap: 'bg-brand-soft text-brand',
  Izin: 'bg-sunken text-ink-2',
  Sakit: 'bg-sunken text-ink-2',
  Kontrak: 'bg-lime/40 text-brand',
  Magang: 'bg-sunken text-ink-2',
  'Belum Absen': 'text-ink-3 ring-1 ring-inset ring-line',
};

export function Badge({ children, className }) {
  return (
    <span
      className={cx(
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-bold',
        warnaBadge[children] || 'bg-surface-2 text-ink-2',
        className
      )}
    >
      {children}
    </span>
  );
}

/* ---------- Form ---------- */
export function Isian({ label, children, className, wajib, bantuan }) {
  return (
    <label className={cx('block', className)}>
      <span className="mb-1.5 block text-[13px] font-semibold text-ink-2">
        {label} {wajib && <span className="text-bad" aria-hidden>*</span>}
      </span>
      {children}
      {bantuan && <span className="mt-1 block text-xs text-ink-3">{bantuan}</span>}
    </label>
  );
}
// 16px di HP agar iOS tidak zoom otomatis, 14px di desktop
export const kelasInput =
  'block h-12 w-full rounded-md border border-line-strong/60 bg-sunken px-4 text-base text-ink placeholder:text-ink-4 ' +
  'transition-[background-color,border-color] duration-150 hover:border-line-strong ' +
  'focus:border-brand focus:bg-surface focus:outline-none focus:ring-4 focus:ring-lime/50 sm:text-sm ' +
  '[&:is(textarea)]:h-auto [&:is(textarea)]:py-3';

/* ---------- Dialog (elemen <dialog> bawaan: fokus terkunci, Esc menutup) ---------- */
export function Modal({ buka, tutup, judul, children, lebar = 'max-w-lg' }) {
  const ref = useRef(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (buka && !d.open) d.showModal();
    if (!buka && d.open) d.close();
  }, [buka]);

  return (
    <dialog
      ref={ref}
      className={cx('dialog print:hidden', lebar)}
      onCancel={(e) => {
        e.preventDefault();
        tutup();
      }}
      onMouseDown={(e) => e.target === ref.current && tutup()}
      aria-label={judul}
    >
      {buka && (
        <div className="flex max-h-[calc(100dvh-2rem)] flex-col rounded-xl bg-surface shadow-angkat">
          <div className="flex items-center justify-between gap-3 py-4 pl-6 pr-4">
            <h3 className="font-display text-xl font-bold text-ink">{judul}</h3>
            <TombolIkon label="Tutup" onClick={tutup}>
              <X className="h-5 w-5" />
            </TombolIkon>
          </div>
          <div className="overflow-y-auto px-6 pb-6 pt-1">{children}</div>
        </div>
      )}
    </dialog>
  );
}

/* ---------- Keadaan data: memuat / kosong / galat ---------- */
export function Memuat({ teks = 'Memuat data…' }) {
  return (
    <div className="flex items-center justify-center gap-2 py-16 text-sm text-ink-3" role="status">
      <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> {teks}
    </div>
  );
}
export function Kosong({ teks = 'Belum ada data.', aksi }) {
  return (
    <div className="flex flex-col items-center gap-3 px-6 py-14 text-center">
      <p className="max-w-sm text-sm text-ink-3">{teks}</p>
      {aksi}
    </div>
  );
}
export function Galat({ pesan, ulang }) {
  return (
    <div className="flex flex-col items-center gap-3 px-6 py-14 text-center" role="alert">
      <AlertCircle className="h-5 w-5 text-bad" aria-hidden />
      <div>
        <p className="text-sm font-semibold text-ink">Data gagal dimuat</p>
        <p className="mt-1 max-w-md text-xs text-ink-3">{pesan}</p>
      </div>
      {ulang && (
        <Tombol varian="kedua" kecil onClick={ulang}>
          <RotateCw className="h-3.5 w-3.5" /> Coba lagi
        </Tombol>
      )}
    </div>
  );
}

/* ---------- Tabel ---------- */
export function Tabel({ children, className }) {
  const ref = useRef(null);
  const [lebar, setLebar] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const cek = () => setLebar(el.scrollWidth > el.clientWidth + 2);
    cek();
    const ro = new ResizeObserver(cek);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <>
      {lebar && (
        <p className="flex items-center gap-1.5 border-b border-line px-4 py-2 text-xs text-ink-3 print:hidden">
          <MoveHorizontal className="h-3.5 w-3.5" aria-hidden /> Geser tabel ke samping untuk melihat kolom lainnya
        </p>
      )}
      <div ref={ref} className={cx('overflow-x-auto', className)}>
        <table className="w-full text-left text-sm">{children}</table>
      </div>
    </>
  );
}
export const th = 'h-11 whitespace-nowrap border-b border-line bg-surface-2 px-3 text-xs font-semibold text-ink-3 sm:px-4';
export const td = 'border-b border-line px-3 py-3.5 tabular-nums text-ink-2 sm:px-4';
export const barisTabel = 'transition-[background-color] duration-150 hover:bg-surface-2';

/* ---------- Notifikasi (toast) ---------- */
const ToastContext = createContext(() => {});
export function ToastProvider({ children }) {
  const [daftar, setDaftar] = useState([]);
  const tampil = useCallback((pesan, jenis = 'sukses') => {
    const id = Math.random();
    setDaftar((d) => [...d, { id, pesan, jenis }]);
    setTimeout(() => setDaftar((d) => d.filter((t) => t.id !== id)), jenis === 'gagal' ? 6000 : 4000);
  }, []);
  return (
    <ToastContext.Provider value={tampil}>
      {children}
      <div className="fixed bottom-4 right-4 z-[60] flex w-80 max-w-[calc(100vw-2rem)] flex-col gap-2 print:hidden" aria-live="polite">
        {daftar.map((t) => (
          <div key={t.id} className="toast-masuk flex items-start gap-2.5 rounded-lg bg-brand px-4 py-3 text-sm text-on-brand shadow-angkat">
            {t.jenis === 'gagal' ? (
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-bad-soft" aria-hidden />
            ) : (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-lime" aria-hidden />
            )}
            <span>{t.pesan}</span>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
export const useToast = () => useContext(ToastContext);
