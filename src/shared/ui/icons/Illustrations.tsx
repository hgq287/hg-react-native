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

export function OnboardingArchitectureIllustration({
  size = 180,
}: {
  size?: number;
}) {
  const {theme} = useTheme();
  const accent = theme.colors.primary;
  const muted = theme.colors.borderStrong;
  const surface = theme.colors.surface;
  const tint = theme.colors.primaryTint;

  return (
    <Svg width={size} height={size} viewBox="0 0 180 180" fill="none">
      <Circle cx="90" cy="90" r="76" fill={tint} />
      <Rect
        x="34"
        y="40"
        width="112"
        height="30"
        rx="10"
        fill={surface}
        stroke={accent}
        strokeWidth="2"
      />
      <Circle cx="52" cy="55" r="5" fill={accent} />
      <Line
        x1="66"
        y1="55"
        x2="128"
        y2="55"
        stroke={muted}
        strokeWidth="3"
        strokeLinecap="round"
      />
      <Rect
        x="34"
        y="80"
        width="52"
        height="58"
        rx="10"
        fill={surface}
        stroke={muted}
        strokeWidth="1.75"
      />
      <Rect
        x="94"
        y="80"
        width="52"
        height="58"
        rx="10"
        fill={surface}
        stroke={muted}
        strokeWidth="1.75"
      />
      <Line
        x1="46"
        y1="100"
        x2="74"
        y2="100"
        stroke={accent}
        strokeWidth="3"
        strokeLinecap="round"
      />
      <Line
        x1="46"
        y1="114"
        x2="68"
        y2="114"
        stroke={muted}
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <Line
        x1="106"
        y1="100"
        x2="134"
        y2="100"
        stroke={accent}
        strokeWidth="3"
        strokeLinecap="round"
      />
      <Line
        x1="106"
        y1="114"
        x2="128"
        y2="114"
        stroke={muted}
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </Svg>
  );
}

export function OnboardingApiIllustration({size = 180}: {size?: number}) {
  const {theme} = useTheme();
  const accent = theme.colors.primary;
  const muted = theme.colors.borderStrong;
  const surface = theme.colors.surface;
  const tint = theme.colors.primaryTint;

  return (
    <Svg width={size} height={size} viewBox="0 0 180 180" fill="none">
      <Circle cx="90" cy="90" r="76" fill={tint} />
      <Rect
        x="30"
        y="56"
        width="44"
        height="68"
        rx="10"
        fill={surface}
        stroke={muted}
        strokeWidth="1.75"
      />
      <Rect
        x="106"
        y="56"
        width="44"
        height="68"
        rx="10"
        fill={surface}
        stroke={accent}
        strokeWidth="2"
      />
      <Path
        d="M78 82H102M96 76L102 82L96 88"
        stroke={accent}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M102 98H78M84 92L78 98L84 104"
        stroke={muted}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Circle
        cx="52"
        cy="90"
        r="9"
        fill={tint}
        stroke={muted}
        strokeWidth="1.75"
      />
      <Circle
        cx="128"
        cy="90"
        r="9"
        fill={tint}
        stroke={accent}
        strokeWidth="2"
      />
    </Svg>
  );
}

export function OnboardingThemeIllustration({size = 180}: {size?: number}) {
  const {theme} = useTheme();
  const accent = theme.colors.primary;
  const muted = theme.colors.borderStrong;
  const surface = theme.colors.surface;
  const tint = theme.colors.primaryTint;

  return (
    <Svg width={size} height={size} viewBox="0 0 180 180" fill="none">
      <Circle cx="90" cy="90" r="76" fill={tint} />
      <Rect
        x="36"
        y="46"
        width="74"
        height="92"
        rx="14"
        fill={surface}
        stroke={muted}
        strokeWidth="1.75"
      />
      <Rect
        x="72"
        y="58"
        width="72"
        height="86"
        rx="14"
        fill={theme.colors.canvas}
        stroke={accent}
        strokeWidth="2"
      />
      <Circle
        cx="108"
        cy="90"
        r="14"
        fill={tint}
        stroke={accent}
        strokeWidth="2"
      />
      <Line
        x1="88"
        y1="118"
        x2="128"
        y2="118"
        stroke={accent}
        strokeWidth="3"
        strokeLinecap="round"
      />
      <Line
        x1="94"
        y1="128"
        x2="122"
        y2="128"
        stroke={muted}
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </Svg>
  );
}
