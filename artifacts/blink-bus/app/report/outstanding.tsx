import { Feather } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { FlatList, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { EmptyState } from '@/components/EmptyState';
import { useAppData } from '@/context/AppDataContext';
import { useColors } from '@/hooks/useColors';
import { formatCurrency, formatDate } from '@/utils/format';

export default function OutstandingScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { mode } = useLocalSearchParams<{ mode?: string }>();
  const isReceivable = mode !== 'payable';
  const { vouchers } = useAppData();
  const [query, setQuery] = useState('');

  const rows = useMemo(() => {
    const vtype = isReceivable ? 'sales-invoice' : 'purchase';
    const active = vouchers.filter(v => v.type === vtype && v.status === 'active');
    const receipts = vouchers.filter(v => v.type === 'receipt' && v.status === 'active');

    const partyMap: Record<string, { partyId: string; partyName: string; bills: { id: string; number: string; date: string; amount: number; paid: number }[] }> = {};

    for (const v of active) {
      if (!partyMap[v.partyId]) partyMap[v.partyId] = { partyId: v.partyId, partyName: v.partyName, bills: [] };
      partyMap[v.partyId]!.bills.push({ id: v.id, number: v.number, date: v.date, amount: v.grandTotal, paid: 0 });
    }

    if (isReceivable) {
      for (const r of receipts) {
        const entry = partyMap[r.partyId];
        if (entry) {
          let remaining = r.grandTotal;
          for (const bill of entry.bills) {
            const apply = Math.min(remaining, bill.amount - bill.paid);
            bill.paid += apply;
            remaining -= apply;
            if (remaining <= 0) break;
          }
        }
      }
    }

    return Object.values(partyMap).map(p => ({
      ...p,
      bills: p.bills.filter(b => b.amount - b.paid > 0.01),
      total: p.bills.reduce((s, b) => s + (b.amount - b.paid), 0),
    })).filter(p => p.bills.length > 0 && p.total > 0.01);
  }, [vouchers, isReceivable]);

  const filtered = useMemo(() => {
    const q = query.toLowerCase();
    return q ? rows.filter(r => r.partyName.toLowerCase().includes(q)) : rows;
  }, [rows, query]);

  const grandTotal = filtered.reduce((s, r) => s + r.total, 0);
  const accentColor = isReceivable ? '#0B7A75' : '#EF4444';

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      {/* Summary */}
      <View style={[styles.summaryCard, { backgroundColor: accentColor }]}>
        <Text style={styles.summaryLabel}>{isReceivable ? 'Total Receivable' : 'Total Payable'}</Text>
        <Text style={styles.summaryAmt}>{formatCurrency(grandTotal)}</Text>
        <Text style={styles.summaryCount}>{filtered.length} parties</Text>
      </View>

      {/* Search */}
      <View style={[styles.search, { backgroundColor: colors.muted, borderColor: colors.border }]}>
        <Feather name="search" size={14} color={colors.mutedForeground} />
        <TextInput style={[styles.searchInput, { color: colors.foreground }]} value={query} onChangeText={setQuery} placeholder="Search parties..." placeholderTextColor={colors.mutedForeground} />
      </View>

      <FlatList
        data={filtered}
        keyExtractor={r => r.partyId}
        contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: insets.bottom + 20 }}
        renderItem={({ item: r }) => (
          <View style={[styles.partyCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.partyHeader}>
              <View style={[styles.avatar, { backgroundColor: accentColor + '20' }]}>
                <Text style={[styles.avatarText, { color: accentColor }]}>{r.partyName[0]?.toUpperCase()}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.partyName, { color: colors.foreground }]}>{r.partyName}</Text>
                <Text style={[styles.partySub, { color: colors.mutedForeground }]}>{r.bills.length} bill(s)</Text>
              </View>
              <Text style={[styles.partyTotal, { color: accentColor }]}>{formatCurrency(r.total)}</Text>
            </View>
            {r.bills.map((b, idx) => (
              <View key={b.id} style={[styles.billRow, { borderTopColor: colors.border }]}>
                <Text style={[styles.billNo, { color: colors.foreground }]}>{b.number}</Text>
                <Text style={[styles.billDate, { color: colors.mutedForeground }]}>{formatDate(b.date)}</Text>
                <Text style={[styles.billAmt, { color: colors.foreground }]}>{formatCurrency(b.amount - b.paid)}</Text>
              </View>
            ))}
          </View>
        )}
        ListEmptyComponent={
          <EmptyState icon={isReceivable ? 'arrow-down-circle' : 'arrow-up-circle'} title={`No ${isReceivable ? 'receivables' : 'payables'}`} description="All bills have been settled" />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  summaryCard: { margin: 16, borderRadius: 16, padding: 20 },
  summaryLabel: { fontSize: 12, fontFamily: 'Inter_500Medium', color: 'rgba(255,255,255,0.8)', textTransform: 'uppercase', letterSpacing: 0.5 },
  summaryAmt: { fontSize: 32, fontFamily: 'Inter_700Bold', color: '#fff', marginTop: 4 },
  summaryCount: { fontSize: 12, fontFamily: 'Inter_400Regular', color: 'rgba(255,255,255,0.7)', marginTop: 2 },
  search: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 16, marginBottom: 4, borderRadius: 10, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 9, gap: 8 },
  searchInput: { flex: 1, fontSize: 14, fontFamily: 'Inter_400Regular' },
  partyCard: { borderRadius: 14, borderWidth: 1, overflow: 'hidden' },
  partyHeader: { flexDirection: 'row', alignItems: 'center', padding: 14, gap: 10 },
  avatar: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 15, fontFamily: 'Inter_700Bold' },
  partyName: { fontSize: 14, fontFamily: 'Inter_600SemiBold' },
  partySub: { fontSize: 11, fontFamily: 'Inter_400Regular' },
  partyTotal: { fontSize: 16, fontFamily: 'Inter_700Bold' },
  billRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 10, borderTopWidth: 0.5, gap: 8 },
  billNo: { flex: 1, fontSize: 12, fontFamily: 'Inter_500Medium' },
  billDate: { fontSize: 11, fontFamily: 'Inter_400Regular' },
  billAmt: { fontSize: 13, fontFamily: 'Inter_600SemiBold' },
});
