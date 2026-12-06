import { Shell } from '@/components/Shell';
import { AuthProvider } from '@/lib/auth/AuthProvider';

export default function RootLayout() {
  return (
    <AuthProvider>
      <Shell />
    </AuthProvider>
  );
}
