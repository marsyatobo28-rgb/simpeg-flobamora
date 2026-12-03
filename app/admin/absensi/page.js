'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Pencil, ChevronLeft, ChevronRight, UserX, Search } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { Kartu, JudulHalaman, Tombol, Modal, Isian, kelasInput, Memuat, Kosong, Badge, Tabel, th, td, useToast, cx, TombolIkon, Segmen } from '@/components/ui';
import { hariIniWITA, hariTanggal, jam, STATUS_ABSENSI, pesanError } from '@/lib/format';
import LinkPegawai from '@/components/LinkPegawai';

function geserTanggal(t, n) {
  const d = new Date(t + 'T00:00:00');
  d.setDate(d.getDate() + n);
  return d.toLocaleDateString('en-CA');
}

export default function AbsensiAdmin() {
  const toast = useToast();
  const [tgl, setTgl] = useState(hariIniWITA());
  const [pegawai, setPegawai] = useState([]);
  const [absen, setAbsen] = useState(null);
  const [cari, setCari] = useState('');
  const [fStatus, setFStatus] = useState('');
  const [form, setForm] = useState(null);
  const [proses, setProses] = useState(false);

  const muat = useCallback(async () => {
    setAbsen(null);
    const [p, a] = await Promise.all([
      supabase.from('pegawai').select('id, nip, nama, unit_kerja(nama)').eq('aktif', true).lte('tanggal_masuk', tgl).order('nama'),
      supabase.from('absensi').select('*').eq('tanggal', tgl),
    ]);
    setPegawai(p.data || []);
    setAbsen(Object.fromEntries((a.data || []).map((x) => [x.pegawai_id, x])));
  }, [tgl]);

  useEffect(() => { muat(); }, [muat]);

  const baris = useMemo(() => {
    if (!absen) return [];
    const k = cari.toLowerCase();
    return pegawai
      .map((p) => ({ ...p, abs: absen[p.id], status: absen[p.id]?.status || 'Belum Absen' }))
      .filter((p) => (!k || p.nama.toLowerCase().includes(k) || p.nip.toLowerCase().includes(k)) && (!fStatus || p.status === fStatus));
  }, [pegawai, absen, cari, fStatus]);

  const ringkas = useMemo(() => {
    const r = Object.fromEntries([...STATUS_ABSENSI, 'Belum Absen'].map((s) => [s, 0]));
    if (absen) pegawai.forEach((p) => r[absen[p.id]?.status || 'Belum Absen']++);
    return r;
  }, [pegawai, absen]);

  const akhirPekan = [0, 6].includes(new Date(tgl + 'T00:00:00').getDay());

  async function simpan(e) {
    e.preventDefault();
    setProses(true);
    const tanpaJam = ['Izin', 'Sakit', 'Cuti', 'Alpa'].includes(form.status);
    const { error } = await supabase.from('absensi').upsert(
      {
        pegawai_id: form.pegawai_id,
        tanggal: tgl,
        status: form.status,
        jam_masuk: tanpaJam ? null : form.jam_masuk || null,
        jam_pulang: tanpaJam ? null : form.jam_pulang || null,
        keterangan: form.keterangan || null,
        metode: 'Manual',
      },
      { onConflict: 'pegawai_id,tanggal' }
    );
    setProses(false);
    if (error) return toast(pesanError(error), 'gagal');
    toast('Absensi disimpan.');
    setForm(null);
    muat();
  }

  async function tandaiAlpa() {
    const belum = pegawai.filter((p) => !absen[p.id]);
    if (!belum.length) return toast('Semua pegawai sudah memiliki catatan absensi.');
    if (!confirm(`Tandai ${belum.length} pegawai yang belum absen pada tanggal ini sebagai Alpa?`)) return;
    const { error } = await supabase.from('absensi').insert(
      belum.map((p) => ({ pegawai_id: p.id, tanggal: tgl, status: 'Alpa', metode: 'Manual', keterangan: 'Tidak absen' }))
    );
    if (error) return toast(pesanError(error), 'gagal');
    toast(`${belum.length} pegawai ditandai Alpa.`);
    muat();
  }

  return (
    <>
      <JudulHalaman
        judul="Absensi Pegawai"
        sub="Pantau kehadiran harian dan koreksi absensi secara manual (izin, sakit, alpa)"
        aksi={<Tombol varian="kedua" onClick={tandaiAlpa} disabled={!absen || akhirPekan}><UserX className="h-4 w-4" /> Tandai yang belum absen sebagai Alpa</Tombol>}
      />

      <Kartu className="mb-4 p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          {/* Baris 1: geser tanggal */}
          <div className="flex items-center gap-2">
            <Tombol varian="kedua" kecil onClick={() => setTgl(geserTanggal(tgl, -1))} aria-label="Hari sebelumnya"><ChevronLeft className="h-4 w-4" /></Tombol>
            <input type="date" aria-label="Tanggal" className={kelasInput + ' min-w-0 flex-1 sm:!w-auto sm:flex-none'} value={tgl} onChange={(e) => e.target.value && setTgl(e.target.value)} />
            <Tombol varian="kedua" kecil onClick={() => setTgl(geserTanggal(tgl, 1))} aria-label="Hari berikutnya"><ChevronRight className="h-4 w-4" /></Tombol>
          </div>
          {/* Baris 2: nama hari + tombol hari ini */}
          <div className="flex items-center justify-between gap-2 sm:contents">
            <p className="text-sm font-medium text-ink-2 sm:order-last sm:ml-1">
              {hariTanggal(tgl)}
              {akhirPekan && <span className="ml-1 text-xs text-warn">(akhir pekan)</span>}
            </p>
            <Tombol varian="kedua" kecil onClick={() => setTgl(hariIniWITA())} disabled={tgl === hariIniWITA()}>Hari ini</Tombol>
          </div>
        </div>
        <Segmen
          kolomHp={4}
          className="mt-4"
          label="Saring status"
          nilai={fStatus}
          ubah={(s) => setFStatus(s)}
          pilihan={[{ id: '', label: 'Semua', jumlah: pegawai.length }, ...Object.entries(ringkas).map(([s, n]) => ({ id: s, label: s, jumlah: n }))]}
        />
      </Kartu>

      <Kartu>
        <div className="border-b border-line p-4">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-ink-4" />
            <input className={kelasInput + ' pl-9'} placeholder="Cari pegawai…" value={cari} onChange={(e) => setCari(e.target.value)} />
          </div>
        </div>
        {!absen ? <Memuat /> : baris.length === 0 ? <Kosong /> : (
          <Tabel>
            <thead>
              <tr>
                <th className={th + ' hidden sm:table-cell'}>No</th><th className={th}>Pegawai</th><th className={th + ' hidden sm:table-cell'}>Unit Kerja</th>
                <th className={th}><span className="sm:hidden">Jam</span><span className="hidden sm:inline">Jam Masuk</span></th>
                <th className={th + ' hidden sm:table-cell'}>Jam Pulang</th><th className={th}>Status</th><th className={th + ' hidden md:table-cell'}>Metode</th><th className={th + ' hidden md:table-cell'}>Keterangan</th><th className={th}><span className="sr-only">Aksi</span></th>
              </tr>
            </thead>
            <tbody>
              {baris.map((p, i) => (
                <tr key={p.id} className="hover:bg-surface-2/70">
                  <td className={td + ' hidden sm:table-cell'}>{i + 1}</td>
                  <td className={td}>
                    <LinkPegawai id={p.id} nama={p.nama} tab="absensi" />
                    <p className="font-mono text-xs text-ink-3">{p.nip}</p>
                    <p className="text-xs text-ink-3 sm:hidden">{p.unit_kerja?.nama}</p>
                  </td>
                  <td className={td + ' hidden sm:table-cell'}>{p.unit_kerja?.nama}</td>
                  <td className={td + ' whitespace-nowrap'}>
                    {jam(p.abs?.jam_masuk)}
                    <span className="block text-xs text-ink-3 sm:hidden">{jam(p.abs?.jam_pulang)}</span>
                  </td>
                  <td className={td + ' hidden sm:table-cell'}>{jam(p.abs?.jam_pulang)}</td>
                  <td className={td}><Badge>{p.status}</Badge></td>
                  <td className={td + ' hidden text-xs md:table-cell'}>{p.abs?.metode || '-'}</td>
                  <td className={td + ' hidden text-xs text-ink-3 md:table-cell'}>{p.abs?.keterangan || '-'}</td>
                  <td className={td + ' px-1 sm:px-4'}>
                    <TombolIkon
                      label="Ubah absensi"
                      onClick={() =>
                        setForm({
                          pegawai_id: p.id,
                          nama: p.nama,
                          status: p.abs?.status || 'Izin',
                          jam_masuk: p.abs?.jam_masuk?.slice(0, 5) || '',
                          jam_pulang: p.abs?.jam_pulang?.slice(0, 5) || '',
                          keterangan: p.abs?.keterangan || '',
                        })
                      }
                    >
                      <Pencil className="h-4 w-4" />
                    </TombolIkon>
                  </td>
                </tr>
              ))}
            </tbody>
          </Tabel>
        )}
      </Kartu>

      <Modal buka={!!form} tutup={() => setForm(null)} judul="Ubah Absensi">
        {form && (
          <form onSubmit={simpan} className="space-y-4">
            <p className="text-sm text-ink-2"><b>{form.nama}</b> · {hariTanggal(tgl)}</p>
            <Isian label="Status" wajib>
              <select className={kelasInput} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                {STATUS_ABSENSI.map((s) => <option key={s}>{s}</option>)}
              </select>
            </Isian>
            {['Hadir', 'Terlambat'].includes(form.status) && (
              <div className="grid grid-cols-2 gap-4">
                <Isian label="Jam masuk" wajib><input type="time" required className={kelasInput} value={form.jam_masuk} onChange={(e) => setForm({ ...form, jam_masuk: e.target.value })} /></Isian>
                <Isian label="Jam pulang"><input type="time" className={kelasInput} value={form.jam_pulang} onChange={(e) => setForm({ ...form, jam_pulang: e.target.value })} /></Isian>
              </div>
            )}
            <Isian label="Keterangan"><input className={kelasInput} value={form.keterangan} onChange={(e) => setForm({ ...form, keterangan: e.target.value })} placeholder="Contoh: surat dokter, dinas luar" /></Isian>
            <div className="flex justify-end gap-2">
              <Tombol type="button" varian="kedua" onClick={() => setForm(null)}>Batal</Tombol>
              <Tombol type="submit" loading={proses}>Simpan</Tombol>
            </div>
          </form>
        )}
      </Modal>
    </>
  );
}
