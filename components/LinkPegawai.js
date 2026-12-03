import Link from 'next/link';

/**
 * Nama pegawai yang bisa diklik menuju halaman detail & riwayat pegawai.
 * tab: 'profil' | 'absensi' | 'cuti' | 'gaji' (tab yang langsung dibuka)
 */
export default function LinkPegawai({ id, nama, tab, className = '' }) {
  if (!id) return <span className={className}>{nama || '-'}</span>;
  return (
    <Link
      href={`/admin/pegawai/${id}${tab ? `?tab=${tab}` : ''}`}
      className={`font-medium text-ink decoration-brand decoration-2 underline-offset-2 hover:text-brand-strong hover:underline print:no-underline ${className}`}
      title={`Lihat profil & riwayat ${nama}`}
    >
      {nama}
    </Link>
  );
}
