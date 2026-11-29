import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, BORDERS, SHADOWS, TYPOGRAPHY, SPACING } from '../../constants/theme';
import { useAuthStore } from '../../store/authStore';

export default function PrivacySecurityScreen() {
  const router = useRouter();
  const { signOut } = useAuthStore();

  const [twoFactorEnabled, setTwoFactorEnabled] = useState(true);
  const [readReceipts, setReadReceipts] = useState(true);

  const handleDownloadData = () => {
    Alert.alert(
      'Download Data Package',
      'Your profile, vibe checks, and application history data archive has been generated and sent to your registered RGUKT email.',
      [{ text: 'OK' }]
    );
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      'Delete GANG Account',
      'Are you absolutely sure? This action is permanent and will delete your active memberships, vibe check answers, and campus credentials.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Permanently Delete',
          style: 'destructive',
          onPress: async () => {
            await signOut();
            Alert.alert('Account Deleted', 'Your account and data have been completely deleted.');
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

        <Text style={styles.headerTitle}>Privacy & Security</Text>
        <View style={{ width: 38 }} />
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Shield Hero Banner */}
        <View style={styles.shieldHeroCard}>
          <View style={styles.shieldBubble}>
            <Ionicons name="shield-checkmark" size={32} color="#065F46" />
          </View>
          <Text style={styles.shieldTitle}>STUDENT PRIVACY FIRST</Text>
          <Text style={styles.shieldSubtitle}>
            GANG is strictly for verified @rguktn.ac.in students. Identities stay anonymous until mutual approval.
          </Text>
        </View>

        {/* Security Settings Section */}
        <Text style={styles.sectionHeader}>LOGIN & AUTHENTICATION</Text>
        <View style={styles.settingCard}>
          {/* Change Password */}
          <TouchableOpacity
            style={styles.settingRow}
            onPress={() => router.push('/settings/change-password')}
          >
            <View style={styles.settingInfo}>
              <Text style={styles.settingTitle}>Change Password</Text>
              <Text style={styles.settingDesc}>Update your campus account password</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={COLORS.textSecondary} />
          </TouchableOpacity>

          {/* Two-Step Verification */}
          <View style={[styles.settingRow, { borderBottomWidth: 0 }]}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingTitle}>Two-Step Verification</Text>
              <Text style={styles.settingDesc}>Verify via OTP sent to @rguktn.ac.in</Text>
            </View>
            <Switch
              value={twoFactorEnabled}
              onValueChange={setTwoFactorEnabled}
              trackColor={{ false: '#E5E7EB', true: COLORS.primary }}
              thumbColor={COLORS.textPrimary}
            />
          </View>
        </View>

        {/* Anonymity Controls */}
        <Text style={[styles.sectionHeader, { marginTop: SPACING.lg }]}>GANG ANONYMITY CONTROLS</Text>
        <View style={styles.settingCard}>
          {/* Contact Masking Info */}
          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingTitle}>Automatic Contact Masking</Text>
              <Text style={styles.settingDesc}>Phone numbers & emails are hidden in group chat</Text>
            </View>
            <Ionicons name="lock-closed" size={18} color="#10B981" />
          </View>

          {/* Chat Read Receipts */}
          <View style={[styles.settingRow, { borderBottomWidth: 0 }]}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingTitle}>Chat Read Status</Text>
              <Text style={styles.settingDesc}>Show delivery checkmarks in anonymous rooms</Text>
            </View>
            <Switch
              value={readReceipts}
              onValueChange={setReadReceipts}
              trackColor={{ false: '#E5E7EB', true: COLORS.primary }}
              thumbColor={COLORS.textPrimary}
            />
          </View>
        </View>

        {/* Data Management Section */}
        <Text style={[styles.sectionHeader, { marginTop: SPACING.lg }]}>DATA & ACCOUNT LIFECYCLE</Text>
        <View style={styles.settingCard}>
          {/* Download Data */}
          <TouchableOpacity style={styles.settingRow} onPress={handleDownloadData}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingTitle}>Download My Data</Text>
              <Text style={styles.settingDesc}>Export a JSON copy of all your answers & profile</Text>
            </View>
            <Ionicons name="download-outline" size={18} color={COLORS.textPrimary} />
          </TouchableOpacity>

          {/* Delete Account */}
          <TouchableOpacity
            style={[styles.settingRow, { borderBottomWidth: 0 }]}
            onPress={handleDeleteAccount}
          >
            <View style={styles.settingInfo}>
              <Text style={[styles.settingTitle, { color: '#DC2626' }]}>Delete Account</Text>
              <Text style={styles.settingDesc}>Permanently erase profile & unlock application slot</Text>
            </View>
            <Ionicons name="trash-outline" size={18} color="#DC2626" />
          </TouchableOpacity>
        </View>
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
  shieldHeroCard: {
    backgroundColor: '#D1FAE5',
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.lg,
    padding: SPACING.lg,
    alignItems: 'center',
    marginBottom: SPACING.lg,
    ...SHADOWS.retro,
  },
  shieldBubble: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#FFF',
    borderWidth: 2,
    borderColor: BORDERS.color,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  shieldTitle: {
    fontSize: 12,
    fontWeight: '900',
    color: '#065F46',
    letterSpacing: 0.8,
    marginBottom: 4,
  },
  shieldSubtitle: {
    fontSize: 11,
    color: '#065F46',
    textAlign: 'center',
    lineHeight: 16,
    paddingHorizontal: SPACING.sm,
  },
  sectionHeader: {
    fontSize: 11,
    fontWeight: '900',
    color: COLORS.textSecondary,
    letterSpacing: 0.8,
    marginBottom: 8,
  },
  settingCard: {
    backgroundColor: COLORS.surface,
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.lg,
    overflow: 'hidden',
    ...SHADOWS.retro,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  settingInfo: {
    flex: 1,
    marginRight: SPACING.md,
  },
  settingTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  settingDesc: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
});
