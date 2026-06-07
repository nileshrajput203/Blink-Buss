import { useLocalSearchParams } from 'expo-router';
import React, { useMemo } from 'react';
import { FlatList, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { EmptyState } from '@/components/EmptyState';
import { useAppData } from '@/context/AppDataContext';
import { useColors } from '@/hooks/useColors';
import { formatCurrency, todayISO, daysDiff } from '@/utils/format';

const BUCKETS = [
  { label: 'Current', min: 0, max: 30 },
  { label: '31-60', min: 31, max: 60 },
  { label: '61-90', min: 61, max: 90 },
  { label: '90+', min: 91, max: 99999 },
];

export default function AgeingScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { mode } = useLocalSearchParams<{ mode?: string }>();
  const isReceivable = mode !== 'payable';
  const { vouchers } = useAppData();
  const today = todayISO();
  const accentColor = isReceivable ? '#0B7A75' : '#EF4444';

  const rows = useMemo(() => {
    const vtype = isReceivable ? 'sales-invoice' : 'purchase';
    const active = vouchers.filter(v => v.type === vtype && v.status === 'active');
    const partyMap: Record<string, { partyName: string; buckets: [number, number, number, number]; total: number }> = {};

    for (const v of active) {
      const age = daysDiff(v.date, today);
      if (!partyMap[v.partyId]) partyMap[v.partyId] = { partyName: v.partyName, buckets: [0, 0, 0, 0], total: 0 };
      const entry = partyMap[v.partyId]!;
      entry.total += v.grandTotal;
      if (age <= 30) entry.buckets[0] += v.grandTotal;
      else if (age <= 60) entry.buckets[1] += v.grandTotal;
      else if (age <= 90) entry.buckets[2] += v.grandTotal;
      else entry.buckets[3] += v.grandTotal;
    }

    return Object.entries(partyMap).map(([id, d]) => ({ partyId: id, ...d }));
  }, [vouchers, today, isReceivable]);

  const totals: [number, number, number, number] = [0, 0, 0, 0];
  for (const r of rows) {
    r.buckets.forEach((b, i) => { totals[i] += b; });
  }
  const grandTotal = totals.reduce((s, t) => s + t, 0);

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      {/* Summary card */}
      <View style={[styles.summaryCard, { backgroundColor: accentColor }]}>
        <Text style={styles.summaryTitle}>{isReceivable ? 'Ageing Receivables' : 'Ageing Payables'}</Text>
        <Text style={styles.summaryAmt}>{formatCurrency(grandTotal)}</Text>
        <Text style={styles.summaryCount}>{rows.length} parties</Text>
      </View>

      {/* Bucket totals */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.bucketRow}>
        {BUCKETS.map((b, i) => (
          <View key={b.label} style={[styles.bucketCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.bucketLabel, { color: colors.mutedForeground }]}>{b.label} days</Text>
            <Text style={[styles.bucketAmt, { color: i === 0 ? colors.success : i === 3 ? colors.destructive : colors.warning }]}>
              {formatCurrency(totals[i]!)}
            </Text>
          </View>
        ))}
      </ScrollView>

      {/* Party list */}
      <FlatList
        data={rows}
        keyExtractor={r => r.partyId}
        contentContainerStyle={{ padding: 16, gap: 10, paddingBottom: insets.bottom + 20 }}
        renderItem={({ item: r }) => (
          <View style={[styles.partyCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.partyHeader}>
              <View style={[styles.avatar, { backgroundColor: accentColor + '20' }]}>
                <Text style={[styles.avatarText, { color: accentColor }]}>{r.partyName[0]?.toUpperCase()}</Text>
              </View>
              <Text style={[styles.partyName, { color: colors.foreground }]}>{r.partyName}</Text>
              <Text style={[styles.partyTotal, { color: accentColor }]}>{formatCurrency(r.total)}</Text>
            </View>
            <View style={styles.bucketBreakdown}>
              {BUCKETS.map((b, i) => r.buckets[i]! > 0 && (
                <View key={b.label} style={styles.bucketItem}>
                  <Text style={[styles.bucketItemLabel, { color: colors.mutedForeground }]}>{b.label}d</Text>
                  <Text style={[styles.bucketItemAmt, { color: i === 0 ? colors.success : i === 3 ? colors.destructive : colors.warning }]}>
                    {formatCurrency(r.buckets[i]!)}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        )}
        ListEmptyComponent={
          <EmptyState icon="clock" title="No ageing data" description="No active invoices to display" />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  summaryCard: { margin: 16, borderRadius: 16, padding: 20 },
  summaryTitle: { fontSize: 12, fontFamily: 'Inter_500Medium', color: 'rgba(255,255,255,0.8)', textTransform: 'uppercase' },
  summaryAmt: { fontSize: 28, fontFamily: 'Inter_700Bold', color: '#fff', marginTop: 4 },
  summaryCount: { fontSize: 12, fontFamily: 'Inter_400Regular', color: 'rgba(255,255,255,0.7)' },
  bucketRow: { paddingHorizontal: 16, gap: 8, paddingBottom: 12 },
  bucketCard: { borderRadius: 12, borderWidth: 1, padding: 12, minWidth: 100, gap: 4 },
  bucketLabel: { fontSize: 11, fontFamily: 'Inter_500Medium' },
  bucketAmt: { fontSize: 14, fontFamily: 'Inter_700Bold' },
  partyCard: { borderRadius: 14, borderWidth: 1, padding: 14, gap: 10 },
  partyHeader: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  avatar: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 14, fontFamily: 'Inter_700Bold' },
  partyName: { flex: 1, fontSize: 14, fontFamily: 'Inter_600SemiBold' },
  partyTotal: { fontSize: 15, fontFamily: 'Inter_700Bold' },
  bucketBreakdown: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  bucketItem: { gap: 2 },
  bucketItemLabel: { fontSize: 10, fontFamily: 'Inter_400Regular' },
  bucketItemAmt: { fontSize: 12, fontFamily: 'Inter_600SemiBold' },
});
