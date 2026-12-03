'use client';

import { useCallback, useEffect, useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { Kartu, JudulHalaman, Tombol, TombolIkon, Modal, Isian, kelasInput, Memuat, Kosong, Galat, Tabel, th, td, barisTabel, useToast } from '@/components/ui';
import { pesanError } from '@/lib/format';

/**
 * Halaman CRUD sederhana untuk tabel master (jabatan, unit kerja).
 * kolom: [{ key, label, tipe: 'text'|'number'|'textarea', wajib, format }]
 */
export default function MasterData({ tabel, judul, sub, kolom, urut = 'id', turun = false, namaItem }) {
  const toast = useToast();
  const [baris, setBaris] = useState(null);
  const [form, setForm] = useState(null);
  const [simpan, setSimpan] = useState(false);
  const [galat, setGalat] = useState('');

  const muat = useCallback(async () => {
    const { data, error } = await supabase.from(tabel).select('*, pegawai(count)').order(urut, { ascending: !turun });
    setGalat(error ? pesanError(error) : '');
    setBaris(data || []);
  }, [tabel, urut, turun]);

  useEffect(() => { muat(); }, [muat]);

  const kosong = () => Object.fromEntries(kolom.map((k) => [k.key, k.tipe === 'number' ? 0 : '']));

  async function kirim(e) {
    e.preventDefault();
    setSimpan(true);
    const isi = Object.fromEntries(kolom.map((k) => [k.key, k.tipe === 'number' ? Number(form[k.key] || 0) : form[k.key] || null]));
    const q = form.id ? supabase.from(tabel).update(isi).eq('id', form.id) : supabase.from(tabel).insert(isi);
    const { error } = await q;
    setSimpan(false);
    if (error) return toast(error.code === '23505' ? 'Data dengan nama/kode tersebut sudah ada.' : pesanError(error), 'gagal');
    toast(`${namaItem} ${form.id ? 'diperbarui' : 'ditambahkan'}.`);
    setForm(null);
    muat();
  }

  async function hapus(b) {
    const n = b.pegawai?.[0]?.count || 0;
    if (!confirm(`Hapus ${namaItem.toLowerCase()} "${b.nama}"?${n ? ` ${n} pegawai akan kehilangan ${namaItem.toLowerCase()}-nya.` : ''}`)) return;
    const { error } = await supabase.from(tabel).delete().eq('id', b.id);
    if (error) return toast(pesanError(error), 'gagal');
    toast(`${namaItem} dihapus.`);
    muat();
  }

  return (
    <>
      <JudulHalaman judul={judul} sub={sub} aksi={<Tombol onClick={() => setForm(kosong())}><Plus className="h-4 w-4" /> Tambah {namaItem}</Tombol>} />
      <Kartu>
        {galat ? <Galat pesan={galat} ulang={muat} /> : !baris ? <Memuat /> : baris.length === 0 ? <Kosong /> : (
          <Tabel>
            <thead>
              <tr>
                <th className={th}>No</th>
                {kolom.map((k) => <th key={k.key} className={th + (k.tipe === 'number' ? ' text-right' : '')}>{k.label}</th>)}
                <th className={th + ' text-right'}>Jumlah Pegawai</th>
                <th className={th + ' text-right'}>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {baris.map((b, i) => (
                <tr key={b.id} className={barisTabel}>
                  <td className={td}>{i + 1}</td>
                  {kolom.map((k, i) => (
                    <td key={k.key} className={td + (k.tipe === 'number' ? ' text-right' : '') + (i === 0 ? ' font-medium text-ink' : '')}>
                      {k.format ? k.format(b[k.key]) : b[k.key] || '-'}
                    </td>
                  ))}
                  <td className={td + ' text-right'}>{b.pegawai?.[0]?.count || 0}</td>
                  <td className={td}>
                    <div className="flex justify-end gap-1">
                      <TombolIkon label="Ubah" onClick={() => setForm({ ...b })}><Pencil className="h-4 w-4" /></TombolIkon>
                      <TombolIkon label="Hapus" onClick={() => hapus(b)}><Trash2 className="h-4 w-4 text-bad" /></TombolIkon>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </Tabel>
        )}
      </Kartu>

      <Modal buka={!!form} tutup={() => setForm(null)} judul={`${form?.id ? 'Ubah' : 'Tambah'} ${namaItem}`}>
        {form && (
          <form onSubmit={kirim} className="space-y-4">
            {kolom.map((k) => (
              <Isian key={k.key} label={k.label} wajib={k.wajib}>
                {k.tipe === 'textarea' ? (
                  <textarea rows={3} className={kelasInput} value={form[k.key] || ''} onChange={(e) => setForm({ ...form, [k.key]: e.target.value })} />
                ) : (
                  <input
                    type={k.tipe === 'number' ? 'number' : 'text'}
                    min={k.tipe === 'number' ? 0 : undefined}
                    step={k.tipe === 'number' ? 1000 : undefined}
                    required={k.wajib}
                    className={kelasInput}
                    value={form[k.key] ?? ''}
                    onChange={(e) => setForm({ ...form, [k.key]: e.target.value })}
                  />
                )}
              </Isian>
            ))}
            <div className="flex justify-end gap-2">
              <Tombol type="button" varian="kedua" onClick={() => setForm(null)}>Batal</Tombol>
              <Tombol type="submit" loading={simpan}>Simpan</Tombol>
            </div>
          </form>
        )}
      </Modal>
    </>
  );
}
