import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
  Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet,
  Text, TextInput, TouchableOpacity, View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PartyPickerModal } from '@/components/PartyPickerModal';
import { useAppData } from '@/context/AppDataContext';
import { useColors } from '@/hooks/useColors';
import type { Party, Voucher } from '@/types';
import { formatCurrency, formatDate, isoToDisplay, todayISO } from '@/utils/format';

const PAYMENT_MODES = [
  { key: 'cash', label: 'Cash', icon: 'dollar-sign' },
  { key: 'bank', label: 'Bank', icon: 'credit-card' },
  { key: 'upi', label: 'UPI', icon: 'smartphone' },
  { key: 'cheque', label: 'Cheque', icon: 'file-text' },
] as const;

type PaymentMode = typeof PAYMENT_MODES[number]['key'];

export default function NewReceiptScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { parties, vouchers, addVoucher } = useAppData();

  const [party, setParty] = useState<Party | null>(null);
  const [date, setDate] = useState(isoToDisplay(todayISO()));
  const [amount, setAmount] = useState('');
  const [paymentMode, setPaymentMode] = useState<PaymentMode>('cash');
  const [bankName, setBankName] = useState('');
  const [chequeNo, setChequeNo] = useState('');
  const [narration, setNarration] = useState('');
  const [showPartyPicker, setShowPartyPicker] = useState(false);
  const [saving, setSaving] = useState(false);

  const outstanding = useMemo(() => {
    if (!party) return [];
    return vouchers.filter(v =>
      v.partyId === party.id &&
      v.type === 'sales-invoice' &&
      v.status === 'active'
    );
  }, [party, vouchers]);

  const totalOutstanding = outstanding.reduce((s, v) => s + v.grandTotal, 0);
  const receiptsForParty = vouchers.filter(v => v.partyId === party?.id && v.type === 'receipt' && v.status === 'active').reduce((s, v) => s + v.grandTotal, 0);
  const netOutstanding = totalOutstanding - receiptsForParty;

  async function handleSave() {
    if (!party) { Alert.alert('Required', 'Please select a party.'); return; }
    const amt = parseFloat(amount);
    if (!amt || amt <= 0) { Alert.alert('Required', 'Enter a valid amount.'); return; }
    setSaving(true);
    try {
      const parts = date.split('/');
      const isoDate = parts.length === 3 ? `${parts[2]}-${parts[1]}-${parts[0]}` : todayISO();
      await addVoucher({
        type: 'receipt',
        date: isoDate,
        partyId: party.id,
        partyName: party.name,
        lines: [],
        billSundries: [],
        subtotal: 0, totalDiscount: 0, taxableAmount: 0,
        totalCgst: 0, totalSgst: 0, totalIgst: 0,
        totalTax: 0, roundOff: 0,
        grandTotal: amt,
        narration,
        status: 'active',
        paymentMode,
        bankName: paymentMode === 'bank' ? bankName : undefined,
        chequeNo: paymentMode === 'cheque' ? chequeNo : undefined,
      });
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert('Saved', 'Receipt voucher created.', [{ text: 'OK', onPress: () => router.back() }]);
    } finally { setSaving(false); }
  }

  return (
    <KeyboardAvoidingView style={[styles.root, { backgroundColor: colors.background }]} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 100 }]} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        {/* Party */}
        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>RECEIVED FROM</Text>
          <TouchableOpacity style={[styles.pickerBtn, { backgroundColor: colors.card, borderColor: party ? '#059669' : colors.border }]} onPress={() => setShowPartyPicker(true)}>
            {party ? (
              <View style={styles.rowPad}>
                <View style={[styles.avatar, { backgroundColor: '#05996920' }]}><Text style={[styles.avatarText, { color: '#059669' }]}>{party.name[0]?.toUpperCase()}</Text></View>
                <View style={{ flex: 1 }}><Text style={[styles.partyName, { color: colors.foreground }]}>{party.name}</Text>{party.phone ? <Text style={[styles.partySub, { color: colors.mutedForeground }]}>{party.phone}</Text> : null}</View>
                <Feather name="chevron-down" size={16} color={colors.mutedForeground} />
              </View>
            ) : (
              <View style={styles.rowPad}><Feather name="user" size={16} color={colors.mutedForeground} /><Text style={[styles.placeholderText, { color: colors.mutedForeground }]}>Select Customer</Text><Feather name="chevron-down" size={16} color={colors.mutedForeground} /></View>
            )}
          </TouchableOpacity>
        </View>

        {/* Outstanding info */}
        {party && (
          <View style={[styles.outstandingCard, { backgroundColor: '#05996912', borderColor: '#059669' }]}>
            <Feather name="info" size={14} color="#059669" />
            <View>
              <Text style={[styles.outstandingLabel, { color: '#059669' }]}>Net Outstanding</Text>
              <Text style={[styles.outstandingAmt, { color: '#059669' }]}>{formatCurrency(netOutstanding)}</Text>
              <Text style={[styles.outstandingNote, { color: '#059669' }]}>{outstanding.length} invoice(s) · Received: {formatCurrency(receiptsForParty)}</Text>
            </View>
          </View>
        )}

        {/* Date & Amount */}
        <View style={[styles.section, styles.rowFlex]}>
          <View style={[styles.fieldGroup, { flex: 1 }]}>
            <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>Receipt Date</Text>
            <View style={[styles.inputWrap, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Feather name="calendar" size={14} color={colors.mutedForeground} />
              <TextInput style={[styles.inputField, { color: colors.foreground }]} value={date} onChangeText={setDate} placeholder="DD/MM/YYYY" placeholderTextColor={colors.mutedForeground} />
            </View>
          </View>
          <View style={[styles.fieldGroup, { flex: 1 }]}>
            <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>Amount (₹)</Text>
            <View style={[styles.inputWrap, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Text style={[styles.rupeeSymbol, { color: colors.mutedForeground }]}>₹</Text>
              <TextInput style={[styles.inputField, { color: colors.foreground }]} value={amount} onChangeText={setAmount} placeholder="0.00" placeholderTextColor={colors.mutedForeground} keyboardType="decimal-pad" />
            </View>
          </View>
        </View>

        {/* Payment Mode */}
        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>PAYMENT MODE</Text>
          <View style={styles.rowFlex}>
            {PAYMENT_MODES.map(m => (
              <TouchableOpacity key={m.key} style={[styles.modeBtn, { borderColor: paymentMode === m.key ? '#059669' : colors.border, backgroundColor: paymentMode === m.key ? '#05996918' : colors.card }]} onPress={() => setPaymentMode(m.key)}>
                <Feather name={m.icon as never} size={16} color={paymentMode === m.key ? '#059669' : colors.mutedForeground} />
                <Text style={[styles.modeLabel, { color: paymentMode === m.key ? '#059669' : colors.mutedForeground }]}>{m.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {paymentMode === 'bank' && (
          <View style={styles.section}>
            <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>Bank Name</Text>
            <View style={[styles.inputWrap, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <TextInput style={[styles.inputField, { color: colors.foreground }]} value={bankName} onChangeText={setBankName} placeholder="e.g. HDFC Bank" placeholderTextColor={colors.mutedForeground} />
            </View>
          </View>
        )}
        {paymentMode === 'cheque' && (
          <View style={styles.section}>
            <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>Cheque Number</Text>
            <View style={[styles.inputWrap, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <TextInput style={[styles.inputField, { color: colors.foreground }]} value={chequeNo} onChangeText={setChequeNo} placeholder="Cheque no." placeholderTextColor={colors.mutedForeground} keyboardType="numeric" />
            </View>
          </View>
        )}

        {/* Outstanding bills */}
        {outstanding.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>OUTSTANDING BILLS</Text>
            <View style={[styles.billsCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              {outstanding.map((v, idx) => (
                <View key={v.id} style={[styles.billRow, idx < outstanding.length - 1 && { borderBottomWidth: 1, borderBottomColor: colors.border }]}>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.billNo, { color: colors.foreground }]}>{v.number}</Text>
                    <Text style={[styles.billDate, { color: colors.mutedForeground }]}>{formatDate(v.date)}</Text>
                  </View>
                  <Text style={[styles.billAmt, { color: colors.foreground }]}>{formatCurrency(v.grandTotal)}</Text>
                </View>
              ))}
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
        <View>
          <Text style={[styles.amtDisplay, { color: colors.foreground }]}>{amount ? formatCurrency(parseFloat(amount) || 0) : '₹0.00'}</Text>
          <Text style={[styles.modeDisplay, { color: colors.mutedForeground }]}>{PAYMENT_MODES.find(m => m.key === paymentMode)?.label}</Text>
        </View>
        <TouchableOpacity style={[styles.saveBtn, { backgroundColor: '#059669' }]} onPress={handleSave} disabled={saving}>
          <Feather name="save" size={16} color="#fff" />
          <Text style={styles.saveBtnText}>{saving ? 'Saving...' : 'Save Receipt'}</Text>
        </TouchableOpacity>
      </View>

      <PartyPickerModal visible={showPartyPicker} onClose={() => setShowPartyPicker(false)} onSelect={setParty} parties={parties} filter="customer" title="Select Customer" />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { padding: 20, gap: 16 },
  section: { gap: 8 },
  sectionLabel: { fontSize: 11, fontFamily: 'Inter_600SemiBold', letterSpacing: 0.8 },
  rowFlex: { flexDirection: 'row', gap: 10 },
  rowPad: { flexDirection: 'row', alignItems: 'center', padding: 12, gap: 10 },
  pickerBtn: { borderRadius: 14, borderWidth: 1.5, overflow: 'hidden' },
  avatar: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 14, fontFamily: 'Inter_700Bold' },
  partyName: { fontSize: 14, fontFamily: 'Inter_600SemiBold' },
  partySub: { fontSize: 11, fontFamily: 'Inter_400Regular' },
  placeholderText: { flex: 1, fontSize: 14, fontFamily: 'Inter_400Regular' },
  outstandingCard: { flexDirection: 'row', borderRadius: 14, borderWidth: 1, padding: 14, gap: 10, alignItems: 'flex-start' },
  outstandingLabel: { fontSize: 11, fontFamily: 'Inter_500Medium' },
  outstandingAmt: { fontSize: 20, fontFamily: 'Inter_700Bold' },
  outstandingNote: { fontSize: 11, fontFamily: 'Inter_400Regular' },
  fieldGroup: { gap: 6 },
  fieldLabel: { fontSize: 11, fontFamily: 'Inter_500Medium', letterSpacing: 0.3 },
  inputWrap: { flexDirection: 'row', alignItems: 'center', borderRadius: 10, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 10, gap: 8 },
  inputField: { flex: 1, fontSize: 14, fontFamily: 'Inter_400Regular' },
  rupeeSymbol: { fontSize: 16, fontFamily: 'Inter_600SemiBold' },
  modeBtn: { flex: 1, borderRadius: 10, borderWidth: 1, paddingVertical: 10, alignItems: 'center', gap: 4 },
  modeLabel: { fontSize: 11, fontFamily: 'Inter_500Medium' },
  billsCard: { borderRadius: 14, borderWidth: 1, overflow: 'hidden' },
  billRow: { flexDirection: 'row', alignItems: 'center', padding: 12, gap: 8 },
  billNo: { fontSize: 13, fontFamily: 'Inter_600SemiBold' },
  billDate: { fontSize: 11, fontFamily: 'Inter_400Regular' },
  billAmt: { fontSize: 14, fontFamily: 'Inter_700Bold' },
  textareaWrap: { borderRadius: 12, borderWidth: 1, padding: 12 },
  textarea: { fontSize: 14, fontFamily: 'Inter_400Regular', minHeight: 64 },
  saveBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 14, borderTopWidth: 1 },
  amtDisplay: { fontSize: 20, fontFamily: 'Inter_700Bold' },
  modeDisplay: { fontSize: 12, fontFamily: 'Inter_400Regular' },
  saveBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, borderRadius: 12, paddingHorizontal: 18, paddingVertical: 12 },
  saveBtnText: { fontSize: 14, fontFamily: 'Inter_600SemiBold', color: '#fff' },
});
