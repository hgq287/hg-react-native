import React from 'react';
import {StyleSheet, View} from 'react-native';

import {useTranslation} from '@shared/i18n';
import {useTheme} from '@shared/theme';
import {Button} from './Button';
import {Icon} from './icons/Icon';
import {Text} from './Text';

type Props = {
  children: React.ReactNode;
  onError?: (error: Error) => void;
};

type State = {
  error: Error | null;
};

function FallbackView({error, onReset}: {error: Error; onReset: () => void}) {
  const {theme} = useTheme();
  const {t} = useTranslation();

  return (
    <View
      style={[
        styles.container,
        {backgroundColor: theme.colors.canvas, padding: theme.spacing.xl},
      ]}>
      <View
        style={[
          styles.iconWrap,
          {
            backgroundColor: theme.colors.dangerTint,
            borderRadius: theme.radii.full,
          },
        ]}>
        <Icon name="alert-circle" size={28} color={theme.colors.danger} />
      </View>
      <Text
        variant="title"
        align="center"
        style={{marginTop: theme.spacing.md}}>
        {t('common.somethingWentWrong')}
      </Text>
      <Text
        variant="body"
        tone="muted"
        align="center"
        style={{marginTop: theme.spacing.xs}}>
        {error.message || t('common.unexpectedError')}
      </Text>
      <Button
        label={t('common.retry')}
        onPress={onReset}
        icon="refresh"
        style={{marginTop: theme.spacing.lg}}
      />
    </View>
  );
}

export class AppErrorBoundary extends React.Component<Props, State> {
  state: State = {error: null};

  static getDerivedStateFromError(error: Error): State {
    return {error};
  }

  componentDidCatch(error: Error): void {
    this.props.onError?.(error);
  }

  private handleReset = () => {
    this.setState({error: null});
  };

  render(): React.ReactNode {
    if (this.state.error) {
      return (
        <FallbackView error={this.state.error} onReset={this.handleReset} />
      );
    }
    return this.props.children;
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrap: {
    width: 64,
    height: 64,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
