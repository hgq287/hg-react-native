import React from 'react';
import Svg, {Circle, Line, Path, Polyline, Rect} from 'react-native-svg';

import {useTheme} from '@shared/theme';

export type IconName =
  | 'home'
  | 'bell'
  | 'user'
  | 'settings'
  | 'chevron-left'
  | 'chevron-right'
  | 'eye'
  | 'eye-off'
  | 'mail'
  | 'lock'
  | 'plus'
  | 'trash'
  | 'edit'
  | 'check'
  | 'check-circle'
  | 'close'
  | 'alert-circle'
  | 'info'
  | 'wifi-off'
  | 'sun'
  | 'moon'
  | 'monitor'
  | 'globe'
  | 'log-out'
  | 'refresh'
  | 'inbox'
  | 'sparkles'
  | 'shield'
  | 'more-horizontal';

export type IconProps = {
  name: IconName;
  size?: number;
  color?: string;
  strokeWidth?: number;
  testID?: string;
};

export function Icon({
  name,
  size = 20,
  color,
  strokeWidth = 1.75,
  testID,
}: IconProps) {
  const {theme} = useTheme();
  const stroke = color ?? theme.colors.textPrimary;

  const common = {
    stroke,
    strokeWidth,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    fill: 'none',
  };

  const renderGlyph = () => {
    switch (name) {
      case 'home':
        return (
          <>
            <Path d="M3 10.5L12 3l9 7.5" {...common} />
            <Path
              d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5"
              {...common}
            />
            <Path d="M9 21v-6h6v6" {...common} />
          </>
        );
      case 'bell':
        return (
          <>
            <Path
              d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"
              {...common}
            />
            <Path d="M13.73 21a2 2 0 0 1-3.46 0" {...common} />
          </>
        );
      case 'user':
        return (
          <>
            <Path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" {...common} />
            <Circle cx="12" cy="7" r="4" {...common} />
          </>
        );
      case 'settings':
        return (
          <>
            <Circle cx="12" cy="12" r="3" {...common} />
            <Path
              d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h.01a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"
              {...common}
            />
          </>
        );
      case 'chevron-left':
        return <Polyline points="15 18 9 12 15 6" {...common} />;
      case 'chevron-right':
        return <Polyline points="9 18 15 12 9 6" {...common} />;
      case 'eye':
        return (
          <>
            <Path
              d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z"
              {...common}
            />
            <Circle cx="12" cy="12" r="3" {...common} />
          </>
        );
      case 'eye-off':
        return (
          <>
            <Path
              d="M17.94 17.94A10.94 10.94 0 0 1 12 19c-7 0-11-7-11-7a21.77 21.77 0 0 1 5.06-5.94"
              {...common}
            />
            <Path
              d="M9.9 5.24A10.94 10.94 0 0 1 12 5c7 0 11 7 11 7a21.8 21.8 0 0 1-3.17 4.49"
              {...common}
            />
            <Line x1="1" y1="1" x2="23" y2="23" {...common} />
          </>
        );
      case 'mail':
        return (
          <>
            <Rect x="3" y="5" width="18" height="14" rx="2" {...common} />
            <Polyline points="3 7 12 13 21 7" {...common} />
          </>
        );
      case 'lock':
        return (
          <>
            <Rect x="5" y="11" width="14" height="10" rx="2" {...common} />
            <Path d="M8 11V7a4 4 0 0 1 8 0v4" {...common} />
          </>
        );
      case 'plus':
        return (
          <>
            <Line x1="12" y1="5" x2="12" y2="19" {...common} />
            <Line x1="5" y1="12" x2="19" y2="12" {...common} />
          </>
        );
      case 'trash':
        return (
          <>
            <Polyline points="3 6 5 6 21 6" {...common} />
            <Path
              d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"
              {...common}
            />
            <Path d="M10 11v6" {...common} />
            <Path d="M14 11v6" {...common} />
            <Path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" {...common} />
          </>
        );
      case 'edit':
        return (
          <>
            <Path
              d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"
              {...common}
            />
            <Path
              d="M18.5 2.5a2.12 2.12 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"
              {...common}
            />
          </>
        );
      case 'check':
        return <Polyline points="20 6 9 17 4 12" {...common} />;
      case 'check-circle':
        return (
          <>
            <Circle cx="12" cy="12" r="9" {...common} />
            <Polyline points="9 12 11 14 15 10" {...common} />
          </>
        );
      case 'close':
        return (
          <>
            <Line x1="18" y1="6" x2="6" y2="18" {...common} />
            <Line x1="6" y1="6" x2="18" y2="18" {...common} />
          </>
        );
      case 'alert-circle':
        return (
          <>
            <Circle cx="12" cy="12" r="9" {...common} />
            <Line x1="12" y1="8" x2="12" y2="12" {...common} />
            <Line x1="12" y1="16" x2="12.01" y2="16" {...common} />
          </>
        );
      case 'info':
        return (
          <>
            <Circle cx="12" cy="12" r="9" {...common} />
            <Line x1="12" y1="16" x2="12" y2="12" {...common} />
            <Line x1="12" y1="8" x2="12.01" y2="8" {...common} />
          </>
        );
      case 'wifi-off':
        return (
          <>
            <Line x1="2" y1="2" x2="22" y2="22" {...common} />
            <Path d="M8.5 16.5a5 5 0 0 1 7 0" {...common} />
            <Path d="M5 12.55a11 11 0 0 1 5.17-2.39" {...common} />
            <Path d="M10.71 5.05A16 16 0 0 1 22.58 9" {...common} />
            <Path d="M1.42 9a15.91 15.91 0 0 1 4.7-2.88" {...common} />
            <Line x1="12" y1="20" x2="12.01" y2="20" {...common} />
          </>
        );
      case 'sun':
        return (
          <>
            <Circle cx="12" cy="12" r="4" {...common} />
            <Line x1="12" y1="2" x2="12" y2="4" {...common} />
            <Line x1="12" y1="20" x2="12" y2="22" {...common} />
            <Line x1="4.93" y1="4.93" x2="6.34" y2="6.34" {...common} />
            <Line x1="17.66" y1="17.66" x2="19.07" y2="19.07" {...common} />
            <Line x1="2" y1="12" x2="4" y2="12" {...common} />
            <Line x1="20" y1="12" x2="22" y2="12" {...common} />
            <Line x1="4.93" y1="19.07" x2="6.34" y2="17.66" {...common} />
            <Line x1="17.66" y1="6.34" x2="19.07" y2="4.93" {...common} />
          </>
        );
      case 'moon':
        return (
          <Path
            d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"
            {...common}
          />
        );
      case 'monitor':
        return (
          <>
            <Rect x="2" y="3" width="20" height="14" rx="2" {...common} />
            <Line x1="8" y1="21" x2="16" y2="21" {...common} />
            <Line x1="12" y1="17" x2="12" y2="21" {...common} />
          </>
        );
      case 'globe':
        return (
          <>
            <Circle cx="12" cy="12" r="9" {...common} />
            <Line x1="3" y1="12" x2="21" y2="12" {...common} />
            <Path
              d="M12 3a14 14 0 0 1 3.5 9 14 14 0 0 1-3.5 9 14 14 0 0 1-3.5-9A14 14 0 0 1 12 3z"
              {...common}
            />
          </>
        );
      case 'log-out':
        return (
          <>
            <Path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" {...common} />
            <Polyline points="16 17 21 12 16 7" {...common} />
            <Line x1="21" y1="12" x2="9" y2="12" {...common} />
          </>
        );
      case 'refresh':
        return (
          <>
            <Polyline points="23 4 23 10 17 10" {...common} />
            <Path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" {...common} />
          </>
        );
      case 'inbox':
        return (
          <>
            <Polyline points="22 12 16 12 14 15 10 15 8 12 2 12" {...common} />
            <Path
              d="M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"
              {...common}
            />
          </>
        );
      case 'sparkles':
        return (
          <>
            <Path
              d="M12 3l1.8 4.2L18 9l-4.2 1.8L12 15l-1.8-4.2L6 9l4.2-1.8L12 3z"
              {...common}
            />
            <Path
              d="M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15z"
              {...common}
            />
          </>
        );
      case 'shield':
        return (
          <Path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" {...common} />
        );
      case 'more-horizontal':
        return (
          <>
            <Circle cx="6" cy="12" r="1.4" fill={stroke} stroke="none" />
            <Circle cx="12" cy="12" r="1.4" fill={stroke} stroke="none" />
            <Circle cx="18" cy="12" r="1.4" fill={stroke} stroke="none" />
          </>
        );
    }
  };

  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      accessible={false}
      importantForAccessibility="no"
      testID={testID ?? `icon-${name}`}>
      {renderGlyph()}
    </Svg>
  );
}
