import React from 'react';
import {StyleSheet, Text as RNText} from 'react-native';
import {render} from '@testing-library/react-native';

import {ScalePressable, splitScalePressableStyle} from '../ScalePressable';

type Node = {
  props: {style?: unknown; testID?: string};
  parent: Node | null;
};

function flat(style: unknown): Record<string, unknown> {
  return (StyleSheet.flatten(style as never) ?? {}) as Record<string, unknown>;
}

// Walk up from a child to the nearest view that lays out the children.
function parentStyleOf(node: unknown): Record<string, unknown> {
  let current = (node as Node).parent;
  while (current) {
    const style = flat(current.props.style);
    if (Object.keys(style).length > 0) {
      return style;
    }
    current = current.parent;
  }
  return {};
}

describe('ScalePressable layout', () => {
  it('applies row layout styles to the view that directly wraps children', () => {
    const {getByText} = render(
      <ScalePressable
        testID="row-press"
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8,
          padding: 12,
        }}>
        <RNText>Left</RNText>
        <RNText>Right</RNText>
      </ScalePressable>,
    );

    const wrapper = parentStyleOf(getByText('Left'));
    expect(wrapper.flexDirection).toBe('row');
    expect(wrapper.alignItems).toBe('center');
    expect(wrapper.justifyContent).toBe('space-between');
    expect(wrapper.gap).toBe(8);
    expect(wrapper.padding).toBe(12);
  });

  it('keeps outer layout styles on the pressable and fills it when flexed', () => {
    const {getByTestId} = render(
      <ScalePressable
        testID="flex-press"
        style={{flex: 1, marginTop: 10, alignSelf: 'stretch', padding: 4}}>
        <RNText>Grow</RNText>
      </ScalePressable>,
    );

    const outer = flat(getByTestId('flex-press').props.style);
    expect(outer.flex).toBe(1);
    expect(outer.marginTop).toBe(10);
    expect(outer.alignSelf).toBe('stretch');
    expect(outer.padding).toBeUndefined();
  });

  it('splits outer placement styles from inner visual styles', () => {
    const {outer, inner} = splitScalePressableStyle([
      {flexDirection: 'row', backgroundColor: '#fff', width: 40, height: 40},
      {marginHorizontal: 6, flexGrow: 1},
    ]);
    expect(outer).toEqual({marginHorizontal: 6, flexGrow: 1});
    expect(inner).toMatchObject({
      flexDirection: 'row',
      backgroundColor: '#fff',
      width: 40,
      height: 40,
      flexGrow: 1,
    });
  });
});
