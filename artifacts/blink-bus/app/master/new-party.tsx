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

type PartyType = 'customer' | 'supplier' | 'both';

const PARTY_TYPES: { key: PartyType; label: string; color: string }[] = [
  { key: 'customer', label: 'Customer', color: '#0B7A75' },
  { key: 'supplier', label: 'Supplier', color: '#7C3AED' },
  { key: 'both', label: 'Both', color: '#D97706' },
];

const STATES = ['Maharashtra', 'Gujarat', 'Rajasthan', 'Uttar Pradesh', 'Delhi', 'Tamil Nadu', 'Karnataka', 'Telangana', 'West Bengal', 'Madhya Pradesh', 'Andhra Pradesh', 'Kerala', 'Punjab', 'Haryana', 'Bihar'];

export default function NewPartyScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { addParty } = useAppData();

  const [type, setType] = useState<PartyType>('customer');
  const [name, setName] = useState('');
  const [gstin, setGstin] = useState('');
  const [pan, setPan] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [state, setState] = useState('Maharashtra');
  const [creditLimit, setCreditLimit] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleSave() {
    if (!name.trim()) { Alert.alert('Required', 'Party name is required.'); return; }
    setSaving(true);
    try {
      await addParty({
        name: name.trim(),
        type,
        gstin: gstin.trim() || undefined,
        pan: pan.trim() || undefined,
        phone: phone.trim() || undefined,
        email: email.trim() || undefined,
        address: address.trim() || undefined,
        state,
        creditLimit: creditLimit ? parseFloat(creditLimit) : undefined,
      });
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.back();
    } finally { setSaving(false); }
  }

  const typeColor = PARTY_TYPES.find(t => t.key === type)?.color ?? colors.primary;

  return (
    <KeyboardAvoidingView style={[styles.root, { backgroundColor: colors.background }]} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 100 }]} keyboardShouldPersistTaps="handled">
        {/* Type selector */}
        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>PARTY TYPE</Text>
          <View style={styles.typeRow}>
            {PARTY_TYPES.map(t => (
              <TouchableOpacity key={t.key} style={[styles.typeBtn, { borderColor: type === t.key ? t.color : colors.border, backgroundColor: type === t.key ? t.color + '18' : colors.card }]} onPress={() => setType(t.key)}>
                <Text style={[styles.typeBtnText, { color: type === t.key ? t.color : colors.mutedForeground }]}>{t.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <Field label="Party Name *" value={name} onChange={setName} placeholder="e.g. Rahul Trading Co." colors={colors} />
        <Field label="GSTIN" value={gstin} onChange={setGstin} placeholder="27AABCR1234D1Z5" autoCapitalize="characters" colors={colors} />
        <Field label="PAN" value={pan} onChange={setPan} placeholder="AABCR1234D" autoCapitalize="characters" colors={colors} />
        <Field label="Mobile Number" value={phone} onChange={setPhone} placeholder="+91 98765 43210" keyboardType="phone-pad" colors={colors} />
        <Field label="Email" value={email} onChange={setEmail} placeholder="party@example.com" keyboardType="email-address" colors={colors} />
        <Field label="Address" value={address} onChange={setAddress} placeholder="Street, City" multiline colors={colors} />

        <View style={styles.section}>
          <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>State</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingVertical: 4 }}>
            {STATES.map(s => (
              <TouchableOpacity key={s} style={[styles.stateChip, { borderColor: state === s ? typeColor : colors.border, backgroundColor: state === s ? typeColor + '18' : colors.card }]} onPress={() => setState(s)}>
                <Text style={[styles.stateChipText, { color: state === s ? typeColor : colors.mutedForeground }]}>{s}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        <Field label="Credit Limit (₹)" value={creditLimit} onChange={setCreditLimit} placeholder="0" keyboardType="decimal-pad" colors={colors} />
      </ScrollView>

      <View style={[styles.saveBar, { backgroundColor: colors.card, borderTopColor: colors.border, paddingBottom: insets.bottom + 12 }]}>
        <TouchableOpacity style={[styles.cancelBtn, { borderColor: colors.border }]} onPress={() => router.back()}>
          <Text style={[styles.cancelText, { color: colors.mutedForeground }]}>Cancel</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.saveBtn, { backgroundColor: typeColor, flex: 1 }]} onPress={handleSave} disabled={saving}>
          <Text style={styles.saveBtnText}>{saving ? 'Saving...' : 'Save Party'}</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

function Field({ label, value, onChange, placeholder, keyboardType, autoCapitalize, multiline, colors }: {
  label: string; value: string; onChange: (v: string) => void; placeholder?: string;
  keyboardType?: any; autoCapitalize?: any; multiline?: boolean; colors: any;
}) {
  return (
    <View style={styles.section}>
      <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>{label}</Text>
      <View style={[styles.inputWrap, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <TextInput
          style={[styles.input, { color: colors.foreground }, multiline && { minHeight: 72, textAlignVertical: 'top' }]}
          value={value} onChangeText={onChange} placeholder={placeholder}
          placeholderTextColor={colors.mutedForeground} keyboardType={keyboardType}
          autoCapitalize={autoCapitalize ?? 'words'} multiline={multiline}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { padding: 20, gap: 16 },
  section: { gap: 8 },
  sectionLabel: { fontSize: 11, fontFamily: 'Inter_600SemiBold', letterSpacing: 0.8 },
  typeRow: { flexDirection: 'row', gap: 10 },
  typeBtn: { flex: 1, borderRadius: 10, borderWidth: 1.5, paddingVertical: 10, alignItems: 'center' },
  typeBtnText: { fontSize: 13, fontFamily: 'Inter_600SemiBold' },
  fieldLabel: { fontSize: 11, fontFamily: 'Inter_500Medium', letterSpacing: 0.3 },
  inputWrap: { borderRadius: 12, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 12 },
  input: { fontSize: 14, fontFamily: 'Inter_400Regular' },
  stateChip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1 },
  stateChipText: { fontSize: 12, fontFamily: 'Inter_500Medium' },
  saveBar: { flexDirection: 'row', gap: 10, padding: 16, borderTopWidth: 1 },
  cancelBtn: { borderRadius: 12, borderWidth: 1, paddingHorizontal: 16, paddingVertical: 12, alignItems: 'center', justifyContent: 'center' },
  cancelText: { fontSize: 14, fontFamily: 'Inter_500Medium' },
  saveBtn: { borderRadius: 12, paddingVertical: 12, alignItems: 'center' },
  saveBtnText: { fontSize: 14, fontFamily: 'Inter_700Bold', color: '#fff' },
});
