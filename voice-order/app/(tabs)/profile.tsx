import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import React from 'react';
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAuth } from '@/contexts/AuthContext';
import { useColors } from '@/hooks/useColors';

interface MenuItemProps {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
  destructive?: boolean;
}

function MenuItem({ icon, label, onPress, destructive = false }: MenuItemProps) {
  const colors = useColors();
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.menuItem,
        { backgroundColor: colors.card, borderColor: colors.border, opacity: pressed ? 0.8 : 1 },
      ]}
    >
      <View style={[styles.menuIcon, { backgroundColor: destructive ? colors.destructive + '15' : colors.secondary }]}>
        <Ionicons name={icon} size={20} color={destructive ? colors.destructive : colors.primary} />
      </View>
      <Text style={[styles.menuLabel, { color: destructive ? colors.destructive : colors.foreground }]}>
        {label}
      </Text>
      {!destructive && <Ionicons name="chevron-forward" size={16} color={colors.mutedForeground} />}
    </Pressable>
  );
}

export default function ProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user, logout } = useAuth();

  const topInset = Platform.OS === 'web' ? 67 : insets.top;

  const initials = [user?.firstName?.[0], user?.lastName?.[0]].filter(Boolean).join('').toUpperCase() || 'U';

  function handleLogout() {
    Alert.alert(
      'Se déconnecter',
      'Êtes-vous sûr de vouloir vous déconnecter ?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Déconnexion',
          style: 'destructive',
          onPress: async () => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            await logout();
            router.replace('/login');
          },
        },
      ]
    );
  }

  return (
    <ScrollView
      style={[styles.root, { backgroundColor: colors.background }]}
      contentContainerStyle={[styles.content, { paddingTop: topInset + 16 }]}
      showsVerticalScrollIndicator={false}
    >
      {/* Avatar */}
      <View style={styles.avatarSection}>
        <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
          <Text style={[styles.initials, { color: colors.primaryForeground }]}>{initials}</Text>
        </View>
        <Text style={[styles.fullName, { color: colors.foreground }]}>
          {user?.firstName} {user?.lastName}
        </Text>
        <Text style={[styles.email, { color: colors.mutedForeground }]}>{user?.email}</Text>
      </View>

      {/* Stats */}
      <View style={[styles.statsRow, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
        <View style={styles.stat}>
          <Ionicons name="bag-check-outline" size={22} color={colors.primary} />
          <Text style={[styles.statValue, { color: colors.foreground }]}>--</Text>
          <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>Commandes</Text>
        </View>
        <View style={[styles.dividerV, { backgroundColor: colors.border }]} />
        <View style={styles.stat}>
          <Ionicons name="mic-outline" size={22} color={colors.primary} />
          <Text style={[styles.statValue, { color: colors.foreground }]}>--</Text>
          <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>Sessions vocales</Text>
        </View>
      </View>

      {/* Menu items */}
      <View style={styles.section}>
        <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>Mon compte</Text>
        <View style={[styles.menuGroup, { borderRadius: colors.radius }]}>
          <MenuItem icon="person-outline" label="Informations personnelles" onPress={() => {}} />
          <View style={[styles.separator, { backgroundColor: colors.border }]} />
          <MenuItem icon="location-outline" label="Adresses de livraison" onPress={() => {}} />
          <View style={[styles.separator, { backgroundColor: colors.border }]} />
          <MenuItem icon="card-outline" label="Moyens de paiement" onPress={() => {}} />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>Préférences</Text>
        <View style={[styles.menuGroup, { borderRadius: colors.radius }]}>
          <MenuItem icon="notifications-outline" label="Notifications" onPress={() => {}} />
          <View style={[styles.separator, { backgroundColor: colors.border }]} />
          <MenuItem icon="language-outline" label="Langue" onPress={() => {}} />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>Assistance</Text>
        <View style={[styles.menuGroup, { borderRadius: colors.radius }]}>
          <MenuItem icon="help-circle-outline" label="Aide et support" onPress={() => {}} />
          <View style={[styles.separator, { backgroundColor: colors.border }]} />
          <MenuItem icon="shield-outline" label="Confidentialité" onPress={() => {}} />
        </View>
      </View>

      <View style={styles.section}>
        <View style={[styles.menuGroup, { borderRadius: colors.radius }]}>
          <MenuItem icon="log-out-outline" label="Se déconnecter" onPress={handleLogout} destructive />
        </View>
      </View>

      <Text style={[styles.version, { color: colors.mutedForeground }]}>VoiceShop v1.0.0</Text>

      <View style={{ height: 100 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { paddingHorizontal: 20, gap: 24 },
  avatarSection: { alignItems: 'center', gap: 8 },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: { fontSize: 28, fontFamily: 'Inter_700Bold' },
  fullName: { fontSize: 20, fontFamily: 'Inter_700Bold' },
  email: { fontSize: 14, fontFamily: 'Inter_400Regular' },
  statsRow: {
    flexDirection: 'row',
    borderWidth: 1,
    overflow: 'hidden',
  },
  stat: { flex: 1, alignItems: 'center', paddingVertical: 16, gap: 4 },
  statValue: { fontSize: 20, fontFamily: 'Inter_700Bold' },
  statLabel: { fontSize: 12, fontFamily: 'Inter_400Regular' },
  dividerV: { width: 1, marginVertical: 8 },
  section: { gap: 8 },
  sectionLabel: { fontSize: 12, fontFamily: 'Inter_600SemiBold', textTransform: 'uppercase', letterSpacing: 0.5, paddingLeft: 4 },
  menuGroup: { overflow: 'hidden', borderWidth: 1, borderColor: 'transparent' },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
    borderWidth: 0,
    borderBottomWidth: 0,
  },
  menuIcon: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  menuLabel: { flex: 1, fontSize: 15, fontFamily: 'Inter_400Regular' },
  separator: { height: 1, marginHorizontal: 16 },
  version: { fontSize: 12, fontFamily: 'Inter_400Regular', textAlign: 'center' },
});
