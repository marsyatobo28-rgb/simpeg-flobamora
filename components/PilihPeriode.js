'use client';

import { kelasInput } from '@/components/ui';
import { NAMA_BULAN } from '@/lib/format';

export default function PilihPeriode({ bulan, tahun, ubah }) {
  const tahunIni = new Date().getFullYear();
  const daftarTahun = [tahunIni - 2, tahunIni - 1, tahunIni, tahunIni + 1];
  return (
    <div className="flex gap-2">
      <select className={kelasInput + ' !w-40 shrink-0'} value={bulan} onChange={(e) => ubah({ bulan: Number(e.target.value), tahun })} aria-label="Bulan">
        {NAMA_BULAN.map((n, i) => <option key={n} value={i + 1}>{n}</option>)}
      </select>
      <select className={kelasInput + ' !w-28 shrink-0'} value={tahun} onChange={(e) => ubah({ bulan, tahun: Number(e.target.value) })} aria-label="Tahun">
        {daftarTahun.map((t) => <option key={t}>{t}</option>)}
      </select>
    </div>
  );
}
