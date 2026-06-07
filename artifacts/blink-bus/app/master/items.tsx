import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { FlatList, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { EmptyState } from '@/components/EmptyState';
import { useAppData } from '@/context/AppDataContext';
import { useColors } from '@/hooks/useColors';
import { formatCurrency } from '@/utils/format';

const GST_RATE_COLORS: Record<number, string> = {
  0: '#6B7A8D', 5: '#059669', 12: '#2563EB', 18: '#7C3AED', 28: '#DC2626',
};

export default function ItemsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { items } = useAppData();
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.toLowerCase();
    return q ? items.filter(i => i.name.toLowerCase().includes(q) || i.code.toLowerCase().includes(q) || (i.hsn ?? '').includes(q)) : items;
  }, [items, query]);

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View style={[styles.searchRow, { borderBottomColor: colors.border }]}>
        <View style={[styles.search, { backgroundColor: colors.muted, borderColor: colors.border }]}>
          <Feather name="search" size={14} color={colors.mutedForeground} />
          <TextInput style={[styles.searchInput, { color: colors.foreground }]} value={query} onChangeText={setQuery} placeholder="Search items by name, code, HSN..." placeholderTextColor={colors.mutedForeground} />
          {query ? <TouchableOpacity onPress={() => setQuery('')}><Feather name="x-circle" size={14} color={colors.mutedForeground} /></TouchableOpacity> : null}
        </View>
        <TouchableOpacity style={[styles.addBtn, { backgroundColor: '#7C3AED' }]} onPress={() => router.push('/master/new-item')}>
          <Feather name="plus" size={18} color="#fff" />
        </TouchableOpacity>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={i => i.id}
        contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 20 }]}
        renderItem={({ item }) => {
          const gstColor = GST_RATE_COLORS[item.gstRate] ?? '#6B7A8D';
          return (
            <View style={[styles.itemCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={[styles.itemIcon, { backgroundColor: '#7C3AED15' }]}>
                <Feather name="box" size={18} color="#7C3AED" />
              </View>
              <View style={styles.info}>
                <Text style={[styles.name, { color: colors.foreground }]}>{item.name}</Text>
                <View style={styles.metaRow}>
                  <Text style={[styles.meta, { color: colors.mutedForeground }]}>{item.code}</Text>
                  {item.hsn ? <Text style={[styles.meta, { color: colors.mutedForeground }]}>HSN {item.hsn}</Text> : null}
                  <Text style={[styles.meta, { color: colors.mutedForeground }]}>{item.unit}</Text>
                </View>
              </View>
              <View style={styles.right}>
                <Text style={[styles.price, { color: colors.foreground }]}>{formatCurrency(item.salePrice)}</Text>
                <View style={[styles.gstBadge, { backgroundColor: gstColor + '18' }]}>
                  <Text style={[styles.gstText, { color: gstColor }]}>GST {item.gstRate}%</Text>
                </View>
              </View>
            </View>
          );
        }}
        ListEmptyComponent={
          <EmptyState icon="package" title="No items found" actionLabel="Add Item" onAction={() => router.push('/master/new-item')} />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  searchRow: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 16, borderBottomWidth: 1 },
  search: { flex: 1, flexDirection: 'row', alignItems: 'center', borderRadius: 10, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 9, gap: 8 },
  searchInput: { flex: 1, fontSize: 14, fontFamily: 'Inter_400Regular' },
  addBtn: { width: 42, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  list: { padding: 16, gap: 8 },
  itemCard: { flexDirection: 'row', alignItems: 'center', borderRadius: 14, padding: 14, borderWidth: 1, gap: 12 },
  itemIcon: { width: 42, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  info: { flex: 1 },
  name: { fontSize: 14, fontFamily: 'Inter_600SemiBold' },
  metaRow: { flexDirection: 'row', gap: 6, flexWrap: 'wrap', marginTop: 2 },
  meta: { fontSize: 11, fontFamily: 'Inter_400Regular' },
  right: { alignItems: 'flex-end', gap: 4 },
  price: { fontSize: 15, fontFamily: 'Inter_700Bold' },
  gstBadge: { paddingHorizontal: 7, paddingVertical: 2, borderRadius: 6 },
  gstText: { fontSize: 11, fontFamily: 'Inter_600SemiBold' },
});
