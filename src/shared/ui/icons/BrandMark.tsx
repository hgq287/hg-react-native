import React from 'react';
import {StyleSheet, View} from 'react-native';
import Svg, {Circle, Path} from 'react-native-svg';

export type BrandMarkProps = {
  size?: number;
  ringColor?: string;
  testID?: string;
};

export function BrandMark({
  size = 48,
  ringColor,
  testID = 'brand-mark',
}: BrandMarkProps) {
  const svg = (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 480 480"
      testID={testID}
      accessibilityLabel="hg logo">
      <Circle cx="240" cy="240" r="240" fill="#000000" />
      <Path
        d="M 254 176 C 256 124, 300 90, 382 82 C 386 120, 378 152, 360 176 Z"
        fill="#FFFFFF"
      />
      <Path
        d="M 278 174 C 292 138, 320 116, 356 102"
        fill="none"
        stroke="#000000"
        strokeWidth="11"
        strokeLinecap="round"
      />
      <Path
        d="M 85 130 H 120 V 208 C 130 194, 146 187, 165 187 C 193 187, 208 205, 208 238 V 316 H 173 V 243 C 173 224, 165 215, 150 215 C 133 215, 120 228, 120 247 V 316 H 85 Z"
        fill="#FFFFFF"
      />
      <Path
        d="M 282 187 C 245 187, 221 213, 221 249 C 221 285, 245 311, 281 311 C 297 311, 310 305, 318 294 V 312 C 318 332, 304 344, 279 344 C 262 344, 247 339, 236 332 L 222 355 C 237 367, 258 373, 284 373 C 327 373, 352 349, 352 309 V 190 H 319 V 205 C 310 193, 297 187, 282 187 Z M 286 216 C 305 216, 318 230, 318 249 C 318 268, 305 282, 286 282 C 267 282, 255 268, 255 249 C 255 230, 267 216, 286 216 Z"
        fill="#FFFFFF"
        fillRule="evenodd"
      />
      <Circle cx="340" cy="180" r="53" fill="#000000" />
      <Circle
        cx="340"
        cy="180"
        r="41"
        fill="#000000"
        stroke="#FFFFFF"
        strokeWidth="8"
      />
      <Path
        d="M 335 154 V 186 H 355"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );

  if (!ringColor) {
    return svg;
  }

  return (
    <View
      style={[
        styles.ring,
        {
          borderColor: ringColor,
          borderRadius: (size + 2) / 2,
        },
      ]}>
      {svg}
    </View>
  );
}

const styles = StyleSheet.create({
  ring: {
    borderWidth: 1,
    overflow: 'hidden',
  },
});
