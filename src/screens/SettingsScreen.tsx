import { Redirect, useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet } from 'react-native';

import { ErrorList } from '@/components/ErrorList';
import { buttonStyles } from '@/components/SocialButtons';
import { Box, Button, Field, Form, Page, Txt } from '@/components/ui/primitives';
import { colors } from '@/components/ui/theme';
import { useAuth } from '@/lib/auth/AuthProvider';
import { settingsForm, settingsUpdate, type SettingsForm } from '@/lib/settings';
import type { User } from '@/lib/types';
import { useAction } from '@/lib/useAction';

function SettingsFields({ user }: { user: User }) {
  const { updateUser } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState(() => settingsForm(user));
  const save = useAction();
  const set = (field: keyof SettingsForm) => (value: string) =>
    setForm((current) => ({ ...current, [field]: value }));

  const submit = () =>
    save.run(async () => {
      const saved = await updateUser(settingsUpdate(form));
      router.replace(`/profile/${encodeURIComponent(saved.username)}`);
    });

  return (
    <>
      <ErrorList messages={save.errors} />
      <Form onSubmit={submit}>
        <Field
          name="image"
          type="url"
          large={false}
          placeholder="URL of profile picture"
          value={form.image}
          onChangeText={set('image')}
          disabled={save.busy}
        />
        <Field
          name="username"
          placeholder="Your Name"
          value={form.username}
          onChangeText={set('username')}
          disabled={save.busy}
        />
        <Field
          name="bio"
          rows={8}
          placeholder="Short bio about you"
          value={form.bio}
          onChangeText={set('bio')}
          disabled={save.busy}
          sentences
        />
        <Field
          name="email"
          type="email"
          placeholder="Email"
          value={form.email}
          onChangeText={set('email')}
          disabled={save.busy}
        />
        <Field
          name="password"
          type="password"
          placeholder="New Password"
          value={form.password}
          onChangeText={set('password')}
          disabled={save.busy}
          autoComplete="new-password"
        />
        <Button
          type="submit"
          className="btn btn-lg btn-primary pull-xs-right"
          onPress={() => void submit()}
          disabled={save.busy}>
          Update Settings
        </Button>
      </Form>
    </>
  );
}

/** `/settings`: profile picture, name, bio, email and password, and logout. */
export function SettingsScreen() {
  const { status, user, logout } = useAuth();
  const router = useRouter();

  if (status === 'unauthenticated') {
    return <Redirect href="/login" />;
  }

  const signOut = async () => {
    await logout();
    router.replace('/');
  };

  let content: React.ReactNode;
  if (status === 'loading') {
    content = <Txt ns={styles.muted}>Loading...</Txt>;
  } else if (status === 'unavailable' || !user) {
    content = (
      <ErrorList messages={["Can't reach the server to load your settings. Try again soon."]} />
    );
  } else {
    content = <SettingsFields user={user} />;
  }

  return (
    <Page className="settings-page">
      <Box className="container page" ns={styles.page}>
        <Box className="row">
          <Box className="col-md-6 offset-md-3 col-xs-12">
            <Txt tag="h1" className="text-xs-center" ns={styles.title}>
              Your Settings
            </Txt>
            {content}
            {status === 'loading' ? null : (
              <>
                <Box tag="hr" />
                <Button
                  className="btn btn-outline-danger"
                  onPress={() => void signOut()}
                  ns={[buttonStyles.outlineDanger, styles.logout]}
                  textNs={buttonStyles.outlineDangerText}>
                  Or click here to logout.
                </Button>
              </>
            )}
          </Box>
        </Box>
      </Box>
    </Page>
  );
}

const styles = StyleSheet.create({
  page: { padding: 16 },
  title: { textAlign: 'center', marginBottom: 16 },
  muted: { color: colors.muted },
  logout: { alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 6 },
});
