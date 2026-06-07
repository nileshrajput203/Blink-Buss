import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import React from 'react';
import {
  Alert, ScrollView, Share, StyleSheet, Text, TouchableOpacity, View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppData } from '@/context/AppDataContext';
import { useColors } from '@/hooks/useColors';
import { formatCurrency, formatDate, formatDateTime, voucherTypeLabel } from '@/utils/format';

const TYPE_COLORS: Record<string, string> = {
  'sales-invoice': '#0B7A75',
  purchase: '#7C3AED',
  receipt: '#059669',
  quotation: '#D97706',
  order: '#2563EB',
};

export default function VoucherDetailScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { vouchers, cancelVoucher } = useAppData();

  const voucher = vouchers.find(v => v.id === id);

  if (!voucher) {
    return (
      <View style={[styles.root, styles.center, { backgroundColor: colors.background }]}>
        <Feather name="alert-circle" size={48} color={colors.mutedForeground} />
        <Text style={[styles.notFoundText, { color: colors.mutedForeground }]}>Voucher not found</Text>
      </View>
    );
  }

  const typeColor = TYPE_COLORS[voucher.type] ?? colors.primary;
  const isCancelled = voucher.status === 'cancelled';

  async function handleShare() {
    const lines = voucher.lines.map(l =>
      `  ${l.itemName} × ${l.qty} @ ${formatCurrency(l.rate)} = ${formatCurrency(l.amount)}`
    ).join('\n');

    const text = [
      `${voucherTypeLabel(voucher.type)} — ${voucher.number}`,
      `Date: ${formatDate(voucher.date)}`,
      `Party: ${voucher.partyName}`,
      '',
      lines.length > 0 ? `Items:\n${lines}` : '',
      '',
      `Taxable: ${formatCurrency(voucher.taxableAmount)}`,
      voucher.totalTax > 0 ? `Tax: ${formatCurrency(voucher.totalTax)}` : '',
      `Grand Total: ${formatCurrency(voucher.grandTotal)}`,
      '',
      voucher.narration ? `Note: ${voucher.narration}` : '',
    ].filter(Boolean).join('\n');

    try {
      await Share.share({ message: text, title: `${voucher.number} — ${formatCurrency(voucher.grandTotal)}` });
    } catch { /* ignore */ }
  }

  function handleCancel() {
    if (isCancelled) return;
    Alert.alert(
      'Cancel Voucher',
      `Are you sure you want to cancel ${voucher.number}? This cannot be undone.`,
      [
        { text: 'No', style: 'cancel' },
        {
          text: 'Cancel Voucher',
          style: 'destructive',
          onPress: async () => {
            await cancelVoucher(voucher.id);
            await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
            Alert.alert('Cancelled', `${voucher.number} has been cancelled.`);
          },
        },
      ]
    );
  }

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 80 }]} showsVerticalScrollIndicator={false}>
        {/* Header card */}
        <View style={[styles.headerCard, { backgroundColor: typeColor + '12', borderColor: typeColor + '40' }]}>
          <View style={styles.headerTop}>
            <View>
              <Text style={[styles.voucherType, { color: typeColor }]}>{voucherTypeLabel(voucher.type)}</Text>
              <Text style={[styles.voucherNumber, { color: colors.foreground }]}>{voucher.number}</Text>
              <Text style={[styles.voucherDate, { color: colors.mutedForeground }]}>{formatDate(voucher.date)}</Text>
            </View>
            <View style={styles.amountBlock}>
              <Text style={[styles.grandTotal, { color: typeColor }]}>{formatCurrency(voucher.grandTotal)}</Text>
              {isCancelled && (
                <View style={[styles.cancelledBadge, { backgroundColor: colors.destructive }]}>
                  <Text style={styles.cancelledText}>CANCELLED</Text>
                </View>
              )}
            </View>
          </View>
        </View>

        {/* Party */}
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.mutedForeground }]}>
            {voucher.type === 'purchase' ? 'SUPPLIER' : 'CUSTOMER'}
          </Text>
          <Text style={[styles.partyName, { color: colors.foreground }]}>{voucher.partyName}</Text>
          {voucher.reference ? (
            <Text style={[styles.refText, { color: colors.mutedForeground }]}>
              Ref: {voucher.reference}
            </Text>
          ) : null}
          {voucher.paymentMode ? (
            <View style={[styles.modePill, { backgroundColor: colors.muted }]}>
              <Text style={[styles.modeText, { color: colors.foreground }]}>
                {voucher.paymentMode.toUpperCase()}
              </Text>
            </View>
          ) : null}
        </View>

        {/* Line items */}
        {voucher.lines.length > 0 && (
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.cardTitle, { color: colors.mutedForeground }]}>ITEMS</Text>
            {voucher.lines.map((l, idx) => (
              <View key={l.id} style={[styles.lineRow, idx < voucher.lines.length - 1 && { borderBottomWidth: 1, borderBottomColor: colors.border }]}>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.itemName, { color: colors.foreground }]}>{l.itemName}</Text>
                  <Text style={[styles.itemMeta, { color: colors.mutedForeground }]}>
                    {l.qty} × {formatCurrency(l.rate)} · GST {l.gstRate}%
                  </Text>
                  {l.discountPct > 0 && (
                    <Text style={[styles.itemMeta, { color: colors.mutedForeground }]}>
                      Disc {l.discountPct}%
                    </Text>
                  )}
                </View>
                <View style={{ alignItems: 'flex-end', gap: 2 }}>
                  <Text style={[styles.itemAmount, { color: colors.foreground }]}>{formatCurrency(l.amount)}</Text>
                  {(l.cgst > 0 || l.sgst > 0 || l.igst > 0) && (
                    <Text style={[styles.itemTax, { color: colors.mutedForeground }]}>
                      Tax: {formatCurrency(l.cgst + l.sgst + l.igst)}
                    </Text>
                  )}
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Totals */}
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.mutedForeground }]}>TOTALS</Text>
          {voucher.totalDiscount > 0 && (
            <TotalRow label="Discount" value={-voucher.totalDiscount} colors={colors} />
          )}
          {voucher.taxableAmount > 0 && (
            <TotalRow label="Taxable Amount" value={voucher.taxableAmount} colors={colors} />
          )}
          {voucher.totalCgst > 0 && <TotalRow label="CGST" value={voucher.totalCgst} colors={colors} />}
          {voucher.totalSgst > 0 && <TotalRow label="SGST" value={voucher.totalSgst} colors={colors} />}
          {voucher.totalIgst > 0 && <TotalRow label="IGST" value={voucher.totalIgst} colors={colors} />}
          {voucher.roundOff !== 0 && <TotalRow label="Round Off" value={voucher.roundOff} colors={colors} />}
          <View style={[styles.grandRow, { borderTopColor: colors.border }]}>
            <Text style={[styles.grandLabel, { color: colors.foreground }]}>Grand Total</Text>
            <Text style={[styles.grandValue, { color: typeColor }]}>{formatCurrency(voucher.grandTotal)}</Text>
          </View>
        </View>

        {/* Narration */}
        {voucher.narration ? (
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.cardTitle, { color: colors.mutedForeground }]}>NARRATION</Text>
            <Text style={[styles.narration, { color: colors.foreground }]}>{voucher.narration}</Text>
          </View>
        ) : null}

        {/* Audit info */}
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.mutedForeground }]}>AUDIT INFO</Text>
          <View style={styles.auditRow}>
            <Text style={[styles.auditLabel, { color: colors.mutedForeground }]}>Created</Text>
            <Text style={[styles.auditValue, { color: colors.foreground }]}>{formatDateTime(voucher.createdAt)}</Text>
          </View>
          <View style={styles.auditRow}>
            <Text style={[styles.auditLabel, { color: colors.mutedForeground }]}>Status</Text>
            <Text style={[styles.auditValue, { color: isCancelled ? colors.destructive : colors.success }]}>
              {voucher.status.toUpperCase()}
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* Action bar */}
      <View style={[styles.actionBar, { backgroundColor: colors.card, borderTopColor: colors.border, paddingBottom: insets.bottom + 8 }]}>
        <TouchableOpacity style={[styles.actionBtn, { borderColor: colors.border }]} onPress={handleShare}>
          <Feather name="share-2" size={18} color={colors.primary} />
          <Text style={[styles.actionBtnText, { color: colors.primary }]}>Share</Text>
        </TouchableOpacity>
        {!isCancelled && (
          <TouchableOpacity style={[styles.actionBtn, { borderColor: colors.destructive + '50' }]} onPress={handleCancel}>
            <Feather name="x-circle" size={18} color={colors.destructive} />
            <Text style={[styles.actionBtnText, { color: colors.destructive }]}>Cancel</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

function TotalRow({ label, value, colors }: { label: string; value: number; colors: any }) {
  return (
    <View style={styles.totalRow}>
      <Text style={[styles.totalLabel, { color: colors.mutedForeground }]}>{label}</Text>
      <Text style={[styles.totalValue, { color: colors.foreground }]}>{formatCurrency(value)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  center: { alignItems: 'center', justifyContent: 'center', gap: 12 },
  notFoundText: { fontSize: 15, fontFamily: 'Inter_400Regular' },
  content: { padding: 16, gap: 12 },
  headerCard: { borderRadius: 16, borderWidth: 1.5, padding: 20 },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  voucherType: { fontSize: 12, fontFamily: 'Inter_600SemiBold', letterSpacing: 0.5, textTransform: 'uppercase' },
  voucherNumber: { fontSize: 22, fontFamily: 'Inter_700Bold', marginTop: 2 },
  voucherDate: { fontSize: 13, fontFamily: 'Inter_400Regular', marginTop: 2 },
  amountBlock: { alignItems: 'flex-end', gap: 4 },
  grandTotal: { fontSize: 24, fontFamily: 'Inter_700Bold' },
  cancelledBadge: { borderRadius: 4, paddingHorizontal: 8, paddingVertical: 2 },
  cancelledText: { fontSize: 10, fontFamily: 'Inter_700Bold', color: '#fff' },
  card: { borderRadius: 14, borderWidth: 1, padding: 14, gap: 10 },
  cardTitle: { fontSize: 11, fontFamily: 'Inter_600SemiBold', letterSpacing: 0.8 },
  partyName: { fontSize: 16, fontFamily: 'Inter_600SemiBold' },
  refText: { fontSize: 12, fontFamily: 'Inter_400Regular' },
  modePill: { alignSelf: 'flex-start', borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 },
  modeText: { fontSize: 11, fontFamily: 'Inter_600SemiBold' },
  lineRow: { flexDirection: 'row', alignItems: 'flex-start', paddingVertical: 10, gap: 8 },
  itemName: { fontSize: 13, fontFamily: 'Inter_600SemiBold' },
  itemMeta: { fontSize: 11, fontFamily: 'Inter_400Regular', marginTop: 2 },
  itemAmount: { fontSize: 14, fontFamily: 'Inter_700Bold' },
  itemTax: { fontSize: 11, fontFamily: 'Inter_400Regular' },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between' },
  totalLabel: { fontSize: 13, fontFamily: 'Inter_400Regular' },
  totalValue: { fontSize: 13, fontFamily: 'Inter_500Medium' },
  grandRow: { flexDirection: 'row', justifyContent: 'space-between', borderTopWidth: 1, paddingTop: 10, marginTop: 4 },
  grandLabel: { fontSize: 16, fontFamily: 'Inter_700Bold' },
  grandValue: { fontSize: 22, fontFamily: 'Inter_700Bold' },
  narration: { fontSize: 14, fontFamily: 'Inter_400Regular', lineHeight: 20 },
  auditRow: { flexDirection: 'row', justifyContent: 'space-between' },
  auditLabel: { fontSize: 12, fontFamily: 'Inter_400Regular' },
  auditValue: { fontSize: 12, fontFamily: 'Inter_500Medium' },
  actionBar: { flexDirection: 'row', gap: 10, padding: 16, borderTopWidth: 1 },
  actionBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: 12, borderWidth: 1, paddingVertical: 12 },
  actionBtnText: { fontSize: 14, fontFamily: 'Inter_600SemiBold' },
});
