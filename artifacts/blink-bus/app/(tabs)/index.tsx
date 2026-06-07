import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import React, { useMemo } from 'react';
import {
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SummaryCard } from '@/components/SummaryCard';
import { VoucherCard } from '@/components/VoucherCard';
import { useAppData } from '@/context/AppDataContext';
import { useAuth } from '@/context/AuthContext';
import { useColors } from '@/hooks/useColors';
import { formatDate, todayISO } from '@/utils/format';

const QUICK_ACTIONS = [
  { label: 'New Invoice', icon: 'file-plus', route: '/voucher/new-invoice', color: '#0B7A75' },
  { label: 'New Purchase', icon: 'shopping-cart', route: '/voucher/new-purchase', color: '#7C3AED' },
  { label: 'New Receipt', icon: 'dollar-sign', route: '/voucher/new-receipt', color: '#059669' },
  { label: 'Scan & Bill', icon: 'camera', route: '/scanner', color: '#D97706' },
];

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { company, user } = useAuth();
  const { vouchers } = useAppData();

  const today = todayISO();

  const summary = useMemo(() => {
    const active = vouchers.filter(v => v.status === 'active');
    const salesToday = active.filter(v => v.type === 'sales-invoice' && v.date === today).reduce((s, v) => s + v.grandTotal, 0);
    const totalSales = active.filter(v => v.type === 'sales-invoice').reduce((s, v) => s + v.grandTotal, 0);
    const totalPurchases = active.filter(v => v.type === 'purchase').reduce((s, v) => s + v.grandTotal, 0);
    const totalReceipts = active.filter(v => v.type === 'receipt').reduce((s, v) => s + v.grandTotal, 0);
    const receivable = totalSales - totalReceipts;
    const payable = totalPurchases;
    return { salesToday, totalSales, totalPurchases, receivable, payable };
  }, [vouchers, today]);

  const recent = useMemo(() =>
    vouchers.slice(0, 8),
    [vouchers]
  );

  const topPt = Platform.OS === 'web' ? 67 : insets.top;

  return (
    <ScrollView
      style={[styles.root, { backgroundColor: colors.background }]}
      contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 100 }]}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={[styles.header, { paddingTop: topPt + 16 }]}>
        <View>
          <Text style={[styles.greeting, { color: colors.mutedForeground }]}>
            {getGreeting()}, {user?.name?.split(' ')[0] ?? 'User'}
          </Text>
          <Text style={[styles.companyName, { color: colors.foreground }]} numberOfLines={1}>
            {company?.name ?? 'Your Company'}
          </Text>
          <Text style={[styles.todayDate, { color: colors.mutedForeground }]}>
            {formatDate(today)}
          </Text>
        </View>
        <TouchableOpacity
          style={[styles.notifBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
          onPress={() => router.push('/(tabs)/settings')}
        >
          <Feather name="user" size={18} color={colors.primary} />
        </TouchableOpacity>
      </View>

      {/* Summary cards grid */}
      <View style={styles.cardGrid}>
        <View style={styles.cardRow}>
          <SummaryCard label="Sales Today" amount={summary.salesToday} colorVariant="primary" subtitle="Current FY activity" />
          <View style={styles.cardSpacer} />
          <SummaryCard label="Total Purchase" amount={summary.totalPurchases} colorVariant="neutral" subtitle="All purchases" />
        </View>
        <View style={styles.cardRow}>
          <SummaryCard label="Receivable" amount={summary.receivable} colorVariant="success" subtitle="Outstanding from customers" />
          <View style={styles.cardSpacer} />
          <SummaryCard label="Payable" amount={summary.payable} colorVariant="warning" subtitle="Due to suppliers" />
        </View>
      </View>

      {/* Quick actions */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Quick Actions</Text>
        <View style={styles.actionGrid}>
          {QUICK_ACTIONS.map(a => (
            <TouchableOpacity
              key={a.route}
              style={[styles.actionBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                router.push(a.route as never);
              }}
              activeOpacity={0.75}
            >
              <View style={[styles.actionIcon, { backgroundColor: a.color + '18' }]}>
                <Feather name={a.icon as never} size={20} color={a.color} />
              </View>
              <Text style={[styles.actionLabel, { color: colors.foreground }]}>{a.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Recent transactions */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Recent Transactions</Text>
          <TouchableOpacity onPress={() => router.push('/(tabs)/vouchers')}>
            <Text style={[styles.seeAll, { color: colors.primary }]}>See all</Text>
          </TouchableOpacity>
        </View>
        {recent.map(v => (
          <VoucherCard
            key={v.id}
            voucher={v}
            onPress={() => router.push({ pathname: '/voucher/[id]', params: { id: v.id } })}
          />
        ))}
      </View>
    </ScrollView>
  );
}

function getGreeting(): string {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { gap: 0 },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  greeting: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
  },
  companyName: {
    fontSize: 20,
    fontFamily: 'Inter_700Bold',
    marginTop: 2,
    maxWidth: 260,
  },
  todayDate: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    marginTop: 2,
  },
  notifBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    marginTop: 4,
  },
  cardGrid: {
    paddingHorizontal: 20,
    gap: 12,
    marginBottom: 24,
  },
  cardRow: {
    flexDirection: 'row',
  },
  cardSpacer: { width: 10 },
  section: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: 'Inter_700Bold',
    marginBottom: 12,
  },
  seeAll: {
    fontSize: 13,
    fontFamily: 'Inter_500Medium',
    marginBottom: 12,
  },
  actionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  actionBtn: {
    width: '47%',
    borderRadius: 14,
    padding: 16,
    alignItems: 'flex-start',
    gap: 10,
    borderWidth: 1,
  },
  actionIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionLabel: {
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
  },
});
