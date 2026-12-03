'use client';

import { Suspense, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import {
  ArrowLeft, Pencil, Printer, User, CalendarCheck, CalendarDays, Wallet, FileText, Mail, Phone, MapPin, KeyRound,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { Kartu, Tombol, Memuat, Kosong, Badge, Tabel, th, td, cx, Segmen, Gelombang } from '@/components/ui';
import PilihPeriode from '@/components/PilihPeriode';
import KopCetak from '@/components/KopCetak';
import {
  tanggal, tanggalPendek, jam, rupiah, NAMA_BULAN, STATUS_ABSENSI, periodeSekarang, rentangBulan, hariIniWITA,
} from '@/lib/format';

const TAB = [
  { id: 'profil', label: 'Profil & Data Diri', pendek: 'Profil', ikon: User },
  { id: 'absensi', label: 'Riwayat Absensi', pendek: 'Absensi', ikon: CalendarCheck },
  { id: 'cuti', label: 'Riwayat Cuti', pendek: 'Cuti', ikon: CalendarDays },
  { id: 'gaji', label: 'Riwayat Gaji', pendek: 'Gaji', ikon: Wallet },
];

export default function HalamanDetailPegawai() {
  return (
    <Suspense fallback={<Memuat />}>
      <DetailPegawai />
    </Suspense>
  );
}

/** Selisih dua tanggal dalam "x tahun y bulan" */
function lamaWaktu(dari, sampai = hariIniWITA()) {
  if (!dari) return '-';
  const a = new Date(dari + 'T00:00:00');
  const b = new Date(sampai + 'T00:00:00');
  let bln = (b.getFullYear() - a.getFullYear()) * 12 + (b.getMonth() - a.getMonth());
  if (b.getDate() < a.getDate()) bln--;
  const t = Math.floor(bln / 12);
  const m = bln % 12;
  return [t && `${t} tahun`, m && `${m} bulan`].filter(Boolean).join(' ') || 'kurang dari 1 bulan';
}

function umurTahun(lahir) {
  const [t, b, h] = lahir.split('-').map(Number);
  const [tn, bn, hn] = hariIniWITA().split('-').map(Number);
  return tn - t - (bn < b || (bn === b && hn < h) ? 1 : 0);
}

function DetailPegawai() {
  const { id } = useParams();
  const router = useRouter();
  const cari = useSearchParams();
  const tab = TAB.some((t) => t.id === cari.get('tab')) ? cari.get('tab') : 'profil';

  const [p, setP] = useState(undefined);
  const [akun, setAkun] = useState(null);
  const [rekap, setRekap] = useState([]);
  const [cuti, setCuti] = useState(null);
  const [gaji, setGaji] = useState(null);

  useEffect(() => {
    (async () => {
      const [peg, ak, rk, ct, gj] = await Promise.all([
        supabase.from('pegawai').select('*, jabatan(nama, gaji_pokok, tunjangan), unit_kerja(kode, nama)').eq('id', id).maybeSingle(),
        supabase.from('pengguna').select('id, peran').eq('pegawai_id', id).maybeSingle(),
        supabase.from('v_rekap_absensi').select('*').eq('pegawai_id', id).order('tahun', { ascending: false }).order('bulan', { ascending: false }),
        supabase.from('cuti').select('*').eq('pegawai_id', id).order('tanggal_mulai', { ascending: false }),
        supabase.from('penggajian').select('*').eq('pegawai_id', id).order('tahun', { ascending: false }).order('bulan', { ascending: false }),
      ]);
      setP(peg.data);
      setAkun(ak.data);
      setRekap(rk.data || []);
      setCuti(ct.data || []);
      setGaji(gj.data || []);
    })();
  }, [id]);

  if (p === undefined) return <Memuat />;
  if (!p)
    return (
      <div className="py-16 text-center">
        <p className="text-ink-3">Data pegawai tidak ditemukan.</p>
        <Link href="/admin/pegawai" className="mt-3 inline-block text-sm font-medium text-brand hover:underline">Kembali ke Data Pegawai</Link>
      </div>
    );

  const gantiTab = (t) => router.replace(`/admin/pegawai/${id}?tab=${t}`, { scroll: false });
  const judulCetak = { profil: 'Profil Pegawai', absensi: 'Riwayat Absensi Pegawai', cuti: 'Riwayat Cuti Pegawai', gaji: 'Riwayat Gaji Pegawai' }[tab];

  return (
    <>
      <div className="mb-4 flex items-center justify-between gap-2 print:hidden">
        <Tombol varian="kedua" onClick={() => router.back()} aria-label="Kembali"><ArrowLeft className="h-4 w-4" /> <span className="hidden sm:inline">Kembali</span></Tombol>
        <div className="flex gap-2">
          <Tombol varian="kedua" onClick={() => window.print()} aria-label="Cetak"><Printer className="h-4 w-4" /> <span className="hidden sm:inline">Cetak</span></Tombol>
          <Tombol onClick={() => router.push(`/admin/pegawai?ubah=${p.id}`)}><Pencil className="h-4 w-4" /> Ubah<span className="hidden sm:inline"> Data</span></Tombol>
        </div>
      </div>

      <KopCetak judul={judulCetak} />

      {/* Kartu identitas */}
      <section className="relative mb-5 overflow-hidden rounded-xl bg-brand px-5 pb-8 pt-6 text-on-brand sm:px-7 sm:pb-9 sm:pt-7 print:bg-surface print:px-0 print:text-ink">
        <Gelombang className="h-16 print:hidden" />
        <div className="relative grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 gap-y-4 sm:gap-x-5">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-lime font-display text-2xl font-extrabold text-brand sm:row-span-2 sm:h-20 sm:w-20 sm:text-3xl">
            {p.nama.split(' ').map((k) => k[0]).filter(Boolean).slice(0, 2).join('')}
          </div>
          <div className="min-w-0">
            <h1 className="font-display text-2xl font-bold leading-tight sm:text-3xl">{p.nama}</h1>
            <p className="mt-1 text-sm text-on-brand-2 print:text-ink-3">
              {p.jabatan?.nama || '-'} · {p.unit_kerja?.nama || '-'}
            </p>
          </div>
          <div className="col-span-2 flex flex-wrap gap-2 text-xs sm:col-span-1 sm:col-start-2">
            <span className="rounded-full bg-white/[0.12] px-3 py-1 font-mono">{p.nip}</span>
            <span className="rounded-full bg-white/[0.12] px-3 py-1">Masuk {tanggal(p.tanggal_masuk)}</span>
            <span className="rounded-full bg-lime px-3 py-1 font-bold text-brand">{p.status_kepegawaian}</span>
            {!p.aktif && <span className="rounded-full bg-bad-soft px-3 py-1 font-bold text-bad">Nonaktif</span>}
          </div>
        </div>
      </section>

      {/* Tab */}
      <Segmen
        className="mb-4 !flex w-full sm:!inline-flex sm:w-auto [&>button]:flex-1 sm:[&>button]:flex-none [&>button]:justify-center [&>button]:px-3 sm:[&>button]:px-4 print:hidden"
        label="Bagian profil pegawai"
        nilai={tab}
        ubah={gantiTab}
        pilihan={TAB.map(({ id: t, label, pendek, ikon: Ikon }) => ({
          id: t,
          label: (
            <>
              <Ikon className="hidden h-4 w-4 sm:block" aria-hidden />
              <span className="sm:hidden">{pendek}</span>
              <span className="hidden sm:inline">{label}</span>
            </>
          ),
        }))}
      />

      {tab === 'profil' && <TabProfil p={p} akun={akun} rekap={rekap} cuti={cuti} gaji={gaji} />}
      {tab === 'absensi' && <TabAbsensi id={id} rekap={rekap} />}
      {tab === 'cuti' && <TabCuti cuti={cuti} />}
      {tab === 'gaji' && <TabGaji gaji={gaji} />}
    </>
  );
}

/* ---------------- Profil & data diri ---------------- */
// Email dipecah setelah "@" supaya di HP turun baris dengan rapi, bukan terpotong di tengah kata
function Surel({ email }) {
  if (!email) return '-';
  const [nama, domain] = email.split('@');
  return <>{nama}@<wbr />{domain}</>;
}

function Baris({ label, children }) {
  return (
    <div className="grid grid-cols-[104px_minmax(0,1fr)] gap-3 border-b border-line/70 py-2.5 text-sm last:border-0 sm:grid-cols-[150px_minmax(0,1fr)]">
      <dt className="text-ink-3">{label}</dt>
      <dd className="min-w-0 font-medium text-ink [overflow-wrap:anywhere]">{children || '-'}</dd>
    </div>
  );
}

function TabProfil({ p, akun, rekap, cuti, gaji }) {
  const { bulan, tahun } = periodeSekarang();
  const blnIni = rekap.find((r) => r.bulan === bulan && r.tahun === tahun);
  const cutiTahunIni = (cuti || []).filter((c) => c.status === 'Disetujui' && c.tanggal_mulai.startsWith(String(tahun))).reduce((s, c) => s + c.lama_hari, 0);
  const gajiTerakhir = gaji?.[0];

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
      <Kartu className="p-5 lg:col-span-2">
        <h2 className="mb-2 font-display text-lg font-bold text-ink">Data Diri</h2>
        <dl>
          <Baris label="Nama lengkap">{p.nama}</Baris>
          <Baris label="NIP"><span className="font-mono">{p.nip}</span></Baris>
          <Baris label="Jenis kelamin">{p.jenis_kelamin === 'L' ? 'Laki-laki' : 'Perempuan'}</Baris>
          <Baris label="Tempat, tgl lahir">{`${p.tempat_lahir || '-'}, ${tanggal(p.tanggal_lahir)}`}</Baris>
          <Baris label="Umur">{p.tanggal_lahir ? `${umurTahun(p.tanggal_lahir)} tahun` : '-'}</Baris>
          <Baris label="Alamat"><span className="flex gap-1.5"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-ink-4" />{p.alamat || '-'}</span></Baris>
          <Baris label="No. HP"><span className="flex items-center gap-1.5"><Phone className="h-4 w-4 shrink-0 text-ink-4" />{p.no_hp || '-'}</span></Baris>
          <Baris label="Email"><span className="flex min-w-0 items-start gap-1.5"><Mail className="mt-0.5 h-4 w-4 shrink-0 text-ink-4" /><span className="min-w-0"><Surel email={p.email} /></span></span></Baris>
        </dl>

        <h2 className="mb-2 mt-6 font-display text-lg font-bold text-ink">Data Kepegawaian</h2>
        <dl>
          <Baris label="Jabatan">{p.jabatan?.nama}</Baris>
          <Baris label="Unit kerja">{p.unit_kerja ? `${p.unit_kerja.nama} (${p.unit_kerja.kode})` : '-'}</Baris>
          <Baris label="Status">{p.status_kepegawaian} · {p.aktif ? 'Aktif' : 'Nonaktif'}</Baris>
          <Baris label="Tanggal masuk">{tanggal(p.tanggal_masuk)}</Baris>
          <Baris label="Masa kerja">{lamaWaktu(p.tanggal_masuk)}</Baris>
          <Baris label="Gaji pokok">{rupiah(p.jabatan?.gaji_pokok)}</Baris>
          <Baris label="Tunjangan">{rupiah(p.jabatan?.tunjangan)}</Baris>
          <Baris label="Akun login">
            <span className="flex min-w-0 items-start gap-1.5"><KeyRound className="mt-0.5 h-4 w-4 shrink-0 text-ink-4" /><span className="min-w-0">{akun ? 'Aktif' : 'Belum dibuat'}{akun && <span className="block text-xs font-normal text-ink-3">masuk dengan <Surel email={p.email} /></span>}</span></span>
          </Baris>
        </dl>
      </Kartu>

      <div className="space-y-4">
        <Kartu className="p-5">
          <p className="text-sm text-ink-3">Kehadiran {NAMA_BULAN[bulan - 1]} {tahun}</p>
          <p className="mt-1 text-2xl font-bold text-ink">{blnIni ? blnIni.hadir + blnIni.terlambat : 0} hari</p>
          <p className="text-xs text-ink-3">{blnIni ? `${blnIni.terlambat} terlambat · ${blnIni.alpa} alpa · ${blnIni.izin + blnIni.sakit} izin/sakit` : 'Belum ada absensi'}</p>
        </Kartu>
        <Kartu className="p-5">
          <p className="text-sm text-ink-3">Cuti disetujui tahun {tahun}</p>
          <p className="mt-1 text-2xl font-bold text-ink">{cutiTahunIni} hari</p>
          <p className="text-xs text-ink-3">{(cuti || []).length} pengajuan tercatat</p>
        </Kartu>
        <Kartu className="p-5">
          <p className="text-sm text-ink-3">Gaji terakhir</p>
          <p className="mt-1 text-2xl font-bold text-ink">{gajiTerakhir ? rupiah(gajiTerakhir.total_gaji) : '-'}</p>
          <p className="text-xs text-ink-3">{gajiTerakhir ? `Periode ${NAMA_BULAN[gajiTerakhir.bulan - 1]} ${gajiTerakhir.tahun}` : 'Belum ada data gaji'}</p>
        </Kartu>
      </div>
    </div>
  );
}

/* ---------------- Riwayat absensi ---------------- */
function TabAbsensi({ id, rekap }) {
  const [periode, setPeriode] = useState(periodeSekarang());
  const [data, setData] = useState(null);

  useEffect(() => {
    setData(null);
    const { awal, akhir } = rentangBulan(periode.bulan, periode.tahun);
    supabase
      .from('absensi')
      .select('*')
      .eq('pegawai_id', id)
      .gte('tanggal', awal)
      .lte('tanggal', akhir)
      .order('tanggal', { ascending: false })
      .then(({ data }) => setData(data || []));
  }, [id, periode]);

  const ringkas = useMemo(() => Object.fromEntries(STATUS_ABSENSI.map((s) => [s, (data || []).filter((a) => a.status === s).length])), [data]);

  return (
    <div className="space-y-4">
      <Kartu>
        <div className="border-b border-line px-5 py-4">
          <h2 className="font-display text-lg font-bold text-ink">Rekap Kehadiran per Bulan</h2>
          <p className="text-xs text-ink-3">Klik baris untuk melihat rincian harian bulan tersebut</p>
        </div>
        {rekap.length === 0 ? <Kosong teks="Belum ada data absensi." /> : (
          <Tabel>
            <thead>
              <tr>
                <th className={th}>Periode</th>
                {['Hadir', 'Terlambat', 'Izin', 'Sakit', 'Cuti', 'Alpa'].map((s) => <th key={s} className={th + ' text-center'}>{s}</th>)}
                <th className={th + ' text-center'}>% Hadir</th>
              </tr>
            </thead>
            <tbody>
              {rekap.map((r) => {
                const kerja = r.total_hari - r.cuti;
                const persen = kerja ? Math.round(((r.hadir + r.terlambat) / kerja) * 100) : null;
                const dipilih = r.bulan === periode.bulan && r.tahun === periode.tahun;
                return (
                  <tr key={`${r.tahun}-${r.bulan}`} onClick={() => setPeriode({ bulan: r.bulan, tahun: r.tahun })} className={cx('cursor-pointer', dipilih ? 'bg-brand-soft' : 'hover:bg-surface-2/70')}>
                    <td className={td + ' font-medium'}>{NAMA_BULAN[r.bulan - 1]} {r.tahun}</td>
                    {['hadir', 'terlambat', 'izin', 'sakit', 'cuti', 'alpa'].map((k) => <td key={k} className={td + ' text-center'}>{r[k]}</td>)}
                    <td className={cx(td, 'text-center font-semibold', persen === null ? 'text-ink-4' : persen < 90 ? 'text-bad' : 'text-ok')}>{persen === null ? '–' : `${persen}%`}</td>
                  </tr>
                );
              })}
            </tbody>
          </Tabel>
        )}
      </Kartu>

      <Kartu>
        <div className="flex flex-col gap-3 border-b border-line px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-ink">Rincian Harian</h2>
            <p className="text-xs text-ink-3">
              {STATUS_ABSENSI.filter((s) => ringkas[s]).map((s) => `${s} ${ringkas[s]}`).join(' · ') || 'Tidak ada catatan'}
            </p>
          </div>
          <div className="print:hidden"><PilihPeriode {...periode} ubah={setPeriode} /></div>
        </div>
        {!data ? <Memuat /> : data.length === 0 ? <Kosong teks={`Tidak ada catatan absensi pada ${NAMA_BULAN[periode.bulan - 1]} ${periode.tahun}.`} /> : (
          <Tabel>
            <thead>
              <tr><th className={th}>Tanggal</th><th className={th}>Masuk</th><th className={th}>Pulang</th><th className={th}>Status</th><th className={th}>Metode</th><th className={th}>Keterangan</th></tr>
            </thead>
            <tbody>
              {data.map((a) => (
                <tr key={a.id}>
                  <td className={td + ' whitespace-nowrap'}>{tanggal(a.tanggal, { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' })}</td>
                  <td className={td}>{jam(a.jam_masuk)}</td>
                  <td className={td}>{jam(a.jam_pulang)}</td>
                  <td className={td}><Badge>{a.status}</Badge></td>
                  <td className={td + ' text-xs'}>{a.metode}</td>
                  <td className={td + ' text-xs text-ink-3'}>{a.keterangan || '-'}</td>
                </tr>
              ))}
            </tbody>
          </Tabel>
        )}
      </Kartu>
    </div>
  );
}

/* ---------------- Riwayat cuti ---------------- */
function TabCuti({ cuti }) {
  if (!cuti) return <Memuat />;
  const disetujui = cuti.filter((c) => c.status === 'Disetujui');
  return (
    <Kartu>
      <div className="border-b border-line px-5 py-4">
        <h2 className="font-display text-lg font-bold text-ink">Riwayat Pengajuan Cuti</h2>
        <p className="text-xs text-ink-3">
          {cuti.length} pengajuan · {disetujui.length} disetujui ({disetujui.reduce((s, c) => s + c.lama_hari, 0)} hari) ·{' '}
          {cuti.filter((c) => c.status === 'Ditolak').length} ditolak · {cuti.filter((c) => c.status === 'Menunggu').length} menunggu
        </p>
      </div>
      {cuti.length === 0 ? <Kosong teks="Pegawai ini belum pernah mengajukan cuti." /> : (
        <Tabel>
          <thead>
            <tr>
              <th className={th}>Jenis</th><th className={th}>Tanggal</th><th className={th}>Lama</th><th className={th}>Alasan</th>
              <th className={th}>Diajukan</th><th className={th}>Diproses</th><th className={th}>Status</th>
            </tr>
          </thead>
          <tbody>
            {cuti.map((c) => (
              <tr key={c.id} className="align-top">
                <td className={td}>{c.jenis_cuti}</td>
                <td className={td + ' whitespace-nowrap'}>{tanggalPendek(c.tanggal_mulai)}<br /><span className="text-xs text-ink-3">s.d. {tanggalPendek(c.tanggal_selesai)}</span></td>
                <td className={td}>{c.lama_hari} hari</td>
                <td className={td + ' max-w-xs'}>
                  {c.alasan}
                  {c.catatan_admin && <p className="mt-1 text-xs italic text-ink-3">Catatan admin: {c.catatan_admin}</p>}
                </td>
                <td className={td + ' whitespace-nowrap text-xs'}>{tanggalPendek(c.diajukan_pada)}</td>
                <td className={td + ' whitespace-nowrap text-xs'}>{c.diproses_pada ? tanggalPendek(c.diproses_pada) : '-'}</td>
                <td className={td}><Badge>{c.status}</Badge></td>
              </tr>
            ))}
          </tbody>
        </Tabel>
      )}
    </Kartu>
  );
}

/* ---------------- Riwayat gaji ---------------- */
function TabGaji({ gaji }) {
  if (!gaji) return <Memuat />;
  const total = gaji.reduce((s, g) => s + Number(g.total_gaji), 0);
  return (
    <Kartu>
      <div className="border-b border-line px-5 py-4">
        <h2 className="font-display text-lg font-bold text-ink">Riwayat Gaji</h2>
        <p className="text-xs text-ink-3">{gaji.length} periode · total diterima {rupiah(total)}</p>
      </div>
      {gaji.length === 0 ? <Kosong teks="Belum ada data gaji." /> : (
        <Tabel>
          <thead>
            <tr>
              <th className={th}>Periode</th><th className={th + ' text-right'}>Gaji Pokok</th><th className={th + ' text-right'}>Tunjangan</th>
              <th className={th + ' text-center'}>Hadir / Terlambat / Alpa</th><th className={th + ' text-right'}>Potongan</th>
              <th className={th + ' text-right'}>Diterima</th><th className={th + ' print:hidden'}></th>
            </tr>
          </thead>
          <tbody>
            {gaji.map((g) => (
              <tr key={g.id}>
                <td className={td + ' font-medium'}>{NAMA_BULAN[g.bulan - 1]} {g.tahun}</td>
                <td className={td + ' text-right'}>{rupiah(g.gaji_pokok)}</td>
                <td className={td + ' text-right'}>{rupiah(g.tunjangan)}</td>
                <td className={td + ' text-center'}>{g.jumlah_hadir} / {g.jumlah_terlambat} / {g.jumlah_alpa}</td>
                <td className={td + ' text-right text-bad'}>{+g.potongan ? '−' + rupiah(g.potongan) : '-'}</td>
                <td className={td + ' text-right font-semibold'}>{rupiah(g.total_gaji)}</td>
                <td className={td + ' print:hidden'}>
                  <Link href={`/slip/${g.id}`} className="inline-flex items-center gap-1 text-xs font-medium text-brand hover:underline"><FileText className="h-3.5 w-3.5" /> Slip</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </Tabel>
      )}
    </Kartu>
  );
}
