import { Alert } from 'react-native';

import { confirmAction } from '../confirm.web';

describe('confirmAction on the web', () => {
  it('goes ahead without asking', async () => {
    const alert = jest.spyOn(Alert, 'alert');
    await expect(confirmAction('t', 'm', 'Delete')).resolves.toBe(true);
    expect(alert).not.toHaveBeenCalled();
    alert.mockRestore();
  });
});
