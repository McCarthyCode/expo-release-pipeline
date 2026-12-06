import { Redirect, useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet } from 'react-native';

import { ErrorList } from '@/components/ErrorList';
import { A, Box, Button, Field, Form, Page, Txt } from '@/components/ui/primitives';
import { colors } from '@/components/ui/theme';
import { errorMessages } from '@/lib/api';
import { useAuth } from '@/lib/auth/AuthProvider';

/** Sign in (`/login`) and sign up (`/register`), showing the server's validation errors. */
export function AuthScreen({ mode }: { mode: 'login' | 'register' }) {
  const auth = useAuth();
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const isLogin = mode === 'login';
  const title = isLogin ? 'Sign in' : 'Sign up';

  if (auth.status === 'authenticated' && !busy) {
    return <Redirect href="/" />;
  }

  const submit = async () => {
    if (busy) {
      return;
    }
    setBusy(true);
    setErrors([]);
    try {
      if (isLogin) {
        await auth.login(email, password);
      } else {
        await auth.register(username, email, password);
      }
      router.replace('/');
    } catch (error) {
      setErrors(errorMessages(error));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Page className="auth-page">
      <Box className="container page" ns={styles.page}>
        <Box className="row">
          <Box className="col-md-6 offset-md-3 col-xs-12">
            <Txt tag="h1" className="text-xs-center" ns={styles.center}>
              {title}
            </Txt>
            <Txt tag="p" className="text-xs-center" ns={[styles.center, styles.switch]}>
              <A href={isLogin ? '/register' : '/login'} replace>
                {isLogin ? 'Need an account?' : 'Have an account?'}
              </A>
            </Txt>
            <ErrorList messages={errors} />
            <Form onSubmit={submit}>
              {isLogin ? null : (
                <Field
                  name="username"
                  placeholder="Username"
                  value={username}
                  onChangeText={setUsername}
                  disabled={busy}
                />
              )}
              <Field
                name="email"
                type="email"
                placeholder="Email"
                value={email}
                onChangeText={setEmail}
                disabled={busy}
              />
              <Field
                name="password"
                type="password"
                placeholder="Password"
                value={password}
                onChangeText={setPassword}
                disabled={busy}
              />
              <Button
                type="submit"
                className="btn btn-lg btn-primary pull-xs-right"
                onPress={submit}
                disabled={busy}>
                {title}
              </Button>
            </Form>
          </Box>
        </Box>
      </Box>
    </Page>
  );
}

const styles = StyleSheet.create({
  page: { padding: 16 },
  center: { textAlign: 'center' },
  switch: { marginTop: 8, marginBottom: 12, color: colors.primary },
});
