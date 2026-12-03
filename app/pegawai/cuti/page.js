'use client';

import { useCallback, useEffect, useState } from 'react';
import { Send, Trash2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/components/AuthProvider';
import { Kartu, JudulHalaman, Tombol, Isian, kelasInput, Memuat, Kosong, Badge, useToast } from '@/components/ui';
import { JENIS_CUTI, tanggal, tanggalPendek, hariIniWITA, pesanError } from '@/lib/format';

const KOSONG = { jenis_cuti: 'Tahunan', tanggal_mulai: '', tanggal_selesai: '', alasan: '' };

export default function CutiPegawai() {
  const { profil } = useAuth();
  const toast = useToast();
  const [form, setForm] = useState(KOSONG);
  const [data, setData] = useState(null);
  const [kirim, setKirim] = useState(false);

  const muat = useCallback(async () => {
    if (!profil?.pegawai_id) return;
    const { data } = await supabase.from('cuti').select('*').eq('pegawai_id', profil.pegawai_id).order('diajukan_pada', { ascending: false });
    setData(data || []);
  }, [profil]);

  useEffect(() => { muat(); }, [muat]);

  const lama = form.tanggal_mulai && form.tanggal_selesai
    ? Math.round((new Date(form.tanggal_selesai) - new Date(form.tanggal_mulai)) / 86400000) + 1
    : 0;

  async function ajukan(e) {
    e.preventDefault();
    if (lama < 1) return toast('Tanggal selesai tidak boleh sebelum tanggal mulai.', 'gagal');
    setKirim(true);
    const { error } = await supabase.from('cuti').insert({ ...form, pegawai_id: profil.pegawai_id });
    setKirim(false);
    if (error) return toast(pesanError(error), 'gagal');
    toast('Pengajuan cuti terkirim. Menunggu persetujuan admin.');
    setForm(KOSONG);
    muat();
  }

  async function batalkan(c) {
    if (!confirm('Batalkan pengajuan cuti ini?')) return;
    const { error } = await supabase.from('cuti').delete().eq('id', c.id);
    if (error) return toast(pesanError(error), 'gagal');
    toast('Pengajuan dibatalkan.');
    muat();
  }

  return (
    <>
      <JudulHalaman judul="Pengajuan Cuti" sub="Ajukan cuti dan pantau status persetujuannya" />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <Kartu className="p-5 lg:col-span-2">
          <h2 className="mb-4 font-semibold text-ink">Form Pengajuan</h2>
          <form onSubmit={ajukan} className="space-y-4">
            <Isian label="Jenis cuti" wajib>
              <select className={kelasInput} value={form.jenis_cuti} onChange={(e) => setForm({ ...form, jenis_cuti: e.target.value })}>
                {JENIS_CUTI.map((j) => <option key={j}>{j}</option>)}
              </select>
            </Isian>
            <div className="grid grid-cols-2 gap-3">
              <Isian label="Mulai" wajib>
                <input type="date" required min={hariIniWITA()} className={kelasInput} value={form.tanggal_mulai} onChange={(e) => setForm({ ...form, tanggal_mulai: e.target.value })} />
              </Isian>
              <Isian label="Selesai" wajib>
                <input type="date" required min={form.tanggal_mulai || hariIniWITA()} className={kelasInput} value={form.tanggal_selesai} onChange={(e) => setForm({ ...form, tanggal_selesai: e.target.value })} />
              </Isian>
            </div>
            {lama > 0 && <p className="text-sm text-ink-2">Lama cuti: <b>{lama} hari</b></p>}
            <Isian label="Alasan" wajib>
              <textarea rows={3} required className={kelasInput} value={form.alasan} onChange={(e) => setForm({ ...form, alasan: e.target.value })} />
            </Isian>
            <Tombol type="submit" loading={kirim} className="w-full"><Send className="h-4 w-4" /> Ajukan Cuti</Tombol>
          </form>
        </Kartu>

        <Kartu className="p-5 lg:col-span-3">
          <h2 className="mb-2 font-semibold text-ink">Riwayat Pengajuan</h2>
          {!data ? <Memuat /> : data.length === 0 ? <Kosong teks="Belum pernah mengajukan cuti." /> : (
            <ul className="divide-y divide-line">
              {data.map((c) => (
                <li key={c.id} className="py-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-medium text-ink">Cuti {c.jenis_cuti} · {c.lama_hari} hari</p>
                      <p className="text-sm text-ink-2">{tanggal(c.tanggal_mulai)} – {tanggal(c.tanggal_selesai)}</p>
                      <p className="mt-1 text-sm text-ink-3">{c.alasan}</p>
                      {c.catatan_admin && <p className="mt-1 text-xs italic text-ink-3">Catatan admin: {c.catatan_admin}</p>}
                      <p className="mt-1 text-xs text-ink-4">Diajukan {tanggalPendek(c.diajukan_pada)}</p>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <Badge>{c.status}</Badge>
                      {c.status === 'Menunggu' && (
                        <Tombol varian="hantu" kecil onClick={() => batalkan(c)}><Trash2 className="h-3.5 w-3.5 text-bad" /> Batalkan</Tombol>
                      )}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Kartu>
      </div>
    </>
  );
}
