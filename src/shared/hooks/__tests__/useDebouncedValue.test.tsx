import React from 'react';
import {Text} from 'react-native';
import {act, render} from '@testing-library/react-native';

import {useDebouncedValue} from '../useDebouncedValue';

function Probe({value, delay}: {value: string; delay: number}) {
  const debounced = useDebouncedValue(value, delay);
  return <Text testID="debounced">{debounced}</Text>;
}

describe('useDebouncedValue', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('emits only the latest value after the debounce window', () => {
    const {getByTestId, rerender} = render(<Probe value="a" delay={250} />);
    expect(getByTestId('debounced').props.children).toBe('a');

    rerender(<Probe value="ab" delay={250} />);
    act(() => {
      jest.advanceTimersByTime(150);
    });
    expect(getByTestId('debounced').props.children).toBe('a');

    rerender(<Probe value="abc" delay={250} />);
    act(() => {
      jest.advanceTimersByTime(250);
    });
    expect(getByTestId('debounced').props.children).toBe('abc');
  });
});
