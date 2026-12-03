'use client';

import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [state, setState] = useState({ loading: true, session: null, profil: null });

  const muat = useCallback(async (session) => {
    if (!session) {
      setState({ loading: false, session: null, profil: null });
      return;
    }
    const { data } = await supabase
      .from('pengguna')
      .select('peran, pegawai_id, pegawai(id, nip, nama, email, jenis_kelamin, jabatan(nama), unit_kerja(nama))')
      .eq('id', session.user.id)
      .maybeSingle();
    setState({ loading: false, session, profil: data });
  }, []);

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'TOKEN_REFRESHED') {
        setState((s) => ({ ...s, session }));
        return;
      }
      setState((s) => ({ ...s, loading: true }));
      // setTimeout agar query tidak berjalan di dalam callback auth (mencegah deadlock)
      setTimeout(() => muat(session), 0);
    });
    return () => data.subscription.unsubscribe();
  }, [muat]);

  const keluar = async () => {
    await supabase.auth.signOut();
  };

  return <AuthContext.Provider value={{ ...state, keluar }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);

export const berandaPeran = (peran) => (peran === 'admin' ? '/admin' : '/pegawai');
