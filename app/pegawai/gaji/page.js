'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { FileText } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/components/AuthProvider';
import { Kartu, JudulHalaman, Memuat, Kosong, Tabel, th, td } from '@/components/ui';
import { rupiah, NAMA_BULAN } from '@/lib/format';

export default function GajiSaya() {
  const { profil } = useAuth();
  const [data, setData] = useState(null);

  useEffect(() => {
    if (!profil?.pegawai_id) return;
    supabase
      .from('penggajian')
      .select('*')
      .eq('pegawai_id', profil.pegawai_id)
      .order('tahun', { ascending: false })
      .order('bulan', { ascending: false })
      .then(({ data }) => setData(data || []));
  }, [profil]);

  return (
    <>
      <JudulHalaman judul="Slip Gaji" sub="Riwayat gaji bulanan Anda" />
      <Kartu>
        {!data ? <Memuat /> : data.length === 0 ? <Kosong teks="Belum ada data gaji." /> : (
          <>
          {/* HP: satu kartu per bulan */}
          <ul className="divide-y divide-line sm:hidden">
            {data.map((g) => (
              <li key={g.id} className="p-4">
                <div className="flex items-baseline justify-between gap-3">
                  <p className="font-display text-base font-bold text-ink">{NAMA_BULAN[g.bulan - 1]} {g.tahun}</p>
                  <p className="font-display text-lg font-bold tabular-nums text-ink">{rupiah(g.total_gaji)}</p>
                </div>
                <dl className="mt-2 space-y-1 text-sm tabular-nums">
                  <div className="flex justify-between"><dt className="text-ink-3">Gaji pokok</dt><dd className="text-ink-2">{rupiah(g.gaji_pokok)}</dd></div>
                  <div className="flex justify-between"><dt className="text-ink-3">Tunjangan</dt><dd className="text-ink-2">{rupiah(g.tunjangan)}</dd></div>
                  <div className="flex justify-between"><dt className="text-ink-3">Potongan</dt><dd className="text-bad">{+g.potongan ? '−' + rupiah(g.potongan) : '-'}</dd></div>
                </dl>
                <Link href={`/slip/${g.id}`} className="mt-3 flex h-11 items-center justify-center gap-1.5 rounded-full bg-brand-soft text-sm font-bold text-brand">
                  <FileText className="h-4 w-4" aria-hidden /> Lihat slip gaji
                </Link>
              </li>
            ))}
          </ul>
          <Tabel className="hidden sm:block">
            <thead>
              <tr>
                <th className={th}>Periode</th><th className={th + ' text-right'}>Gaji Pokok</th><th className={th + ' text-right'}>Tunjangan</th>
                <th className={th + ' text-right'}>Potongan</th><th className={th + ' text-right'}>Diterima</th><th className={th}></th>
              </tr>
            </thead>
            <tbody>
              {data.map((g) => (
                <tr key={g.id}>
                  <td className={td + ' font-medium'}>{NAMA_BULAN[g.bulan - 1]} {g.tahun}</td>
                  <td className={td + ' text-right'}>{rupiah(g.gaji_pokok)}</td>
                  <td className={td + ' text-right'}>{rupiah(g.tunjangan)}</td>
                  <td className={td + ' text-right text-bad'}>{+g.potongan ? '−' + rupiah(g.potongan) : '-'}</td>
                  <td className={td + ' text-right font-semibold'}>{rupiah(g.total_gaji)}</td>
                  <td className={td}><Link href={`/slip/${g.id}`} className="inline-flex items-center gap-1 text-sm font-medium text-brand hover:underline"><FileText className="h-4 w-4" /> Lihat slip</Link></td>
                </tr>
              ))}
            </tbody>
          </Tabel>
          </>
        )}
      </Kartu>
    </>
  );
}
