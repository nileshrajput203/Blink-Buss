import { Feather } from '@expo/vector-icons';
import React, { useMemo, useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColors } from '@/hooks/useColors';
import type { Party } from '@/types';

interface PartyPickerModalProps {
  visible: boolean;
  onClose: () => void;
  onSelect: (party: Party) => void;
  parties: Party[];
  filter?: 'customer' | 'supplier' | 'both';
  title?: string;
}

export function PartyPickerModal({ visible, onClose, onSelect, parties, filter, title = 'Select Party' }: PartyPickerModalProps) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.toLowerCase();
    return parties.filter(p => {
      if (filter && filter !== 'both') {
        if (p.type !== filter && p.type !== 'both') return false;
      }
      return p.name.toLowerCase().includes(q) || (p.phone ?? '').includes(q) || (p.gstin ?? '').toLowerCase().includes(q);
    });
  }, [parties, query, filter]);

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="formSheet" onRequestClose={onClose}>
      <KeyboardAvoidingView style={[styles.container, { backgroundColor: colors.background }]} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <View style={[styles.header, { borderBottomColor: colors.border, paddingTop: insets.top + 16 }]}>
          <Text style={[styles.title, { color: colors.foreground }]}>{title}</Text>
          <TouchableOpacity onPress={onClose} hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}>
            <Feather name="x" size={22} color={colors.mutedForeground} />
          </TouchableOpacity>
        </View>
        <View style={[styles.searchWrap, { backgroundColor: colors.muted, borderColor: colors.border }]}>
          <Feather name="search" size={16} color={colors.mutedForeground} />
          <TextInput
            style={[styles.searchInput, { color: colors.foreground }]}
            placeholder="Search by name, phone, GSTIN..."
            placeholderTextColor={colors.mutedForeground}
            value={query}
            onChangeText={setQuery}
            autoFocus
          />
          {query ? (
            <TouchableOpacity onPress={() => setQuery('')}>
              <Feather name="x-circle" size={16} color={colors.mutedForeground} />
            </TouchableOpacity>
          ) : null}
        </View>
        <FlatList
          data={filtered}
          keyExtractor={item => item.id}
          contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 24 }}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[styles.row, { backgroundColor: colors.card, borderColor: colors.border }]}
              onPress={() => { onSelect(item); onClose(); setQuery(''); }}
              activeOpacity={0.75}
            >
              <View style={[styles.avatar, { backgroundColor: colors.primary + '20' }]}>
                <Text style={[styles.avatarText, { color: colors.primary }]}>
                  {item.name[0]?.toUpperCase() ?? 'P'}
                </Text>
              </View>
              <View style={styles.info}>
                <Text style={[styles.name, { color: colors.foreground }]} numberOfLines={1}>{item.name}</Text>
                <View style={styles.meta}>
                  {item.phone ? <Text style={[styles.sub, { color: colors.mutedForeground }]}>{item.phone}</Text> : null}
                  {item.gstin ? <Text style={[styles.sub, { color: colors.mutedForeground }]}>GST: {item.gstin}</Text> : null}
                </View>
              </View>
              <View style={[styles.typeBadge, { backgroundColor: item.type === 'customer' ? '#0B7A7520' : item.type === 'supplier' ? '#7C3AED20' : '#D9770620' }]}>
                <Text style={[styles.typeText, { color: item.type === 'customer' ? '#0B7A75' : item.type === 'supplier' ? '#7C3AED' : '#D97706' }]}>
                  {item.type === 'both' ? 'Both' : item.type === 'customer' ? 'Customer' : 'Supplier'}
                </Text>
              </View>
            </TouchableOpacity>
          )}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>No parties found</Text>
            </View>
          }
        />
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  title: {
    fontSize: 17,
    fontFamily: 'Inter_600SemiBold',
  },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    margin: 16,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
    borderWidth: 1,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    gap: 10,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 16,
    fontFamily: 'Inter_700Bold',
  },
  info: { flex: 1 },
  name: { fontSize: 14, fontFamily: 'Inter_600SemiBold' },
  meta: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  sub: { fontSize: 11, fontFamily: 'Inter_400Regular' },
  typeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  typeText: { fontSize: 11, fontFamily: 'Inter_600SemiBold' },
  empty: { alignItems: 'center', paddingTop: 48 },
  emptyText: { fontSize: 14, fontFamily: 'Inter_400Regular' },
});
