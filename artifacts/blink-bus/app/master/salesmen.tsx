import { Feather } from '@expo/vector-icons';
import React from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { EmptyState } from '@/components/EmptyState';
import { useAppData } from '@/context/AppDataContext';
import { useColors } from '@/hooks/useColors';

export default function SalesmenScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { salesmen } = useAppData();

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <FlatList
        data={salesmen}
        keyExtractor={s => s.id}
        contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 20 }]}
        renderItem={({ item: s }) => (
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={[styles.avatar, { backgroundColor: '#D9770618' }]}>
              <Text style={[styles.avatarText, { color: '#D97706' }]}>{s.name[0]?.toUpperCase()}</Text>
            </View>
            <View style={styles.info}>
              <Text style={[styles.name, { color: colors.foreground }]}>{s.name}</Text>
              <Text style={[styles.code, { color: colors.mutedForeground }]}>Code: {s.code}</Text>
              {s.phone ? <Text style={[styles.phone, { color: colors.mutedForeground }]}>{s.phone}</Text> : null}
            </View>
            <View style={[styles.badge, { backgroundColor: '#D9770615' }]}>
              <Feather name="briefcase" size={14} color="#D97706" />
            </View>
          </View>
        )}
        ListEmptyComponent={<EmptyState icon="briefcase" title="No salesmen" description="Add salesmen to assign them to vouchers" />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  list: { padding: 16, gap: 8 },
  card: { flexDirection: 'row', alignItems: 'center', borderRadius: 14, padding: 14, borderWidth: 1, gap: 12 },
  avatar: { width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 18, fontFamily: 'Inter_700Bold' },
  info: { flex: 1, gap: 2 },
  name: { fontSize: 15, fontFamily: 'Inter_600SemiBold' },
  code: { fontSize: 12, fontFamily: 'Inter_400Regular' },
  phone: { fontSize: 12, fontFamily: 'Inter_400Regular' },
  badge: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
});
