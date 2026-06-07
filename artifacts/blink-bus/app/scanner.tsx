import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
  Alert, FlatList, KeyboardAvoidingView, Platform, StyleSheet,
  Text, TextInput, TouchableOpacity, View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppData } from '@/context/AppDataContext';
import { useColors } from '@/hooks/useColors';
import { formatCurrency } from '@/utils/format';
import type { Item } from '@/types';

export default function ScannerScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { items } = useAppData();
  const [barcode, setBarcode] = useState('');
  const [found, setFound] = useState<Item | null>(null);
  const [searched, setSearched] = useState(false);

  function handleSearch() {
    const q = barcode.trim();
    if (!q) return;
    const item = items.find(i => i.barcode === q || i.code.toLowerCase() === q.toLowerCase());
    setFound(item ?? null);
    setSearched(true);
    if (item) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    else Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
  }

  function handleAddToInvoice() {
    Alert.alert('Add to Invoice', 'This will open a new invoice with this item pre-filled.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Open Invoice', onPress: () => router.push('/voucher/new-invoice') },
    ]);
  }

  const recentItems = items.slice(0, 8);

  return (
    <KeyboardAvoidingView style={[styles.root, { backgroundColor: colors.background }]} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      {/* Camera placeholder */}
      <View style={[styles.cameraZone, { backgroundColor: '#0F172A' }]}>
        <View style={styles.scanFrame}>
          <View style={[styles.corner, styles.topLeft]} />
          <View style={[styles.corner, styles.topRight]} />
          <View style={[styles.corner, styles.bottomLeft]} />
          <View style={[styles.corner, styles.bottomRight]} />
          <Feather name="camera" size={32} color="rgba(255,255,255,0.4)" />
          <Text style={styles.cameraHint}>Camera scanning requires native build</Text>
          <Text style={styles.cameraHintSub}>Use barcode lookup below</Text>
        </View>
      </View>

      {/* Manual search */}
      <View style={[styles.searchSection, { backgroundColor: colors.background }]}>
        <Text style={[styles.searchTitle, { color: colors.foreground }]}>Barcode / Item Lookup</Text>
        <View style={styles.searchRow}>
          <View style={[styles.searchBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Feather name="hash" size={15} color={colors.mutedForeground} />
            <TextInput
              style={[styles.searchInput, { color: colors.foreground }]}
              placeholder="Enter barcode or item code..."
              placeholderTextColor={colors.mutedForeground}
              value={barcode}
              onChangeText={b => { setBarcode(b); setSearched(false); setFound(null); }}
              onSubmitEditing={handleSearch}
              keyboardType="default"
              returnKeyType="search"
            />
          </View>
          <TouchableOpacity style={[styles.searchBtn, { backgroundColor: colors.primary }]} onPress={handleSearch}>
            <Feather name="search" size={18} color="#fff" />
          </TouchableOpacity>
        </View>

        {/* Search result */}
        {searched && (
          <View style={[styles.resultCard, { backgroundColor: found ? colors.card : '#EF444415', borderColor: found ? colors.primary : '#EF4444' }]}>
            {found ? (
              <>
                <View style={styles.resultHeader}>
                  <View style={[styles.itemIcon, { backgroundColor: colors.primary + '20' }]}>
                    <Feather name="box" size={20} color={colors.primary} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.resultName, { color: colors.foreground }]}>{found.name}</Text>
                    <Text style={[styles.resultCode, { color: colors.mutedForeground }]}>{found.code} · HSN {found.hsn ?? '-'} · GST {found.gstRate}%</Text>
                  </View>
                </View>
                <View style={styles.priceRow}>
                  <View style={{ gap: 2 }}>
                    <Text style={[styles.priceLabel, { color: colors.mutedForeground }]}>Sale Price</Text>
                    <Text style={[styles.priceVal, { color: colors.primary }]}>{formatCurrency(found.salePrice)}</Text>
                  </View>
                  <View style={{ gap: 2 }}>
                    <Text style={[styles.priceLabel, { color: colors.mutedForeground }]}>Purchase Price</Text>
                    <Text style={[styles.priceVal, { color: colors.foreground }]}>{formatCurrency(found.purchasePrice)}</Text>
                  </View>
                  {found.mrp ? <View style={{ gap: 2 }}>
                    <Text style={[styles.priceLabel, { color: colors.mutedForeground }]}>MRP</Text>
                    <Text style={[styles.priceVal, { color: colors.foreground }]}>{formatCurrency(found.mrp)}</Text>
                  </View> : null}
                </View>
                <TouchableOpacity style={[styles.addBtn, { backgroundColor: colors.primary }]} onPress={handleAddToInvoice}>
                  <Feather name="plus" size={16} color="#fff" />
                  <Text style={styles.addBtnText}>Add to Invoice</Text>
                </TouchableOpacity>
              </>
            ) : (
              <View style={styles.notFound}>
                <Feather name="alert-circle" size={20} color="#EF4444" />
                <Text style={[styles.notFoundText, { color: '#EF4444' }]}>Item not found for barcode: {barcode}</Text>
              </View>
            )}
          </View>
        )}

        {/* Recent items */}
        {!searched && (
          <View style={{ marginTop: 16 }}>
            <Text style={[styles.recentTitle, { color: colors.mutedForeground }]}>RECENT ITEMS</Text>
            <FlatList
              data={recentItems}
              keyExtractor={i => i.id}
              horizontal={false}
              scrollEnabled={false}
              renderItem={({ item: i }) => (
                <TouchableOpacity
                  style={[styles.recentRow, { borderColor: colors.border }]}
                  onPress={() => { setBarcode(i.code); setFound(i); setSearched(true); }}
                >
                  <Text style={[styles.recentName, { color: colors.foreground }]}>{i.name}</Text>
                  <Text style={[styles.recentPrice, { color: colors.primary }]}>{formatCurrency(i.salePrice)}</Text>
                </TouchableOpacity>
              )}
            />
          </View>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  cameraZone: {
    height: 220,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scanFrame: {
    width: 200,
    height: 160,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  corner: { position: 'absolute', width: 24, height: 24, borderColor: '#0B7A75', borderWidth: 3 },
  topLeft: { top: 0, left: 0, borderBottomWidth: 0, borderRightWidth: 0 },
  topRight: { top: 0, right: 0, borderBottomWidth: 0, borderLeftWidth: 0 },
  bottomLeft: { bottom: 0, left: 0, borderTopWidth: 0, borderRightWidth: 0 },
  bottomRight: { bottom: 0, right: 0, borderTopWidth: 0, borderLeftWidth: 0 },
  cameraHint: { fontSize: 13, fontFamily: 'Inter_500Medium', color: 'rgba(255,255,255,0.5)', textAlign: 'center' },
  cameraHintSub: { fontSize: 11, fontFamily: 'Inter_400Regular', color: 'rgba(255,255,255,0.3)', textAlign: 'center' },
  searchSection: { flex: 1, padding: 20 },
  searchTitle: { fontSize: 16, fontFamily: 'Inter_700Bold', marginBottom: 12 },
  searchRow: { flexDirection: 'row', gap: 10 },
  searchBox: { flex: 1, flexDirection: 'row', alignItems: 'center', borderRadius: 12, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 12, gap: 8 },
  searchInput: { flex: 1, fontSize: 14, fontFamily: 'Inter_400Regular' },
  searchBtn: { width: 48, height: 48, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  resultCard: { marginTop: 12, borderRadius: 14, borderWidth: 1.5, padding: 14, gap: 12 },
  resultHeader: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  itemIcon: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  resultName: { fontSize: 15, fontFamily: 'Inter_600SemiBold' },
  resultCode: { fontSize: 11, fontFamily: 'Inter_400Regular' },
  priceRow: { flexDirection: 'row', gap: 20 },
  priceLabel: { fontSize: 10, fontFamily: 'Inter_400Regular' },
  priceVal: { fontSize: 16, fontFamily: 'Inter_700Bold' },
  addBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: 10, paddingVertical: 11 },
  addBtnText: { fontSize: 14, fontFamily: 'Inter_600SemiBold', color: '#fff' },
  notFound: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  notFoundText: { flex: 1, fontSize: 13, fontFamily: 'Inter_400Regular' },
  recentTitle: { fontSize: 11, fontFamily: 'Inter_600SemiBold', letterSpacing: 0.8, marginBottom: 8 },
  recentRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 10, borderBottomWidth: 0.5 },
  recentName: { fontSize: 13, fontFamily: 'Inter_500Medium' },
  recentPrice: { fontSize: 13, fontFamily: 'Inter_600SemiBold' },
});
