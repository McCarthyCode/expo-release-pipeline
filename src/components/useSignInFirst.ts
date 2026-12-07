import { useRouter } from 'expo-router';

import { useAuth } from '@/lib/auth/AuthProvider';

/**
 * Wraps an action that needs an account (favourite, follow): signed out, it
 * opens the sign-in page instead.
 */
export function useSignInFirst() {
  const { token } = useAuth();
  const router = useRouter();
  return (action: () => unknown) => () => {
    if (token) {
      void action();
    } else {
      router.push('/login');
    }
  };
}
