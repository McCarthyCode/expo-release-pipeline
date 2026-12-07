import type { UserUpdate } from './api';
import type { User } from './types';

/** The settings form's fields. Null image and bio show as empty strings. */
export interface SettingsForm {
  image: string;
  username: string;
  bio: string;
  email: string;
  password: string;
}

export function settingsForm(user: User): SettingsForm {
  return {
    image: user.image ?? '',
    username: user.username,
    bio: user.bio ?? '',
    email: user.email,
    password: '',
  };
}

/**
 * What the settings form sends to PUT /user: every field, but the password
 * only when a new one was typed (an empty one would be rejected, or worse,
 * set).
 */
export function settingsUpdate(form: SettingsForm): UserUpdate {
  const update: UserUpdate = {
    image: form.image.trim(),
    username: form.username.trim(),
    bio: form.bio,
    email: form.email.trim(),
  };
  if (form.password !== '') {
    update.password = form.password;
  }
  return update;
}
