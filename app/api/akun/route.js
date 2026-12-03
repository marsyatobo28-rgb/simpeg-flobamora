import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

/**
 * POST /api/akun  { pegawai_id }
 * Membuat akun login Supabase Auth untuk pegawai. Hanya admin yang boleh memanggil.
 * Berjalan di server (Vercel Function) karena memakai SUPABASE_SERVICE_ROLE_KEY yang rahasia.
 */
export async function POST(req) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const service = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const sandiAwal = process.env.PEGAWAI_PASSWORD || 'Pegawai123!';

  if (!url || !anon || !service) {
    return NextResponse.json({ error: 'SUPABASE_SERVICE_ROLE_KEY belum diatur di server.' }, { status: 500 });
  }

  // 1. Pastikan pemanggil adalah admin
  const token = (req.headers.get('authorization') || '').replace('Bearer ', '');
  const klienPengguna = createClient(url, anon, {
    global: { headers: { Authorization: `Bearer ${token}` } },
    auth: { persistSession: false },
  });
  const { data: admin } = await klienPengguna.rpc('is_admin');
  if (!admin) return NextResponse.json({ error: 'Hanya admin yang dapat membuat akun.' }, { status: 403 });

  // 2. Ambil data pegawai
  const { pegawai_id } = await req.json().catch(() => ({}));
  const klienAdmin = createClient(url, service, { auth: { persistSession: false } });
  const { data: pegawai } = await klienAdmin.from('pegawai').select('id, nama, email').eq('id', pegawai_id).maybeSingle();
  if (!pegawai) return NextResponse.json({ error: 'Pegawai tidak ditemukan.' }, { status: 404 });

  // 3. Buat akun Auth (trigger handle_new_user otomatis menghubungkan ke pegawai)
  const { data: dibuat, error } = await klienAdmin.auth.admin.createUser({
    email: pegawai.email,
    password: sandiAwal,
    email_confirm: true,
    user_metadata: { nama: pegawai.nama },
  });
  if (error) {
    const sudahAda = /already|registered|exists/i.test(error.message);
    return NextResponse.json({ error: sudahAda ? 'Email ini sudah memiliki akun.' : error.message }, { status: sudahAda ? 409 : 400 });
  }

  await klienAdmin.from('pengguna').upsert({ id: dibuat.user.id, peran: 'pegawai', pegawai_id: pegawai.id });

  return NextResponse.json({ ok: true, email: pegawai.email, password: sandiAwal });
}
