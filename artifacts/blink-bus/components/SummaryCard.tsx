import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useColors } from '@/hooks/useColors';
import { formatCurrency } from '@/utils/format';

interface SummaryCardProps {
  label: string;
  amount: number;
  subtitle?: string;
  colorVariant?: 'primary' | 'success' | 'warning' | 'danger' | 'neutral';
  onPress?: () => void;
}

const GRADIENTS = {
  primary: ['#0B7A75', '#056360'] as const,
  success: ['#059669', '#047857'] as const,
  warning: ['#D97706', '#B45309'] as const,
  danger: ['#DC2626', '#B91C1C'] as const,
  neutral: ['#475569', '#334155'] as const,
};

export function SummaryCard({ label, amount, subtitle, colorVariant = 'primary', onPress }: SummaryCardProps) {
  const colors = useColors();
  const gradient = GRADIENTS[colorVariant];

  const content = (
    <LinearGradient colors={gradient} style={styles.card} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
      <Text style={styles.label} numberOfLines={1}>{label}</Text>
      <Text style={styles.amount} numberOfLines={1}>{formatCurrency(amount)}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </LinearGradient>
  );

  if (onPress) {
    return (
      <TouchableOpacity onPress={onPress} activeOpacity={0.85} style={styles.wrapper}>
        {content}
      </TouchableOpacity>
    );
  }

  return <View style={styles.wrapper}>{content}</View>;
}

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
  },
  card: {
    borderRadius: 16,
    padding: 16,
    minHeight: 96,
    justifyContent: 'space-between',
  },
  label: {
    fontSize: 12,
    fontFamily: 'Inter_500Medium',
    color: 'rgba(255,255,255,0.80)',
    letterSpacing: 0.3,
    textTransform: 'uppercase',
  },
  amount: {
    fontSize: 20,
    fontFamily: 'Inter_700Bold',
    color: '#FFFFFF',
    marginTop: 4,
  },
  subtitle: {
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
    color: 'rgba(255,255,255,0.65)',
    marginTop: 2,
  },
});
