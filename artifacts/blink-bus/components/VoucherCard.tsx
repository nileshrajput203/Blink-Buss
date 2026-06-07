import { Feather } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useColors } from '@/hooks/useColors';
import type { Voucher } from '@/types';
import { formatCurrency, formatDate, voucherTypeLabel } from '@/utils/format';

interface VoucherCardProps {
  voucher: Voucher;
  onPress?: () => void;
}

const TYPE_COLORS: Record<string, string> = {
  'sales-invoice': '#0B7A75',
  purchase: '#7C3AED',
  receipt: '#059669',
  quotation: '#D97706',
  order: '#2563EB',
};

const TYPE_ICONS: Record<string, string> = {
  'sales-invoice': 'file-text',
  purchase: 'shopping-cart',
  receipt: 'dollar-sign',
  quotation: 'clipboard',
  order: 'package',
};

export function VoucherCard({ voucher, onPress }: VoucherCardProps) {
  const colors = useColors();
  const typeColor = TYPE_COLORS[voucher.type] ?? colors.primary;
  const iconName = TYPE_ICONS[voucher.type] ?? 'file';
  const isCancelled = voucher.status === 'cancelled';

  return (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
      onPress={onPress}
      activeOpacity={0.75}
    >
      <View style={[styles.iconBox, { backgroundColor: typeColor + '18' }]}>
        <Feather name={iconName as never} size={18} color={typeColor} />
      </View>
      <View style={styles.info}>
        <View style={styles.row}>
          <Text style={[styles.number, { color: colors.foreground }]} numberOfLines={1}>
            {voucher.number}
          </Text>
          {isCancelled && (
            <View style={[styles.badge, { backgroundColor: colors.destructive + '20' }]}>
              <Text style={[styles.badgeText, { color: colors.destructive }]}>Cancelled</Text>
            </View>
          )}
        </View>
        <Text style={[styles.party, { color: colors.foreground }]} numberOfLines={1}>
          {voucher.partyName}
        </Text>
        <View style={styles.row}>
          <Text style={[styles.type, { color: typeColor }]}>{voucherTypeLabel(voucher.type)}</Text>
          <Text style={[styles.date, { color: colors.mutedForeground }]}>{formatDate(voucher.date)}</Text>
        </View>
      </View>
      <Text style={[styles.amount, { color: isCancelled ? colors.mutedForeground : colors.foreground }]}>
        {formatCurrency(voucher.grandTotal)}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    padding: 14,
    marginBottom: 8,
    borderWidth: 1,
    gap: 12,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: {
    flex: 1,
    gap: 2,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  number: {
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
  },
  party: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
  },
  type: {
    fontSize: 11,
    fontFamily: 'Inter_500Medium',
  },
  date: {
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
  },
  amount: {
    fontSize: 15,
    fontFamily: 'Inter_700Bold',
    textAlign: 'right',
  },
  badge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  badgeText: {
    fontSize: 10,
    fontFamily: 'Inter_600SemiBold',
  },
});
