import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import React, { useState } from 'react';
import {
  Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet,
  Text, TextInput, TouchableOpacity, View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ItemPickerModal } from '@/components/ItemPickerModal';
import { PartyPickerModal } from '@/components/PartyPickerModal';
import { useAppData } from '@/context/AppDataContext';
import { useColors } from '@/hooks/useColors';
import type { LineItem, Party } from '@/types';
import { formatCurrency, isoToDisplay, todayISO } from '@/utils/format';
import { computeLineItem, computeVoucherTotals } from '@/utils/gst';

const ITC_OPTIONS = ['Eligible', 'Ineligible', 'Partial'];

export default function NewPurchaseScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { parties, items, addVoucher } = useAppData();

  const [supplier, setSupplier] = useState<Party | null>(null);
  const [date, setDate] = useState(isoToDisplay(todayISO()));
  const [supplierBillNo, setSupplierBillNo] = useState('');
  const [itc, setItc] = useState('Eligible');
  const [narration, setNarration] = useState('');
  const [lines, setLines] = useState<LineItem[]>([]);
  const [showPartyPicker, setShowPartyPicker] = useState(false);
  const [showItemPicker, setShowItemPicker] = useState(false);
  const [saving, setSaving] = useState(false);

  const totals = computeVoucherTotals(lines, 0);

  function addItem(item: typeof items[0]) {
    const existing = lines.find(l => l.itemId === item.id);
    if (existing) {
      setLines(prev => prev.map(l =>
        l.itemId === item.id
          ? computeLineItem({ itemId: l.itemId, itemName: l.itemName, itemCode: l.itemCode, qty: l.qty + 1, rate: l.rate, discountPct: 0, gstRate: l.gstRate }, l.id)
          : l
      ));
    } else {
      setLines(prev => [...prev, computeLineItem({ itemId: item.id, itemName: item.name, itemCode: item.code, qty: 1, rate: item.purchasePrice, discountPct: 0, gstRate: item.gstRate })]);
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }

  function updateQty(id: string, v: string) {
    const qty = parseFloat(v) || 0;
    setLines(prev => prev.map(l => l.id === id ? computeLineItem({ itemId: l.itemId, itemName: l.itemName, itemCode: l.itemCode, qty, rate: l.rate, discountPct: l.discountPct, gstRate: l.gstRate }, l.id) : l));
  }

  function updateRate(id: string, v: string) {
    const rate = parseFloat(v) || 0;
    setLines(prev => prev.map(l => l.id === id ? computeLineItem({ itemId: l.itemId, itemName: l.itemName, itemCode: l.itemCode, qty: l.qty, rate, discountPct: l.discountPct, gstRate: l.gstRate }, l.id) : l));
  }

  async function handleSave() {
    if (!supplier) { Alert.alert('Required', 'Please select a supplier.'); return; }
    if (lines.length === 0) { Alert.alert('Required', 'Add at least one item.'); return; }
    setSaving(true);
    try {
      const parts = date.split('/');
      const isoDate = parts.length === 3 ? `${parts[2]}-${parts[1]}-${parts[0]}` : todayISO();
      await addVoucher({ type: 'purchase', date: isoDate, partyId: supplier.id, partyName: supplier.name, lines, billSundries: [], ...totals, narration, status: 'active', reference: supplierBillNo });
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert('Saved', 'Purchase voucher created.', [{ text: 'OK', onPress: () => router.back() }]);
    } finally { setSaving(false); }
  }

  return (
    <KeyboardAvoidingView style={[styles.root, { backgroundColor: colors.background }]} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 100 }]} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>SUPPLIER</Text>
          <TouchableOpacity style={[styles.pickerBtn, { backgroundColor: colors.card, borderColor: supplier ? '#7C3AED' : colors.border }]} onPress={() => setShowPartyPicker(true)}>
            {supplier ? (
              <View style={styles.row}>
                <View style={[styles.avatar, { backgroundColor: '#7C3AED20' }]}><Text style={[styles.avatarText, { color: '#7C3AED' }]}>{supplier.name[0]?.toUpperCase()}</Text></View>
                <View style={{ flex: 1 }}><Text style={[styles.partyName, { color: colors.foreground }]}>{supplier.name}</Text>{supplier.gstin ? <Text style={[styles.partySub, { color: colors.mutedForeground }]}>GSTIN: {supplier.gstin}</Text> : null}</View>
                <Feather name="chevron-down" size={16} color={colors.mutedForeground} />
              </View>
            ) : (
              <View style={styles.row}><Feather name="truck" size={16} color={colors.mutedForeground} /><Text style={[styles.placeholderText, { color: colors.mutedForeground }]}>Select Supplier</Text><Feather name="chevron-down" size={16} color={colors.mutedForeground} /></View>
            )}
          </TouchableOpacity>
        </View>

        <View style={[styles.section, styles.rowFlex]}>
          <View style={[styles.fieldGroup, { flex: 1 }]}>
            <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>Date</Text>
            <View style={[styles.inputWrap, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Feather name="calendar" size={14} color={colors.mutedForeground} />
              <TextInput style={[styles.inputField, { color: colors.foreground }]} value={date} onChangeText={setDate} placeholder="DD/MM/YYYY" placeholderTextColor={colors.mutedForeground} />
            </View>
          </View>
          <View style={[styles.fieldGroup, { flex: 1 }]}>
            <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>Supplier Bill No.</Text>
            <View style={[styles.inputWrap, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <TextInput style={[styles.inputField, { color: colors.foreground }]} value={supplierBillNo} onChangeText={setSupplierBillNo} placeholder="Optional" placeholderTextColor={colors.mutedForeground} />
            </View>
          </View>
        </View>

        {/* ITC */}
        <View style={styles.section}>
          <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>ITC Eligibility</Text>
          <View style={styles.rowFlex}>
            {ITC_OPTIONS.map(opt => (
              <TouchableOpacity key={opt} style={[styles.itcBtn, { borderColor: itc === opt ? '#7C3AED' : colors.border, backgroundColor: itc === opt ? '#7C3AED18' : colors.card }]} onPress={() => setItc(opt)}>
                <Text style={[styles.itcText, { color: itc === opt ? '#7C3AED' : colors.mutedForeground }]}>{opt}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Items */}
        <View style={styles.section}>
          <View style={styles.rowBetween}>
            <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>ITEMS</Text>
            <TouchableOpacity style={[styles.addBtn, { backgroundColor: '#7C3AED' }]} onPress={() => setShowItemPicker(true)}>
              <Feather name="plus" size={14} color="#fff" /><Text style={styles.addBtnText}>Add Item</Text>
            </TouchableOpacity>
          </View>
          {lines.length === 0 ? (
            <TouchableOpacity style={[styles.emptyItems, { backgroundColor: colors.muted, borderColor: colors.border }]} onPress={() => setShowItemPicker(true)}>
              <Feather name="plus-circle" size={22} color={colors.mutedForeground} />
              <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>Add items to this purchase</Text>
            </TouchableOpacity>
          ) : (
            <View style={[styles.linesCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              {lines.map((l, idx) => (
                <View key={l.id} style={[styles.lineRow, idx < lines.length - 1 && { borderBottomWidth: 1, borderBottomColor: colors.border }]}>
                  <View style={{ flex: 3 }}><Text style={[styles.itemName, { color: colors.foreground }]} numberOfLines={1}>{l.itemName}</Text><Text style={[styles.itemMeta, { color: colors.mutedForeground }]}>{l.gstRate}% GST</Text></View>
                  <TextInput style={[styles.numInput, { flex: 1, color: colors.foreground, borderColor: colors.border }]} value={String(l.qty)} onChangeText={v => updateQty(l.id, v)} keyboardType="decimal-pad" selectTextOnFocus />
                  <TextInput style={[styles.numInput, { flex: 2, color: colors.foreground, borderColor: colors.border }]} value={String(l.rate)} onChangeText={v => updateRate(l.id, v)} keyboardType="decimal-pad" selectTextOnFocus />
                  <Text style={[styles.lineAmt, { flex: 2, color: colors.foreground }]}>{formatCurrency(l.amount)}</Text>
                  <TouchableOpacity onPress={() => setLines(prev => prev.filter(x => x.id !== l.id))}><Feather name="x" size={16} color={colors.destructive} /></TouchableOpacity>
                </View>
              ))}
            </View>
          )}
        </View>

        {lines.length > 0 && (
          <View style={[styles.totalsCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.totalRow}><Text style={[styles.totalLabel, { color: colors.mutedForeground }]}>Taxable</Text><Text style={[styles.totalVal, { color: colors.foreground }]}>{formatCurrency(totals.taxableAmount)}</Text></View>
            <View style={styles.totalRow}><Text style={[styles.totalLabel, { color: colors.mutedForeground }]}>Total Tax</Text><Text style={[styles.totalVal, { color: colors.foreground }]}>{formatCurrency(totals.totalTax)}</Text></View>
            <View style={[styles.grandRow, { borderTopColor: colors.border }]}>
              <Text style={[styles.grandLabel, { color: colors.foreground }]}>Grand Total</Text>
              <Text style={[styles.grandVal, { color: '#7C3AED' }]}>{formatCurrency(totals.grandTotal)}</Text>
            </View>
          </View>
        )}

        <View style={styles.section}>
          <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>Narration</Text>
          <View style={[styles.textareaWrap, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <TextInput style={[styles.textarea, { color: colors.foreground }]} value={narration} onChangeText={setNarration} placeholder="Notes..." placeholderTextColor={colors.mutedForeground} multiline numberOfLines={3} />
          </View>
        </View>
      </ScrollView>

      <View style={[styles.saveBar, { backgroundColor: colors.card, borderTopColor: colors.border, paddingBottom: insets.bottom + 12 }]}>
        <Text style={[styles.saveTotal, { color: colors.foreground }]}>{formatCurrency(totals.grandTotal)}</Text>
        <TouchableOpacity style={[styles.saveBtn, { backgroundColor: '#7C3AED' }]} onPress={handleSave} disabled={saving}>
          <Feather name="save" size={16} color="#fff" />
          <Text style={styles.saveBtnText}>{saving ? 'Saving...' : 'Save Voucher'}</Text>
        </TouchableOpacity>
      </View>

      <PartyPickerModal visible={showPartyPicker} onClose={() => setShowPartyPicker(false)} onSelect={setSupplier} parties={parties} filter="supplier" title="Select Supplier" />
      <ItemPickerModal visible={showItemPicker} onClose={() => setShowItemPicker(false)} onSelect={addItem} items={items} />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { padding: 20, gap: 16 },
  section: { gap: 8 },
  sectionLabel: { fontSize: 11, fontFamily: 'Inter_600SemiBold', letterSpacing: 0.8 },
  row: { flexDirection: 'row', alignItems: 'center', padding: 12, gap: 10 },
  rowFlex: { flexDirection: 'row', gap: 10 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  pickerBtn: { borderRadius: 14, borderWidth: 1.5, overflow: 'hidden' },
  avatar: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 14, fontFamily: 'Inter_700Bold' },
  partyName: { fontSize: 14, fontFamily: 'Inter_600SemiBold' },
  partySub: { fontSize: 11, fontFamily: 'Inter_400Regular' },
  placeholderText: { flex: 1, fontSize: 14, fontFamily: 'Inter_400Regular' },
  fieldGroup: { gap: 6 },
  fieldLabel: { fontSize: 11, fontFamily: 'Inter_500Medium', letterSpacing: 0.3 },
  inputWrap: { flexDirection: 'row', alignItems: 'center', borderRadius: 10, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 10, gap: 8 },
  inputField: { flex: 1, fontSize: 14, fontFamily: 'Inter_400Regular' },
  itcBtn: { flex: 1, borderRadius: 8, borderWidth: 1, paddingVertical: 8, alignItems: 'center' },
  itcText: { fontSize: 12, fontFamily: 'Inter_500Medium' },
  addBtn: { flexDirection: 'row', alignItems: 'center', borderRadius: 8, paddingHorizontal: 12, paddingVertical: 7, gap: 5 },
  addBtnText: { fontSize: 13, fontFamily: 'Inter_600SemiBold', color: '#fff' },
  emptyItems: { borderRadius: 14, borderWidth: 1.5, borderStyle: 'dashed', padding: 28, alignItems: 'center', gap: 8 },
  emptyText: { fontSize: 13, fontFamily: 'Inter_400Regular' },
  linesCard: { borderRadius: 14, borderWidth: 1, overflow: 'hidden' },
  lineRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 10, gap: 4 },
  itemName: { fontSize: 12, fontFamily: 'Inter_600SemiBold' },
  itemMeta: { fontSize: 10, fontFamily: 'Inter_400Regular' },
  numInput: { borderWidth: 1, borderRadius: 6, paddingHorizontal: 6, paddingVertical: 4, fontSize: 12, fontFamily: 'Inter_500Medium', textAlign: 'right' },
  lineAmt: { fontSize: 12, fontFamily: 'Inter_700Bold', textAlign: 'right' },
  totalsCard: { borderRadius: 14, borderWidth: 1, padding: 14, gap: 8 },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between' },
  totalLabel: { fontSize: 13, fontFamily: 'Inter_400Regular' },
  totalVal: { fontSize: 13, fontFamily: 'Inter_500Medium' },
  grandRow: { flexDirection: 'row', justifyContent: 'space-between', borderTopWidth: 1, paddingTop: 10, marginTop: 4 },
  grandLabel: { fontSize: 16, fontFamily: 'Inter_700Bold' },
  grandVal: { fontSize: 20, fontFamily: 'Inter_700Bold' },
  textareaWrap: { borderRadius: 12, borderWidth: 1, padding: 12 },
  textarea: { fontSize: 14, fontFamily: 'Inter_400Regular', minHeight: 64 },
  saveBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 14, borderTopWidth: 1 },
  saveTotal: { fontSize: 20, fontFamily: 'Inter_700Bold' },
  saveBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, borderRadius: 12, paddingHorizontal: 18, paddingVertical: 12 },
  saveBtnText: { fontSize: 14, fontFamily: 'Inter_600SemiBold', color: '#fff' },
});
