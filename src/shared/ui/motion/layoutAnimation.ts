import {LayoutAnimation, Platform, UIManager} from 'react-native';

let androidEnabled = false;

function enableAndroidLayoutAnimation() {
  if (Platform.OS !== 'android' || androidEnabled) {
    return;
  }
  const manager = UIManager as {
    setLayoutAnimationEnabledExperimental?: (enabled: boolean) => void;
  };
  manager.setLayoutAnimationEnabledExperimental?.(true);
  androidEnabled = true;
}

// Smoothly animates the next layout change (expand, collapse, add, remove).
export function animateNextLayout(reducedMotion = false) {
  if (reducedMotion) {
    return;
  }
  enableAndroidLayoutAnimation();
  LayoutAnimation.configureNext({
    duration: 260,
    create: {
      type: LayoutAnimation.Types.easeInEaseOut,
      property: LayoutAnimation.Properties.opacity,
    },
    update: {type: LayoutAnimation.Types.easeInEaseOut},
    delete: {
      type: LayoutAnimation.Types.easeInEaseOut,
      property: LayoutAnimation.Properties.opacity,
    },
  });
}
