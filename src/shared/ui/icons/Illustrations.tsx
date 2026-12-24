import React from 'react';
import Svg, {Circle, Line, Path, Rect} from 'react-native-svg';

import {useTheme} from '@shared/theme';

export type IllustrationProps = {
  size?: number;
  testID?: string;
};

export function ItemsEmptyIllustration({
  size = 112,
  testID = 'items-empty-illustration',
}: IllustrationProps) {
  const {theme} = useTheme();
  return (
    <Svg width={size} height={size} viewBox="0 0 120 120" testID={testID}>
      <Circle cx="60" cy="60" r="50" fill={theme.colors.surfaceSubtle} />
      <Rect
        x="28"
        y="30"
        width="64"
        height="24"
        rx="8"
        fill={theme.colors.surface}
        stroke={theme.colors.borderStrong}
        strokeWidth="1.5"
      />
      <Circle cx="41" cy="42" r="5" fill={theme.colors.primaryTint} />
      <Path
        d="M38.5 42l1.8 1.8 3.2-3.4"
        fill="none"
        stroke={theme.colors.primary}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Line
        x1="52"
        y1="40"
        x2="80"
        y2="40"
        stroke={theme.colors.textMuted}
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <Line
        x1="52"
        y1="46"
        x2="68"
        y2="46"
        stroke={theme.colors.borderStrong}
        strokeWidth="2"
        strokeLinecap="round"
      />
      <Rect
        x="28"
        y="62"
        width="64"
        height="24"
        rx="8"
        fill={theme.colors.surface}
        stroke={theme.colors.border}
        strokeWidth="1.5"
      />
      <Circle
        cx="41"
        cy="74"
        r="5"
        fill="none"
        stroke={theme.colors.borderStrong}
        strokeWidth="1.5"
      />
      <Line
        x1="52"
        y1="72"
        x2="76"
        y2="72"
        stroke={theme.colors.borderStrong}
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <Line
        x1="52"
        y1="78"
        x2="64"
        y2="78"
        stroke={theme.colors.border}
        strokeWidth="2"
        strokeLinecap="round"
      />
      <Circle cx="92" cy="30" r="6" fill={theme.colors.primary} />
    </Svg>
  );
}

export function NotificationsEmptyIllustration({
  size = 112,
  testID = 'notifications-empty-illustration',
}: IllustrationProps) {
  const {theme} = useTheme();
  return (
    <Svg width={size} height={size} viewBox="0 0 120 120" testID={testID}>
      <Circle cx="60" cy="60" r="50" fill={theme.colors.surfaceSubtle} />
      <Circle
        cx="60"
        cy="60"
        r="36"
        fill={theme.colors.surface}
        stroke={theme.colors.border}
        strokeWidth="1.5"
      />
      <Path
        d="M72 54a12 12 0 0 0-24 0c0 12-5 16-5 16h34s-5-4-5-16z"
        fill={theme.colors.primaryTint}
        stroke={theme.colors.primary}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M63.5 76a4 4 0 0 1-7 0"
        fill="none"
        stroke={theme.colors.primary}
        strokeWidth="2"
        strokeLinecap="round"
      />
      <Circle cx="86" cy="36" r="5" fill={theme.colors.success} />
    </Svg>
  );
}
