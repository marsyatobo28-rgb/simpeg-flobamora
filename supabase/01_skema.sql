-- =====================================================================
--  SIMPEG Flobamora - Sistem Informasi Kepegawaian
--  PT Flobamora Karya Mandiri
--  File 1/2 : Skema database, fungsi, trigger, dan Row Level Security
--  Jalankan di Supabase > SQL Editor (sekali saja, sebelum 02_data_awal.sql)
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. TABEL
-- ---------------------------------------------------------------------
create table if not exists public.unit_kerja (
  id          serial primary key,
  kode        varchar(10)  not null unique,
  nama        varchar(100) not null,
  keterangan  text
);

create table if not exists public.jabatan (
  id          serial primary key,
  nama        varchar(100) not null unique,
  gaji_pokok  numeric(12,0) not null default 0 check (gaji_pokok >= 0),
  tunjangan   numeric(12,0) not null default 0 check (tunjangan >= 0)
);

create table if not exists public.pegawai (
  id                  serial primary key,
  nip                 varchar(20)  not null unique,
  nama                varchar(100) not null,
  jenis_kelamin       char(1) not null check (jenis_kelamin in ('L','P')),
  tempat_lahir        varchar(50),
  tanggal_lahir       date,
  alamat              text,
  no_hp               varchar(20),
  email               varchar(100) not null unique,
  jabatan_id          int references public.jabatan(id) on delete set null,
  unit_kerja_id       int references public.unit_kerja(id) on delete set null,
  tanggal_masuk       date not null default current_date,
  status_kepegawaian  varchar(10) not null default 'Tetap'
                      check (status_kepegawaian in ('Tetap','Kontrak','Magang')),
  aktif               boolean not null default true,
  dibuat_pada         timestamptz not null default now()
);

-- Akun login (terhubung ke auth.users milik Supabase Auth)
create table if not exists public.pengguna (
  id          uuid primary key references auth.users(id) on delete cascade,
  peran       varchar(10) not null default 'pegawai' check (peran in ('admin','pegawai')),
  pegawai_id  int unique references public.pegawai(id) on delete cascade
);

create table if not exists public.absensi (
  id          bigserial primary key,
  pegawai_id  int  not null references public.pegawai(id) on delete cascade,
  tanggal     date not null,
  jam_masuk   time,
  jam_pulang  time,
  status      varchar(10) not null default 'Hadir'
              check (status in ('Hadir','Terlambat','Izin','Sakit','Cuti','Alpa')),
  metode      varchar(10) not null default 'QR' check (metode in ('QR','Manual')),
  keterangan  text,
  unique (pegawai_id, tanggal)
);

-- Kode QR absensi yang berganti otomatis (berlaku 60 detik)
create table if not exists public.qr_token (
  id              bigserial primary key,
  token           text not null unique,
  dibuat_pada     timestamptz not null default now(),
  berlaku_sampai  timestamptz not null
);

create table if not exists public.cuti (
  id               bigserial primary key,
  pegawai_id       int  not null references public.pegawai(id) on delete cascade,
  jenis_cuti       varchar(20) not null check (jenis_cuti in ('Tahunan','Sakit','Melahirkan','Alasan Penting')),
  tanggal_mulai    date not null,
  tanggal_selesai  date not null,
  lama_hari        int generated always as (tanggal_selesai - tanggal_mulai + 1) stored,
  alasan           text not null,
  status           varchar(10) not null default 'Menunggu'
                   check (status in ('Menunggu','Disetujui','Ditolak')),
  catatan_admin    text,
  diajukan_pada    timestamptz not null default now(),
  diproses_pada    timestamptz,
  check (tanggal_selesai >= tanggal_mulai)
);

create table if not exists public.penggajian (
  id                bigserial primary key,
  pegawai_id        int not null references public.pegawai(id) on delete cascade,
  bulan             int not null check (bulan between 1 and 12),
  tahun             int not null,
  gaji_pokok        numeric(12,0) not null default 0,
  tunjangan         numeric(12,0) not null default 0,
  jumlah_hadir      int not null default 0,
  jumlah_terlambat  int not null default 0,
  jumlah_alpa       int not null default 0,
  potongan          numeric(12,0) not null default 0,
  total_gaji        numeric(12,0) not null default 0,
  dibuat_pada       timestamptz not null default now(),
  unique (pegawai_id, bulan, tahun)
);

create index if not exists idx_absensi_tanggal  on public.absensi (tanggal);
create index if not exists idx_cuti_status      on public.cuti (status);
create index if not exists idx_gaji_periode     on public.penggajian (tahun, bulan);

-- ---------------------------------------------------------------------
-- 2. FUNGSI BANTU (peran pengguna yang sedang login)
-- ---------------------------------------------------------------------
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.pengguna where id = auth.uid() and peran = 'admin');
$$;

create or replace function public.pegawai_saya()
returns int language sql stable security definer set search_path = public as $$
  select pegawai_id from public.pengguna where id = auth.uid();
$$;

-- ---------------------------------------------------------------------
-- 3. ABSENSI QR
--    Admin menampilkan QR (token acak, berganti tiap 30 detik, berlaku 60 detik).
--    Pegawai login di HP, scan QR -> fungsi absen_qr mencatat jam masuk/pulang.
--    Zona waktu: WITA (Asia/Makassar). Batas jam masuk: 08:00.
-- ---------------------------------------------------------------------
create or replace function public.buat_qr_token(p_detik int default 60)
returns text language plpgsql security definer set search_path = public as $$
declare
  v_token text;
begin
  if not public.is_admin() then
    raise exception 'Hanya admin yang dapat menampilkan kode QR absensi';
  end if;
  delete from public.qr_token where berlaku_sampai < now() - interval '1 hour';
  v_token := replace(gen_random_uuid()::text, '-', '');
  insert into public.qr_token (token, berlaku_sampai)
  values (v_token, now() + make_interval(secs => p_detik));
  return v_token;
end $$;

create or replace function public.absen_qr(p_token text)
returns json language plpgsql security definer set search_path = public as $$
declare
  v_pegawai  int;
  v_waktu    timestamp := now() at time zone 'Asia/Makassar';
  v_tanggal  date      := v_waktu::date;
  v_jam      time      := date_trunc('second', v_waktu)::time;
  v_abs      public.absensi%rowtype;
  v_status   text;
begin
  v_pegawai := public.pegawai_saya();
  if v_pegawai is null then
    raise exception 'Akun ini tidak terhubung dengan data pegawai';
  end if;

  if not exists (select 1 from public.qr_token
                 where token = p_token and berlaku_sampai >= now()) then
    raise exception 'Kode QR tidak valid atau sudah kedaluwarsa. Silakan scan ulang.';
  end if;

  select * into v_abs from public.absensi
  where pegawai_id = v_pegawai and tanggal = v_tanggal;

  if not found then
    v_status := case when v_jam > time '08:00:00' then 'Terlambat' else 'Hadir' end;
    insert into public.absensi (pegawai_id, tanggal, jam_masuk, status, metode)
    values (v_pegawai, v_tanggal, v_jam, v_status, 'QR');
    return json_build_object('jenis', 'masuk', 'jam', v_jam, 'status', v_status);
  end if;

  if v_abs.jam_masuk is null then
    raise exception 'Hari ini Anda sudah tercatat %', v_abs.status;
  end if;

  if v_abs.jam_pulang is not null then
    raise exception 'Anda sudah absen masuk dan pulang hari ini';
  end if;

  if v_jam < v_abs.jam_masuk + interval '1 minute' then
    raise exception 'Absen pulang baru bisa dilakukan minimal 1 menit setelah absen masuk';
  end if;

  update public.absensi set jam_pulang = v_jam where id = v_abs.id;
  return json_build_object('jenis', 'pulang', 'jam', v_jam, 'status', v_abs.status);
end $$;

-- ---------------------------------------------------------------------
-- 4. PROSES CUTI (admin menyetujui / menolak)
--    Jika disetujui, hari kerja (Senin-Jumat) dalam rentang cuti
--    otomatis dicatat di absensi dengan status 'Cuti'.
-- ---------------------------------------------------------------------
create or replace function public.proses_cuti(p_id bigint, p_status text, p_catatan text default null)
returns void language plpgsql security definer set search_path = public as $$
declare
  v_cuti public.cuti%rowtype;
begin
  if not public.is_admin() then
    raise exception 'Hanya admin yang dapat memproses cuti';
  end if;
  if p_status not in ('Disetujui','Ditolak') then
    raise exception 'Status tidak valid';
  end if;

  select * into v_cuti from public.cuti where id = p_id;
  if not found then raise exception 'Pengajuan cuti tidak ditemukan'; end if;
  if v_cuti.status <> 'Menunggu' then raise exception 'Pengajuan ini sudah diproses'; end if;

  update public.cuti
     set status = p_status, catatan_admin = p_catatan, diproses_pada = now()
   where id = p_id;

  if p_status = 'Disetujui' then
    insert into public.absensi (pegawai_id, tanggal, status, metode, keterangan)
    select v_cuti.pegawai_id, d::date, 'Cuti', 'Manual', 'Cuti ' || v_cuti.jenis_cuti
    from generate_series(v_cuti.tanggal_mulai, v_cuti.tanggal_selesai, interval '1 day') d
    where extract(isodow from d) < 6
    on conflict (pegawai_id, tanggal) do update
      set status = 'Cuti', jam_masuk = null, jam_pulang = null,
          metode = 'Manual', keterangan = excluded.keterangan;
  end if;
end $$;

-- ---------------------------------------------------------------------
-- 5. PENGGAJIAN
--    Total gaji = gaji pokok + tunjangan - potongan
--    Potongan  = (terlambat x Rp25.000) + (alpa x Rp100.000)
-- ---------------------------------------------------------------------
create or replace function public._hitung_gaji(p_bulan int, p_tahun int)
returns int language plpgsql security definer set search_path = public as $$
declare
  v_jumlah int;
begin
  insert into public.penggajian
    (pegawai_id, bulan, tahun, gaji_pokok, tunjangan,
     jumlah_hadir, jumlah_terlambat, jumlah_alpa, potongan, total_gaji, dibuat_pada)
  select p.id, p_bulan, p_tahun,
         coalesce(j.gaji_pokok, 0), coalesce(j.tunjangan, 0),
         coalesce(a.hadir, 0), coalesce(a.terlambat, 0), coalesce(a.alpa, 0),
         coalesce(a.terlambat, 0) * 25000 + coalesce(a.alpa, 0) * 100000,
         greatest(coalesce(j.gaji_pokok, 0) + coalesce(j.tunjangan, 0)
                  - (coalesce(a.terlambat, 0) * 25000 + coalesce(a.alpa, 0) * 100000), 0),
         now()
  from public.pegawai p
  left join public.jabatan j on j.id = p.jabatan_id
  left join (
    select pegawai_id,
           count(*) filter (where status in ('Hadir','Terlambat')) as hadir,
           count(*) filter (where status = 'Terlambat')            as terlambat,
           count(*) filter (where status = 'Alpa')                 as alpa
    from public.absensi
    where extract(month from tanggal) = p_bulan and extract(year from tanggal) = p_tahun
    group by pegawai_id
  ) a on a.pegawai_id = p.id
  where p.aktif
  on conflict (pegawai_id, bulan, tahun) do update set
    gaji_pokok = excluded.gaji_pokok, tunjangan = excluded.tunjangan,
    jumlah_hadir = excluded.jumlah_hadir, jumlah_terlambat = excluded.jumlah_terlambat,
    jumlah_alpa = excluded.jumlah_alpa, potongan = excluded.potongan,
    total_gaji = excluded.total_gaji, dibuat_pada = now();
  get diagnostics v_jumlah = row_count;
  return v_jumlah;
end $$;

create or replace function public.hitung_gaji(p_bulan int, p_tahun int)
returns int language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then
    raise exception 'Hanya admin yang dapat menghitung gaji';
  end if;
  return public._hitung_gaji(p_bulan, p_tahun);
end $$;

-- fungsi internal tidak boleh dipanggil langsung dari aplikasi
revoke execute on function public._hitung_gaji(int, int) from public, anon, authenticated;

-- ---------------------------------------------------------------------
-- 5b. VIEW REKAP (security_invoker = mengikuti RLS pengguna yang login)
-- ---------------------------------------------------------------------
create or replace view public.v_rekap_absensi with (security_invoker = true) as
select pegawai_id,
       extract(year  from tanggal)::int as tahun,
       extract(month from tanggal)::int as bulan,
       count(*) filter (where status = 'Hadir')     as hadir,
       count(*) filter (where status = 'Terlambat') as terlambat,
       count(*) filter (where status = 'Izin')      as izin,
       count(*) filter (where status = 'Sakit')     as sakit,
       count(*) filter (where status = 'Cuti')      as cuti,
       count(*) filter (where status = 'Alpa')      as alpa,
       count(*)                                     as total_hari
from public.absensi
group by pegawai_id, extract(year from tanggal), extract(month from tanggal);

create or replace view public.v_absensi_harian with (security_invoker = true) as
select tanggal,
       count(*) filter (where status = 'Hadir')     as hadir,
       count(*) filter (where status = 'Terlambat') as terlambat,
       count(*) filter (where status in ('Izin','Sakit','Cuti')) as izin_sakit_cuti,
       count(*) filter (where status = 'Alpa')      as alpa
from public.absensi
group by tanggal;

-- ---------------------------------------------------------------------
-- 6. TRIGGER: akun baru otomatis dihubungkan ke data pegawai (berdasarkan email)
-- ---------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.pengguna (id, peran, pegawai_id)
  values (new.id, 'pegawai',
          (select id from public.pegawai where lower(email) = lower(new.email) limit 1))
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------
-- 7. ROW LEVEL SECURITY
--    Admin: akses penuh. Pegawai: hanya melihat data miliknya sendiri.
-- ---------------------------------------------------------------------
alter table public.unit_kerja  enable row level security;
alter table public.jabatan     enable row level security;
alter table public.pegawai     enable row level security;
alter table public.pengguna    enable row level security;
alter table public.absensi     enable row level security;
alter table public.qr_token    enable row level security;
alter table public.cuti        enable row level security;
alter table public.penggajian  enable row level security;

-- unit kerja & jabatan: semua pengguna login boleh membaca, admin mengelola
drop policy if exists "baca unit kerja" on public.unit_kerja;
create policy "baca unit kerja" on public.unit_kerja for select to authenticated using (true);
drop policy if exists "admin kelola unit kerja" on public.unit_kerja;
create policy "admin kelola unit kerja" on public.unit_kerja for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "baca jabatan" on public.jabatan;
create policy "baca jabatan" on public.jabatan for select to authenticated using (true);
drop policy if exists "admin kelola jabatan" on public.jabatan;
create policy "admin kelola jabatan" on public.jabatan for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- pegawai
drop policy if exists "baca pegawai" on public.pegawai;
create policy "baca pegawai" on public.pegawai for select to authenticated
  using (public.is_admin() or id = public.pegawai_saya());
drop policy if exists "admin kelola pegawai" on public.pegawai;
create policy "admin kelola pegawai" on public.pegawai for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- pengguna
drop policy if exists "baca pengguna" on public.pengguna;
create policy "baca pengguna" on public.pengguna for select to authenticated
  using (id = auth.uid() or public.is_admin());

-- absensi (pegawai mencatat absen hanya lewat fungsi absen_qr)
drop policy if exists "baca absensi" on public.absensi;
create policy "baca absensi" on public.absensi for select to authenticated
  using (public.is_admin() or pegawai_id = public.pegawai_saya());
drop policy if exists "admin kelola absensi" on public.absensi;
create policy "admin kelola absensi" on public.absensi for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- qr_token: tidak ada akses langsung (hanya lewat fungsi buat_qr_token & absen_qr)

-- cuti
drop policy if exists "baca cuti" on public.cuti;
create policy "baca cuti" on public.cuti for select to authenticated
  using (public.is_admin() or pegawai_id = public.pegawai_saya());
drop policy if exists "pegawai ajukan cuti" on public.cuti;
create policy "pegawai ajukan cuti" on public.cuti for insert to authenticated
  with check (pegawai_id = public.pegawai_saya() and status = 'Menunggu');
drop policy if exists "pegawai batalkan cuti" on public.cuti;
create policy "pegawai batalkan cuti" on public.cuti for delete to authenticated
  using (pegawai_id = public.pegawai_saya() and status = 'Menunggu');
drop policy if exists "admin kelola cuti" on public.cuti;
create policy "admin kelola cuti" on public.cuti for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- penggajian
drop policy if exists "baca penggajian" on public.penggajian;
create policy "baca penggajian" on public.penggajian for select to authenticated
  using (public.is_admin() or pegawai_id = public.pegawai_saya());
drop policy if exists "admin kelola penggajian" on public.penggajian;
create policy "admin kelola penggajian" on public.penggajian for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
