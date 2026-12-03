'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth, berandaPeran } from '@/components/AuthProvider';
import { Penjaga } from '@/components/AppShell';
import { Memuat } from '@/components/ui';

export default function Beranda() {
  return (
    <Penjaga peran="semua">
      <Arahkan />
    </Penjaga>
  );
}

function Arahkan() {
  const { profil } = useAuth();
  const router = useRouter();
  useEffect(() => {
    if (profil) router.replace(berandaPeran(profil.peran));
  }, [profil, router]);
  return <Memuat teks="Mengarahkan…" />;
}
