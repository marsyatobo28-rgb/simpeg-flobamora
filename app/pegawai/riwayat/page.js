'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/components/AuthProvider';
import { Kartu, JudulHalaman, Memuat, Kosong, Badge, Tabel, th, td } from '@/components/ui';
import PilihPeriode from '@/components/PilihPeriode';
import { periodeSekarang, rentangBulan, tanggal, jam, STATUS_ABSENSI } from '@/lib/format';

export default function RiwayatAbsensi() {
  const { profil } = useAuth();
  const [periode, setPeriode] = useState(periodeSekarang());
  const [data, setData] = useState(null);

  useEffect(() => {
    if (!profil?.pegawai_id) return;
    setData(null);
    const { awal, akhir } = rentangBulan(periode.bulan, periode.tahun);
    supabase
      .from('absensi')
      .select('*')
      .eq('pegawai_id', profil.pegawai_id)
      .gte('tanggal', awal)
      .lte('tanggal', akhir)
      .order('tanggal', { ascending: false })
      .then(({ data }) => setData(data || []));
  }, [profil, periode]);

  const ringkas = Object.fromEntries(STATUS_ABSENSI.map((s) => [s, (data || []).filter((a) => a.status === s).length]));

  return (
    <>
      <JudulHalaman judul="Riwayat Absensi" sub="Catatan kehadiran Anda per bulan" aksi={<PilihPeriode {...periode} ubah={setPeriode} />} />
      <div className="mb-4 grid grid-cols-3 gap-3 sm:grid-cols-6">
        {STATUS_ABSENSI.map((s) => (
          <Kartu key={s} className="p-3 text-center">
            <p className="text-xl font-bold text-ink">{ringkas[s]}</p>
            <p className="text-xs text-ink-3">{s}</p>
          </Kartu>
        ))}
      </div>
      <Kartu>
        {!data ? <Memuat /> : data.length === 0 ? <Kosong teks="Belum ada catatan absensi pada bulan ini." /> : (
          <Tabel>
            <thead>
              <tr><th className={th}>Tanggal</th><th className={th}>Masuk</th><th className={th}>Pulang</th><th className={th}>Status</th><th className={th}>Keterangan</th></tr>
            </thead>
            <tbody>
              {data.map((a) => (
                <tr key={a.id}>
                  <td className={td + ' whitespace-nowrap'}>{tanggal(a.tanggal, { weekday: 'short', day: 'numeric', month: 'short' })}</td>
                  <td className={td}>{jam(a.jam_masuk)}</td>
                  <td className={td}>{jam(a.jam_pulang)}</td>
                  <td className={td}><Badge>{a.status}</Badge></td>
                  <td className={td + ' text-xs text-ink-3'}>{a.keterangan || (a.metode === 'QR' ? 'Scan QR' : '-')}</td>
                </tr>
              ))}
            </tbody>
          </Tabel>
        )}
      </Kartu>
    </>
  );
}
