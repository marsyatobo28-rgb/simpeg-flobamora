import './globals.css';
import { AuthProvider } from '@/components/AuthProvider';
import { ToastProvider } from '@/components/ui';

export const metadata = {
  title: 'SIMPEG Flobamora - Sistem Informasi Kepegawaian',
  description: 'Sistem Informasi Kepegawaian PT Flobamora Karya Mandiri berbasis cloud',
};

// themeColor = token brand (meta tag browser wajib berupa kode warna literal)
export const viewport = { width: 'device-width', initialScale: 1, themeColor: '#17604f' };

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body>
        <AuthProvider>
          <ToastProvider>{children}</ToastProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
