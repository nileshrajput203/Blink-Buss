import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import React from 'react';
import { Alert, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppData } from '@/context/AppDataContext';
import { useAuth } from '@/context/AuthContext';
import { useColors } from '@/hooks/useColors';

export default function SettingsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user, company, logout, isDemo } = useAuth();
  const { loadDemoData, clearData } = useAppData();
  const topPt = Platform.OS === 'web' ? 67 : insets.top;

  function handleLogout() {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: async () => {
          await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          await logout();
          router.replace('/login');
        },
      },
    ]);
  }

  function handleResetDemo() {
    Alert.alert('Reset Demo Data', 'This will restore all demo data. Your entries will be lost.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Reset',
        style: 'destructive',
        onPress: async () => {
          await loadDemoData();
          Alert.alert('Done', 'Demo data has been restored.');
        },
      },
    ]);
  }

  const COMPANY_FIELDS = [
    { label: 'Company Name', value: company?.name ?? '-' },
    { label: 'GSTIN', value: company?.gstin ?? '-' },
    { label: 'State', value: company?.state ?? '-' },
    { label: 'Phone', value: company?.phone ?? '-' },
    { label: 'Financial Year', value: `${company?.financialYearStart ?? ''} to ${company?.financialYearEnd ?? ''}` },
  ];

  return (
    <ScrollView
      style={[styles.root, { backgroundColor: colors.background }]}
      contentContainerStyle={{ paddingBottom: insets.bottom + 100 }}
      showsVerticalScrollIndicator={false}
    >
      <View style={[styles.header, { paddingTop: topPt + 16 }]}>
        <Text style={[styles.title, { color: colors.foreground }]}>Settings</Text>
      </View>

      {/* Profile */}
      <View style={[styles.profileCard, { backgroundColor: colors.primary }]}>
        <View style={styles.profileAvatar}>
          <Text style={styles.profileInitial}>{user?.name?.[0]?.toUpperCase() ?? 'U'}</Text>
        </View>
        <View>
          <Text style={styles.profileName}>{user?.name ?? 'User'}</Text>
          <Text style={styles.profileEmail}>{user?.email ?? ''}</Text>
          {isDemo ? (
            <View style={styles.demoBadge}>
              <Text style={styles.demoBadgeText}>Demo Mode</Text>
            </View>
          ) : null}
        </View>
      </View>

      {/* Company info */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>COMPANY INFO</Text>
        <View style={[styles.infoCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          {COMPANY_FIELDS.map((f, idx) => (
            <View
              key={f.label}
              style={[styles.infoRow, idx < COMPANY_FIELDS.length - 1 && { borderBottomWidth: 1, borderBottomColor: colors.border }]}
            >
              <Text style={[styles.infoLabel, { color: colors.mutedForeground }]}>{f.label}</Text>
              <Text style={[styles.infoValue, { color: colors.foreground }]} numberOfLines={1}>{f.value}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Actions */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>DATA</Text>
        <View style={[styles.infoCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <TouchableOpacity style={[styles.actionRow, { borderBottomWidth: 1, borderBottomColor: colors.border }]} onPress={handleResetDemo}>
            <Feather name="refresh-cw" size={16} color={colors.accent} />
            <Text style={[styles.actionLabel, { color: colors.accent }]}>Restore Demo Data</Text>
            <Feather name="chevron-right" size={14} color={colors.mutedForeground} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionRow} onPress={() => Alert.alert('Sync', 'Cloud sync is available in the full version.')}>
            <Feather name="cloud" size={16} color={colors.primary} />
            <Text style={[styles.actionLabel, { color: colors.primary }]}>Sync with Cloud</Text>
            <Feather name="chevron-right" size={14} color={colors.mutedForeground} />
          </TouchableOpacity>
        </View>
      </View>

      {/* About */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>ABOUT</Text>
        <View style={[styles.infoCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={[styles.infoRow, { borderBottomWidth: 1, borderBottomColor: colors.border }]}>
            <Text style={[styles.infoLabel, { color: colors.mutedForeground }]}>App Version</Text>
            <Text style={[styles.infoValue, { color: colors.foreground }]}>1.0.0 (Beta)</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={[styles.infoLabel, { color: colors.mutedForeground }]}>Built by</Text>
            <Text style={[styles.infoValue, { color: colors.foreground }]}>BlinkBeyond</Text>
          </View>
        </View>
      </View>

      {/* Logout */}
      <View style={[styles.section, { marginTop: 8 }]}>
        <TouchableOpacity
          style={[styles.logoutBtn, { backgroundColor: colors.destructive + '15', borderColor: colors.destructive + '40' }]}
          onPress={handleLogout}
          activeOpacity={0.8}
        >
          <Feather name="log-out" size={18} color={colors.destructive} />
          <Text style={[styles.logoutText, { color: colors.destructive }]}>Sign Out</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { paddingHorizontal: 20, paddingBottom: 16 },
  title: { fontSize: 22, fontFamily: 'Inter_700Bold' },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginHorizontal: 20,
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
  },
  profileAvatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileInitial: { fontSize: 24, fontFamily: 'Inter_700Bold', color: '#fff' },
  profileName: { fontSize: 17, fontFamily: 'Inter_700Bold', color: '#fff' },
  profileEmail: { fontSize: 12, fontFamily: 'Inter_400Regular', color: 'rgba(255,255,255,0.75)' },
  demoBadge: {
    marginTop: 4,
    backgroundColor: 'rgba(255,255,255,0.25)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 20,
    alignSelf: 'flex-start',
  },
  demoBadgeText: { fontSize: 10, fontFamily: 'Inter_600SemiBold', color: '#fff' },
  section: { paddingHorizontal: 20, marginBottom: 20 },
  sectionTitle: { fontSize: 11, fontFamily: 'Inter_600SemiBold', letterSpacing: 0.8, marginBottom: 8 },
  infoCard: { borderRadius: 14, borderWidth: 1, overflow: 'hidden' },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  infoLabel: { fontSize: 13, fontFamily: 'Inter_400Regular' },
  infoValue: { fontSize: 13, fontFamily: 'Inter_500Medium', maxWidth: '55%', textAlign: 'right' },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 13,
    gap: 12,
  },
  actionLabel: { flex: 1, fontSize: 14, fontFamily: 'Inter_500Medium' },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    borderRadius: 14,
    borderWidth: 1,
    paddingVertical: 14,
  },
  logoutText: { fontSize: 15, fontFamily: 'Inter_600SemiBold' },
});
