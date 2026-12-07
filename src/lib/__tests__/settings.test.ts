import { fakeUser } from '../__fixtures__/api';
import { settingsForm, settingsUpdate } from '../settings';

describe('settings form', () => {
  it('shows null image and bio as empty strings, and no password', () => {
    expect(settingsForm(fakeUser)).toEqual({
      image: '',
      username: 'reader',
      bio: '',
      email: 'reader@example.com',
      password: '',
    });
    expect(settingsForm({ ...fakeUser, image: 'https://x/y.png', bio: 'Hi' })).toMatchObject({
      image: 'https://x/y.png',
      bio: 'Hi',
    });
  });

  it('sends every field but leaves out an empty password', () => {
    const form = { image: ' ', username: ' reader ', bio: 'Hi\n', email: ' a@b.c ', password: '' };
    expect(settingsUpdate(form)).toEqual({
      image: '',
      username: 'reader',
      bio: 'Hi\n',
      email: 'a@b.c',
    });
  });

  it('sends a new password as typed', () => {
    const update = settingsUpdate({ ...settingsForm(fakeUser), password: ' secret ' });
    expect(update.password).toBe(' secret ');
  });
});
