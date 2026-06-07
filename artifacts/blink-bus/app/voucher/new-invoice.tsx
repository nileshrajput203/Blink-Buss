import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ItemPickerModal } from '@/components/ItemPickerModal';
import { PartyPickerModal } from '@/components/PartyPickerModal';
import { useAppData } from '@/context/AppDataContext';
import { useColors } from '@/hooks/useColors';
import type { LineItem, Party } from '@/types';
import { formatCurrency, isoToDisplay, todayISO } from '@/utils/format';
import { computeLineItem, computeVoucherTotals } from '@/utils/gst';

export default function NewInvoiceScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { parties, items, salesmen, addVoucher } = useAppData();

  const [party, setParty] = useState<Party | null>(null);
  const [date, setDate] = useState(isoToDisplay(todayISO()));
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
          ? computeLineItem({ itemId: l.itemId, itemName: l.itemName, itemCode: l.itemCode, qty: l.qty + 1, rate: l.rate, discountPct: l.discountPct, gstRate: l.gstRate }, l.id)
          : l
      ));
    } else {
      const newLine = computeLineItem({
        itemId: item.id,
        itemName: item.name,
        itemCode: item.code,
        qty: 1,
        rate: item.salePrice,
        discountPct: 0,
        gstRate: item.gstRate,
      });
      setLines(prev => [...prev, newLine]);
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }

  function updateLineQty(id: string, qtyStr: string) {
    const qty = parseFloat(qtyStr) || 0;
    setLines(prev => prev.map(l =>
      l.id === id
        ? computeLineItem({ itemId: l.itemId, itemName: l.itemName, itemCode: l.itemCode, qty, rate: l.rate, discountPct: l.discountPct, gstRate: l.gstRate }, l.id)
        : l
    ));
  }

  function updateLineRate(id: string, rateStr: string) {
    const rate = parseFloat(rateStr) || 0;
    setLines(prev => prev.map(l =>
      l.id === id
        ? computeLineItem({ itemId: l.itemId, itemName: l.itemName, itemCode: l.itemCode, qty: l.qty, rate, discountPct: l.discountPct, gstRate: l.gstRate }, l.id)
        : l
    ));
  }

  function removeLine(id: string) {
    setLines(prev => prev.filter(l => l.id !== id));
  }

  async function handleSave() {
    if (!party) { Alert.alert('Required', 'Please select a party.'); return; }
    if (lines.length === 0) { Alert.alert('Required', 'Add at least one item.'); return; }
    setSaving(true);
    try {
      const dateParts = date.split('/');
      const isoDate = dateParts.length === 3 ? `${dateParts[2]}-${dateParts[1]}-${dateParts[0]}` : todayISO();
      await addVoucher({
        type: 'sales-invoice',
        date: isoDate,
        partyId: party.id,
        partyName: party.name,
        lines,
        billSundries: [],
        ...totals,
        narration,
        status: 'active',
      });
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert('Saved', 'Invoice created successfully.', [{ text: 'OK', onPress: () => router.back() }]);
    } finally {
      setSaving(false);
    }
  }

  return (
    <KeyboardAvoidingView style={[styles.root, { backgroundColor: colors.background }]} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 100 }]} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        {/* Party & Date */}
        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>BILL TO</Text>
          <TouchableOpacity
            style={[styles.pickerBtn, { backgroundColor: colors.card, borderColor: party ? colors.primary : colors.border }]}
            onPress={() => setShowPartyPicker(true)}
          >
            {party ? (
              <View style={styles.selectedParty}>
                <View style={[styles.partyAvatar, { backgroundColor: colors.primary + '20' }]}>
                  <Text style={[styles.partyInitial, { color: colors.primary }]}>{party.name[0]?.toUpperCase()}</Text>
                </View>
                <View style={styles.partyInfo}>
                  <Text style={[styles.partyName, { color: colors.foreground }]}>{party.name}</Text>
                  {party.gstin ? <Text style={[styles.partySub, { color: colors.mutedForeground }]}>GSTIN: {party.gstin}</Text> : null}
                </View>
                <Feather name="chevron-down" size={16} color={colors.mutedForeground} />
              </View>
            ) : (
              <View style={styles.pickerPlaceholder}>
                <Feather name="users" size={16} color={colors.mutedForeground} />
                <Text style={[styles.pickerPlaceholderText, { color: colors.mutedForeground }]}>Select Party</Text>
                <Feather name="chevron-down" size={16} color={colors.mutedForeground} />
              </View>
            )}
          </TouchableOpacity>
        </View>

        {/* Date row */}
        <View style={[styles.section, styles.row]}>
          <View style={[styles.fieldGroup, { flex: 1 }]}>
            <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>Invoice Date</Text>
            <View style={[styles.inputWrap, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Feather name="calendar" size={14} color={colors.mutedForeground} />
              <TextInput
                style={[styles.inputField, { color: colors.foreground }]}
                value={date}
                onChangeText={setDate}
                placeholder="DD/MM/YYYY"
                placeholderTextColor={colors.mutedForeground}
              />
            </View>
          </View>
        </View>

        {/* Line items */}
        <View style={styles.section}>
          <View style={styles.sectionHeaderRow}>
            <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>ITEMS</Text>
            <TouchableOpacity
              style={[styles.addItemBtn, { backgroundColor: colors.primary }]}
              onPress={() => setShowItemPicker(true)}
            >
              <Feather name="plus" size={14} color="#fff" />
              <Text style={styles.addItemBtnText}>Add Item</Text>
            </TouchableOpacity>
          </View>

          {lines.length === 0 ? (
            <TouchableOpacity
              style={[styles.emptyItems, { backgroundColor: colors.muted, borderColor: colors.border, borderStyle: 'dashed' }]}
              onPress={() => setShowItemPicker(true)}
            >
              <Feather name="plus-circle" size={22} color={colors.mutedForeground} />
              <Text style={[styles.emptyItemsText, { color: colors.mutedForeground }]}>Tap to add items or scan barcode</Text>
            </TouchableOpacity>
          ) : (
            <View style={[styles.linesCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              {/* Header */}
              <View style={[styles.lineHeader, { borderBottomColor: colors.border }]}>
                <Text style={[styles.colHead, { flex: 3, color: colors.mutedForeground }]}>Item</Text>
                <Text style={[styles.colHead, { flex: 1, color: colors.mutedForeground, textAlign: 'right' }]}>Qty</Text>
                <Text style={[styles.colHead, { flex: 2, color: colors.mutedForeground, textAlign: 'right' }]}>Rate</Text>
                <Text style={[styles.colHead, { flex: 2, color: colors.mutedForeground, textAlign: 'right' }]}>Amount</Text>
                <View style={{ width: 28 }} />
              </View>
              {lines.map((l, idx) => (
                <View key={l.id} style={[styles.lineRow, idx < lines.length - 1 && { borderBottomWidth: 1, borderBottomColor: colors.border }]}>
                  <View style={{ flex: 3 }}>
                    <Text style={[styles.itemName, { color: colors.foreground }]} numberOfLines={1}>{l.itemName}</Text>
                    <Text style={[styles.itemMeta, { color: colors.mutedForeground }]}>{l.gstRate}% GST · {l.itemCode}</Text>
                  </View>
                  <TextInput
                    style={[styles.numInput, { flex: 1, color: colors.foreground, borderColor: colors.border }]}
                    value={String(l.qty)}
                    onChangeText={v => updateLineQty(l.id, v)}
                    keyboardType="decimal-pad"
                    selectTextOnFocus
                  />
                  <TextInput
                    style={[styles.numInput, { flex: 2, color: colors.foreground, borderColor: colors.border }]}
                    value={String(l.rate)}
                    onChangeText={v => updateLineRate(l.id, v)}
                    keyboardType="decimal-pad"
                    selectTextOnFocus
                  />
                  <Text style={[styles.lineAmount, { flex: 2, color: colors.foreground }]} numberOfLines={1}>
                    {formatCurrency(l.amount)}
                  </Text>
                  <TouchableOpacity onPress={() => removeLine(l.id)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                    <Feather name="x" size={16} color={colors.destructive} />
                  </TouchableOpacity>
                </View>
              ))}
              <TouchableOpacity
                style={[styles.addMoreRow, { borderTopColor: colors.border }]}
                onPress={() => setShowItemPicker(true)}
              >
                <Feather name="plus" size={14} color={colors.primary} />
                <Text style={[styles.addMoreText, { color: colors.primary }]}>Add more items</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Totals */}
        {lines.length > 0 && (
          <View style={[styles.totalsCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <TotalRow label="Subtotal" value={totals.subtotal} colors={colors} />
            {totals.totalCgst > 0 && <TotalRow label="CGST" value={totals.totalCgst} colors={colors} />}
            {totals.totalSgst > 0 && <TotalRow label="SGST" value={totals.totalSgst} colors={colors} />}
            {totals.totalIgst > 0 && <TotalRow label="IGST" value={totals.totalIgst} colors={colors} />}
            {totals.roundOff !== 0 && <TotalRow label="Round Off" value={totals.roundOff} colors={colors} />}
            <View style={[styles.grandTotalRow, { borderTopColor: colors.border }]}>
              <Text style={[styles.grandLabel, { color: colors.foreground }]}>Grand Total</Text>
              <Text style={[styles.grandValue, { color: colors.primary }]}>{formatCurrency(totals.grandTotal)}</Text>
            </View>
          </View>
        )}

        {/* Narration */}
        <View style={styles.section}>
          <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>Narration (optional)</Text>
          <View style={[styles.textareaWrap, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <TextInput
              style={[styles.textarea, { color: colors.foreground }]}
              value={narration}
              onChangeText={setNarration}
              placeholder="Enter notes or remarks..."
              placeholderTextColor={colors.mutedForeground}
              multiline
              numberOfLines={3}
            />
          </View>
        </View>
      </ScrollView>

      {/* Save bar */}
      <View style={[styles.saveBar, { backgroundColor: colors.card, borderTopColor: colors.border, paddingBottom: insets.bottom + 12 }]}>
        <View>
          <Text style={[styles.saveTotal, { color: colors.foreground }]}>{formatCurrency(totals.grandTotal)}</Text>
          <Text style={[styles.saveItems, { color: colors.mutedForeground }]}>{lines.length} item{lines.length !== 1 ? 's' : ''}</Text>
        </View>
        <View style={styles.saveBtns}>
          <TouchableOpacity
            style={[styles.saveBtn, { backgroundColor: colors.primary }]}
            onPress={handleSave}
            disabled={saving}
            activeOpacity={0.85}
          >
            <Feather name="save" size={16} color="#fff" />
            <Text style={styles.saveBtnText}>{saving ? 'Saving...' : 'Save Invoice'}</Text>
          </TouchableOpacity>
        </View>
      </View>

      <PartyPickerModal
        visible={showPartyPicker}
        onClose={() => setShowPartyPicker(false)}
        onSelect={setParty}
        parties={parties}
        filter="customer"
        title="Select Customer"
      />
      <ItemPickerModal
        visible={showItemPicker}
        onClose={() => setShowItemPicker(false)}
        onSelect={addItem}
        items={items}
      />
    </KeyboardAvoidingView>
  );
}

function TotalRow({ label, value, colors }: { label: string; value: number; colors: ReturnType<typeof import('@/hooks/useColors').useColors> }) {
  return (
    <View style={styles.totalRow}>
      <Text style={[styles.totalLabel, { color: colors.mutedForeground }]}>{label}</Text>
      <Text style={[styles.totalValue, { color: colors.foreground }]}>{formatCurrency(value)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { padding: 20, gap: 16 },
  section: { gap: 8 },
  sectionLabel: { fontSize: 11, fontFamily: 'Inter_600SemiBold', letterSpacing: 0.8 },
  sectionHeaderRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  row: { flexDirection: 'row', gap: 12 },
  pickerBtn: { borderRadius: 14, borderWidth: 1.5, overflow: 'hidden' },
  selectedParty: { flexDirection: 'row', alignItems: 'center', padding: 12, gap: 10 },
  partyAvatar: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  partyInitial: { fontSize: 15, fontFamily: 'Inter_700Bold' },
  partyInfo: { flex: 1 },
  partyName: { fontSize: 15, fontFamily: 'Inter_600SemiBold' },
  partySub: { fontSize: 11, fontFamily: 'Inter_400Regular' },
  pickerPlaceholder: { flexDirection: 'row', alignItems: 'center', padding: 14, gap: 10 },
  pickerPlaceholderText: { flex: 1, fontSize: 14, fontFamily: 'Inter_400Regular' },
  fieldGroup: { gap: 6 },
  fieldLabel: { fontSize: 11, fontFamily: 'Inter_500Medium', letterSpacing: 0.3 },
  inputWrap: { flexDirection: 'row', alignItems: 'center', borderRadius: 10, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 10, gap: 8 },
  inputField: { flex: 1, fontSize: 14, fontFamily: 'Inter_400Regular' },
  addItemBtn: { flexDirection: 'row', alignItems: 'center', borderRadius: 8, paddingHorizontal: 12, paddingVertical: 7, gap: 5 },
  addItemBtnText: { fontSize: 13, fontFamily: 'Inter_600SemiBold', color: '#fff' },
  emptyItems: { borderRadius: 14, borderWidth: 1.5, padding: 32, alignItems: 'center', gap: 8 },
  emptyItemsText: { fontSize: 13, fontFamily: 'Inter_400Regular' },
  linesCard: { borderRadius: 14, borderWidth: 1, overflow: 'hidden' },
  lineHeader: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 8, borderBottomWidth: 1, gap: 4 },
  colHead: { fontSize: 10, fontFamily: 'Inter_600SemiBold', letterSpacing: 0.4, textTransform: 'uppercase' },
  lineRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 10, gap: 4 },
  itemName: { fontSize: 12, fontFamily: 'Inter_600SemiBold' },
  itemMeta: { fontSize: 10, fontFamily: 'Inter_400Regular' },
  numInput: { borderWidth: 1, borderRadius: 6, paddingHorizontal: 6, paddingVertical: 4, fontSize: 12, fontFamily: 'Inter_500Medium', textAlign: 'right' },
  lineAmount: { fontSize: 12, fontFamily: 'Inter_700Bold', textAlign: 'right' },
  addMoreRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 10, borderTopWidth: 1, gap: 6 },
  addMoreText: { fontSize: 13, fontFamily: 'Inter_500Medium' },
  totalsCard: { borderRadius: 14, borderWidth: 1, padding: 14, gap: 8 },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between' },
  totalLabel: { fontSize: 13, fontFamily: 'Inter_400Regular' },
  totalValue: { fontSize: 13, fontFamily: 'Inter_500Medium' },
  grandTotalRow: { flexDirection: 'row', justifyContent: 'space-between', borderTopWidth: 1, paddingTop: 10, marginTop: 4 },
  grandLabel: { fontSize: 16, fontFamily: 'Inter_700Bold' },
  grandValue: { fontSize: 20, fontFamily: 'Inter_700Bold' },
  textareaWrap: { borderRadius: 12, borderWidth: 1, padding: 12 },
  textarea: { fontSize: 14, fontFamily: 'Inter_400Regular', minHeight: 72 },
  saveBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 14, borderTopWidth: 1 },
  saveTotal: { fontSize: 20, fontFamily: 'Inter_700Bold' },
  saveItems: { fontSize: 12, fontFamily: 'Inter_400Regular' },
  saveBtns: { flexDirection: 'row', gap: 10 },
  saveBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, borderRadius: 12, paddingHorizontal: 18, paddingVertical: 12 },
  saveBtnText: { fontSize: 14, fontFamily: 'Inter_600SemiBold', color: '#fff' },
});
