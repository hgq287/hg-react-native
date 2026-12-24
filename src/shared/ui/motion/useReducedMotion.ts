import {useEffect, useState} from 'react';
import {AccessibilityInfo} from 'react-native';

// Reads the system Reduce Motion setting and keeps it in sync.
// Falls back to false when the API is missing (tests or unsupported hosts).
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    let mounted = true;
    const api = AccessibilityInfo as Partial<typeof AccessibilityInfo>;

    if (typeof api.isReduceMotionEnabled === 'function') {
      api
        .isReduceMotionEnabled()
        .then(value => {
          if (mounted) {
            setReduced(Boolean(value));
          }
        })
        .catch(() => undefined);
    }

    const subscription =
      typeof api.addEventListener === 'function'
        ? api.addEventListener('reduceMotionChanged', value => {
            setReduced(Boolean(value));
          })
        : undefined;

    return () => {
      mounted = false;
      subscription?.remove?.();
    };
  }, []);

  return reduced;
}
