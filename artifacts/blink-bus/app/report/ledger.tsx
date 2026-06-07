import { Feather } from '@expo/vector-icons';
import React, { useMemo, useState } from 'react';
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { EmptyState } from '@/components/EmptyState';
import { PartyPickerModal } from '@/components/PartyPickerModal';
import { useAppData } from '@/context/AppDataContext';
import { useColors } from '@/hooks/useColors';
import type { Party } from '@/types';
import { formatCurrency, formatDate, voucherTypeLabel } from '@/utils/format';

export default function LedgerScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { parties, vouchers } = useAppData();
  const [party, setParty] = useState<Party | null>(null);
  const [showPicker, setShowPicker] = useState(false);

  const entries = useMemo(() => {
    if (!party) return [];
    const partyVouchers = vouchers
      .filter(v => v.partyId === party.id && v.status === 'active')
      .sort((a, b) => a.date.localeCompare(b.date));

    let runningBalance = 0;
    return partyVouchers.map(v => {
      let debit = 0;
      let credit = 0;
      if (v.type === 'sales-invoice') debit = v.grandTotal;
      else if (v.type === 'purchase') credit = v.grandTotal;
      else if (v.type === 'receipt') credit = v.grandTotal;
      else debit = v.grandTotal;
      runningBalance += debit - credit;
      return { voucher: v, debit, credit, balance: runningBalance };
    });
  }, [party, vouchers]);

  const closingBalance = entries.length > 0 ? entries[entries.length - 1]!.balance : 0;

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      {/* Party selector */}
      <TouchableOpacity
        style={[styles.partySelector, { backgroundColor: colors.card, borderColor: party ? colors.primary : colors.border }]}
        onPress={() => setShowPicker(true)}
      >
        {party ? (
          <>
            <View style={[styles.avatar, { backgroundColor: colors.primary + '20' }]}>
              <Text style={[styles.avatarText, { color: colors.primary }]}>{party.name[0]?.toUpperCase()}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.partyName, { color: colors.foreground }]}>{party.name}</Text>
              {party.gstin ? <Text style={[styles.partySub, { color: colors.mutedForeground }]}>GSTIN: {party.gstin}</Text> : null}
            </View>
          </>
        ) : (
          <>
            <Feather name="users" size={16} color={colors.mutedForeground} />
            <Text style={[styles.partyPlaceholder, { color: colors.mutedForeground }]}>Select party to view ledger</Text>
          </>
        )}
        <Feather name="chevron-down" size={16} color={colors.mutedForeground} />
      </TouchableOpacity>

      {/* Closing balance */}
      {party && entries.length > 0 && (
        <View style={[styles.balanceCard, { backgroundColor: closingBalance >= 0 ? '#0B7A7515' : '#EF444415', borderColor: closingBalance >= 0 ? '#0B7A75' : '#EF4444' }]}>
          <Text style={[styles.balanceLabel, { color: closingBalance >= 0 ? '#0B7A75' : '#EF4444' }]}>
            {closingBalance >= 0 ? 'Closing Dr Balance (Receivable)' : 'Closing Cr Balance (Payable)'}
          </Text>
          <Text style={[styles.balanceAmt, { color: closingBalance >= 0 ? '#0B7A75' : '#EF4444' }]}>
            {formatCurrency(Math.abs(closingBalance))}
          </Text>
        </View>
      )}

      {/* Table header */}
      {party && entries.length > 0 && (
        <View style={[styles.tableHeader, { backgroundColor: colors.muted, borderColor: colors.border }]}>
          <Text style={[styles.thDate, { color: colors.mutedForeground }]}>DATE</Text>
          <Text style={[styles.thDesc, { color: colors.mutedForeground }]}>VOUCHER</Text>
          <Text style={[styles.thAmt, { color: colors.mutedForeground }]}>DR</Text>
          <Text style={[styles.thAmt, { color: colors.mutedForeground }]}>CR</Text>
          <Text style={[styles.thAmt, { color: colors.mutedForeground }]}>BAL</Text>
        </View>
      )}

      <FlatList
        data={entries}
        keyExtractor={e => e.voucher.id}
        contentContainerStyle={{ paddingBottom: insets.bottom + 20 }}
        renderItem={({ item: e, index }) => (
          <View style={[styles.row, { borderBottomColor: colors.border, backgroundColor: index % 2 === 0 ? colors.card : colors.background }]}>
            <Text style={[styles.cellDate, { color: colors.mutedForeground }]}>{formatDate(e.voucher.date)}</Text>
            <View style={styles.cellDesc}>
              <Text style={[styles.voucherNum, { color: colors.foreground }]} numberOfLines={1}>{e.voucher.number}</Text>
              <Text style={[styles.voucherType, { color: colors.mutedForeground }]} numberOfLines={1}>{voucherTypeLabel(e.voucher.type)}</Text>
            </View>
            <Text style={[styles.cellAmt, { color: e.debit > 0 ? '#0B7A75' : colors.foreground }]}>
              {e.debit > 0 ? formatCurrency(e.debit) : '-'}
            </Text>
            <Text style={[styles.cellAmt, { color: e.credit > 0 ? '#EF4444' : colors.foreground }]}>
              {e.credit > 0 ? formatCurrency(e.credit) : '-'}
            </Text>
            <Text style={[styles.cellAmt, { color: e.balance >= 0 ? '#0B7A75' : '#EF4444', fontFamily: 'Inter_600SemiBold' }]}>
              {formatCurrency(Math.abs(e.balance))}
            </Text>
          </View>
        )}
        ListEmptyComponent={
          party ? (
            <EmptyState icon="book" title="No transactions" description="No vouchers found for this party" />
          ) : (
            <EmptyState icon="users" title="Select a party" description="Choose a party above to view their account ledger" />
          )
        }
      />

      <PartyPickerModal visible={showPicker} onClose={() => setShowPicker(false)} onSelect={setParty} parties={parties} title="Select Party" />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  partySelector: { flexDirection: 'row', alignItems: 'center', margin: 16, borderRadius: 14, borderWidth: 1.5, padding: 14, gap: 10 },
  avatar: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 14, fontFamily: 'Inter_700Bold' },
  partyName: { fontSize: 14, fontFamily: 'Inter_600SemiBold' },
  partySub: { fontSize: 11, fontFamily: 'Inter_400Regular' },
  partyPlaceholder: { flex: 1, fontSize: 14, fontFamily: 'Inter_400Regular' },
  balanceCard: { marginHorizontal: 16, marginBottom: 12, borderRadius: 12, borderWidth: 1, padding: 14, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  balanceLabel: { fontSize: 12, fontFamily: 'Inter_500Medium' },
  balanceAmt: { fontSize: 20, fontFamily: 'Inter_700Bold' },
  tableHeader: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 8, borderTopWidth: 1, borderBottomWidth: 1 },
  thDate: { width: 68, fontSize: 10, fontFamily: 'Inter_600SemiBold', letterSpacing: 0.4 },
  thDesc: { flex: 1, fontSize: 10, fontFamily: 'Inter_600SemiBold', letterSpacing: 0.4 },
  thAmt: { width: 72, fontSize: 10, fontFamily: 'Inter_600SemiBold', letterSpacing: 0.4, textAlign: 'right' },
  row: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 10, borderBottomWidth: 0.5 },
  cellDate: { width: 68, fontSize: 11, fontFamily: 'Inter_400Regular' },
  cellDesc: { flex: 1 },
  voucherNum: { fontSize: 12, fontFamily: 'Inter_500Medium' },
  voucherType: { fontSize: 10, fontFamily: 'Inter_400Regular' },
  cellAmt: { width: 72, fontSize: 12, fontFamily: 'Inter_400Regular', textAlign: 'right' },
});
