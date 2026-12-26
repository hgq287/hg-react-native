import React, {useCallback, useRef, useState} from 'react';
import {
  FlatList,
  NativeScrollEvent,
  NativeSyntheticEvent,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';

import {useContainer} from '@app/ContainerContext';
import type {AuthStackParamList} from '@navigation/types';
import {setOnboardingDonePreference} from '@redux/slices/preferencesSlice';
import {useAppDispatch} from '@redux/store';
import {TranslationKey, useTranslation} from '@shared/i18n';
import {useTheme} from '@shared/theme';
import {
  Button,
  OnboardingApiIllustration,
  OnboardingArchitectureIllustration,
  OnboardingThemeIllustration,
  ScalePressable,
  Screen,
  Text,
} from '@shared/ui';

type SlideKey = 'architecture' | 'api' | 'themes';

type Slide = {
  key: SlideKey;
  titleKey: TranslationKey;
  bodyKey: TranslationKey;
  renderIllustration: () => React.ReactNode;
};

const SLIDES: Slide[] = [
  {
    key: 'architecture',
    titleKey: 'onboarding.slide1Title',
    bodyKey: 'onboarding.slide1Body',
    renderIllustration: () => <OnboardingArchitectureIllustration size={188} />,
  },
  {
    key: 'api',
    titleKey: 'onboarding.slide2Title',
    bodyKey: 'onboarding.slide2Body',
    renderIllustration: () => <OnboardingApiIllustration size={188} />,
  },
  {
    key: 'themes',
    titleKey: 'onboarding.slide3Title',
    bodyKey: 'onboarding.slide3Body',
    renderIllustration: () => <OnboardingThemeIllustration size={188} />,
  },
];

type Props = {
  onComplete?: () => void;
};

export function OnboardingScreen({onComplete}: Props) {
  const {width} = useWindowDimensions();
  const {theme} = useTheme();
  const {t} = useTranslation();
  const dispatch = useAppDispatch();
  const {settingsRepo, analytics} = useContainer();
  const navigation =
    useNavigation<NativeStackNavigationProp<AuthStackParamList>>();
  const listRef = useRef<FlatList<Slide>>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const isLast = activeIndex === SLIDES.length - 1;

  const finishOnboarding = useCallback(
    (source: 'skip' | 'complete') => {
      settingsRepo.setOnboardingDone(true);
      dispatch(setOnboardingDonePreference(true));
      analytics.track('onboarding.finished', {source});
      if (onComplete) {
        onComplete();
      } else {
        navigation.replace('Welcome');
      }
    },
    [settingsRepo, dispatch, analytics, onComplete, navigation],
  );

  const handleNext = () => {
    if (isLast) {
      finishOnboarding('complete');
      return;
    }
    const next = activeIndex + 1;
    setActiveIndex(next);
    listRef.current?.scrollToIndex({index: next, animated: true});
  };

  const handleScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (width <= 0) {
      return;
    }
    const index = Math.round(e.nativeEvent.contentOffset.x / width);
    const clamped = Math.max(0, Math.min(SLIDES.length - 1, index));
    setActiveIndex(clamped);
  };

  return (
    <Screen padded={false}>
      <View
        style={[
          styles.topBar,
          {
            paddingHorizontal: theme.spacing.lg,
            paddingTop: theme.spacing.sm,
          },
        ]}>
        <ScalePressable
          accessibilityRole="button"
          accessibilityLabel={t('onboarding.skip')}
          testID="onboarding-skip-btn"
          onPress={() => finishOnboarding('skip')}
          style={{
            paddingVertical: theme.spacing.xs,
            paddingHorizontal: theme.spacing.sm,
          }}>
          <Text variant="bodyMedium" tone="secondary">
            {t('onboarding.skip')}
          </Text>
        </ScalePressable>
      </View>

      <FlatList
        ref={listRef}
        data={SLIDES}
        keyExtractor={item => item.key}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={handleScrollEnd}
        getItemLayout={(_, index) => ({
          length: width,
          offset: width * index,
          index,
        })}
        renderItem={({item}) => (
          <View
            style={[
              styles.slide,
              {
                width,
                paddingHorizontal: theme.spacing.xl,
                gap: theme.spacing.lg,
              },
            ]}>
            <View style={styles.illustrationWrap}>
              {item.renderIllustration()}
            </View>
            <View style={[styles.copyWrap, {gap: theme.spacing.sm}]}>
              <Text variant="title" style={styles.centerText}>
                {t(item.titleKey)}
              </Text>
              <Text variant="body" tone="secondary" style={styles.centerText}>
                {t(item.bodyKey)}
              </Text>
            </View>
          </View>
        )}
      />

      <View
        style={[
          styles.footer,
          {
            paddingHorizontal: theme.spacing.xl,
            paddingBottom: theme.spacing.xl,
            gap: theme.spacing.lg,
          },
        ]}>
        <View style={[styles.dots, {gap: theme.spacing.xs}]}>
          {SLIDES.map((slide, idx) => {
            const active = idx === activeIndex;
            return (
              <View
                key={slide.key}
                testID={`onboarding-dot-${idx}`}
                style={[
                  styles.dot,
                  active ? styles.dotActive : styles.dotInactive,
                  {
                    backgroundColor: active
                      ? theme.colors.primary
                      : theme.colors.borderStrong,
                  },
                ]}
              />
            );
          })}
        </View>

        <Button
          testID="onboarding-next-btn"
          label={isLast ? t('onboarding.getStarted') : t('onboarding.next')}
          fullWidth
          onPress={handleNext}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  slide: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  illustrationWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  copyWrap: {
    maxWidth: 320,
    alignItems: 'center',
  },
  centerText: {
    textAlign: 'center',
  },
  footer: {
    width: '100%',
  },
  dots: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: {
    height: 8,
    borderRadius: 4,
  },
  dotActive: {
    width: 24,
  },
  dotInactive: {
    width: 8,
  },
});
