import React from 'react';
import {StyleSheet, View} from 'react-native';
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
  return (
    <HomeStack.Navigator screenOptions={{headerShown: false}}>
      <HomeStack.Screen name="Home" component={HomeScreen} />
    </HomeStack.Navigator>
  );
}

function NotificationsNavigator() {
  return (
    <NotificationsStack.Navigator screenOptions={{headerShown: false}}>
      <NotificationsStack.Screen
        name="Notifications"
        component={NotificationsScreen}
      />
    </NotificationsStack.Navigator>
  );
}

function ProfileNavigator() {
  return (
    <ProfileStack.Navigator screenOptions={{headerShown: false}}>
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
  return (
    <View style={styles.iconWrap}>
      <Icon
        name={name}
        size={22}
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
    </View>
  );
}

export default function AppTabs() {
  const {theme} = useTheme();
  const {t} = useTranslation();
  const insets = useSafeAreaInsets();
  const {unreadCount} = useNotifications();

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.textMuted,
        tabBarLabelStyle: theme.typography.caption,
        tabBarStyle: {
          backgroundColor: theme.colors.tabBarBg,
          borderTopColor: theme.colors.border,
          borderTopWidth: StyleSheet.hairlineWidth,
          paddingTop: 6,
          paddingBottom: Math.max(insets.bottom, 8),
          height: 58 + Math.max(insets.bottom, 8),
        },
      }}>
      <Tab.Screen
        name="HomeTab"
        component={HomeNavigator}
        options={{
          title: t('tabs.home'),
          tabBarIcon: ({focused}) => <TabIcon name="home" focused={focused} />,
        }}
      />
      <Tab.Screen
        name="NotificationsTab"
        component={NotificationsNavigator}
        options={{
          title: t('tabs.notifications'),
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
          tabBarIcon: ({focused}) => <TabIcon name="user" focused={focused} />,
        }}
      />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  iconWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: {
    position: 'absolute',
    top: -1,
    right: -3,
    width: 8,
    height: 8,
    borderRadius: 4,
    borderWidth: 1.5,
  },
});
