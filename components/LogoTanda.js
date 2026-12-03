/**
 * Logo SIMPEG Flobamora: huruf "F" (Flobamora) yang sekaligus membentuk sosok pegawai —
 * titik amber di atas tiang F menjadi kepalanya, lengkung kecil di kanan bawah adalah gelombang laut NTT.
 * varian 'gelap'  = latar hijau tua, huruf lime (dipakai di latar terang)
 *        'terang' = latar lime, huruf hijau tua (dipakai di sidebar hijau tua)
 */
const WARNA = {
  gelap: { latar: 'rgb(var(--brand))', huruf: 'rgb(var(--lime))' },
  terang: { latar: 'rgb(var(--lime))', huruf: 'rgb(var(--brand))' },
};

export default function LogoTanda({ varian = 'gelap', className = 'h-10 w-10', judul }) {
  const w = WARNA[varian];
  return (
    <svg viewBox="0 0 40 40" className={className} role={judul ? 'img' : undefined} aria-hidden={judul ? undefined : true} aria-label={judul}>
      <rect width="40" height="40" rx="11" fill={w.latar} />
      {/* kepala */}
      <circle cx="14.6" cy="10" r="3.4" fill="rgb(var(--amber))" />
      {/* huruf F / tubuh */}
      <path d="M14.6 30.5V17h11.2M14.6 23.8h7.6" fill="none" stroke={w.huruf} strokeWidth="4.6" strokeLinecap="round" strokeLinejoin="round" />
      {/* gelombang */}
      <path d="M23.6 30.4q2.3-2.1 4.6 0" fill="none" stroke={w.huruf} strokeWidth="2.4" strokeLinecap="round" opacity="0.6" />
    </svg>
  );
}
