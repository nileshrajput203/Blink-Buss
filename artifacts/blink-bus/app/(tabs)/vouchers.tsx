import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
  FlatList,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { EmptyState } from '@/components/EmptyState';
import { VoucherCard } from '@/components/VoucherCard';
import { useAppData } from '@/context/AppDataContext';
import { useColors } from '@/hooks/useColors';
import type { VoucherType } from '@/types';

type Tab = 'all' | VoucherType;

const TABS: { key: Tab; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'sales-invoice', label: 'Sales' },
  { key: 'purchase', label: 'Purchase' },
  { key: 'receipt', label: 'Receipt' },
  { key: 'quotation', label: 'Quotation' },
];

const NEW_ACTIONS: { label: string; type: VoucherType; route: string; color: string }[] = [
  { label: 'Sales Invoice', type: 'sales-invoice', route: '/voucher/new-invoice', color: '#0B7A75' },
  { label: 'Purchase Voucher', type: 'purchase', route: '/voucher/new-purchase', color: '#7C3AED' },
  { label: 'Receipt', type: 'receipt', route: '/voucher/new-receipt', color: '#059669' },
  { label: 'Quotation', type: 'quotation', route: '/voucher/new-quotation', color: '#D97706' },
];

export default function VouchersScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { vouchers } = useAppData();
  const [activeTab, setActiveTab] = useState<Tab>('all');
  const [query, setQuery] = useState('');
  const [showNew, setShowNew] = useState(false);

  const filtered = useMemo(() => {
    let list = activeTab === 'all' ? vouchers : vouchers.filter(v => v.type === activeTab);
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter(v =>
        v.number.toLowerCase().includes(q) ||
        v.partyName.toLowerCase().includes(q) ||
        v.grandTotal.toString().includes(q)
      );
    }
    return list;
  }, [vouchers, activeTab, query]);

  const topPt = Platform.OS === 'web' ? 67 : insets.top;

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: topPt + 16, backgroundColor: colors.background, borderBottomColor: colors.border }]}>
        <Text style={[styles.title, { color: colors.foreground }]}>Vouchers</Text>
        <TouchableOpacity
          style={[styles.newBtn, { backgroundColor: colors.primary }]}
          onPress={() => { setShowNew(s => !s); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); }}
        >
          <Feather name="plus" size={18} color="#fff" />
          <Text style={styles.newBtnText}>New</Text>
        </TouchableOpacity>
      </View>

      {/* New voucher dropdown */}
      {showNew && (
        <View style={[styles.dropdown, { backgroundColor: colors.card, borderColor: colors.border, shadowColor: '#000' }]}>
          {NEW_ACTIONS.map(a => (
            <TouchableOpacity
              key={a.type}
              style={styles.dropdownItem}
              onPress={() => { setShowNew(false); router.push(a.route as never); }}
            >
              <View style={[styles.dropDot, { backgroundColor: a.color }]} />
              <Text style={[styles.dropLabel, { color: colors.foreground }]}>{a.label}</Text>
              <Feather name="chevron-right" size={14} color={colors.mutedForeground} />
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* Search bar */}
      <View style={[styles.searchWrap, { backgroundColor: colors.muted, borderColor: colors.border }]}>
        <Feather name="search" size={15} color={colors.mutedForeground} />
        <TextInput
          style={[styles.searchInput, { color: colors.foreground }]}
          placeholder="Search vouchers..."
          placeholderTextColor={colors.mutedForeground}
          value={query}
          onChangeText={setQuery}
        />
        {query ? <TouchableOpacity onPress={() => setQuery('')}><Feather name="x-circle" size={15} color={colors.mutedForeground} /></TouchableOpacity> : null}
      </View>

      {/* Tabs */}
      <FlatList
        data={TABS}
        horizontal
        keyExtractor={t => t.key}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.tabList}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.tab, activeTab === item.key && { backgroundColor: colors.primary }]}
            onPress={() => setActiveTab(item.key)}
          >
            <Text style={[styles.tabLabel, { color: activeTab === item.key ? '#fff' : colors.mutedForeground }]}>
              {item.label}
            </Text>
          </TouchableOpacity>
        )}
      />

      {/* Voucher list */}
      <FlatList
        data={filtered}
        keyExtractor={v => v.id}
        contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 100 }]}
        renderItem={({ item }) => (
          <VoucherCard voucher={item} onPress={() => router.push({ pathname: '/voucher/[id]', params: { id: item.id } })} />
        )}
        ListEmptyComponent={
          <EmptyState
            icon="file-text"
            title="No vouchers found"
            description="Create your first voucher using the New button above"
            actionLabel="New Invoice"
            onAction={() => router.push('/voucher/new-invoice')}
          />
        }
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  title: { fontSize: 22, fontFamily: 'Inter_700Bold' },
  newBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  newBtnText: { fontSize: 14, fontFamily: 'Inter_600SemiBold', color: '#fff' },
  dropdown: {
    marginHorizontal: 20,
    marginTop: 4,
    borderRadius: 14,
    borderWidth: 1,
    overflow: 'hidden',
    elevation: 6,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    zIndex: 99,
  },
  dropdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 13,
    gap: 12,
    borderBottomWidth: 0.5,
    borderBottomColor: '#E2E8F0',
  },
  dropDot: { width: 8, height: 8, borderRadius: 4 },
  dropLabel: { flex: 1, fontSize: 14, fontFamily: 'Inter_500Medium' },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginHorizontal: 20,
    marginVertical: 12,
    gap: 8,
  },
  searchInput: { flex: 1, fontSize: 14, fontFamily: 'Inter_400Regular' },
  tabList: { paddingHorizontal: 20, gap: 8, paddingBottom: 12 },
  tab: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: '#E2E8F020',
  },
  tabLabel: { fontSize: 13, fontFamily: 'Inter_500Medium' },
  list: { paddingHorizontal: 20, paddingTop: 4 },
});
