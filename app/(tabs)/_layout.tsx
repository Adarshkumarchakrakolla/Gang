import React from 'react';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, BORDERS } from '../../constants/theme';
import { triggerHaptic } from '../../lib/haptics';
import { playSound } from '../../lib/sounds';

export default function TabsLayout() {
  return (
    <Tabs
      screenListeners={{
        tabPress: () => {
          triggerHaptic('selection');
          playSound('tap');
        },
      }}
      screenOptions={{
        headerStyle: { backgroundColor: COLORS.background },
        headerTintColor: COLORS.textPrimary,
        headerTitleStyle: { fontWeight: 'bold' },
        tabBarStyle: {
          backgroundColor: COLORS.surface,
          borderTopWidth: BORDERS.width,
          borderTopColor: BORDERS.color,
          height: 60,
          paddingBottom: 8,
          paddingTop: 8,
        },
        tabBarActiveTintColor: COLORS.textPrimary,
        tabBarInactiveTintColor: COLORS.textMuted,
        tabBarLabelStyle: { fontWeight: '800', fontSize: 11 },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          headerShown: false,
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="home" color={typeof color === 'string' ? color : COLORS.textPrimary} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="discover"
        options={{
          title: 'Discover',
          headerShown: false,
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="compass" color={typeof color === 'string' ? color : COLORS.textPrimary} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="chats"
        options={{
          title: 'Chats',
          headerShown: false,
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="chatbubbles" color={typeof color === 'string' ? color : COLORS.textPrimary} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="my-gangs"
        options={{
          title: 'My Gangs',
          headerShown: false,
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="people" color={typeof color === 'string' ? color : COLORS.textPrimary} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          headerShown: false,
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="person" color={typeof color === 'string' ? color : COLORS.textPrimary} size={size} />
          ),
        }}
      />
    </Tabs>
  );
}
