import React from 'react';
import {Text as RNText} from 'react-native';
import {act, fireEvent, render} from '@testing-library/react-native';

import {ThemeProvider} from '@shared/theme';
import {
  ActionSheet,
  BottomSheet,
  Button,
  ConfirmDialog,
  ToastProvider,
  useToast,
} from '@shared/ui';

function ToastTrigger({onUndo}: {onUndo: () => void}) {
  const toast = useToast();
  return (
    <Button
      label="Trigger toast"
      testID="trigger-toast"
      onPress={() =>
        toast.show({
          message: 'Item deleted',
          tone: 'info',
          duration: 5000,
          action: {label: 'Undo', onPress: onUndo},
        })
      }
    />
  );
}

describe('shared feedback and overlay UI', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('shows Toast, fires Undo action, and dismisses cleanly', () => {
    const onUndo = jest.fn();
    const {getByTestId, getByText, queryByTestId} = render(
      <ThemeProvider>
        <ToastProvider>
          <ToastTrigger onUndo={onUndo} />
        </ToastProvider>
      </ThemeProvider>,
    );

    expect(queryByTestId('toast-banner')).toBeNull();
    fireEvent.press(getByTestId('trigger-toast'));
    expect(getByTestId('toast-banner')).toBeTruthy();
    expect(getByText('Item deleted')).toBeTruthy();

    fireEvent.press(getByTestId('toast-action-btn'));
    expect(onUndo).toHaveBeenCalledTimes(1);
    expect(queryByTestId('toast-banner')).toBeNull();
  });

  it('auto-dismisses Toast after duration and supports manual dismiss', () => {
    const {getByTestId, queryByTestId} = render(
      <ThemeProvider>
        <ToastProvider>
          <ToastTrigger onUndo={jest.fn()} />
        </ToastProvider>
      </ThemeProvider>,
    );

    fireEvent.press(getByTestId('trigger-toast'));
    expect(getByTestId('toast-banner')).toBeTruthy();

    fireEvent.press(getByTestId('toast-dismiss-btn'));
    expect(queryByTestId('toast-banner')).toBeNull();

    fireEvent.press(getByTestId('trigger-toast'));
    act(() => {
      jest.advanceTimersByTime(5100);
    });
    expect(queryByTestId('toast-banner')).toBeNull();
  });

  it('handles ConfirmDialog cancel, confirm, and loading lock', () => {
    const onCancel = jest.fn();
    const onConfirm = jest.fn();

    const {getByTestId, getByText, rerender, queryByTestId} = render(
      <ThemeProvider>
        <ConfirmDialog
          visible={false}
          title="Delete item?"
          message="This cannot be undone."
          confirmLabel="Delete"
          cancelLabel="Cancel"
          destructive
          icon="trash"
          onCancel={onCancel}
          onConfirm={onConfirm}
        />
      </ThemeProvider>,
    );

    expect(queryByTestId('confirm-dialog')).toBeNull();

    rerender(
      <ThemeProvider>
        <ConfirmDialog
          visible
          title="Delete item?"
          message="This cannot be undone."
          confirmLabel="Delete"
          cancelLabel="Cancel"
          destructive
          icon="trash"
          onCancel={onCancel}
          onConfirm={onConfirm}
        />
      </ThemeProvider>,
    );

    expect(getByText('Delete item?')).toBeTruthy();
    fireEvent.press(getByTestId('confirm-dialog-cancel'));
    expect(onCancel).toHaveBeenCalledTimes(1);

    fireEvent.press(getByTestId('confirm-dialog-confirm'));
    expect(onConfirm).toHaveBeenCalledTimes(1);

    rerender(
      <ThemeProvider>
        <ConfirmDialog
          visible
          title="Delete item?"
          confirmLabel="Delete"
          loading
          onCancel={onCancel}
          onConfirm={onConfirm}
        />
      </ThemeProvider>,
    );

    expect(getByTestId('confirm-dialog-confirm-spinner')).toBeTruthy();
  });

  it('renders BottomSheet and ActionSheet options and closes on select or cancel', () => {
    const onClose = jest.fn();
    const onMark = jest.fn();
    const onDelete = jest.fn();

    const {getByTestId, getByText, rerender, queryByTestId} = render(
      <ThemeProvider>
        <BottomSheet visible={false} onClose={onClose} title="Sheet">
          <RNText>Body</RNText>
        </BottomSheet>
      </ThemeProvider>,
    );
    expect(queryByTestId('bottom-sheet')).toBeNull();

    rerender(
      <ThemeProvider>
        <ActionSheet
          visible
          onClose={onClose}
          title="Item options"
          subtitle="General"
          cancelLabel="Cancel"
          options={[
            {
              id: 'mark',
              label: 'Mark as done',
              icon: 'check-circle',
              selected: true,
              onPress: onMark,
            },
            {
              id: 'delete',
              label: 'Delete item',
              icon: 'trash',
              destructive: true,
              onPress: onDelete,
            },
          ]}
        />
      </ThemeProvider>,
    );

    expect(getByText('Item options')).toBeTruthy();
    fireEvent.press(getByTestId('action-sheet-opt-mark'));
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onMark).toHaveBeenCalledTimes(1);

    fireEvent.press(getByTestId('action-sheet-cancel'));
    expect(onClose).toHaveBeenCalledTimes(2);
  });
});
