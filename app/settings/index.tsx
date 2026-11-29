import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, BORDERS, SHADOWS, TYPOGRAPHY, SPACING } from '../../constants/theme';
import { RetroButton } from '../../components/RetroButton';
import { useAuthStore } from '../../store/authStore';

export default function SettingsScreen() {
  const router = useRouter();
  const { signOut, user } = useAuthStore();

  const handleLogOut = () => {
    Alert.alert(
      'Log Out',
      'Are you sure you want to log out of GANG?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Log Out',
          style: 'destructive',
          onPress: async () => {
            await signOut();
            router.replace('/(auth)/welcome');
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
          accessibilityLabel="Back"
        >
          <Ionicons name="arrow-back" size={20} color={COLORS.textPrimary} />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Settings</Text>
        <View style={{ width: 38 }} />
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Wooden Signpost Hero Banner */}
        <View style={styles.signpostCard}>
          <Text style={styles.signpostEmoji}>🪧 🌴</Text>
          <View style={{ flex: 1 }}>
            <Text style={styles.signpostTitle}>CAMPUS CONTROL TOWER</Text>
            <Text style={styles.signpostSubtitle}>
              Manage your notifications, security parameters, and RGUKT IIIT Nuzvid identity.
            </Text>
          </View>
        </View>

        {/* Menu Section */}
        <Text style={styles.sectionHeader}>PREFERENCES & SECURITY</Text>

        <View style={styles.menuGroup}>
          {/* Notifications */}
          <TouchableOpacity
            style={styles.menuRow}
            onPress={() => router.push('/notifications' as any)}
          >
            <View style={[styles.menuIconCircle, { backgroundColor: '#FEF3C7' }]}>
              <Ionicons name="notifications-outline" size={18} color="#B45309" />
            </View>
            <View style={styles.menuInfo}>
              <Text style={styles.menuTitle}>Notifications</Text>
              <Text style={styles.menuSubtitle}>Application updates, match alerts</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={COLORS.textSecondary} />
          </TouchableOpacity>

          {/* Privacy & Security */}
          <TouchableOpacity
            style={styles.menuRow}
            onPress={() => router.push('/settings/privacy')}
          >
            <View style={[styles.menuIconCircle, { backgroundColor: '#D1FAE5' }]}>
              <Ionicons name="shield-checkmark-outline" size={18} color="#047857" />
            </View>
            <View style={styles.menuInfo}>
              <Text style={styles.menuTitle}>Privacy & Security</Text>
              <Text style={styles.menuSubtitle}>Passwords, 2FA, data download, delete</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={COLORS.textSecondary} />
          </TouchableOpacity>

          {/* Appearance */}
          <TouchableOpacity
            style={styles.menuRow}
            onPress={() => Alert.alert('Appearance', 'Retro warm cream & pixel art mode is active.')}
          >
            <View style={[styles.menuIconCircle, { backgroundColor: '#EDE9FE' }]}>
              <Ionicons name="color-palette-outline" size={18} color="#6D28D9" />
            </View>
            <View style={styles.menuInfo}>
              <Text style={styles.menuTitle}>Appearance</Text>
              <Text style={styles.menuSubtitle}>Retro Pixel Neo-Brutalist Theme</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={COLORS.textSecondary} />
          </TouchableOpacity>

          {/* Language */}
          <TouchableOpacity
            style={[styles.menuRow, { borderBottomWidth: 0 }]}
            onPress={() => Alert.alert('Language', 'Current language: English (RGUKT Nuzvid campus).')}
          >
            <View style={[styles.menuIconCircle, { backgroundColor: '#FED7AA' }]}>
              <Ionicons name="language-outline" size={18} color="#C2410C" />
            </View>
            <View style={styles.menuInfo}>
              <Text style={styles.menuTitle}>Language</Text>
              <Text style={styles.menuSubtitle}>English (India)</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={COLORS.textSecondary} />
          </TouchableOpacity>
        </View>

        <Text style={[styles.sectionHeader, { marginTop: SPACING.lg }]}>SUPPORT & ABOUT</Text>

        <View style={styles.menuGroup}>
          {/* About GANG */}
          <TouchableOpacity
            style={styles.menuRow}
            onPress={() => router.push('/settings/about')}
          >
            <View style={[styles.menuIconCircle, { backgroundColor: '#FEF3C7' }]}>
              <Ionicons name="information-circle-outline" size={18} color="#B45309" />
            </View>
            <View style={styles.menuInfo}>
              <Text style={styles.menuTitle}>About GANG</Text>
              <Text style={styles.menuSubtitle}>Mission, rules & campus community</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={COLORS.textSecondary} />
          </TouchableOpacity>

          {/* Help & Support */}
          <TouchableOpacity
            style={[styles.menuRow, { borderBottomWidth: 0 }]}
            onPress={() => router.push('/settings/support')}
          >
            <View style={[styles.menuIconCircle, { backgroundColor: '#DBEAFE' }]}>
              <Ionicons name="help-buoy-outline" size={18} color="#1D4ED8" />
            </View>
            <View style={styles.menuInfo}>
              <Text style={styles.menuTitle}>Help & Support</Text>
              <Text style={styles.menuSubtitle}>FAQs, queries, report issues</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={COLORS.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* Current User Info */}
        <View style={styles.userBanner}>
          <Text style={styles.userEmailText}>
            Logged in as: <Text style={styles.userEmailBold}>{user?.email || 'student@rguktn.ac.in'}</Text>
          </Text>
          <Text style={styles.versionText}>GANG v1.0.0 • RGUKT Nuzvid Edition</Text>
        </View>

        {/* Log Out CTA */}
        <RetroButton
          title="LOG OUT"
          variant="secondary"
          onPress={handleLogOut}
          style={{ marginTop: SPACING.md, width: '100%' }}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderBottomWidth: BORDERS.width,
    borderBottomColor: BORDERS.color,
    backgroundColor: COLORS.background,
  },
  backButton: {
    width: 38,
    height: 38,
    borderRadius: BORDERS.radius.md,
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.retro,
  },
  headerTitle: {
    fontSize: TYPOGRAPHY.size.lg,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: SPACING.md,
    paddingBottom: SPACING.xxl,
  },
  signpostCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.lg,
    padding: SPACING.md,
    marginBottom: SPACING.lg,
    ...SHADOWS.retro,
  },
  signpostEmoji: {
    fontSize: 28,
    marginRight: 12,
  },
  signpostTitle: {
    fontSize: 12,
    fontWeight: '900',
    color: COLORS.textPrimary,
    letterSpacing: 0.8,
    marginBottom: 2,
  },
  signpostSubtitle: {
    fontSize: 11,
    color: COLORS.textSecondary,
    lineHeight: 16,
  },
  sectionHeader: {
    fontSize: 11,
    fontWeight: '900',
    color: COLORS.textSecondary,
    letterSpacing: 0.8,
    marginBottom: 8,
  },
  menuGroup: {
    backgroundColor: COLORS.surface,
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.lg,
    overflow: 'hidden',
    ...SHADOWS.retro,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  menuIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  menuInfo: {
    flex: 1,
  },
  menuTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  menuSubtitle: {
    fontSize: 10,
    color: COLORS.textSecondary,
    marginTop: 1,
  },
  userBanner: {
    alignItems: 'center',
    marginVertical: SPACING.md,
  },
  userEmailText: {
    fontSize: 11,
    color: COLORS.textSecondary,
  },
  userEmailBold: {
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  versionText: {
    fontSize: 10,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
});
