import { Alert, type AlertButton } from 'react-native';

import { confirmAction } from '../confirm';

describe('confirmAction', () => {
  let buttons: AlertButton[] = [];
  let onDismiss: (() => void) | undefined;

  beforeEach(() => {
    jest.spyOn(Alert, 'alert').mockImplementation((_title, _message, given, options) => {
      buttons = given ?? [];
      onDismiss = options?.onDismiss;
    });
  });

  afterEach(() => jest.restoreAllMocks());

  it('natively resolves true for the destructive button', async () => {
    const answer = confirmAction('Delete article', 'Sure?', 'Delete');
    expect(Alert.alert).toHaveBeenCalledWith(
      'Delete article',
      'Sure?',
      expect.any(Array),
      expect.objectContaining({ cancelable: true }),
    );
    const destructive = buttons.find((button) => button.style === 'destructive');
    expect(destructive?.text).toBe('Delete');
    destructive?.onPress?.();
    await expect(answer).resolves.toBe(true);
  });

  it('natively resolves false for Cancel or a dismissal', async () => {
    const cancelled = confirmAction('t', 'm', 'Delete');
    buttons.find((button) => button.style === 'cancel')?.onPress?.();
    await expect(cancelled).resolves.toBe(false);

    const dismissed = confirmAction('t', 'm', 'Delete');
    onDismiss?.();
    await expect(dismissed).resolves.toBe(false);
  });
});
