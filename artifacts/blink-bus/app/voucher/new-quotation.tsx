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

export default function NewQuotationScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { parties, items, addVoucher } = useAppData();

  const [party, setParty] = useState<Party | null>(null);
  const [date, setDate] = useState(isoToDisplay(todayISO()));
  const [validTill, setValidTill] = useState('');
  const [narration, setNarration] = useState('');
  const [lines, setLines] = useState<LineItem[]>([]);
  const [showPartyPicker, setShowPartyPicker] = useState(false);
  const [showItemPicker, setShowItemPicker] = useState(false);
  const [saving, setSaving] = useState(false);

  const totals = computeVoucherTotals(lines, 0);

  function addItem(item: typeof items[0]) {
    const existing = lines.find(l => l.itemId === item.id);
    if (existing) {
      setLines(prev => prev.map(l => l.itemId === item.id ? computeLineItem({ itemId: l.itemId, itemName: l.itemName, itemCode: l.itemCode, qty: l.qty + 1, rate: l.rate, discountPct: 0, gstRate: l.gstRate }, l.id) : l));
    } else {
      setLines(prev => [...prev, computeLineItem({ itemId: item.id, itemName: item.name, itemCode: item.code, qty: 1, rate: item.salePrice, discountPct: 0, gstRate: item.gstRate })]);
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }

  async function handleSave() {
    if (!party) { Alert.alert('Required', 'Please select a party.'); return; }
    if (lines.length === 0) { Alert.alert('Required', 'Add at least one item.'); return; }
    setSaving(true);
    try {
      const parts = date.split('/');
      const isoDate = parts.length === 3 ? `${parts[2]}-${parts[1]}-${parts[0]}` : todayISO();
      await addVoucher({ type: 'quotation', date: isoDate, partyId: party.id, partyName: party.name, lines, billSundries: [], ...totals, narration: narration || (validTill ? `Valid till: ${validTill}` : ''), status: 'active' });
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert('Saved', 'Quotation created.', [{ text: 'OK', onPress: () => router.back() }]);
    } finally { setSaving(false); }
  }

  return (
    <KeyboardAvoidingView style={[styles.root, { backgroundColor: colors.background }]} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 100 }]} keyboardShouldPersistTaps="handled">
        <View style={styles.section}>
          <Text style={[styles.label, { color: colors.mutedForeground }]}>CUSTOMER</Text>
          <TouchableOpacity style={[styles.pickerBtn, { backgroundColor: colors.card, borderColor: party ? '#D97706' : colors.border }]} onPress={() => setShowPartyPicker(true)}>
            {party ? (
              <View style={styles.row}><View style={[styles.avatar, { backgroundColor: '#D9770618' }]}><Text style={[styles.avatarText, { color: '#D97706' }]}>{party.name[0]?.toUpperCase()}</Text></View><View style={{ flex: 1 }}><Text style={[styles.name, { color: colors.foreground }]}>{party.name}</Text></View><Feather name="chevron-down" size={16} color={colors.mutedForeground} /></View>
            ) : (
              <View style={styles.row}><Feather name="users" size={16} color={colors.mutedForeground} /><Text style={[styles.ph, { color: colors.mutedForeground }]}>Select Customer</Text><Feather name="chevron-down" size={16} color={colors.mutedForeground} /></View>
            )}
          </TouchableOpacity>
        </View>

        <View style={[styles.section, styles.rowFlex]}>
          <View style={{ flex: 1, gap: 6 }}><Text style={[styles.label2, { color: colors.mutedForeground }]}>Date</Text><View style={[styles.inputWrap, { backgroundColor: colors.card, borderColor: colors.border }]}><TextInput style={[styles.inp, { color: colors.foreground }]} value={date} onChangeText={setDate} placeholder="DD/MM/YYYY" placeholderTextColor={colors.mutedForeground} /></View></View>
          <View style={{ flex: 1, gap: 6 }}><Text style={[styles.label2, { color: colors.mutedForeground }]}>Valid Till</Text><View style={[styles.inputWrap, { backgroundColor: colors.card, borderColor: colors.border }]}><TextInput style={[styles.inp, { color: colors.foreground }]} value={validTill} onChangeText={setValidTill} placeholder="DD/MM/YYYY" placeholderTextColor={colors.mutedForeground} /></View></View>
        </View>

        <View style={styles.section}>
          <View style={styles.rowBetween}>
            <Text style={[styles.label, { color: colors.mutedForeground }]}>ITEMS</Text>
            <TouchableOpacity style={[styles.addBtn, { backgroundColor: '#D97706' }]} onPress={() => setShowItemPicker(true)}><Feather name="plus" size={14} color="#fff" /><Text style={styles.addBtnText}>Add Item</Text></TouchableOpacity>
          </View>
          {lines.length === 0 ? (
            <TouchableOpacity style={[styles.emptyBox, { backgroundColor: colors.muted, borderColor: colors.border }]} onPress={() => setShowItemPicker(true)}>
              <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>Add items to quotation</Text>
            </TouchableOpacity>
          ) : (
            <View style={[styles.linesCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              {lines.map((l, idx) => (
                <View key={l.id} style={[styles.lineRow, idx < lines.length - 1 && { borderBottomWidth: 1, borderBottomColor: colors.border }]}>
                  <View style={{ flex: 3 }}><Text style={[styles.iname, { color: colors.foreground }]}>{l.itemName}</Text><Text style={[styles.imeta, { color: colors.mutedForeground }]}>{l.gstRate}% GST</Text></View>
                  <TextInput style={[styles.numInput, { flex: 1, color: colors.foreground, borderColor: colors.border }]} value={String(l.qty)} onChangeText={v => setLines(prev => prev.map(x => x.id === l.id ? computeLineItem({ itemId: x.itemId, itemName: x.itemName, itemCode: x.itemCode, qty: parseFloat(v) || 0, rate: x.rate, discountPct: 0, gstRate: x.gstRate }, x.id) : x))} keyboardType="decimal-pad" selectTextOnFocus />
                  <Text style={[styles.lineAmt, { flex: 2, color: colors.foreground }]}>{formatCurrency(l.amount)}</Text>
                  <TouchableOpacity onPress={() => setLines(prev => prev.filter(x => x.id !== l.id))}><Feather name="x" size={15} color={colors.destructive} /></TouchableOpacity>
                </View>
              ))}
            </View>
          )}
        </View>

        {lines.length > 0 && (
          <View style={[styles.totals, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.rowBetween}><Text style={[styles.label2, { color: colors.mutedForeground }]}>Total Tax</Text><Text style={[styles.label2, { color: colors.foreground }]}>{formatCurrency(totals.totalTax)}</Text></View>
            <View style={[styles.grandRow, { borderTopColor: colors.border }]}><Text style={[styles.grandLabel, { color: colors.foreground }]}>Grand Total</Text><Text style={[styles.grandVal, { color: '#D97706' }]}>{formatCurrency(totals.grandTotal)}</Text></View>
          </View>
        )}

        <View style={styles.section}>
          <Text style={[styles.label2, { color: colors.mutedForeground }]}>Narration</Text>
          <View style={[styles.textareaWrap, { backgroundColor: colors.card, borderColor: colors.border }]}><TextInput style={[styles.textarea, { color: colors.foreground }]} value={narration} onChangeText={setNarration} placeholder="Terms, notes..." placeholderTextColor={colors.mutedForeground} multiline numberOfLines={3} /></View>
        </View>
      </ScrollView>

      <View style={[styles.saveBar, { backgroundColor: colors.card, borderTopColor: colors.border, paddingBottom: insets.bottom + 12 }]}>
        <Text style={[styles.saveTotal, { color: colors.foreground }]}>{formatCurrency(totals.grandTotal)}</Text>
        <TouchableOpacity style={[styles.saveBtn, { backgroundColor: '#D97706' }]} onPress={handleSave} disabled={saving}><Feather name="save" size={16} color="#fff" /><Text style={styles.saveBtnText}>{saving ? 'Saving...' : 'Save Quotation'}</Text></TouchableOpacity>
      </View>

      <PartyPickerModal visible={showPartyPicker} onClose={() => setShowPartyPicker(false)} onSelect={setParty} parties={parties} filter="customer" />
      <ItemPickerModal visible={showItemPicker} onClose={() => setShowItemPicker(false)} onSelect={addItem} items={items} />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { padding: 20, gap: 16 },
  section: { gap: 8 },
  label: { fontSize: 11, fontFamily: 'Inter_600SemiBold', letterSpacing: 0.8 },
  label2: { fontSize: 11, fontFamily: 'Inter_500Medium' },
  rowFlex: { flexDirection: 'row', gap: 10 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  row: { flexDirection: 'row', alignItems: 'center', padding: 12, gap: 10 },
  pickerBtn: { borderRadius: 14, borderWidth: 1.5, overflow: 'hidden' },
  avatar: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 14, fontFamily: 'Inter_700Bold' },
  name: { fontSize: 14, fontFamily: 'Inter_600SemiBold' },
  ph: { flex: 1, fontSize: 14, fontFamily: 'Inter_400Regular' },
  inputWrap: { flexDirection: 'row', alignItems: 'center', borderRadius: 10, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 10 },
  inp: { flex: 1, fontSize: 14, fontFamily: 'Inter_400Regular' },
  addBtn: { flexDirection: 'row', alignItems: 'center', borderRadius: 8, paddingHorizontal: 12, paddingVertical: 7, gap: 5 },
  addBtnText: { fontSize: 13, fontFamily: 'Inter_600SemiBold', color: '#fff' },
  emptyBox: { borderRadius: 12, borderWidth: 1, borderStyle: 'dashed', padding: 24, alignItems: 'center' },
  emptyText: { fontSize: 13, fontFamily: 'Inter_400Regular' },
  linesCard: { borderRadius: 14, borderWidth: 1, overflow: 'hidden' },
  lineRow: { flexDirection: 'row', alignItems: 'center', padding: 12, gap: 4 },
  iname: { fontSize: 12, fontFamily: 'Inter_600SemiBold' },
  imeta: { fontSize: 10, fontFamily: 'Inter_400Regular' },
  numInput: { borderWidth: 1, borderRadius: 6, paddingHorizontal: 6, paddingVertical: 4, fontSize: 12, textAlign: 'right' },
  lineAmt: { fontSize: 12, fontFamily: 'Inter_700Bold', textAlign: 'right' },
  totals: { borderRadius: 14, borderWidth: 1, padding: 14, gap: 8 },
  grandRow: { flexDirection: 'row', justifyContent: 'space-between', borderTopWidth: 1, paddingTop: 10, marginTop: 4 },
  grandLabel: { fontSize: 16, fontFamily: 'Inter_700Bold' },
  grandVal: { fontSize: 18, fontFamily: 'Inter_700Bold' },
  textareaWrap: { borderRadius: 12, borderWidth: 1, padding: 12 },
  textarea: { fontSize: 14, fontFamily: 'Inter_400Regular', minHeight: 60 },
  saveBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 14, borderTopWidth: 1 },
  saveTotal: { fontSize: 20, fontFamily: 'Inter_700Bold' },
  saveBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, borderRadius: 12, paddingHorizontal: 18, paddingVertical: 12 },
  saveBtnText: { fontSize: 14, fontFamily: 'Inter_600SemiBold', color: '#fff' },
});
