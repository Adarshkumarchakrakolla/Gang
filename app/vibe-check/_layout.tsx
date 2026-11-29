import React from 'react';
import { Stack } from 'expo-router';
import { COLORS } from '../../constants/theme';

export default function VibeCheckLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: COLORS.background },
      }}
    >
      <Stack.Screen name="[gangId]" />
      <Stack.Screen name="list" />
      <Stack.Screen name="submitted" />
    </Stack>
  );
}
