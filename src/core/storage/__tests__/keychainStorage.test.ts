import * as Keychain from 'react-native-keychain';

import {createKeychainStorage} from '../keychainStorage';

describe('keychainStorage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('saves, reads, and removes values cleanly', async () => {
    const storage = createKeychainStorage('testapp');

    (Keychain.setGenericPassword as jest.Mock).mockResolvedValueOnce({
      service: 'testapp.accessToken',
    });
    const writeRes = await storage.setItem('accessToken', 'tok-123');
    expect(writeRes).toEqual({ok: true, value: undefined});

    (Keychain.getGenericPassword as jest.Mock).mockResolvedValueOnce({
      username: 'accessToken',
      password: 'tok-123',
      service: 'testapp.accessToken',
    });
    const readRes = await storage.getItem('accessToken');
    expect(readRes).toEqual({ok: true, value: 'tok-123'});

    (Keychain.resetGenericPassword as jest.Mock).mockResolvedValueOnce(true);
    const delRes = await storage.removeItem('accessToken');
    expect(delRes).toEqual({ok: true, value: undefined});
  });

  it('returns null when no secret is stored', async () => {
    const storage = createKeychainStorage();
    (Keychain.getGenericPassword as jest.Mock).mockResolvedValueOnce(false);
    const res = await storage.getItem('missing');
    expect(res).toEqual({ok: true, value: null});
  });

  it('surfaces structured storage errors when Keychain rejects or throws', async () => {
    const storage = createKeychainStorage();

    (Keychain.setGenericPassword as jest.Mock).mockResolvedValueOnce(false);
    const rejected = await storage.setItem('accessToken', 'tok');
    expect(rejected.ok).toBe(false);
    if (!rejected.ok) {
      expect(rejected.error.kind).toBe('storage');
      expect(rejected.error.code).toBe('KEYCHAIN_WRITE_REJECTED');
    }

    (Keychain.getGenericPassword as jest.Mock).mockRejectedValueOnce(
      new Error('locked'),
    );
    const failedRead = await storage.getItem('accessToken');
    expect(failedRead.ok).toBe(false);
    if (!failedRead.ok) {
      expect(failedRead.error.kind).toBe('storage');
      expect(failedRead.error.code).toBe('KEYCHAIN_READ_FAILED');
    }
  });
});
