'use client';

import MasterData from '@/components/MasterData';

export default function UnitKerja() {
  return (
    <MasterData
      tabel="unit_kerja"
      judul="Unit Kerja"
      sub="Bagian / divisi tempat pegawai bertugas"
      namaItem="Unit Kerja"
      urut="kode"
      kolom={[
        { key: 'kode', label: 'Kode', wajib: true },
        { key: 'nama', label: 'Nama Unit Kerja', wajib: true },
        { key: 'keterangan', label: 'Keterangan', tipe: 'textarea' },
      ]}
    />
  );
}
