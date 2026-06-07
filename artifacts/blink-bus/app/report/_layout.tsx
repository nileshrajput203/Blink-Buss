import { Stack } from 'expo-router';
import React from 'react';
import { useColors } from '@/hooks/useColors';

export default function ReportLayout() {
  const colors = useColors();
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: colors.card },
        headerTintColor: colors.primary,
        headerTitleStyle: { fontFamily: 'Inter_600SemiBold', color: colors.foreground },
        headerBackTitle: 'Reports',
      }}
    >
      <Stack.Screen name="ledger" options={{ title: 'Account Ledger' }} />
      <Stack.Screen name="outstanding" options={{ title: 'Outstanding Bills' }} />
      <Stack.Screen name="ageing" options={{ title: 'Ageing Report' }} />
      <Stack.Screen name="stock-summary" options={{ title: 'Stock Summary' }} />
      <Stack.Screen name="register" options={{ title: 'Voucher Register' }} />
      <Stack.Screen name="gst" options={{ title: 'GST Summary' }} />
    </Stack>
  );
}
