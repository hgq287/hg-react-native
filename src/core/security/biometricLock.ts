import * as Keychain from 'react-native-keychain';

export type BiometryLabel =
  'FaceID' | 'TouchID' | 'Fingerprint' | 'Iris' | 'Biometrics' | null;

export type BiometricAuthResult = {
  ok: boolean;
  error?: string;
};

export interface BiometricLockService {
  getBiometryType(): Promise<BiometryLabel>;
  isAvailable(): Promise<boolean>;
  authenticate(promptTitle?: string): Promise<BiometricAuthResult>;
}

const BIOMETRIC_SERVICE = 'com.hgreactnative.biometric.lock';

function normalizeBiometry(raw: string | null | undefined): BiometryLabel {
  if (!raw) {
    return null;
  }
  const lower = raw.toLowerCase();
  if (lower.includes('face')) {
    return 'FaceID';
  }
  if (lower.includes('touch')) {
    return 'TouchID';
  }
  if (lower.includes('finger')) {
    return 'Fingerprint';
  }
  if (lower.includes('iris')) {
    return 'Iris';
  }
  return 'Biometrics';
}

export function createBiometricLockService(): BiometricLockService {
  return {
    async getBiometryType(): Promise<BiometryLabel> {
      try {
        if (typeof Keychain.getSupportedBiometryType !== 'function') {
          return null;
        }
        const type = await Keychain.getSupportedBiometryType();
        return normalizeBiometry(type);
      } catch {
        return null;
      }
    },

    async isAvailable(): Promise<boolean> {
      const type = await this.getBiometryType();
      return type !== null;
    },

    async authenticate(
      promptTitle = 'Unlock HG Starter',
    ): Promise<BiometricAuthResult> {
      try {
        const biometry = await this.getBiometryType();
        if (!biometry) {
          return {
            ok: false,
            error: 'Biometric authentication is not available on this device.',
          };
        }

        const accessControl =
          Keychain.ACCESS_CONTROL?.BIOMETRY_ANY_OR_DEVICE_PASSCODE;

        // Ensure sentinel entry exists so getGenericPassword triggers the OS prompt.
        await Keychain.setGenericPassword('biometric-user', 'unlocked', {
          service: BIOMETRIC_SERVICE,
          accessible: Keychain.ACCESSIBLE?.WHEN_PASSCODE_SET_THIS_DEVICE_ONLY,
          ...(accessControl ? {accessControl} : {}),
        });

        const credentials = await Keychain.getGenericPassword({
          service: BIOMETRIC_SERVICE,
          authenticationPrompt: {
            title: promptTitle,
          },
        });

        if (credentials) {
          return {ok: true};
        }
        return {
          ok: false,
          error: 'Authentication was cancelled.',
        };
      } catch (err) {
        return {
          ok: false,
          error:
            err instanceof Error
              ? err.message
              : 'Biometric authentication failed.',
        };
      }
    },
  };
}
