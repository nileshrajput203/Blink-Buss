import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import React, { useState } from 'react';
import {
  Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet,
  Text, TextInput, TouchableOpacity, View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppData } from '@/context/AppDataContext';
import { useColors } from '@/hooks/useColors';
import { GST_RATES } from '@/utils/gst';

const UNITS = ['PCS', 'KG', 'GM', 'LTR', 'ML', 'MTR', 'FT', 'BOX', 'BTL', 'BAG', 'NOS', 'PKT', 'SET'];

export default function NewItemScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { addItem } = useAppData();

  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [hsn, setHsn] = useState('');
  const [unit, setUnit] = useState('PCS');
  const [gstRate, setGstRate] = useState(18);
  const [salePrice, setSalePrice] = useState('');
  const [purchasePrice, setPurchasePrice] = useState('');
  const [mrp, setMrp] = useState('');
  const [barcode, setBarcode] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleSave() {
    if (!name.trim()) { Alert.alert('Required', 'Item name is required.'); return; }
    if (!code.trim()) { Alert.alert('Required', 'Item code is required.'); return; }
    const sp = parseFloat(salePrice);
    const pp = parseFloat(purchasePrice);
    if (!sp || sp <= 0) { Alert.alert('Required', 'Enter a valid sale price.'); return; }
    setSaving(true);
    try {
      await addItem({
        name: name.trim(),
        code: code.trim().toUpperCase(),
        hsn: hsn.trim() || undefined,
        unit,
        gstRate,
        salePrice: sp,
        purchasePrice: pp || sp * 0.7,
        mrp: mrp ? parseFloat(mrp) : undefined,
        barcode: barcode.trim() || undefined,
      });
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.back();
    } finally { setSaving(false); }
  }

  return (
    <KeyboardAvoidingView style={[styles.root, { backgroundColor: colors.background }]} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 100 }]} keyboardShouldPersistTaps="handled">
        <View style={styles.section}>
          <Text style={[styles.label, { color: colors.mutedForeground }]}>BASIC INFO</Text>
          <Field label="Item Name *" value={name} onChange={setName} placeholder="e.g. Steel Almirah 4 Door" colors={colors} />
          <View style={styles.row}>
            <View style={[styles.fieldGroup, { flex: 1 }]}><Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>Item Code *</Text><View style={[styles.inputWrap, { backgroundColor: colors.card, borderColor: colors.border }]}><TextInput style={[styles.input, { color: colors.foreground }]} value={code} onChangeText={setCode} placeholder="SA-001" placeholderTextColor={colors.mutedForeground} autoCapitalize="characters" /></View></View>
            <View style={[styles.fieldGroup, { flex: 1 }]}><Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>HSN Code</Text><View style={[styles.inputWrap, { backgroundColor: colors.card, borderColor: colors.border }]}><TextInput style={[styles.input, { color: colors.foreground }]} value={hsn} onChangeText={setHsn} placeholder="9403" placeholderTextColor={colors.mutedForeground} keyboardType="numeric" /></View></View>
          </View>
        </View>

        {/* Unit */}
        <View style={styles.section}>
          <Text style={[styles.label, { color: colors.mutedForeground }]}>UNIT OF MEASURE</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
            {UNITS.map(u => (
              <TouchableOpacity key={u} style={[styles.chip, { borderColor: unit === u ? '#7C3AED' : colors.border, backgroundColor: unit === u ? '#7C3AED18' : colors.card }]} onPress={() => setUnit(u)}>
                <Text style={[styles.chipText, { color: unit === u ? '#7C3AED' : colors.mutedForeground }]}>{u}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* GST Rate */}
        <View style={styles.section}>
          <Text style={[styles.label, { color: colors.mutedForeground }]}>GST RATE</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
            {[0, 5, 12, 18, 28].map(r => (
              <TouchableOpacity key={r} style={[styles.chip, { borderColor: gstRate === r ? colors.primary : colors.border, backgroundColor: gstRate === r ? colors.primary + '18' : colors.card }]} onPress={() => setGstRate(r)}>
                <Text style={[styles.chipText, { color: gstRate === r ? colors.primary : colors.mutedForeground }]}>{r}%</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Pricing */}
        <View style={styles.section}>
          <Text style={[styles.label, { color: colors.mutedForeground }]}>PRICING</Text>
          <View style={styles.row}>
            <View style={[styles.fieldGroup, { flex: 1 }]}><Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>Sale Price *</Text><View style={[styles.inputWrap, { backgroundColor: colors.card, borderColor: colors.border }]}><Text style={[styles.rupee, { color: colors.mutedForeground }]}>₹</Text><TextInput style={[styles.input, { color: colors.foreground }]} value={salePrice} onChangeText={setSalePrice} placeholder="0.00" placeholderTextColor={colors.mutedForeground} keyboardType="decimal-pad" /></View></View>
            <View style={[styles.fieldGroup, { flex: 1 }]}><Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>Purchase Price</Text><View style={[styles.inputWrap, { backgroundColor: colors.card, borderColor: colors.border }]}><Text style={[styles.rupee, { color: colors.mutedForeground }]}>₹</Text><TextInput style={[styles.input, { color: colors.foreground }]} value={purchasePrice} onChangeText={setPurchasePrice} placeholder="0.00" placeholderTextColor={colors.mutedForeground} keyboardType="decimal-pad" /></View></View>
          </View>
          <View style={[styles.fieldGroup]}><Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>MRP (optional)</Text><View style={[styles.inputWrap, { backgroundColor: colors.card, borderColor: colors.border }]}><Text style={[styles.rupee, { color: colors.mutedForeground }]}>₹</Text><TextInput style={[styles.input, { color: colors.foreground }]} value={mrp} onChangeText={setMrp} placeholder="0.00" placeholderTextColor={colors.mutedForeground} keyboardType="decimal-pad" /></View></View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.label, { color: colors.mutedForeground }]}>BARCODE</Text>
          <View style={[styles.inputWrap, { backgroundColor: colors.card, borderColor: colors.border }]}><TextInput style={[styles.input, { color: colors.foreground }]} value={barcode} onChangeText={setBarcode} placeholder="Scan or enter barcode" placeholderTextColor={colors.mutedForeground} keyboardType="numeric" /></View>
        </View>
      </ScrollView>

      <View style={[styles.saveBar, { backgroundColor: colors.card, borderTopColor: colors.border, paddingBottom: insets.bottom + 12 }]}>
        <TouchableOpacity style={[styles.cancelBtn, { borderColor: colors.border }]} onPress={() => router.back()}>
          <Text style={[styles.cancelText, { color: colors.mutedForeground }]}>Cancel</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.saveBtn, { backgroundColor: '#7C3AED' }]} onPress={handleSave} disabled={saving}>
          <Text style={styles.saveBtnText}>{saving ? 'Saving...' : 'Save Item'}</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

function Field({ label, value, onChange, placeholder, colors }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string; colors: any }) {
  return (
    <View style={styles.fieldGroup}>
      <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>{label}</Text>
      <View style={[styles.inputWrap, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <TextInput style={[styles.input, { color: colors.foreground }]} value={value} onChangeText={onChange} placeholder={placeholder} placeholderTextColor={colors.mutedForeground} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { padding: 20, gap: 16 },
  section: { gap: 8 },
  label: { fontSize: 11, fontFamily: 'Inter_600SemiBold', letterSpacing: 0.8 },
  row: { flexDirection: 'row', gap: 10 },
  fieldGroup: { gap: 6 },
  fieldLabel: { fontSize: 11, fontFamily: 'Inter_500Medium' },
  inputWrap: { flexDirection: 'row', alignItems: 'center', borderRadius: 12, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 11 },
  input: { flex: 1, fontSize: 14, fontFamily: 'Inter_400Regular' },
  rupee: { fontSize: 15, fontFamily: 'Inter_600SemiBold', marginRight: 4 },
  chip: { paddingHorizontal: 16, paddingVertical: 9, borderRadius: 20, borderWidth: 1 },
  chipText: { fontSize: 13, fontFamily: 'Inter_600SemiBold' },
  saveBar: { flexDirection: 'row', gap: 10, padding: 16, borderTopWidth: 1 },
  cancelBtn: { borderRadius: 12, borderWidth: 1, paddingHorizontal: 16, paddingVertical: 12, alignItems: 'center', justifyContent: 'center' },
  cancelText: { fontSize: 14, fontFamily: 'Inter_500Medium' },
  saveBtn: { flex: 1, borderRadius: 12, paddingVertical: 12, alignItems: 'center' },
  saveBtnText: { fontSize: 14, fontFamily: 'Inter_700Bold', color: '#fff' },
});
