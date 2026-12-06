import * as SecureStore from 'expo-secure-store';

import { TOKEN_KEY, type TokenStorage } from './tokenStorage.types';

/** Android and iOS: the JWT lives in the Keystore or Keychain via SecureStore. */
export const tokenStorage: TokenStorage = {
  get: () => SecureStore.getItemAsync(TOKEN_KEY),
  set: (token) => SecureStore.setItemAsync(TOKEN_KEY, token),
  remove: () => SecureStore.deleteItemAsync(TOKEN_KEY),
};
