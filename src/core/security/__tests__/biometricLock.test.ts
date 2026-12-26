import * as Keychain from 'react-native-keychain';

import {createBiometricLockService} from '../biometricLock';

describe('createBiometricLockService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('detects supported biometry type and authenticates via Keychain', async () => {
    (Keychain.getSupportedBiometryType as jest.Mock).mockResolvedValueOnce(
      'FaceID',
    );
    const service = createBiometricLockService();
    expect(await service.getBiometryType()).toBe('FaceID');

    (Keychain.getSupportedBiometryType as jest.Mock).mockResolvedValueOnce(
      'FaceID',
    );
    (Keychain.getGenericPassword as jest.Mock).mockResolvedValueOnce({
      username: 'biometric-user',
      password: 'unlocked',
    });
    const result = await service.authenticate('Unlock test');
    expect(result.ok).toBe(true);
  });

  it('returns unavailable error when device has no biometry', async () => {
    (Keychain.getSupportedBiometryType as jest.Mock).mockResolvedValue(null);
    const service = createBiometricLockService();
    expect(await service.isAvailable()).toBe(false);
    const result = await service.authenticate();
    expect(result.ok).toBe(false);
  });
});
