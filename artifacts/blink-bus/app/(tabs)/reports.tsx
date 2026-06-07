import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import { Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColors } from '@/hooks/useColors';

const REPORT_GROUPS = [
  {
    title: 'Accounting Reports',
    items: [
      { label: 'Account Ledger', icon: 'book', desc: 'Party-wise ledger with transactions', route: '/report/ledger', color: '#0B7A75' },
      { label: 'Bills Receivable', icon: 'arrow-down-circle', desc: 'Outstanding from customers', route: '/report/outstanding?mode=receivable', color: '#059669' },
      { label: 'Bills Payable', icon: 'arrow-up-circle', desc: 'Due to suppliers', route: '/report/outstanding?mode=payable', color: '#DC2626' },
    ],
  },
  {
    title: 'Inventory Reports',
    items: [
      { label: 'Stock Summary', icon: 'package', desc: 'Current stock levels by item', route: '/report/stock-summary', color: '#7C3AED' },
      { label: 'Sales Register', icon: 'trending-up', desc: 'All sales invoices with details', route: '/report/register?type=sales-invoice', color: '#2563EB' },
      { label: 'Purchase Register', icon: 'trending-down', desc: 'All purchase vouchers', route: '/report/register?type=purchase', color: '#D97706' },
    ],
  },
  {
    title: 'Ageing Reports',
    items: [
      { label: 'Ageing Receivables', icon: 'clock', desc: 'Customer dues by age buckets', route: '/report/ageing?mode=receivable', color: '#059669' },
      { label: 'Ageing Payables', icon: 'clock', desc: 'Supplier dues by age buckets', route: '/report/ageing?mode=payable', color: '#DC2626' },
    ],
  },
  {
    title: 'GST & Compliance',
    items: [
      { label: 'GSTR-1 Summary', icon: 'file-text', desc: 'Outward supplies summary', route: '/report/gst?type=gstr1', color: '#0891B2' },
      { label: 'GSTR-3B Summary', icon: 'file-text', desc: 'Monthly return summary', route: '/report/gst?type=gstr3b', color: '#0891B2' },
    ],
  },
];

export default function ReportsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const topPt = Platform.OS === 'web' ? 67 : insets.top;

  return (
    <ScrollView
      style={[styles.root, { backgroundColor: colors.background }]}
      contentContainerStyle={{ paddingBottom: insets.bottom + 100 }}
      showsVerticalScrollIndicator={false}
    >
      <View style={[styles.header, { paddingTop: topPt + 16 }]}>
        <Text style={[styles.title, { color: colors.foreground }]}>Reports</Text>
        <Text style={[styles.sub, { color: colors.mutedForeground }]}>Financial insights for your business</Text>
      </View>

      {REPORT_GROUPS.map(group => (
        <View key={group.title} style={styles.group}>
          <Text style={[styles.groupTitle, { color: colors.mutedForeground }]}>{group.title.toUpperCase()}</Text>
          <View style={[styles.groupCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            {group.items.map((item, idx) => (
              <TouchableOpacity
                key={item.label}
                style={[
                  styles.reportRow,
                  idx < group.items.length - 1 && { borderBottomWidth: 1, borderBottomColor: colors.border },
                ]}
                onPress={() => router.push(item.route as never)}
                activeOpacity={0.7}
              >
                <View style={[styles.reportIcon, { backgroundColor: item.color + '18' }]}>
                  <Feather name={item.icon as never} size={18} color={item.color} />
                </View>
                <View style={styles.reportInfo}>
                  <Text style={[styles.reportLabel, { color: colors.foreground }]}>{item.label}</Text>
                  <Text style={[styles.reportDesc, { color: colors.mutedForeground }]}>{item.desc}</Text>
                </View>
                <Feather name="chevron-right" size={16} color={colors.mutedForeground} />
              </TouchableOpacity>
            ))}
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { paddingHorizontal: 20, paddingBottom: 20, gap: 4 },
  title: { fontSize: 22, fontFamily: 'Inter_700Bold' },
  sub: { fontSize: 13, fontFamily: 'Inter_400Regular' },
  group: { paddingHorizontal: 20, marginBottom: 20 },
  groupTitle: {
    fontSize: 11,
    fontFamily: 'Inter_600SemiBold',
    letterSpacing: 0.8,
    marginBottom: 8,
  },
  groupCard: {
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
  },
  reportRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    gap: 12,
  },
  reportIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  reportInfo: { flex: 1, gap: 2 },
  reportLabel: { fontSize: 14, fontFamily: 'Inter_600SemiBold' },
  reportDesc: { fontSize: 12, fontFamily: 'Inter_400Regular' },
});
