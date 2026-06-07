import { Stack } from 'expo-router';
import React from 'react';
import { useColors } from '@/hooks/useColors';

export default function VoucherLayout() {
  const colors = useColors();
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: colors.card },
        headerTintColor: colors.primary,
        headerTitleStyle: { fontFamily: 'Inter_600SemiBold', color: colors.foreground },
        headerBackTitle: 'Back',
      }}
    >
      <Stack.Screen name="new-invoice" options={{ title: 'New Sales Invoice' }} />
      <Stack.Screen name="new-purchase" options={{ title: 'New Purchase Voucher' }} />
      <Stack.Screen name="new-receipt" options={{ title: 'New Receipt' }} />
      <Stack.Screen name="new-quotation" options={{ title: 'New Quotation' }} />
      <Stack.Screen name="[id]" options={{ title: 'Voucher Detail' }} />
    </Stack>
  );
}
