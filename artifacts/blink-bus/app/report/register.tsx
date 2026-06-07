import { Feather } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { FlatList, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { EmptyState } from '@/components/EmptyState';
import { VoucherCard } from '@/components/VoucherCard';
import { useAppData } from '@/context/AppDataContext';
import { useColors } from '@/hooks/useColors';
import { formatCurrency, voucherTypeLabel } from '@/utils/format';
import type { VoucherType } from '@/types';

export default function RegisterScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { type } = useLocalSearchParams<{ type?: string }>();
  const vtype = (type ?? 'sales-invoice') as VoucherType;
  const { vouchers } = useAppData();
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const list = vouchers.filter(v => v.type === vtype);
    const q = query.toLowerCase();
    return q ? list.filter(v => v.partyName.toLowerCase().includes(q) || v.number.toLowerCase().includes(q)) : list;
  }, [vouchers, vtype, query]);

  const totalAmt = filtered.filter(v => v.status === 'active').reduce((s, v) => s + v.grandTotal, 0);
  const totalTax = filtered.filter(v => v.status === 'active').reduce((s, v) => s + v.totalTax, 0);

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View style={[styles.summaryBar, { backgroundColor: colors.primary }]}>
        <View>
          <Text style={styles.summaryLabel}>{voucherTypeLabel(vtype)} Register</Text>
          <Text style={styles.summaryAmt}>{formatCurrency(totalAmt)}</Text>
          <Text style={styles.summarySub}>{filtered.length} vouchers · Tax: {formatCurrency(totalTax)}</Text>
        </View>
      </View>

      <View style={[styles.search, { backgroundColor: colors.muted, borderColor: colors.border }]}>
        <Feather name="search" size={14} color={colors.mutedForeground} />
        <TextInput style={[styles.searchInput, { color: colors.foreground }]} value={query} onChangeText={setQuery} placeholder="Search..." placeholderTextColor={colors.mutedForeground} />
      </View>

      <FlatList
        data={filtered}
        keyExtractor={v => v.id}
        contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 20 }}
        renderItem={({ item }) => <VoucherCard voucher={item} />}
        ListEmptyComponent={<EmptyState icon="file-text" title="No vouchers" />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  summaryBar: { padding: 20 },
  summaryLabel: { fontSize: 11, fontFamily: 'Inter_500Medium', color: 'rgba(255,255,255,0.8)', textTransform: 'uppercase' },
  summaryAmt: { fontSize: 28, fontFamily: 'Inter_700Bold', color: '#fff', marginTop: 2 },
  summarySub: { fontSize: 11, fontFamily: 'Inter_400Regular', color: 'rgba(255,255,255,0.7)', marginTop: 2 },
  search: { flexDirection: 'row', alignItems: 'center', margin: 16, borderRadius: 10, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 9, gap: 8 },
  searchInput: { flex: 1, fontSize: 14, fontFamily: 'Inter_400Regular' },
});
