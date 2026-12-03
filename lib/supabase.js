import { createClient } from '@supabase/supabase-js';

// Nilai cadangan hanya agar proses build tidak gagal saat env belum diisi.
const url = process.env.NEXT_PUBLIC_SUPABASE_URL || 'http://localhost:54321';
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'anon-key-belum-diisi';

export const supabase = createClient(url, anonKey);
