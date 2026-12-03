/**
 * Membuat akun login untuk admin dan seluruh pegawai di Supabase Auth.
 * Jalankan SETELAH 01_skema.sql dan 02_data_awal.sql:
 *    npm run buat-akun
 * Membutuhkan NEXT_PUBLIC_SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY di .env.local
 */
import { createClient } from '@supabase/supabase-js';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const service = process.env.SUPABASE_SERVICE_ROLE_KEY;
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@flobamora.test';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'Admin123!';
const PEGAWAI_PASSWORD = process.env.PEGAWAI_PASSWORD || 'Pegawai123!';

if (!url || !service) {
  console.error('❌ Isi NEXT_PUBLIC_SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY di file .env.local terlebih dahulu.');
  process.exit(1);
}

const sb = createClient(url, service, { auth: { persistSession: false } });

async function semuaPengguna() {
  const hasil = [];
  for (let page = 1; ; page++) {
    const { data, error } = await sb.auth.admin.listUsers({ page, perPage: 1000 });
    if (error) throw error;
    hasil.push(...data.users);
    if (data.users.length < 1000) break;
  }
  return new Map(hasil.map((u) => [u.email.toLowerCase(), u]));
}

async function buat(email, password, meta) {
  const { data, error } = await sb.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: meta });
  if (error) throw new Error(`${email}: ${error.message}`);
  return data.user;
}

const ada = await semuaPengguna();

// 1. Admin
let admin = ada.get(ADMIN_EMAIL.toLowerCase());
if (!admin) {
  admin = await buat(ADMIN_EMAIL, ADMIN_PASSWORD, { nama: 'Administrator' });
  console.log(`✅ Akun admin dibuat: ${ADMIN_EMAIL} / ${ADMIN_PASSWORD}`);
} else console.log(`ℹ️  Akun admin sudah ada: ${ADMIN_EMAIL}`);
const { error: eAdmin } = await sb.from('pengguna').upsert({ id: admin.id, peran: 'admin', pegawai_id: null });
if (eAdmin) throw eAdmin;

// 2. Pegawai
const { data: pegawai, error } = await sb.from('pegawai').select('id, nama, email').order('id');
if (error) throw error;
let baru = 0;
for (const p of pegawai) {
  let u = ada.get(p.email.toLowerCase());
  if (!u) {
    u = await buat(p.email, PEGAWAI_PASSWORD, { nama: p.nama });
    baru++;
  }
  const { error: e } = await sb.from('pengguna').upsert({ id: u.id, peran: 'pegawai', pegawai_id: p.id });
  if (e) console.warn(`⚠️  Gagal menghubungkan ${p.email}: ${e.message}`);
}
console.log(`✅ ${baru} akun pegawai baru dibuat, ${pegawai.length - baru} sudah ada. Kata sandi awal: ${PEGAWAI_PASSWORD}`);
console.log(`   Contoh login pegawai: ${pegawai[0]?.email} / ${PEGAWAI_PASSWORD}`);
