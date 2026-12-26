import {createMMKV} from 'react-native-mmkv';

import type {KeyValueStorage} from './types';

export function createMmkvStorage(id = 'hg-app-storage'): KeyValueStorage {
  const mmkv = createMMKV({id});

  return {
    getString: key => mmkv.getString(key),
    setString: (key, value) => mmkv.set(key, value),
    getBoolean: key => mmkv.getBoolean(key),
    setBoolean: (key, value) => mmkv.set(key, value),
    delete: key => {
      mmkv.remove(key);
    },
    clearAll: () => mmkv.clearAll(),
    getAllKeys: () => mmkv.getAllKeys(),
  };
}
