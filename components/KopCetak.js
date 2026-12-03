import { PERUSAHAAN, tanggal, hariIniWITA } from '@/lib/format';
import LogoTanda from '@/components/LogoTanda';

/** Kop surat yang hanya muncul saat halaman dicetak */
export default function KopCetak({ judul }) {
  return (
    <div className="kop-cetak mb-6">
      <div className="flex items-center gap-4 border-b-4 border-double border-ink pb-3">
        <LogoTanda className="h-14 w-14 shrink-0" judul="Logo SIMPEG Flobamora" />
        <div>
          <p className="text-xl font-bold uppercase">{PERUSAHAAN.nama}</p>
          <p className="text-xs">{PERUSAHAAN.alamat} · Telp. {PERUSAHAAN.telepon}</p>
        </div>
      </div>
      <h1 className="mt-4 text-center text-lg font-bold uppercase">{judul}</h1>
      <p className="text-center text-xs">Dicetak dari SIMPEG Flobamora pada {tanggal(hariIniWITA())}</p>
    </div>
  );
}
