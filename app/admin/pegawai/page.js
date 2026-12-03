'use client';

import { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Plus, Search, Pencil, Trash2, Eye, Download, KeyRound, CheckCircle2, LayoutGrid, List } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import {
  Kartu, JudulHalaman, Tombol, TombolIkon, Modal, Isian, kelasInput, Memuat, Kosong, Galat, Badge, Tabel, th, td, barisTabel, useToast, Segmen, cx,
} from '@/components/ui';
import { unduhCSV, pesanError } from '@/lib/format';
import LinkPegawai from '@/components/LinkPegawai';
import PanelPegawai from '@/components/PanelPegawai';

const KOSONG = {
  nip: '', nama: '', jenis_kelamin: 'L', tempat_lahir: '', tanggal_lahir: '', alamat: '', no_hp: '', email: '',
  jabatan_id: '', unit_kerja_id: '', tanggal_masuk: '', status_kepegawaian: 'Tetap', aktif: true,
};

export default function HalamanDataPegawai() {
  return (
    <Suspense fallback={<Memuat />}>
      <DataPegawai />
    </Suspense>
  );
}

function DataPegawai() {
  const toast = useToast();
  const router = useRouter();
  const params = useSearchParams();
  const [pegawai, setPegawai] = useState(null);
  const [jabatan, setJabatan] = useState([]);
  const [unit, setUnit] = useState([]);
  const [akun, setAkun] = useState(new Set());
  const [cari, setCari] = useState(params.get('cari') || '');
  const [tampilan, setTampilan] = useState('kartu');
  const [pilih, setPilih] = useState(null);
  const [fUnit, setFUnit] = useState('');
  const [fStatus, setFStatus] = useState('');
  const [form, setForm] = useState(null); // null = modal tertutup
  const [simpan, setSimpan] = useState(false);
  const [galat, setGalat] = useState('');

  const muat = useCallback(async () => {
    const [p, j, u, a] = await Promise.all([
      supabase.from('pegawai').select('*, jabatan(nama), unit_kerja(nama)').order('nip'),
      supabase.from('jabatan').select('id, nama').order('nama'),
      supabase.from('unit_kerja').select('id, nama').order('nama'),
      supabase.from('pengguna').select('pegawai_id').not('pegawai_id', 'is', null),
    ]);
    setGalat(p.error ? pesanError(p.error) : '');
    setPegawai(p.data || []);
    setJabatan(j.data || []);
    setUnit(u.data || []);
    setAkun(new Set((a.data || []).map((x) => x.pegawai_id)));
  }, []);

  useEffect(() => { muat(); }, [muat]);

  // dibuka dari halaman detail: /admin/pegawai?ubah=<id>
  useEffect(() => {
    const idUbah = params.get('ubah');
    if (!idUbah || !pegawai) return;
    const p = pegawai.find((x) => String(x.id) === idUbah);
    if (p) bukaUbah(p);
    router.replace(params.get('cari') ? `/admin/pegawai?cari=${encodeURIComponent(params.get('cari'))}` : '/admin/pegawai', { scroll: false });
  }, [params, pegawai, router]);

  const bukaUbah = (p) =>
    setForm({ ...KOSONG, ...p, jabatan_id: p.jabatan_id ?? '', unit_kerja_id: p.unit_kerja_id ?? '', tanggal_lahir: p.tanggal_lahir ?? '' });

  const tersaring = useMemo(() => {
    const k = cari.toLowerCase();
    return (pegawai || []).filter(
      (p) =>
        (!k || p.nama.toLowerCase().includes(k) || p.nip.toLowerCase().includes(k) || p.email.toLowerCase().includes(k)) &&
        (!fUnit || String(p.unit_kerja_id) === fUnit) &&
        (!fStatus || p.status_kepegawaian === fStatus)
    );
  }, [pegawai, cari, fUnit, fStatus]);

  async function buatAkun(p, diam = false) {
    const { data: { session } } = await supabase.auth.getSession();
    const res = await fetch('/api/akun', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session?.access_token}` },
      body: JSON.stringify({ pegawai_id: p.id }),
    });
    const hasil = await res.json().catch(() => ({}));
    if (!res.ok) {
      toast(`Akun login belum dibuat: ${hasil.error || res.statusText}`, 'gagal');
      return;
    }
    if (!diam) toast(`Akun login dibuat: ${hasil.email} (sandi: ${hasil.password})`);
    return hasil;
  }

  async function kirim(e) {
    e.preventDefault();
    setSimpan(true);
    const { id, jabatan: _j, unit_kerja: _u, dibuat_pada: _d, ...isi } = form;
    const data = {
      ...isi,
      jabatan_id: isi.jabatan_id ? Number(isi.jabatan_id) : null,
      unit_kerja_id: isi.unit_kerja_id ? Number(isi.unit_kerja_id) : null,
      tanggal_lahir: isi.tanggal_lahir || null,
      tanggal_masuk: isi.tanggal_masuk || new Date().toISOString().slice(0, 10),
      email: isi.email.trim().toLowerCase(),
    };
    const q = id ? supabase.from('pegawai').update(data).eq('id', id).select().single() : supabase.from('pegawai').insert(data).select().single();
    const { data: hasil, error } = await q;
    setSimpan(false);
    if (error) {
      toast(error.code === '23505' ? 'NIP atau email sudah dipakai pegawai lain.' : pesanError(error), 'gagal');
      return;
    }
    if (!id) {
      const a = await buatAkun(hasil, true);
      toast(a ? `Pegawai ditambahkan. Akun login: ${a.email} / ${a.password}` : 'Pegawai ditambahkan.');
    } else toast('Data pegawai diperbarui.');
    setForm(null);
    muat();
  }

  async function hapus(p) {
    if (!confirm(`Hapus data pegawai ${p.nama}? Seluruh absensi, cuti, dan slip gajinya ikut terhapus.`)) return;
    const { error } = await supabase.from('pegawai').delete().eq('id', p.id);
    if (error) return toast(pesanError(error), 'gagal');
    toast('Data pegawai dihapus.');
    muat();
  }

  function ekspor() {
    unduhCSV(
      'data-pegawai-flobamora.csv',
      ['NIP', 'Nama', 'L/P', 'Tempat Lahir', 'Tanggal Lahir', 'Alamat', 'No HP', 'Email', 'Jabatan', 'Unit Kerja', 'Tanggal Masuk', 'Status', 'Aktif'],
      tersaring.map((p) => [p.nip, p.nama, p.jenis_kelamin, p.tempat_lahir, p.tanggal_lahir, p.alamat, p.no_hp, p.email, p.jabatan?.nama, p.unit_kerja?.nama, p.tanggal_masuk, p.status_kepegawaian, p.aktif ? 'Ya' : 'Tidak'])
    );
  }

  const ubah = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  const jumlahStatus = (st) => (pegawai || []).filter((p) => p.status_kepegawaian === st).length;
  const terpilih = tersaring.find((p) => p.id === pilih) || tersaring[0];
  const inisial = (n) => n.split(' ').map((k) => k[0]).filter(Boolean).slice(0, 2).join('');
  const warnaAvatar = ['bg-brand', 'bg-hijau', 'bg-brand-2'];

  return (
    <>
      <JudulHalaman
        judul="Data Pegawai"
        sub={pegawai ? `${pegawai.length} pegawai · ${jumlahStatus('Tetap')} tetap, ${jumlahStatus('Kontrak')} kontrak, ${jumlahStatus('Magang')} magang` : 'Memuat…'}
        aksi={
          <>
            <Tombol varian="kedua" onClick={ekspor}><Download className="h-4 w-4" /> Unduh CSV</Tombol>
            <Tombol onClick={() => setForm({ ...KOSONG })}>
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-lime text-brand"><Plus className="h-4 w-4" /></span>
              Tambah pegawai
            </Tombol>
          </>
        }
      />

      <div className="mb-5 flex flex-wrap items-center gap-2.5">
        <label className="flex h-12 basis-full items-center gap-2 rounded-full bg-surface sm:min-w-[220px] sm:max-w-sm sm:flex-1 sm:basis-auto px-4 text-ink-3 shadow-kartu">
          <Search className="h-[17px] w-[17px] shrink-0" aria-hidden />
          <input aria-label="Cari pegawai" className="w-full bg-transparent text-base text-ink outline-none placeholder:text-ink-4 sm:text-sm" placeholder="Cari nama, NIP, atau email…" value={cari} onChange={(e) => setCari(e.target.value)} />
        </label>
        <select aria-label="Saring unit kerja" className="h-12 min-w-0 flex-1 rounded-full bg-surface px-4 sm:flex-none text-sm font-semibold text-ink-2 shadow-kartu outline-none focus-visible:ring-4 focus-visible:ring-lime/50" value={fUnit} onChange={(e) => setFUnit(e.target.value)}>
          <option value="">Semua unit</option>
          {unit.map((u) => <option key={u.id} value={u.id}>{u.nama}</option>)}
        </select>
        <Segmen
          className="order-last !flex w-full sm:order-none sm:!inline-flex sm:w-auto [&>button]:flex-1 [&>button]:justify-center sm:[&>button]:flex-none"
          label="Saring status"
          nilai={fStatus}
          ubah={setFStatus}
          pilihan={[{ id: '', label: 'Semua' }, { id: 'Tetap', label: 'Tetap' }, { id: 'Kontrak', label: 'Kontrak' }, { id: 'Magang', label: 'Magang' }]}
        />
        <Segmen
          className="shrink-0 sm:ml-auto"
          label="Tampilan daftar"
          nilai={tampilan}
          ubah={setTampilan}
          pilihan={[
            { id: 'kartu', label: <><LayoutGrid className="h-4 w-4" aria-hidden /> Kartu</> },
            { id: 'tabel', label: <><List className="h-4 w-4" aria-hidden /> Tabel</> },
          ]}
        />
      </div>

      {galat ? (
        <Kartu><Galat pesan={galat} ulang={muat} /></Kartu>
      ) : !pegawai ? (
        <Memuat />
      ) : tersaring.length === 0 ? (
        <Kartu><Kosong teks="Pegawai tidak ditemukan." /></Kartu>
      ) : (
        <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_380px]">
          {tampilan === 'kartu' ? (
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 2xl:grid-cols-3">
              {tersaring.map((p, i) => (
                <article
                  key={p.id}
                  className={cx('flex flex-col gap-3 rounded-lg bg-surface p-[18px] shadow-kartu transition-shadow duration-150', terpilih?.id === p.id && 'xl:shadow-cincin')}
                >
                  <div className="flex items-center gap-3">
                    <span className={cx('flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-full font-display font-bold text-on-brand', warnaAvatar[i % 3])}>{inisial(p.nama)}</span>
                    <div className="min-w-0 leading-snug">
                      <LinkPegawai id={p.id} nama={p.nama} className="block truncate text-[15px]" />
                      <p className="truncate text-xs text-ink-3">{p.jabatan?.nama || '-'}</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-2 rounded-md bg-surface-2 px-3 py-2 text-xs">
                    <span className="truncate text-ink-2">{p.unit_kerja?.nama || '-'}</span>
                    <span className="font-mono text-ink-3">{p.nip}</span>
                  </div>
                  <div className="flex items-center justify-between gap-1">
                    <div className="flex items-center gap-1.5">
                      <Badge>{p.status_kepegawaian}</Badge>
                      {!p.aktif && <Badge>Nonaktif</Badge>}
                      {!akun.has(p.id) && (
                        <Tombol varian="kedua" kecil onClick={async () => { if (await buatAkun(p)) muat(); }} title="Buat akun login">
                          <KeyRound className="h-3.5 w-3.5" /> Akun
                        </Tombol>
                      )}
                    </div>
                    <div className="flex items-center">
                      <TombolIkon label={`Ubah ${p.nama}`} onClick={() => bukaUbah(p)}><Pencil className="h-4 w-4" /></TombolIkon>
                      <TombolIkon label={`Hapus ${p.nama}`} onClick={() => hapus(p)}><Trash2 className="h-4 w-4 text-bad" /></TombolIkon>
                      <button
                        type="button"
                        onClick={() => (window.matchMedia('(min-width: 1280px)').matches ? setPilih(p.id) : router.push(`/admin/pegawai/${p.id}`))}
                        className="ml-1 rounded-full px-2 py-2 text-[13px] font-bold text-hijau transition-[color] duration-150 hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                      >
                        Riwayat →
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <Kartu className="overflow-hidden">
              <Tabel>
                <thead>
                  <tr>
                    <th className={th}>No</th><th className={th}>Pegawai</th><th className={th}>NIP</th><th className={th}>Jabatan</th>
                    <th className={th}>Unit kerja</th><th className={th}>Status</th><th className={th}>Akun</th><th className={th + ' text-right'}>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {tersaring.map((p, i) => (
                    <tr key={p.id} className={cx(barisTabel, terpilih?.id === p.id && 'xl:bg-brand-soft/60')}>
                      <td className={td}>{i + 1}</td>
                      <td className={td}>
                        <LinkPegawai id={p.id} nama={p.nama} />
                        <p className="text-xs text-ink-3">{p.email}</p>
                      </td>
                      <td className={td + ' font-mono text-xs'}>{p.nip}</td>
                      <td className={td}>{p.jabatan?.nama || '-'}</td>
                      <td className={td}>{p.unit_kerja?.nama || '-'}</td>
                      <td className={td}><Badge>{p.status_kepegawaian}</Badge>{!p.aktif && <span className="ml-1 text-xs text-bad">Nonaktif</span>}</td>
                      <td className={td}>
                        {akun.has(p.id) ? (
                          <CheckCircle2 className="h-4 w-4 text-hijau" aria-label="Sudah punya akun" />
                        ) : (
                          <Tombol varian="kedua" kecil onClick={async () => { if (await buatAkun(p)) muat(); }}><KeyRound className="h-3.5 w-3.5" /> Buat</Tombol>
                        )}
                      </td>
                      <td className={td}>
                        <div className="flex justify-end">
                          <TombolIkon label={`Riwayat ${p.nama}`} onClick={() => (window.matchMedia('(min-width: 1280px)').matches ? setPilih(p.id) : router.push(`/admin/pegawai/${p.id}`))}><Eye className="h-4 w-4" /></TombolIkon>
                          <TombolIkon label={`Ubah ${p.nama}`} onClick={() => bukaUbah(p)}><Pencil className="h-4 w-4" /></TombolIkon>
                          <TombolIkon label={`Hapus ${p.nama}`} onClick={() => hapus(p)}><Trash2 className="h-4 w-4 text-bad" /></TombolIkon>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Tabel>
            </Kartu>
          )}

          <div className="sticky top-6 hidden xl:block">
            <PanelPegawai pegawai={terpilih} />
          </div>
        </div>
      )}

      {/* Form tambah / ubah */}
      <Modal buka={!!form} tutup={() => setForm(null)} judul={form?.id ? 'Ubah Data Pegawai' : 'Tambah Pegawai'} lebar="max-w-3xl">
        {form && (
          <form onSubmit={kirim} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Isian label="NIP" wajib><input className={kelasInput} required value={form.nip} onChange={ubah('nip')} placeholder="FKM2026001" /></Isian>
            <Isian label="Nama lengkap" wajib><input className={kelasInput} required value={form.nama} onChange={ubah('nama')} /></Isian>
            <Isian label="Jenis kelamin" wajib>
              <select className={kelasInput} value={form.jenis_kelamin} onChange={ubah('jenis_kelamin')}>
                <option value="L">Laki-laki</option><option value="P">Perempuan</option>
              </select>
            </Isian>
            <Isian label="Email (untuk login)" wajib><input type="email" className={kelasInput} required value={form.email} onChange={ubah('email')} placeholder="nama@flobamora.test" /></Isian>
            <Isian label="Tempat lahir"><input className={kelasInput} value={form.tempat_lahir || ''} onChange={ubah('tempat_lahir')} /></Isian>
            <Isian label="Tanggal lahir"><input type="date" className={kelasInput} value={form.tanggal_lahir || ''} onChange={ubah('tanggal_lahir')} /></Isian>
            <Isian label="No. HP"><input className={kelasInput} value={form.no_hp || ''} onChange={ubah('no_hp')} /></Isian>
            <Isian label="Tanggal masuk" wajib><input type="date" required className={kelasInput} value={form.tanggal_masuk || ''} onChange={ubah('tanggal_masuk')} /></Isian>
            <Isian label="Jabatan" wajib>
              <select className={kelasInput} required value={form.jabatan_id} onChange={ubah('jabatan_id')}>
                <option value="">- Pilih jabatan -</option>
                {jabatan.map((j) => <option key={j.id} value={j.id}>{j.nama}</option>)}
              </select>
            </Isian>
            <Isian label="Unit kerja" wajib>
              <select className={kelasInput} required value={form.unit_kerja_id} onChange={ubah('unit_kerja_id')}>
                <option value="">- Pilih unit kerja -</option>
                {unit.map((u) => <option key={u.id} value={u.id}>{u.nama}</option>)}
              </select>
            </Isian>
            <Isian label="Status kepegawaian" wajib>
              <select className={kelasInput} value={form.status_kepegawaian} onChange={ubah('status_kepegawaian')}>
                <option>Tetap</option><option>Kontrak</option><option>Magang</option>
              </select>
            </Isian>
            <label className="mt-6 flex items-center gap-2 text-sm text-ink-2">
              <input type="checkbox" checked={form.aktif} onChange={ubah('aktif')} className="h-4 w-4 accent-brand" /> Pegawai aktif
            </label>
            <Isian label="Alamat" className="sm:col-span-2"><textarea rows={2} className={kelasInput} value={form.alamat || ''} onChange={ubah('alamat')} /></Isian>
            {!form.id && (
              <p className="rounded-sm bg-brand-soft px-3 py-2 text-xs text-brand-strong sm:col-span-2">
                Akun login pegawai dibuat otomatis memakai email di atas dengan kata sandi awal <b>Pegawai123!</b>
              </p>
            )}
            <div className="flex justify-end gap-2 sm:col-span-2">
              <Tombol type="button" varian="kedua" onClick={() => setForm(null)}>Batal</Tombol>
              <Tombol type="submit" loading={simpan}>Simpan</Tombol>
            </div>
          </form>
        )}
      </Modal>

    </>
  );
}
