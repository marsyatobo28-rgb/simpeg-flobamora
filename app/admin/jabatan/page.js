'use client';

import MasterData from '@/components/MasterData';
import { rupiah } from '@/lib/format';

export default function Jabatan() {
  return (
    <MasterData
      tabel="jabatan"
      judul="Jabatan"
      sub="Daftar jabatan beserta gaji pokok dan tunjangan yang dipakai dalam perhitungan gaji"
      namaItem="Jabatan"
      urut="gaji_pokok"
      turun
      kolom={[
        { key: 'nama', label: 'Nama Jabatan', wajib: true },
        { key: 'gaji_pokok', label: 'Gaji Pokok', tipe: 'number', wajib: true, format: rupiah },
        { key: 'tunjangan', label: 'Tunjangan', tipe: 'number', wajib: true, format: rupiah },
      ]}
    />
  );
}
