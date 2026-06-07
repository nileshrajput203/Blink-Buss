import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { FlatList, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { EmptyState } from '@/components/EmptyState';
import { useAppData } from '@/context/AppDataContext';
import { useColors } from '@/hooks/useColors';
import type { Party } from '@/types';

type Tab = 'all' | 'customer' | 'supplier';

const TYPE_COLOR: Record<string, string> = {
  customer: '#0B7A75',
  supplier: '#7C3AED',
  both: '#D97706',
};

export default function PartiesScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { parties } = useAppData();
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState<Tab>('all');

  const filtered = useMemo(() => {
    let list = tab === 'all' ? parties : parties.filter(p => p.type === tab || p.type === 'both');
    const q = query.toLowerCase();
    if (q) list = list.filter(p => p.name.toLowerCase().includes(q) || (p.phone ?? '').includes(q) || (p.gstin ?? '').toLowerCase().includes(q));
    return list;
  }, [parties, query, tab]);

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View style={[styles.searchRow, { borderBottomColor: colors.border }]}>
        <View style={[styles.search, { backgroundColor: colors.muted, borderColor: colors.border }]}>
          <Feather name="search" size={14} color={colors.mutedForeground} />
          <TextInput style={[styles.searchInput, { color: colors.foreground }]} value={query} onChangeText={setQuery} placeholder="Search by name, phone, GSTIN..." placeholderTextColor={colors.mutedForeground} />
          {query ? <TouchableOpacity onPress={() => setQuery('')}><Feather name="x-circle" size={14} color={colors.mutedForeground} /></TouchableOpacity> : null}
        </View>
        <TouchableOpacity style={[styles.addBtn, { backgroundColor: colors.primary }]} onPress={() => router.push('/master/new-party')}>
          <Feather name="plus" size={18} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Tabs */}
      <View style={styles.tabRow}>
        {(['all', 'customer', 'supplier'] as Tab[]).map(t => (
          <TouchableOpacity key={t} style={[styles.tab, tab === t && { backgroundColor: colors.primary }]} onPress={() => setTab(t)}>
            <Text style={[styles.tabLabel, { color: tab === t ? '#fff' : colors.mutedForeground }]}>
              {t === 'all' ? 'All' : t === 'customer' ? 'Customers' : 'Suppliers'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={filtered}
        keyExtractor={p => p.id}
        contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 20 }]}
        renderItem={({ item: p }) => <PartyRow party={p} colors={colors} />}
        ListEmptyComponent={
          <EmptyState icon="users" title="No parties found" actionLabel="Add Party" onAction={() => router.push('/master/new-party')} />
        }
      />
    </View>
  );
}

function PartyRow({ party, colors }: { party: Party; colors: any }) {
  const typeColor = TYPE_COLOR[party.type] ?? colors.primary;
  return (
    <View style={[styles.partyCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={[styles.avatar, { backgroundColor: typeColor + '20' }]}>
        <Text style={[styles.avatarText, { color: typeColor }]}>{party.name[0]?.toUpperCase()}</Text>
      </View>
      <View style={styles.info}>
        <Text style={[styles.name, { color: colors.foreground }]}>{party.name}</Text>
        {party.gstin ? <Text style={[styles.sub, { color: colors.mutedForeground }]}>GSTIN: {party.gstin}</Text> : null}
        {party.phone ? <Text style={[styles.sub, { color: colors.mutedForeground }]}>{party.phone}</Text> : null}
        {party.state ? <Text style={[styles.sub, { color: colors.mutedForeground }]}>{party.state}</Text> : null}
      </View>
      <View style={styles.right}>
        <View style={[styles.typeBadge, { backgroundColor: typeColor + '15' }]}>
          <Text style={[styles.typeText, { color: typeColor }]}>
            {party.type === 'both' ? 'Both' : party.type === 'customer' ? 'Customer' : 'Supplier'}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  searchRow: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 16, borderBottomWidth: 1 },
  search: { flex: 1, flexDirection: 'row', alignItems: 'center', borderRadius: 10, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 9, gap: 8 },
  searchInput: { flex: 1, fontSize: 14, fontFamily: 'Inter_400Regular' },
  addBtn: { width: 42, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  tabRow: { flexDirection: 'row', gap: 8, paddingHorizontal: 16, paddingVertical: 10 },
  tab: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20 },
  tabLabel: { fontSize: 13, fontFamily: 'Inter_500Medium' },
  list: { padding: 16, gap: 8 },
  partyCard: { flexDirection: 'row', alignItems: 'center', borderRadius: 14, padding: 14, borderWidth: 1, gap: 12 },
  avatar: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 18, fontFamily: 'Inter_700Bold' },
  info: { flex: 1, gap: 2 },
  name: { fontSize: 15, fontFamily: 'Inter_600SemiBold' },
  sub: { fontSize: 11, fontFamily: 'Inter_400Regular' },
  right: { alignItems: 'flex-end', gap: 6 },
  typeBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  typeText: { fontSize: 11, fontFamily: 'Inter_600SemiBold' },
});
