'use client';

import { useCallback, useEffect, useState } from 'react';
import { Check, X } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { Kartu, JudulHalaman, Tombol, Modal, Isian, kelasInput, Memuat, Kosong, Badge, Tabel, th, td, useToast, cx, Segmen } from '@/components/ui';
import { tanggalPendek, tanggal, pesanError } from '@/lib/format';
import LinkPegawai from '@/components/LinkPegawai';

const TAB = ['Menunggu', 'Disetujui', 'Ditolak', 'Semua'];

export default function CutiAdmin() {
  const toast = useToast();
  const [tab, setTab] = useState('Menunggu');
  const [data, setData] = useState(null);
  const [jumlah, setJumlah] = useState({});
  const [aksi, setAksi] = useState(null); // { cuti, status }
  const [catatan, setCatatan] = useState('');
  const [proses, setProses] = useState(false);

  const muat = useCallback(async () => {
    setData(null);
    let q = supabase
      .from('cuti')
      .select('*, pegawai(nip, nama, unit_kerja(nama))')
      .order('diajukan_pada', { ascending: tab === 'Menunggu' });
    if (tab !== 'Semua') q = q.eq('status', tab);
    const [{ data: d }, { data: semua }] = await Promise.all([q, supabase.from('cuti').select('status')]);
    setData(d || []);
    const j = {};
    (semua || []).forEach((c) => (j[c.status] = (j[c.status] || 0) + 1));
    j.Semua = semua?.length || 0;
    setJumlah(j);
  }, [tab]);

  useEffect(() => { muat(); }, [muat]);

  async function proses_() {
    setProses(true);
    const { error } = await supabase.rpc('proses_cuti', { p_id: aksi.cuti.id, p_status: aksi.status, p_catatan: catatan || null });
    setProses(false);
    if (error) return toast(pesanError(error), 'gagal');
    toast(`Pengajuan cuti ${aksi.cuti.pegawai?.nama} ${aksi.status.toLowerCase()}.`);
    setAksi(null);
    setCatatan('');
    muat();
  }

  return (
    <>
      <JudulHalaman judul="Pengajuan Cuti" sub="Setujui atau tolak pengajuan cuti pegawai. Cuti yang disetujui otomatis tercatat di absensi." />

      <Segmen kolomHp={4} className="mb-4" label="Status pengajuan" nilai={tab} ubah={setTab} pilihan={TAB.map((t) => ({ id: t, label: t, jumlah: jumlah[t] || 0 }))} />

      <Kartu>
        {!data ? <Memuat /> : data.length === 0 ? <Kosong teks="Tidak ada pengajuan cuti." /> : (
          <>
          {/* HP: daftar kartu supaya tombol Setujui/Tolak langsung terlihat */}
          <ul className="divide-y divide-line sm:hidden">
            {data.map((c) => (
              <li key={c.id} className="space-y-2.5 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <LinkPegawai id={c.pegawai_id} nama={c.pegawai?.nama} tab="cuti" />
                    <p className="text-xs text-ink-3">{c.pegawai?.unit_kerja?.nama}</p>
                  </div>
                  <Badge>{c.status}</Badge>
                </div>
                <div className="rounded-md bg-surface-2 px-3 py-2.5 text-sm">
                  <p className="font-semibold text-ink">Cuti {c.jenis_cuti} · {c.lama_hari} hari</p>
                  <p className="text-ink-2">{tanggalPendek(c.tanggal_mulai)} – {tanggalPendek(c.tanggal_selesai)}</p>
                  <p className="mt-1 text-ink-3">“{c.alasan}”</p>
                  {c.catatan_admin && <p className="mt-1 text-xs italic text-ink-3">Catatan admin: {c.catatan_admin}</p>}
                </div>
                <p className="text-xs text-ink-3">Diajukan {tanggalPendek(c.diajukan_pada)}</p>
                {c.status === 'Menunggu' && (
                  <div className="grid grid-cols-2 gap-2">
                    <Tombol varian="sukses" onClick={() => setAksi({ cuti: c, status: 'Disetujui' })}><Check className="h-4 w-4" /> Setujui</Tombol>
                    <Tombol varian="bahaya" onClick={() => setAksi({ cuti: c, status: 'Ditolak' })}><X className="h-4 w-4" /> Tolak</Tombol>
                  </div>
                )}
              </li>
            ))}
          </ul>
          <Tabel className="hidden sm:block">
            <thead>
              <tr>
                <th className={th}>Pegawai</th><th className={th}>Jenis</th><th className={th}>Tanggal</th><th className={th}>Lama</th>
                <th className={th}>Alasan</th><th className={th}>Diajukan</th><th className={th}>Status</th><th className={th + ' text-right'}>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {data.map((c) => (
                <tr key={c.id} className="align-top hover:bg-surface-2/70">
                  <td className={td}><LinkPegawai id={c.pegawai_id} nama={c.pegawai?.nama} tab="cuti" /><p className="text-xs text-ink-3">{c.pegawai?.unit_kerja?.nama}</p></td>
                  <td className={td}>{c.jenis_cuti}</td>
                  <td className={td + ' whitespace-nowrap'}>{tanggalPendek(c.tanggal_mulai)}<br /><span className="text-xs text-ink-3">s.d. {tanggalPendek(c.tanggal_selesai)}</span></td>
                  <td className={td}>{c.lama_hari} hari</td>
                  <td className={td + ' max-w-xs'}>
                    {c.alasan}
                    {c.catatan_admin && <p className="mt-1 text-xs italic text-ink-3">Catatan admin: {c.catatan_admin}</p>}
                  </td>
                  <td className={td + ' whitespace-nowrap text-xs'}>{tanggalPendek(c.diajukan_pada)}</td>
                  <td className={td}><Badge>{c.status}</Badge></td>
                  <td className={td}>
                    {c.status === 'Menunggu' && (
                      <div className="flex justify-end gap-1">
                        <Tombol varian="sukses" kecil onClick={() => setAksi({ cuti: c, status: 'Disetujui' })}><Check className="h-3.5 w-3.5" /> Setujui</Tombol>
                        <Tombol varian="bahaya" kecil onClick={() => setAksi({ cuti: c, status: 'Ditolak' })}><X className="h-3.5 w-3.5" /> Tolak</Tombol>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </Tabel>
          </>
        )}
      </Kartu>

      <Modal buka={!!aksi} tutup={() => setAksi(null)} judul={aksi?.status === 'Disetujui' ? 'Setujui Cuti' : 'Tolak Cuti'}>
        {aksi && (
          <div className="space-y-4">
            <div className="rounded-sm bg-surface-2 p-3 text-sm">
              <p className="font-semibold text-ink">{aksi.cuti.pegawai?.nama}</p>
              <p className="text-ink-2">Cuti {aksi.cuti.jenis_cuti} · {tanggal(aksi.cuti.tanggal_mulai)} – {tanggal(aksi.cuti.tanggal_selesai)} ({aksi.cuti.lama_hari} hari)</p>
              <p className="mt-1 text-ink-3">“{aksi.cuti.alasan}”</p>
            </div>
            <Isian label={aksi.status === 'Ditolak' ? 'Alasan penolakan' : 'Catatan (opsional)'} wajib={aksi.status === 'Ditolak'}>
              <textarea rows={3} className={kelasInput} value={catatan} onChange={(e) => setCatatan(e.target.value)} />
            </Isian>
            <div className="flex flex-wrap justify-end gap-2">
              <Tombol varian="kedua" onClick={() => setAksi(null)}>Batal</Tombol>
              <Tombol
                varian={aksi.status === 'Disetujui' ? 'sukses' : 'bahaya'}
                loading={proses}
                disabled={aksi.status === 'Ditolak' && !catatan.trim()}
                onClick={proses_}
              >
                {aksi.status === 'Disetujui' ? 'Setujui' : 'Tolak'}
              </Tombol>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
