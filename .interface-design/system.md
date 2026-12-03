# Design System — SIMPEG Flobamora ("Soft Card Modern", Variasi B)

Sumber kebenaran tampilan aplikasi. Dipilih dari dua variasi preview desain (kanvas "Preview Desain SIMPEG Flobamora").
Terinspirasi dari referensi dashboard modern (kartu bulat besar, sapaan personal, satu kartu sorotan berwarna solid),
dengan sidebar hijau tua yang dipertahankan dari versi pertama.

## 1. Arah
| Keputusan | Isi |
|---|---|
| Pengguna | Admin SDM (laptop) dan pegawai (HP) |
| Rasa | Ramah, modern, lembut; hijau Flobamora dengan aksen limau |
| Fokus dashboard | Kartu hijau tua "Kehadiran hari ini" + cincin persentase |
| Fokus HP pegawai | Kartu absen hari ini + tombol scan (tata letak dari Variasi A) |
| Ciri khas | Sidebar hijau tua mengambang, gelombang bukit di kartu gelap, aksen limau |
| Login | Layar dibagi dua: ilustrasi suasana kantor (unDraw, diwarnai ulang) + kartu form |

## 2. Token warna (`app/globals.css`, nilai R G B)
| Token | Hex | Pemakaian |
|---|---|---|
| `canvas` | #F2F3EE | Latar halaman |
| `surface` / `surface-2` / `sunken` | #FFFFFF / #F6F7F3 / #F2F4EF | Kartu / isi kartu & hover / input & kotak kosong |
| `ink`, `ink-2`, `ink-3`, `ink-4` | #15231C, #36463D, #5B6B62, #76837B | Teks utama → placeholder |
| `line`, `line-strong` | #E4EADF, #76837B | Pembatas, garis input (≥3:1) |
| `brand` (+`strong`, `2`) | #0E3B2E (+#0A2C22, #164B3B) | Sidebar, tombol utama, kartu sorotan gelap, gelombang |
| `brand-soft` | #EAF3E4 | Latar hijau pucat (panel login, badge) |
| `on-brand`, `on-brand-2` | #FFFFFF, #A9BEB2 | Teks di atas hijau tua |
| `lime` | #CDEB6B | Aksen: menu aktif, kartu cuti, jam masuk, tombol scan |
| `hijau` | #1F7A4D | Grafik, link sekunder, tombol setujui |
| `amber` / `on-amber` | #F2B544 / #3A2A00 | Jumlah cuti menunggu, chip terlambat |
| `ok`, `warn`, `bad` (+`-soft`) | #1F6B3A, #8A5300, #A3352A | Badge status Hadir/Disetujui, Terlambat/Menunggu, Alpa/Ditolak |

Semua pasangan teks lolos WCAG AA (≥4,5:1); limau di atas hijau tua 9,3:1.

## 3. Tipografi
- **Outfit** (judul, angka besar, tombol utama) + **Plus Jakarta Sans** (isi) + **JetBrains Mono** (NIP). Semua dipasang sendiri (paket `@fontsource`).
- Skala: 11 · 12 · 14 (isi) · 16 · 18 · 21 · 26 · 34 (judul halaman) · 56–72 (angka fokus).
- Angka yang berubah memakai `tabular-nums`. Input 16px di HP.

## 4. Bentuk & ruang
- Sudut: input 16px, kartu kecil 24px, kartu besar 28px; tombol, chip, segmen berbentuk **pil**.
- Kartu putih tanpa garis, bayangan sangat tipis; kartu sorotan memakai warna solid (hijau tua / limau).
- Sidebar 264px, mengambang dengan jarak 16px dari tepi.

## 5. Komponen & keadaan (dipertahankan dari audit aksesibilitas)
- Dialog `<dialog>` bawaan (fokus terkunci, Esc), area sentuh ≥40px, cincin fokus terlihat.
- Setiap tampilan data punya keadaan memuat, kosong, galat (+ "Coba lagi").
- Data pegawai: kartu (default) ↔ tabel, panel riwayat di samping (layar lebar).
- Pegawai di HP: menu bawah dengan tombol scan bulat limau di tengah.

## 6. Gerak
- Hanya warna, `transform`, `opacity`; tekan tombol skala 0.97; dialog & toast 200ms `cubic-bezier(0.23,1,0.32,1)`.
- Garis pindai bergerak saat kamera aktif. `prefers-reduced-motion` dihormati.

## 7. Aset
- `public/ilustrasi/kantor-kolaborasi.svg`: ilustrasi unDraw (Katerina Limpitsouni), warna disesuaikan. Lisensi unDraw: bebas dipakai dan diubah tanpa atribusi.
