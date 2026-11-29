import React from 'react';
import { Stack } from 'expo-router';
import { COLORS } from '../../constants/theme';

export default function GangLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: COLORS.background },
      }}
    >
      <Stack.Screen name="[id]" />
      <Stack.Screen name="create" />
      <Stack.Screen name="preferences" />
      <Stack.Screen name="questionnaire" />
      <Stack.Screen name="success" />
    </Stack>
  );
}
