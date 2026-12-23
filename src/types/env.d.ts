declare module 'react-native-config' {
  export interface NativeConfig {
    APP_ENV?: string;
    API_BASE_URL?: string;
    API_NAMESPACE?: string;
    FEATURE_CRASH_REPORTING?: string;
    FEATURE_MOCK_BANNER?: string;
    FEATURE_FORGOT_PASSWORD?: string;
  }

  export const Config: NativeConfig;
  export default Config;
}
