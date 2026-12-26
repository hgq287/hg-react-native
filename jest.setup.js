jest.mock('react-native-keychain', () => ({
  ACCESSIBLE: {
    AFTER_FIRST_UNLOCK: 'AccessibleAfterFirstUnlock',
    WHEN_PASSCODE_SET_THIS_DEVICE_ONLY:
      'AccessibleWhenPasscodeSetThisDeviceOnly',
  },
  ACCESS_CONTROL: {
    BIOMETRY_ANY_OR_DEVICE_PASSCODE: 'BiometryAnyOrDevicePasscode',
  },
  getSupportedBiometryType: jest.fn(async () => 'FaceID'),
  setGenericPassword: jest.fn(async () => true),
  getGenericPassword: jest.fn(async () => false),
  resetGenericPassword: jest.fn(async () => true),
}));

jest.mock('react-native-config', () => ({
  __esModule: true,
  default: {
    APP_ENV: 'development',
    API_BASE_URL: 'https://example.test',
    API_NAMESPACE: 'v1',
  },
}));

jest.mock('react-native-localize', () => ({
  findBestLanguageTag: () => ({languageTag: 'en', isRTL: false}),
  getLocales: () => [{languageTag: 'en', isRTL: false}],
}));

jest.mock('react-native-mmkv', () => {
  class MockMMKV {
    store = new Map();
    set(key, value) {
      this.store.set(key, value);
    }
    getString(key) {
      const value = this.store.get(key);
      return typeof value === 'string' ? value : undefined;
    }
    getBoolean(key) {
      const value = this.store.get(key);
      return typeof value === 'boolean' ? value : undefined;
    }
    getNumber(key) {
      const value = this.store.get(key);
      return typeof value === 'number' ? value : undefined;
    }
    remove(key) {
      return this.store.delete(key);
    }
    clearAll() {
      this.store.clear();
    }
    getAllKeys() {
      return Array.from(this.store.keys());
    }
  }
  return {
    createMMKV: () => new MockMMKV(),
  };
});

jest.mock('react-native-svg', () => {
  const React = require('react');
  const {View} = require('react-native');
  const createMock = name => props =>
    React.createElement(View, {...props, testID: props.testID ?? name});
  return {
    __esModule: true,
    default: createMock('Svg'),
    Svg: createMock('Svg'),
    Path: createMock('Path'),
    Circle: createMock('Circle'),
    Ellipse: createMock('Ellipse'),
    Line: createMock('Line'),
    Polyline: createMock('Polyline'),
    Polygon: createMock('Polygon'),
    Rect: createMock('Rect'),
    G: createMock('G'),
    Defs: createMock('Defs'),
    LinearGradient: createMock('LinearGradient'),
    RadialGradient: createMock('RadialGradient'),
    Stop: createMock('Stop'),
  };
});

jest.mock('react-native-safe-area-context', () => {
  const React = require('react');
  const {View} = require('react-native');
  const insets = {top: 0, right: 0, bottom: 0, left: 0};
  const frame = {x: 0, y: 0, width: 390, height: 844};
  const SafeAreaInsetsContext = React.createContext(insets);
  const SafeAreaFrameContext = React.createContext(frame);
  return {
    SafeAreaProvider: ({children}) => React.createElement(View, null, children),
    SafeAreaView: ({children, ...props}) =>
      React.createElement(View, props, children),
    SafeAreaInsetsContext,
    SafeAreaFrameContext,
    useSafeAreaInsets: () => insets,
    useSafeAreaFrame: () => frame,
    initialWindowMetrics: {insets, frame},
  };
});
