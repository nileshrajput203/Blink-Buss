import { Stack } from 'expo-router';
import React from 'react';
import { useColors } from '@/hooks/useColors';

export default function MasterLayout() {
  const colors = useColors();
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: colors.card },
        headerTintColor: colors.primary,
        headerTitleStyle: { fontFamily: 'Inter_600SemiBold', color: colors.foreground },
        headerBackTitle: 'Masters',
      }}
    >
      <Stack.Screen name="parties" options={{ title: 'Parties' }} />
      <Stack.Screen name="new-party" options={{ title: 'New Party', presentation: 'modal' }} />
      <Stack.Screen name="items" options={{ title: 'Items' }} />
      <Stack.Screen name="new-item" options={{ title: 'New Item', presentation: 'modal' }} />
      <Stack.Screen name="salesmen" options={{ title: 'Salesmen' }} />
    </Stack>
  );
}
