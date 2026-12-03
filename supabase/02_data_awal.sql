-- =====================================================================
--  SIMPEG Flobamora - File 2/2 : Data awal
--  7 unit kerja, 11 jabatan, 50 pegawai fiktif, absensi Okt-Des 2026,
--  contoh pengajuan cuti, dan penggajian Oktober & November 2026.
--  Jalankan SETELAH 01_skema.sql. Semua data bersifat fiktif.
-- =====================================================================

insert into public.unit_kerja (kode, nama, keterangan) values
  ('DIR', 'Direksi', 'Pimpinan perusahaan'),
  ('SDM', 'Sumber Daya Manusia', 'Rekrutmen, administrasi dan pengembangan pegawai'),
  ('KEU', 'Keuangan', 'Akuntansi, anggaran dan penggajian'),
  ('TI', 'Teknologi Informasi', 'Pengelolaan sistem, jaringan dan aplikasi'),
  ('OPS', 'Operasional', 'Pelaksanaan layanan dan logistik'),
  ('PMS', 'Pemasaran', 'Penjualan dan hubungan pelanggan'),
  ('UMM', 'Umum', 'Keamanan, kebersihan dan sarana prasarana')
on conflict (kode) do nothing;

insert into public.jabatan (nama, gaji_pokok, tunjangan) values
  ('Direktur Utama', 18000000, 6000000),
  ('Manajer', 11000000, 3500000),
  ('Supervisor', 7500000, 2000000),
  ('Staf Senior', 5800000, 1200000),
  ('Staf', 4500000, 900000),
  ('Programmer', 6000000, 1300000),
  ('Akuntan', 5500000, 1100000),
  ('Teknisi', 4300000, 800000),
  ('Sales Executive', 4200000, 1000000),
  ('Satpam', 3300000, 500000),
  ('Pramubakti', 3000000, 400000)
on conflict (nama) do nothing;

insert into public.pegawai (nip, nama, jenis_kelamin, tempat_lahir, tanggal_lahir, alamat, no_hp, email, jabatan_id, unit_kerja_id, tanggal_masuk, status_kepegawaian) values
  ('FKM2012001', 'Yohanes Ndun', 'L', 'Kupang', '1976-09-21', 'Jl. Cak Doko No. 57, Kel. Penfui, Kota Kupang', '081239986987', 'yohanes.ndun@flobamora.test', (select id from public.jabatan where nama='Direktur Utama'), (select id from public.unit_kerja where kode='DIR'), '2012-02-02', 'Tetap'),
  ('FKM2018001', 'Maria Goreti Seran', 'P', 'Sabu', '1995-08-01', 'Jl. Moh. Hatta No. 82, Kel. Kayu Putih, Kota Kupang', '088175364556', 'maria.seran@flobamora.test', (select id from public.jabatan where nama='Staf Senior'), (select id from public.unit_kerja where kode='DIR'), '2018-02-02', 'Tetap'),
  ('FKM2013001', 'Fransiskus Nope', 'L', 'Surabaya', '1981-05-15', 'Jl. Piet A. Tallo No. 115, Kel. Bakunase, Kota Kupang', '081394055761', 'fransiskus.nope@flobamora.test', (select id from public.jabatan where nama='Manajer'), (select id from public.unit_kerja where kode='SDM'), '2013-09-15', 'Tetap'),
  ('FKM2015001', 'Agnes Dethan', 'P', 'Atambua', '1986-07-17', 'Jl. Frans Seda No. 105, Kel. Oebobo, Kota Kupang', '082169788093', 'agnes.dethan@flobamora.test', (select id from public.jabatan where nama='Supervisor'), (select id from public.unit_kerja where kode='SDM'), '2015-07-15', 'Tetap'),
  ('FKM2023001', 'Petrus Manafe', 'L', 'Labuan Bajo', '1994-04-28', 'Jl. Moh. Hatta No. 90, Kel. Fatululi, Kota Kupang', '081277848648', 'petrus.manafe@flobamora.test', (select id from public.jabatan where nama='Staf'), (select id from public.unit_kerja where kode='SDM'), '2023-08-01', 'Kontrak'),
  ('FKM2023002', 'Ruth Bessie', 'P', 'Lewoleba', '1997-01-02', 'Jl. Herman Yohanes No. 66, Kel. Fatululi, Kota Kupang', '081397875347', 'ruth.bessie@flobamora.test', (select id from public.jabatan where nama='Staf'), (select id from public.unit_kerja where kode='SDM'), '2023-04-02', 'Kontrak'),
  ('FKM2025001', 'Daniel Tefa', 'L', 'Larantuka', '1999-06-15', 'Jl. Soeharto No. 116, Kel. Fatululi, Kota Kupang', '081278472671', 'daniel.tefa@flobamora.test', (select id from public.jabatan where nama='Staf'), (select id from public.unit_kerja where kode='SDM'), '2025-11-01', 'Kontrak'),
  ('FKM2018002', 'Yuliana Lodo', 'P', 'Soe', '1990-03-15', 'Jl. W.J. Lalamentik No. 16, Kel. Bakunase, Kota Kupang', '081210798193', 'yuliana.lodo@flobamora.test', (select id from public.jabatan where nama='Staf'), (select id from public.unit_kerja where kode='SDM'), '2018-04-15', 'Tetap'),
  ('FKM2025002', 'Stefanus Djami', 'L', 'Rote Ndao', '1998-03-01', 'Jl. Frans Seda No. 77, Kel. Sikumana, Kota Kupang', '082199728379', 'stefanus.djami@flobamora.test', (select id from public.jabatan where nama='Staf'), (select id from public.unit_kerja where kode='SDM'), '2025-05-15', 'Kontrak'),
  ('FKM2013002', 'Elisabeth Pah', 'P', 'Kefamenanu', '1983-03-26', 'Jl. El Tari No. 14, Kel. Naikoten, Kota Kupang', '085348662836', 'elisabeth.pah@flobamora.test', (select id from public.jabatan where nama='Manajer'), (select id from public.unit_kerja where kode='KEU'), '2013-07-15', 'Tetap'),
  ('FKM2017001', 'Arnoldus Kase', 'L', 'Ende', '1990-01-01', 'Jl. Cak Doko No. 80, Kel. Liliba, Kota Kupang', '085375475177', 'arnoldus.kase@flobamora.test', (select id from public.jabatan where nama='Akuntan'), (select id from public.unit_kerja where kode='KEU'), '2017-06-15', 'Tetap'),
  ('FKM2025003', 'Theresia Bunga', 'P', 'Surabaya', '1998-08-20', 'Jl. El Tari No. 58, Kel. Penfui, Kota Kupang', '081318603208', 'theresia.bunga@flobamora.test', (select id from public.jabatan where nama='Akuntan'), (select id from public.unit_kerja where kode='KEU'), '2025-04-02', 'Kontrak'),
  ('FKM2017002', 'Markus Ratu', 'L', 'Maumere', '1987-04-26', 'Jl. Timor Raya No. 50, Kel. Oesapa, Kota Kupang', '085322264686', 'markus.ratu@flobamora.test', (select id from public.jabatan where nama='Akuntan'), (select id from public.unit_kerja where kode='KEU'), '2017-03-15', 'Tetap'),
  ('FKM2022001', 'Veronika Liu', 'P', 'Waingapu', '1993-08-25', 'Jl. Moh. Hatta No. 102, Kel. Sikumana, Kota Kupang', '085247258771', 'veronika.liu@flobamora.test', (select id from public.jabatan where nama='Akuntan'), (select id from public.unit_kerja where kode='KEU'), '2022-03-02', 'Tetap'),
  ('FKM2018003', 'Ahmad Fauzi', 'L', 'Bajawa', '1996-02-15', 'Jl. Moh. Hatta No. 88, Kel. Bakunase, Kota Kupang', '088156820525', 'ahmad.fauzi@flobamora.test', (select id from public.jabatan where nama='Staf'), (select id from public.unit_kerja where kode='KEU'), '2018-04-01', 'Tetap'),
  ('FKM2018004', 'Siti Rahmawati', 'P', 'Maumere', '1992-09-25', 'Jl. Soeharto No. 13, Kel. Naikoten, Kota Kupang', '085339494821', 'siti.rahmawati@flobamora.test', (select id from public.jabatan where nama='Staf'), (select id from public.unit_kerja where kode='KEU'), '2018-10-15', 'Tetap'),
  ('FKM2013003', 'Rudi Setiawan', 'L', 'Kefamenanu', '1980-12-26', 'Jl. Frans Seda No. 34, Kel. Oesapa, Kota Kupang', '081318549145', 'rudi.setiawan@flobamora.test', (select id from public.jabatan where nama='Manajer'), (select id from public.unit_kerja where kode='TI'), '2013-11-01', 'Tetap'),
  ('FKM2017003', 'Dewi Anggraini', 'P', 'Soe', '1989-01-02', 'Jl. Adisucipto No. 100, Kel. Fatululi, Kota Kupang', '081230411895', 'dewi.anggraini@flobamora.test', (select id from public.jabatan where nama='Programmer'), (select id from public.unit_kerja where kode='TI'), '2017-07-02', 'Tetap'),
  ('FKM2023003', 'Aloysius Mau', 'L', 'Rote Ndao', '1998-10-15', 'Jl. Piet A. Tallo No. 113, Kel. Oebobo, Kota Kupang', '085215846450', 'aloysius.mau@flobamora.test', (select id from public.jabatan where nama='Programmer'), (select id from public.unit_kerja where kode='TI'), '2023-06-15', 'Kontrak'),
  ('FKM2022002', 'Benediktus Nahak', 'L', 'Atambua', '1999-05-25', 'Jl. Timor Raya No. 21, Kel. Bakunase, Kota Kupang', '085259085380', 'benediktus.nahak@flobamora.test', (select id from public.jabatan where nama='Programmer'), (select id from public.unit_kerja where kode='TI'), '2022-05-15', 'Tetap'),
  ('FKM2018005', 'Imelda Fanggidae', 'P', 'Ruteng', '1988-06-20', 'Jl. Piet A. Tallo No. 31, Kel. Naikoten, Kota Kupang', '088140692566', 'imelda.fanggidae@flobamora.test', (select id from public.jabatan where nama='Programmer'), (select id from public.unit_kerja where kode='TI'), '2018-01-01', 'Tetap'),
  ('FKM2019001', 'Kornelis Sabu', 'L', 'Waingapu', '1997-11-23', 'Jl. Moh. Hatta No. 62, Kel. Naikoten, Kota Kupang', '085386423004', 'kornelis.sabu@flobamora.test', (select id from public.jabatan where nama='Programmer'), (select id from public.unit_kerja where kode='TI'), '2019-03-15', 'Tetap'),
  ('FKM2022003', 'Lusia Nenobais', 'P', 'Ende', '1999-03-18', 'Jl. Herman Yohanes No. 8, Kel. Penfui, Kota Kupang', '081284585003', 'lusia.nenobais@flobamora.test', (select id from public.jabatan where nama='Teknisi'), (select id from public.unit_kerja where kode='TI'), '2022-03-15', 'Tetap'),
  ('FKM2023004', 'Matheus Tallo', 'L', 'Maumere', '1998-09-27', 'Jl. Cak Doko No. 40, Kel. Penfui, Kota Kupang', '082153557787', 'matheus.tallo@flobamora.test', (select id from public.jabatan where nama='Teknisi'), (select id from public.unit_kerja where kode='TI'), '2023-12-02', 'Kontrak'),
  ('FKM2023005', 'Novita Haning', 'P', 'Kupang', '2001-06-27', 'Jl. Frans Seda No. 92, Kel. Kayu Putih, Kota Kupang', '085360214584', 'novita.haning@flobamora.test', (select id from public.jabatan where nama='Teknisi'), (select id from public.unit_kerja where kode='TI'), '2023-03-02', 'Kontrak'),
  ('FKM2026001', 'Oktovianus Bria', 'L', 'Waingapu', '2005-10-02', 'Jl. Piet A. Tallo No. 43, Kel. Sikumana, Kota Kupang', '085268828112', 'oktovianus.bria@flobamora.test', (select id from public.jabatan where nama='Staf'), (select id from public.unit_kerja where kode='TI'), '2026-08-03', 'Magang'),
  ('FKM2015002', 'Priska Mesah', 'P', 'Surabaya', '1978-11-26', 'Jl. W.J. Lalamentik No. 96, Kel. Oebobo, Kota Kupang', '081324484526', 'priska.mesah@flobamora.test', (select id from public.jabatan where nama='Manajer'), (select id from public.unit_kerja where kode='OPS'), '2015-01-15', 'Tetap'),
  ('FKM2018006', 'Rikardus Wolo', 'L', 'Kefamenanu', '1994-12-17', 'Jl. El Tari No. 108, Kel. Kelapa Lima, Kota Kupang', '081225822018', 'rikardus.wolo@flobamora.test', (select id from public.jabatan where nama='Supervisor'), (select id from public.unit_kerja where kode='OPS'), '2018-06-15', 'Tetap'),
  ('FKM2017004', 'Sesilia Taneo', 'P', 'Atambua', '1987-03-20', 'Jl. Soeharto No. 79, Kel. Oesapa, Kota Kupang', '085332157116', 'sesilia.taneo@flobamora.test', (select id from public.jabatan where nama='Supervisor'), (select id from public.unit_kerja where kode='OPS'), '2017-05-01', 'Tetap'),
  ('FKM2022004', 'Thomas Leo', 'L', 'Maumere', '1999-09-17', 'Jl. Soeharto No. 34, Kel. Penfui, Kota Kupang', '081357951117', 'thomas.leo@flobamora.test', (select id from public.jabatan where nama='Staf'), (select id from public.unit_kerja where kode='OPS'), '2022-08-02', 'Tetap'),
  ('FKM2022005', 'Ursula Amalo', 'P', 'Labuan Bajo', '1992-06-11', 'Jl. Adisucipto No. 53, Kel. Bakunase, Kota Kupang', '088176523735', 'ursula.amalo@flobamora.test', (select id from public.jabatan where nama='Staf'), (select id from public.unit_kerja where kode='OPS'), '2022-07-15', 'Tetap'),
  ('FKM2020001', 'Vinsensius Rato', 'L', 'Atambua', '1996-07-09', 'Jl. W.J. Lalamentik No. 43, Kel. Liliba, Kota Kupang', '082115474284', 'vinsensius.rato@flobamora.test', (select id from public.jabatan where nama='Staf'), (select id from public.unit_kerja where kode='OPS'), '2020-03-02', 'Tetap'),
  ('FKM2021001', 'Wilhelmina Tadu', 'P', 'Larantuka', '1992-11-13', 'Jl. Moh. Hatta No. 27, Kel. Naikoten, Kota Kupang', '085208565178', 'wilhelmina.tadu@flobamora.test', (select id from public.jabatan where nama='Staf'), (select id from public.unit_kerja where kode='OPS'), '2021-05-15', 'Tetap'),
  ('FKM2022006', 'Yosef Kolo', 'L', 'Ruteng', '1998-01-09', 'Jl. Adisucipto No. 2, Kel. Oebobo, Kota Kupang', '085342599677', 'yosef.kolo@flobamora.test', (select id from public.jabatan where nama='Staf'), (select id from public.unit_kerja where kode='OPS'), '2022-01-02', 'Tetap'),
  ('FKM2013004', 'Zakarias Lay', 'L', 'Atambua', '1980-01-25', 'Jl. Moh. Hatta No. 99, Kel. Oebobo, Kota Kupang', '081378495183', 'zakarias.lay@flobamora.test', (select id from public.jabatan where nama='Manajer'), (select id from public.unit_kerja where kode='PMS'), '2013-11-02', 'Tetap'),
  ('FKM2019002', 'Antonius Bani', 'L', 'Waingapu', '1990-04-20', 'Jl. Frans Seda No. 14, Kel. Oebobo, Kota Kupang', '088124196898', 'antonius.bani@flobamora.test', (select id from public.jabatan where nama='Staf Senior'), (select id from public.unit_kerja where kode='PMS'), '2019-06-01', 'Tetap'),
  ('FKM2023006', 'Bernadeta Riwu', 'P', 'Waingapu', '1993-12-17', 'Jl. Herman Yohanes No. 114, Kel. Kelapa Lima, Kota Kupang', '081375555974', 'bernadeta.riwu@flobamora.test', (select id from public.jabatan where nama='Sales Executive'), (select id from public.unit_kerja where kode='PMS'), '2023-01-01', 'Kontrak'),
  ('FKM2017005', 'Kristoforus Laka', 'L', 'Lewoleba', '1993-01-16', 'Jl. W.J. Lalamentik No. 75, Kel. Oebobo, Kota Kupang', '082147354864', 'kristoforus.laka@flobamora.test', (select id from public.jabatan where nama='Sales Executive'), (select id from public.unit_kerja where kode='PMS'), '2017-11-02', 'Tetap'),
  ('FKM2018007', 'Dominika Ully', 'P', 'Larantuka', '1988-11-18', 'Jl. Adisucipto No. 85, Kel. Kelapa Lima, Kota Kupang', '082179188957', 'dominika.ully@flobamora.test', (select id from public.jabatan where nama='Sales Executive'), (select id from public.unit_kerja where kode='PMS'), '2018-12-15', 'Tetap'),
  ('FKM2019003', 'Emanuel Toh', 'L', 'Ende', '1995-05-28', 'Jl. W.J. Lalamentik No. 55, Kel. Sikumana, Kota Kupang', '085386193073', 'emanuel.toh@flobamora.test', (select id from public.jabatan where nama='Sales Executive'), (select id from public.unit_kerja where kode='PMS'), '2019-02-15', 'Tetap'),
  ('FKM2025004', 'Felisitas Rihi', 'P', 'Ende', '1996-03-18', 'Jl. Cak Doko No. 71, Kel. Liliba, Kota Kupang', '088155689832', 'felisitas.rihi@flobamora.test', (select id from public.jabatan where nama='Sales Executive'), (select id from public.unit_kerja where kode='PMS'), '2025-04-02', 'Kontrak'),
  ('FKM2019004', 'Gregorius Ati', 'L', 'Soe', '1997-11-28', 'Jl. Herman Yohanes No. 22, Kel. Liliba, Kota Kupang', '081244224852', 'gregorius.ati@flobamora.test', (select id from public.jabatan where nama='Sales Executive'), (select id from public.unit_kerja where kode='PMS'), '2019-11-15', 'Tetap'),
  ('FKM2016001', 'Hendrikus Saek', 'L', 'Ende', '1988-11-20', 'Jl. Herman Yohanes No. 88, Kel. Naikoten, Kota Kupang', '085280438581', 'hendrikus.saek@flobamora.test', (select id from public.jabatan where nama='Supervisor'), (select id from public.unit_kerja where kode='UMM'), '2016-11-01', 'Tetap'),
  ('FKM2022007', 'Irene Bolla', 'P', 'Lewoleba', '1992-01-16', 'Jl. Moh. Hatta No. 25, Kel. Kayu Putih, Kota Kupang', '081201594502', 'irene.bolla@flobamora.test', (select id from public.jabatan where nama='Satpam'), (select id from public.unit_kerja where kode='UMM'), '2022-03-15', 'Tetap'),
  ('FKM2023007', 'Julius Kapitan', 'L', 'Surabaya', '1998-04-22', 'Jl. W.J. Lalamentik No. 40, Kel. Fatululi, Kota Kupang', '085235286675', 'julius.kapitan@flobamora.test', (select id from public.jabatan where nama='Satpam'), (select id from public.unit_kerja where kode='UMM'), '2023-04-01', 'Kontrak'),
  ('FKM2018008', 'Katarina Ndolu', 'P', 'Ende', '1993-02-25', 'Jl. Piet A. Tallo No. 4, Kel. Sikumana, Kota Kupang', '081259212363', 'katarina.ndolu@flobamora.test', (select id from public.jabatan where nama='Satpam'), (select id from public.unit_kerja where kode='UMM'), '2018-04-15', 'Tetap'),
  ('FKM2021002', 'Leonardus Huki', 'L', 'Makassar', '1994-07-01', 'Jl. Moh. Hatta No. 29, Kel. Kelapa Lima, Kota Kupang', '085287457212', 'leonardus.huki@flobamora.test', (select id from public.jabatan where nama='Pramubakti'), (select id from public.unit_kerja where kode='UMM'), '2021-05-15', 'Tetap'),
  ('FKM2023008', 'Magdalena Kana', 'P', 'Rote Ndao', '2001-12-22', 'Jl. Moh. Hatta No. 13, Kel. Oesapa, Kota Kupang', '085354177588', 'magdalena.kana@flobamora.test', (select id from public.jabatan where nama='Pramubakti'), (select id from public.unit_kerja where kode='UMM'), '2023-10-15', 'Kontrak'),
  ('FKM2017006', 'Nikolaus Faot', 'L', 'Ende', '1995-02-17', 'Jl. El Tari No. 20, Kel. Kelapa Lima, Kota Kupang', '085291697978', 'nikolaus.faot@flobamora.test', (select id from public.jabatan where nama='Pramubakti'), (select id from public.unit_kerja where kode='UMM'), '2017-02-15', 'Tetap'),
  ('FKM2017007', 'Oktaviana Benu', 'P', 'Sabu', '1994-03-18', 'Jl. Soeharto No. 61, Kel. Penfui, Kota Kupang', '082100198152', 'oktaviana.benu@flobamora.test', (select id from public.jabatan where nama='Staf'), (select id from public.unit_kerja where kode='UMM'), '2017-02-02', 'Tetap')
on conflict (nip) do nothing;

-- ---------------------------------------------------------------------
-- Absensi hari kerja (Senin-Jumat) 1 Oktober - 2 Desember 2026
-- Distribusi acak: ~85% Hadir, 7% Terlambat, 3% Izin, 2% Sakit, 3% Alpa
-- ---------------------------------------------------------------------
select setseed(0.2026);
insert into public.absensi (pegawai_id, tanggal, jam_masuk, jam_pulang, status, metode, keterangan)
select pegawai_id, tanggal,
  case status when 'Hadir'     then time '07:25' + make_interval(mins => (r2 * 35)::int)
              when 'Terlambat' then time '08:01' + make_interval(mins => (r2 * 50)::int) end,
  case when status in ('Hadir','Terlambat') then time '16:00' + make_interval(mins => (r3 * 75)::int) end,
  status,
  case when status in ('Hadir','Terlambat') then 'QR' else 'Manual' end,
  case status when 'Izin' then 'Keperluan keluarga' when 'Sakit' then 'Surat keterangan dokter'
              when 'Alpa' then 'Tanpa keterangan' end
from (
  select pegawai_id, tanggal, r2, r3,
    case when r < 0.85 then 'Hadir' when r < 0.92 then 'Terlambat' when r < 0.95 then 'Izin'
         when r < 0.97 then 'Sakit' else 'Alpa' end as status
  from (
    select p.id as pegawai_id, d::date as tanggal, random() as r, random() as r2, random() as r3
    from public.pegawai p
    cross join generate_series(date '2026-10-01', date '2026-12-02', interval '1 day') d
    where extract(isodow from d) < 6 and d::date >= p.tanggal_masuk
  ) acak
) hasil
on conflict (pegawai_id, tanggal) do nothing;

-- ---------------------------------------------------------------------
-- Contoh pengajuan cuti
-- ---------------------------------------------------------------------
insert into public.cuti (pegawai_id, jenis_cuti, tanggal_mulai, tanggal_selesai, alasan, status, catatan_admin, diajukan_pada, diproses_pada) values
  ((select id from public.pegawai where nip='FKM2018002'), 'Tahunan', '2026-11-09', '2026-11-11', 'Mengurus keperluan keluarga di Soe', 'Disetujui', 'Disetujui, serahkan pekerjaan ke rekan satu unit', timestamptz '2026-11-09 08:00+08' - interval '10 days', timestamptz '2026-11-09 09:00+08' - interval '7 days'),
  ((select id from public.pegawai where nip='FKM2018005'), 'Sakit', '2026-11-17', '2026-11-18', 'Demam berdarah, rawat jalan', 'Disetujui', 'Semoga lekas sembuh', timestamptz '2026-11-17 08:00+08' - interval '10 days', timestamptz '2026-11-17 09:00+08' - interval '7 days'),
  ((select id from public.pegawai where nip='FKM2021001'), 'Alasan Penting', '2026-10-20', '2026-10-21', 'Upacara adat keluarga di Rote', 'Disetujui', null, timestamptz '2026-10-20 08:00+08' - interval '10 days', timestamptz '2026-10-20 09:00+08' - interval '7 days'),
  ((select id from public.pegawai where nip='FKM2018008'), 'Melahirkan', '2026-10-05', '2026-12-31', 'Cuti melahirkan anak kedua', 'Disetujui', 'Disetujui sesuai ketentuan 3 bulan', timestamptz '2026-10-05 08:00+08' - interval '10 days', timestamptz '2026-10-05 09:00+08' - interval '7 days'),
  ((select id from public.pegawai where nip='FKM2025003'), 'Tahunan', '2026-11-24', '2026-11-26', 'Liburan keluarga', 'Ditolak', 'Bertepatan dengan audit akhir tahun, mohon ajukan di tanggal lain', timestamptz '2026-11-24 08:00+08' - interval '10 days', timestamptz '2026-11-24 09:00+08' - interval '7 days'),
  ((select id from public.pegawai where nip='FKM2023001'), 'Tahunan', '2026-12-21', '2026-12-24', 'Natal bersama keluarga di Kefamenanu', 'Menunggu', null, timestamptz '2026-12-21 08:00+08' - interval '10 days', null),
  ((select id from public.pegawai where nip='FKM2015002'), 'Alasan Penting', '2026-12-10', '2026-12-11', 'Pernikahan saudara kandung', 'Menunggu', null, timestamptz '2026-12-10 08:00+08' - interval '10 days', null),
  ((select id from public.pegawai where nip='FKM2019003'), 'Tahunan', '2026-12-28', '2026-12-31', 'Libur akhir tahun', 'Menunggu', null, timestamptz '2026-12-28 08:00+08' - interval '10 days', null);

-- cuti yang disetujui dicatat di absensi
insert into public.absensi (pegawai_id, tanggal, status, metode, keterangan)
select c.pegawai_id, d::date, 'Cuti', 'Manual', 'Cuti ' || c.jenis_cuti
from public.cuti c
cross join generate_series(c.tanggal_mulai, c.tanggal_selesai, interval '1 day') d
where c.status = 'Disetujui' and extract(isodow from d) < 6
on conflict (pegawai_id, tanggal) do update
  set status = 'Cuti', jam_masuk = null, jam_pulang = null, metode = 'Manual', keterangan = excluded.keterangan;

-- ---------------------------------------------------------------------
-- Penggajian Oktober & November 2026
-- ---------------------------------------------------------------------
select public._hitung_gaji(10, 2026);
select public._hitung_gaji(11, 2026);

-- Cek hasil
select (select count(*) from public.pegawai)   as jumlah_pegawai,
       (select count(*) from public.absensi)   as jumlah_absensi,
       (select count(*) from public.cuti)      as jumlah_cuti,
       (select count(*) from public.penggajian) as jumlah_slip_gaji;
