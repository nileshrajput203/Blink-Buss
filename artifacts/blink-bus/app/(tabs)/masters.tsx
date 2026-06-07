import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import { Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppData } from '@/context/AppDataContext';
import { useColors } from '@/hooks/useColors';

export default function MastersScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { parties, items, salesmen } = useAppData();
  const topPt = Platform.OS === 'web' ? 67 : insets.top;

  const customers = parties.filter(p => p.type === 'customer' || p.type === 'both').length;
  const suppliers = parties.filter(p => p.type === 'supplier' || p.type === 'both').length;

  const MASTER_ITEMS = [
    {
      label: 'Parties',
      icon: 'users',
      color: '#0B7A75',
      sub: `${customers} customers · ${suppliers} suppliers`,
      route: '/master/parties',
      addRoute: '/master/new-party',
    },
    {
      label: 'Items',
      icon: 'package',
      color: '#7C3AED',
      sub: `${items.length} products`,
      route: '/master/items',
      addRoute: '/master/new-item',
    },
    {
      label: 'Salesmen',
      icon: 'briefcase',
      color: '#D97706',
      sub: `${salesmen.length} salesmen`,
      route: '/master/salesmen',
      addRoute: null,
    },
  ];

  return (
    <ScrollView
      style={[styles.root, { backgroundColor: colors.background }]}
      contentContainerStyle={{ paddingBottom: insets.bottom + 100 }}
      showsVerticalScrollIndicator={false}
    >
      <View style={[styles.header, { paddingTop: topPt + 16 }]}>
        <Text style={[styles.title, { color: colors.foreground }]}>Masters</Text>
        <Text style={[styles.sub, { color: colors.mutedForeground }]}>Manage your business data</Text>
      </View>

      <View style={styles.cardList}>
        {MASTER_ITEMS.map(m => (
          <View key={m.label} style={[styles.masterCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <TouchableOpacity style={styles.masterMain} onPress={() => router.push(m.route as never)} activeOpacity={0.75}>
              <View style={[styles.masterIcon, { backgroundColor: m.color + '18' }]}>
                <Feather name={m.icon as never} size={22} color={m.color} />
              </View>
              <View style={styles.masterInfo}>
                <Text style={[styles.masterLabel, { color: colors.foreground }]}>{m.label}</Text>
                <Text style={[styles.masterSub, { color: colors.mutedForeground }]}>{m.sub}</Text>
              </View>
              <Feather name="chevron-right" size={18} color={colors.mutedForeground} />
            </TouchableOpacity>
            {m.addRoute ? (
              <TouchableOpacity
                style={[styles.addBtn, { borderTopColor: colors.border, borderTopWidth: 1 }]}
                onPress={() => router.push(m.addRoute! as never)}
              >
                <Feather name="plus-circle" size={15} color={m.color} />
                <Text style={[styles.addBtnText, { color: m.color }]}>Add New {m.label.slice(0, -1)}</Text>
              </TouchableOpacity>
            ) : null}
          </View>
        ))}
      </View>

      {/* Recent parties quick access */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Recent Parties</Text>
        {parties.slice(0, 5).map(p => (
          <TouchableOpacity
            key={p.id}
            style={[styles.partyRow, { backgroundColor: colors.card, borderColor: colors.border }]}
            onPress={() => router.push('/master/parties' as never)}
            activeOpacity={0.7}
          >
            <View style={[styles.avatar, { backgroundColor: colors.primary + '20' }]}>
              <Text style={[styles.avatarText, { color: colors.primary }]}>{p.name[0]?.toUpperCase()}</Text>
            </View>
            <View style={styles.partyInfo}>
              <Text style={[styles.partyName, { color: colors.foreground }]}>{p.name}</Text>
              <Text style={[styles.partyMeta, { color: colors.mutedForeground }]}>
                {p.type === 'both' ? 'Customer & Supplier' : p.type === 'customer' ? 'Customer' : 'Supplier'}
                {p.phone ? ` · ${p.phone}` : ''}
              </Text>
            </View>
            <Feather name="chevron-right" size={14} color={colors.mutedForeground} />
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { paddingHorizontal: 20, paddingBottom: 20, gap: 4 },
  title: { fontSize: 22, fontFamily: 'Inter_700Bold' },
  sub: { fontSize: 13, fontFamily: 'Inter_400Regular' },
  cardList: { paddingHorizontal: 20, gap: 12, marginBottom: 24 },
  masterCard: {
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
  },
  masterMain: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 14,
  },
  masterIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  masterInfo: { flex: 1, gap: 2 },
  masterLabel: { fontSize: 16, fontFamily: 'Inter_600SemiBold' },
  masterSub: { fontSize: 12, fontFamily: 'Inter_400Regular' },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 11,
    gap: 8,
  },
  addBtnText: { fontSize: 13, fontFamily: 'Inter_500Medium' },
  section: { paddingHorizontal: 20, gap: 8 },
  sectionTitle: { fontSize: 16, fontFamily: 'Inter_700Bold', marginBottom: 4 },
  partyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    gap: 10,
  },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontSize: 15, fontFamily: 'Inter_700Bold' },
  partyInfo: { flex: 1 },
  partyName: { fontSize: 14, fontFamily: 'Inter_600SemiBold' },
  partyMeta: { fontSize: 11, fontFamily: 'Inter_400Regular' },
});
