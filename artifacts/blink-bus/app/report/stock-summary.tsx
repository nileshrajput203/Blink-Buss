import { Feather } from '@expo/vector-icons';
import React, { useMemo, useState } from 'react';
import { FlatList, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { EmptyState } from '@/components/EmptyState';
import { useAppData } from '@/context/AppDataContext';
import { useColors } from '@/hooks/useColors';
import { formatCurrency } from '@/utils/format';

export default function StockSummaryScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { items, vouchers } = useAppData();
  const [query, setQuery] = useState('');

  const stockData = useMemo(() => {
    const stockMap: Record<string, number> = {};
    for (const item of items) {
      stockMap[item.id] = 0;
    }

    for (const v of vouchers) {
      if (v.status !== 'active') continue;
      for (const line of v.lines) {
        if (v.type === 'sales-invoice') {
          stockMap[line.itemId] = (stockMap[line.itemId] ?? 0) - line.qty;
        } else if (v.type === 'purchase') {
          stockMap[line.itemId] = (stockMap[line.itemId] ?? 0) + line.qty;
        }
      }
    }

    return items.map(item => ({
      item,
      stock: stockMap[item.id] ?? 0,
      value: (stockMap[item.id] ?? 0) * item.purchasePrice,
    }));
  }, [items, vouchers]);

  const filtered = useMemo(() => {
    const q = query.toLowerCase();
    return q ? stockData.filter(s => s.item.name.toLowerCase().includes(q) || s.item.code.toLowerCase().includes(q)) : stockData;
  }, [stockData, query]);

  const totalValue = filtered.reduce((s, r) => s + Math.max(r.value, 0), 0);
  const lowStock = filtered.filter(r => r.stock < 10).length;

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      {/* Summary row */}
      <View style={styles.summaryRow}>
        <View style={[styles.summaryCard, { backgroundColor: colors.primary }]}>
          <Text style={styles.summaryLabel}>Stock Value</Text>
          <Text style={styles.summaryAmt}>{formatCurrency(totalValue)}</Text>
        </View>
        <View style={[styles.summaryCard, { backgroundColor: lowStock > 0 ? '#EF4444' : '#059669' }]}>
          <Text style={styles.summaryLabel}>Low Stock</Text>
          <Text style={styles.summaryAmt}>{lowStock}</Text>
        </View>
      </View>

      {/* Search */}
      <View style={[styles.search, { backgroundColor: colors.muted, borderColor: colors.border }]}>
        <Feather name="search" size={14} color={colors.mutedForeground} />
        <TextInput style={[styles.searchInput, { color: colors.foreground }]} value={query} onChangeText={setQuery} placeholder="Search items..." placeholderTextColor={colors.mutedForeground} />
      </View>

      {/* Table header */}
      <View style={[styles.tableHeader, { backgroundColor: colors.muted, borderColor: colors.border }]}>
        <Text style={[styles.th, { flex: 3, color: colors.mutedForeground }]}>ITEM</Text>
        <Text style={[styles.th, { flex: 1, color: colors.mutedForeground, textAlign: 'center' }]}>QTY</Text>
        <Text style={[styles.th, { flex: 1, color: colors.mutedForeground, textAlign: 'right' }]}>UNIT</Text>
        <Text style={[styles.th, { flex: 2, color: colors.mutedForeground, textAlign: 'right' }]}>VALUE</Text>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={r => r.item.id}
        contentContainerStyle={{ paddingBottom: insets.bottom + 20 }}
        renderItem={({ item: r, index }) => {
          const isLow = r.stock < 10;
          return (
            <View style={[styles.row, { backgroundColor: index % 2 === 0 ? colors.card : colors.background, borderBottomColor: colors.border }]}>
              <View style={{ flex: 3 }}>
                <Text style={[styles.itemName, { color: colors.foreground }]} numberOfLines={1}>{r.item.name}</Text>
                <Text style={[styles.itemCode, { color: colors.mutedForeground }]}>{r.item.code} · HSN {r.item.hsn ?? '-'}</Text>
              </View>
              <View style={[styles.qtyCell, { flex: 1 }]}>
                <Text style={[styles.qty, { color: isLow ? '#EF4444' : colors.foreground }]}>{r.stock}</Text>
                {isLow && <View style={styles.lowDot} />}
              </View>
              <Text style={[styles.cell, { flex: 1, color: colors.mutedForeground, textAlign: 'right' }]}>{r.item.unit}</Text>
              <Text style={[styles.cell, { flex: 2, color: colors.foreground, textAlign: 'right', fontFamily: 'Inter_600SemiBold' }]}>
                {r.value > 0 ? formatCurrency(r.value) : '-'}
              </Text>
            </View>
          );
        }}
        ListEmptyComponent={<EmptyState icon="package" title="No items found" />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  summaryRow: { flexDirection: 'row', gap: 10, margin: 16 },
  summaryCard: { flex: 1, borderRadius: 14, padding: 16 },
  summaryLabel: { fontSize: 11, fontFamily: 'Inter_500Medium', color: 'rgba(255,255,255,0.8)', textTransform: 'uppercase' },
  summaryAmt: { fontSize: 20, fontFamily: 'Inter_700Bold', color: '#fff', marginTop: 4 },
  search: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 16, marginBottom: 8, borderRadius: 10, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 9, gap: 8 },
  searchInput: { flex: 1, fontSize: 14, fontFamily: 'Inter_400Regular' },
  tableHeader: { flexDirection: 'row', paddingHorizontal: 16, paddingVertical: 8, borderTopWidth: 1, borderBottomWidth: 1 },
  th: { fontSize: 10, fontFamily: 'Inter_600SemiBold', letterSpacing: 0.4 },
  row: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 0.5 },
  itemName: { fontSize: 13, fontFamily: 'Inter_600SemiBold' },
  itemCode: { fontSize: 10, fontFamily: 'Inter_400Regular' },
  qtyCell: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4 },
  qty: { fontSize: 14, fontFamily: 'Inter_700Bold', textAlign: 'center' },
  lowDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#EF4444' },
  cell: { fontSize: 12, fontFamily: 'Inter_400Regular' },
});
