# SIMPEG Flobamora — Sistem Informasi Kepegawaian Berbasis Cloud

Aplikasi kepegawaian untuk **PT Flobamora Karya Mandiri** (perusahaan fiktif, Kupang – NTT).
Dibuat untuk tugas individu mata kuliah **Cloud Computing**.

| Lapisan | Teknologi | Layanan cloud |
|---|---|---|
| Frontend + API | Next.js 15 (React 19) + Tailwind CSS | **Vercel** (PaaS / serverless) |
| Database | PostgreSQL + Row Level Security | **Supabase** (DBaaS) |
| Login | Supabase Auth (email + kata sandi) | **Supabase** (Auth as a Service) |

## Fitur

**Admin**
- Dashboard: statistik pegawai, kehadiran hari ini, grafik 10 hari kerja, pegawai per unit
- Data pegawai: tambah, ubah, hapus, cari, filter, detail, unduh CSV, dan buat akun login otomatis
- **Profil & riwayat pegawai**: klik nama pegawai di menu mana pun untuk membuka halaman detail berisi data diri, data kepegawaian, riwayat absensi (rekap per bulan + rincian harian), riwayat cuti, dan riwayat gaji. Halaman ini bisa dicetak.
- Master **jabatan** (gaji pokok & tunjangan) dan **unit kerja**
- **Absensi**: pantau per tanggal, koreksi manual (izin, sakit, alpa), tandai alpa massal
- **QR Absensi**: QR dinamis yang berganti tiap 30 detik (token berlaku 60 detik, jadi tidak bisa difoto lalu dipakai belakangan)
- **Cuti**: setujui/tolak; cuti yang disetujui otomatis tercatat di absensi
- **Penggajian**: hitung gaji otomatis dari absensi, slip gaji, cetak, CSV
- **Laporan**: rekap kehadiran, rekap gaji per unit, daftar pegawai (siap cetak dengan kop)

**Pegawai**
- Beranda: status absen hari ini & rekap bulan berjalan
- **Scan QR** dengan kamera HP (atau pilih foto QR)
- Riwayat absensi, pengajuan cuti, slip gaji

## Aturan bisnis
- Zona waktu WITA (Asia/Makassar). Scan **sebelum/tepat 08.00 = Hadir**, setelahnya = **Terlambat**.
- Scan pertama = absen masuk, scan berikutnya (minimal 1 menit kemudian) = absen pulang.
- **Gaji = gaji pokok + tunjangan − potongan**, dengan potongan = terlambat × Rp25.000 + alpa × Rp100.000.
- Pegawai hanya bisa melihat datanya sendiri (dijaga oleh Row Level Security di database).

## Desain antarmuka
Tampilan memakai design system **"Soft Card Modern"** (Variasi B) yang didokumentasikan di [`.interface-design/system.md`](.interface-design/system.md):
- Sidebar hijau tua mengambang dengan aksen **limau**, kartu putih bersudut bulat besar, tombol berbentuk pil.
- Font **Outfit** + **Plus Jakarta Sans** + **JetBrains Mono** (dipasang sendiri, tanpa Google Fonts).
- Dashboard dengan kartu sorotan kehadiran hari ini; Data Pegawai dalam bentuk **kartu ↔ tabel** + panel riwayat.
- Tampilan HP pegawai dengan menu bawah dan tombol scan QR di tengah.
- Ilustrasi login dari **unDraw** (warna disesuaikan, bebas dipakai tanpa atribusi).
- Tetap memenuhi kontras WCAG AA, dialog `<dialog>` bawaan, area sentuh ≥40px, dan *reduced motion*.

## Struktur database (8 tabel + 2 view)
`unit_kerja`, `jabatan`, `pegawai`, `pengguna` (akun login & peran), `absensi`, `qr_token`, `cuti`, `penggajian`,
serta view `v_rekap_absensi` dan `v_absensi_harian`.
Fungsi database: `is_admin`, `pegawai_saya`, `buat_qr_token`, `absen_qr`, `proses_cuti`, `hitung_gaji`, `handle_new_user` (trigger).

---

## Cara menjalankan

### 1. Siapkan Supabase
1. Buat project baru di <https://supabase.com> (region **Southeast Asia (Singapore)**).
2. Buka **SQL Editor**, lalu jalankan isi file berikut **berurutan**:
   1. `supabase/01_skema.sql` untuk tabel, fungsi, trigger, dan RLS
   2. `supabase/02_data_awal.sql` untuk 50 pegawai, absensi Okt–Des 2026, cuti, dan gaji Okt & Nov 2026
3. (Disarankan) **Authentication → Sign In / Providers**: matikan *Allow new users to sign up*. Akun dibuat oleh admin.

### 2. Jalankan di komputer
```bash
npm install
cp .env.example .env.local     # di Windows: copy .env.example .env.local
```
Isi `.env.local` dari **Project Settings → API Keys** di Supabase:
- `NEXT_PUBLIC_SUPABASE_URL`: Project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`: *anon / publishable key*
- `SUPABASE_SERVICE_ROLE_KEY`: *service_role / secret key* (**rahasia, jangan di-commit**)

Buat akun login untuk admin dan ke-50 pegawai, lalu jalankan:
```bash
npm run buat-akun
npm run dev                    # buka http://localhost:3000
```

### 3. Deploy ke Vercel
1. Push folder ini ke GitHub (file `.env.local` otomatis diabaikan oleh `.gitignore`).
2. Di <https://vercel.com>, pilih **Add New → Project**, lalu import repo tersebut.
3. Di **Environment Variables**, isi `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, dan `PEGAWAI_PASSWORD`.
4. Klik **Deploy**.

## Akun demo
| Peran | Email | Kata sandi |
|---|---|---|
| Admin | admin@flobamora.test | Admin123! |
| Pegawai | yohanes.ndun@flobamora.test (atau email pegawai lain) | Pegawai123! |

Semua email pegawai berformat `namadepan.namabelakang@flobamora.test`.

## Mencoba absensi QR
1. Di laptop, login sebagai **admin** lalu buka menu **QR Absensi**.
2. Di HP, buka link Vercel dan login sebagai **pegawai**, lalu buka **Scan QR Absen** → **Buka Kamera & Scan**.
3. Arahkan kamera ke QR. Absen masuk tercatat dan langsung muncul di panel "Aktivitas Scan Terbaru".

> Kamera HP hanya bisa dibuka lewat **HTTPS** (link Vercel) atau `localhost`.

## Struktur folder
```
app/
  login/                 halaman login
  admin/                 dashboard, pegawai (+ pegawai/[id] = profil & riwayat), jabatan, unit-kerja, absensi, qr, cuti, penggajian, laporan
  pegawai/               beranda, absen (scan QR), riwayat, cuti, gaji
  slip/[id]/             slip gaji siap cetak
  api/akun/route.js      API serverless pembuat akun login (khusus admin)
components/              AuthProvider, AppShell (menu + penjaga peran), komponen UI
lib/                     koneksi Supabase & fungsi format
scripts/buat-akun.mjs    pembuat akun massal
supabase/                01_skema.sql, 02_data_awal.sql
```
