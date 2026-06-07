import { useLocalSearchParams } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppData } from '@/context/AppDataContext';
import { useColors } from '@/hooks/useColors';
import { formatCurrency } from '@/utils/format';
import { computeGSTR1 } from '@/utils/gst';

const MONTHS = ['Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar'];

export default function GSTScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { type } = useLocalSearchParams<{ type?: string }>();
  const isGSTR1 = type !== 'gstr3b';
  const { vouchers } = useAppData();
  const currentMonth = new Date().getMonth();
  const [selectedMonth, setSelectedMonth] = useState(currentMonth);

  const gstr1 = useMemo(() => computeGSTR1(vouchers), [vouchers]);

  // GST rate-wise breakdown
  const rateWise = useMemo(() => {
    const invoices = vouchers.filter(v => v.type === 'sales-invoice' && v.status === 'active');
    const rateMap: Record<number, { taxable: number; cgst: number; sgst: number; igst: number }> = {};
    for (const v of invoices) {
      for (const l of v.lines) {
        if (!rateMap[l.gstRate]) rateMap[l.gstRate] = { taxable: 0, cgst: 0, sgst: 0, igst: 0 };
        rateMap[l.gstRate]!.taxable += l.taxableValue;
        rateMap[l.gstRate]!.cgst += l.cgst;
        rateMap[l.gstRate]!.sgst += l.sgst;
        rateMap[l.gstRate]!.igst += l.igst;
      }
    }
    return Object.entries(rateMap).map(([rate, d]) => ({ rate: Number(rate), ...d })).sort((a, b) => a.rate - b.rate);
  }, [vouchers]);

  return (
    <ScrollView style={[styles.root, { backgroundColor: colors.background }]} contentContainerStyle={{ paddingBottom: insets.bottom + 20 }}>
      <View style={[styles.banner, { backgroundColor: '#0891B2' }]}>
        <Text style={styles.bannerTitle}>{isGSTR1 ? 'GSTR-1 Summary' : 'GSTR-3B Summary'}</Text>
        <Text style={styles.bannerSub}>Read-only view · FY 2026-27</Text>
        <View style={[styles.noticePill, { backgroundColor: 'rgba(255,255,255,0.2)' }]}>
          <Text style={styles.noticeText}>Filing must be done on GST portal</Text>
        </View>
      </View>

      {/* Month selector */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.monthRow}>
        {MONTHS.map((m, i) => (
          <TouchableOpacity key={m} style={[styles.monthBtn, { backgroundColor: selectedMonth === i ? '#0891B2' : colors.card, borderColor: colors.border }]} onPress={() => setSelectedMonth(i)}>
            <Text style={[styles.monthLabel, { color: selectedMonth === i ? '#fff' : colors.mutedForeground }]}>{m}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Summary cards */}
      <View style={styles.cardGrid}>
        <SummaryBlock label="Taxable Value" value={gstr1.taxable} colors={colors} />
        <SummaryBlock label="CGST" value={gstr1.cgst} colors={colors} />
        <SummaryBlock label="SGST" value={gstr1.sgst} colors={colors} />
        <SummaryBlock label="IGST" value={gstr1.igst} colors={colors} />
        <SummaryBlock label="Total Tax" value={gstr1.totalTax} colors={colors} highlight />
        <SummaryBlock label="Grand Total" value={gstr1.grandTotal} colors={colors} highlight />
      </View>

      {/* Rate-wise */}
      <View style={[styles.section, { paddingHorizontal: 16 }]}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Tax Rate Wise Breakup</Text>
        <View style={[styles.rateCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={[styles.rateHeader, { borderBottomColor: colors.border }]}>
            <Text style={[styles.rateHead, { flex: 1, color: colors.mutedForeground }]}>GST%</Text>
            <Text style={[styles.rateHead, { flex: 2, color: colors.mutedForeground, textAlign: 'right' }]}>Taxable</Text>
            <Text style={[styles.rateHead, { flex: 2, color: colors.mutedForeground, textAlign: 'right' }]}>CGST+SGST</Text>
            <Text style={[styles.rateHead, { flex: 2, color: colors.mutedForeground, textAlign: 'right' }]}>IGST</Text>
          </View>
          {rateWise.map((r, idx) => (
            <View key={r.rate} style={[styles.rateRow, idx < rateWise.length - 1 && { borderBottomWidth: 0.5, borderBottomColor: colors.border }]}>
              <Text style={[styles.rateCell, { flex: 1, color: colors.foreground, fontFamily: 'Inter_700Bold' }]}>{r.rate}%</Text>
              <Text style={[styles.rateCell, { flex: 2, color: colors.foreground, textAlign: 'right' }]}>{formatCurrency(r.taxable)}</Text>
              <Text style={[styles.rateCell, { flex: 2, color: colors.foreground, textAlign: 'right' }]}>{formatCurrency(r.cgst + r.sgst)}</Text>
              <Text style={[styles.rateCell, { flex: 2, color: colors.foreground, textAlign: 'right' }]}>{r.igst > 0 ? formatCurrency(r.igst) : '-'}</Text>
            </View>
          ))}
          {rateWise.length === 0 && (
            <View style={{ padding: 20, alignItems: 'center' }}>
              <Text style={[styles.rateCell, { color: colors.mutedForeground }]}>No invoice data</Text>
            </View>
          )}
        </View>
      </View>

      <View style={[styles.disclaimer, { backgroundColor: '#0891B215', borderColor: '#0891B2' }]}>
        <Text style={[styles.disclaimerText, { color: '#0891B2' }]}>
          This is a read-only summary for reference only. For official filing, use the GST portal at gst.gov.in or your GST practitioner.
        </Text>
      </View>
    </ScrollView>
  );
}

function SummaryBlock({ label, value, colors, highlight }: { label: string; value: number; colors: any; highlight?: boolean }) {
  return (
    <View style={[styles.summaryBlock, { backgroundColor: highlight ? colors.primary + '15' : colors.card, borderColor: highlight ? colors.primary : colors.border }]}>
      <Text style={[styles.summaryBlockLabel, { color: colors.mutedForeground }]}>{label}</Text>
      <Text style={[styles.summaryBlockAmt, { color: highlight ? colors.primary : colors.foreground }]}>{formatCurrency(value)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  banner: { padding: 20, gap: 6 },
  bannerTitle: { fontSize: 20, fontFamily: 'Inter_700Bold', color: '#fff' },
  bannerSub: { fontSize: 12, fontFamily: 'Inter_400Regular', color: 'rgba(255,255,255,0.75)' },
  noticePill: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20, marginTop: 4 },
  noticeText: { fontSize: 11, fontFamily: 'Inter_500Medium', color: '#fff' },
  monthRow: { paddingHorizontal: 16, paddingVertical: 12, gap: 8 },
  monthBtn: { borderRadius: 8, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 7 },
  monthLabel: { fontSize: 13, fontFamily: 'Inter_500Medium' },
  cardGrid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 16, gap: 8, marginBottom: 20 },
  summaryBlock: { width: '47%', borderRadius: 12, borderWidth: 1, padding: 12, gap: 4 },
  summaryBlockLabel: { fontSize: 11, fontFamily: 'Inter_500Medium' },
  summaryBlockAmt: { fontSize: 15, fontFamily: 'Inter_700Bold' },
  section: { marginBottom: 16 },
  sectionTitle: { fontSize: 15, fontFamily: 'Inter_700Bold', marginBottom: 10 },
  rateCard: { borderRadius: 14, borderWidth: 1, overflow: 'hidden' },
  rateHeader: { flexDirection: 'row', padding: 12, borderBottomWidth: 1 },
  rateHead: { fontSize: 10, fontFamily: 'Inter_600SemiBold', letterSpacing: 0.4 },
  rateRow: { flexDirection: 'row', padding: 12 },
  rateCell: { fontSize: 12, fontFamily: 'Inter_400Regular' },
  disclaimer: { margin: 16, borderRadius: 12, borderWidth: 1, padding: 14 },
  disclaimerText: { fontSize: 12, fontFamily: 'Inter_400Regular', lineHeight: 18 },
});
