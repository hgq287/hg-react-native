import React, {useEffect, useRef} from 'react';
import {Animated, StyleSheet, View} from 'react-native';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {useSafeAreaInsets} from 'react-native-safe-area-context';

import {HomeScreen} from '@features/home';
import {NotificationsScreen, useNotifications} from '@features/notifications';
import {ProfileScreen} from '@features/profile';
import {SettingsScreen} from '@features/settings';
import {useTranslation} from '@shared/i18n';
import {useTheme} from '@shared/theme';
import {Icon, IconName} from '@shared/ui';
import {motionSprings, useReducedMotion} from '@shared/ui/motion';
import type {
  AppTabParamList,
  HomeStackParamList,
  NotificationsStackParamList,
  ProfileStackParamList,
} from './types';

const Tab = createBottomTabNavigator<AppTabParamList>();
const HomeStack = createNativeStackNavigator<HomeStackParamList>();
const NotificationsStack =
  createNativeStackNavigator<NotificationsStackParamList>();
const ProfileStack = createNativeStackNavigator<ProfileStackParamList>();

function HomeNavigator() {
  const {theme, isDark} = useTheme();
  return (
    <HomeStack.Navigator
      screenOptions={{
        headerShown: false,
        statusBarStyle: isDark ? 'light' : 'dark',
        contentStyle: {backgroundColor: theme.colors.canvas},
      }}>
      <HomeStack.Screen name="Home" component={HomeScreen} />
    </HomeStack.Navigator>
  );
}

function NotificationsNavigator() {
  const {theme, isDark} = useTheme();
  return (
    <NotificationsStack.Navigator
      screenOptions={{
        headerShown: false,
        statusBarStyle: isDark ? 'light' : 'dark',
        contentStyle: {backgroundColor: theme.colors.canvas},
      }}>
      <NotificationsStack.Screen
        name="Notifications"
        component={NotificationsScreen}
      />
    </NotificationsStack.Navigator>
  );
}

function ProfileNavigator() {
  const {theme, isDark} = useTheme();
  return (
    <ProfileStack.Navigator
      screenOptions={{
        headerShown: false,
        statusBarStyle: isDark ? 'light' : 'dark',
        contentStyle: {backgroundColor: theme.colors.canvas},
      }}>
      <ProfileStack.Screen name="Profile" component={ProfileScreen} />
      <ProfileStack.Screen name="Settings" component={SettingsScreen} />
    </ProfileStack.Navigator>
  );
}

function TabIcon({
  name,
  focused,
  showDot = false,
}: {
  name: IconName;
  focused: boolean;
  showDot?: boolean;
}) {
  const {theme} = useTheme();
  const reducedMotion = useReducedMotion();
  const pop = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (!focused || reducedMotion) {
      pop.setValue(1);
      return;
    }
    pop.setValue(0.86);
    Animated.spring(pop, {toValue: 1, ...motionSprings.release}).start();
  }, [focused, reducedMotion, pop]);

  return (
    <Animated.View
      style={[
        styles.iconPill,
        {transform: [{scale: pop}]},
        focused && {
          backgroundColor: theme.colors.primaryTint,
          borderRadius: theme.radii.full,
        },
      ]}>
      <Icon
        name={name}
        size={21}
        strokeWidth={focused ? 2 : 1.7}
        color={focused ? theme.colors.primary : theme.colors.textMuted}
      />
      {showDot ? (
        <View
          style={[
            styles.dot,
            {
              backgroundColor: theme.colors.primary,
              borderColor: theme.colors.tabBarBg,
            },
          ]}
        />
      ) : null}
    </Animated.View>
  );
}

export default function AppTabs() {
  const {theme} = useTheme();
  const {t} = useTranslation();
  const insets = useSafeAreaInsets();
  const {unreadCount} = useNotifications();
  const bottomPad = Math.max(insets.bottom, 10);

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.textMuted,
        tabBarLabelStyle: {
          fontFamily: theme.fonts.semibold,
          fontSize: 11,
          lineHeight: 14,
          marginTop: 2,
        },
        tabBarStyle: {
          backgroundColor: theme.colors.tabBarBg,
          borderTopColor: theme.colors.border,
          borderTopWidth: theme.isDark ? 1 : StyleSheet.hairlineWidth,
          paddingTop: 8,
          paddingBottom: bottomPad,
          height: 62 + bottomPad,
        },
      }}>
      <Tab.Screen
        name="HomeTab"
        component={HomeNavigator}
        options={{
          title: t('tabs.home'),
          tabBarButtonTestID: 'tab-home',
          tabBarAccessibilityLabel: t('tabs.home'),
          tabBarIcon: ({focused}) => <TabIcon name="home" focused={focused} />,
        }}
      />
      <Tab.Screen
        name="NotificationsTab"
        component={NotificationsNavigator}
        options={{
          title: t('tabs.notifications'),
          tabBarButtonTestID: 'tab-notifications',
          tabBarAccessibilityLabel: t('tabs.notifications'),
          tabBarIcon: ({focused}) => (
            <TabIcon name="bell" focused={focused} showDot={unreadCount > 0} />
          ),
        }}
      />
      <Tab.Screen
        name="ProfileTab"
        component={ProfileNavigator}
        options={{
          title: t('tabs.profile'),
          tabBarButtonTestID: 'tab-profile',
          tabBarAccessibilityLabel: t('tabs.profile'),
          tabBarIcon: ({focused}) => <TabIcon name="user" focused={focused} />,
        }}
      />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  iconPill: {
    width: 44,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: {
    position: 'absolute',
    top: 3,
    right: 8,
    width: 8,
    height: 8,
    borderRadius: 4,
    borderWidth: 1.5,
  },
});
