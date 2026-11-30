import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, BORDERS, SHADOWS, SPACING, TYPOGRAPHY } from '../../constants/theme';
import { RetroButton } from '../../components/RetroButton';
import { useAuthStore } from '../../store/authStore';

export default function ProfileTab() {
  const router = useRouter();
  const { profile, signOut } = useAuthStore();

  const handleSignOut = async () => {
    await signOut();
    router.replace('/(auth)/welcome');
  };

  const displayName = profile?.display_name || 'Campus Student';
  const vibeId = profile?.vibe_id || (profile?.id ? `GANG#${profile.id.substring(0, 4).toUpperCase()}` : 'GANG#MEMBER');
  const email = profile?.university_email || 'Verified RGUKT Student';
  const bio = profile?.bio || 'No bio added yet. Tap Edit Profile to customize.';
  const interests = profile?.interests?.length
    ? profile.interests
    : ['RGUKT', 'Student'];
  const avatarUrl =
    profile?.avatar_url || 'https://api.dicebear.com/7.x/bottts/png?seed=gang_1';

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>My Profile</Text>
          <RetroButton
            title="⚙️"
            onPress={() => router.push('/settings')}
            variant="surface"
            style={styles.settingsIconBtn}
          />
        </View>

        {/* Profile Card */}
        <View style={styles.profileCard}>
          {/* Avatar and Name Row */}
          <View style={styles.avatarRow}>
            <View style={styles.avatarWrapper}>
              <Image source={{ uri: avatarUrl }} style={styles.avatarImage} contentFit="cover" />
            </View>
            <View style={styles.infoCol}>
              <Text style={styles.displayName}>{displayName}</Text>
              <View style={styles.vibeBadge}>
                <Text style={styles.vibeBadgeText}>{vibeId}</Text>
              </View>
              <Text style={styles.emailText}>{email}</Text>
            </View>
          </View>

          {/* Privacy Pill */}
          <View style={styles.privacyPill}>
            <Ionicons name="information-circle-outline" size={16} color={COLORS.textPrimary} />
            <Text style={styles.privacyPillText}>Identity Hidden in Gang Rooms (i)</Text>
          </View>

          {/* Bio Quote */}
          <View style={styles.bioCard}>
            <Text style={styles.bioText}>&ldquo;{bio}&rdquo;</Text>
          </View>

          {/* Interests */}
          <Text style={styles.interestsHeader}>[ MY INTERESTS ]</Text>
          <View style={styles.interestsRow}>
            {interests.map((tag, idx) => (
              <View key={idx} style={styles.interestTag}>
                <Text style={styles.interestText}>{tag}</Text>
              </View>
            ))}
          </View>

          {/* Action Buttons */}
          <View style={styles.actionButtonsRow}>
            <RetroButton
              title="Edit Profile"
              onPress={() => router.push('/profile/edit')}
              variant="surface"
              style={{ flex: 1, marginRight: SPACING.sm }}
            />
            <RetroButton
              title="Sign Out"
              onPress={handleSignOut}
              variant="secondary"
              style={{ flex: 1 }}
            />
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    padding: SPACING.lg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  headerTitle: {
    fontFamily: TYPOGRAPHY.fontFamily.pixel,
    fontSize: TYPOGRAPHY.size.xxl,
    fontWeight: '900',
    color: COLORS.textPrimary,
    letterSpacing: 1,
  },
  settingsIconBtn: {
    paddingVertical: SPACING.xs,
    paddingHorizontal: SPACING.sm,
  },
  profileCard: {
    backgroundColor: COLORS.surface,
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.lg,
    padding: SPACING.lg,
    ...SHADOWS.retro,
  },
  avatarRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarWrapper: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    backgroundColor: COLORS.primary,
    overflow: 'hidden',
    marginRight: SPACING.md,
    ...SHADOWS.small,
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  infoCol: {
    flex: 1,
  },
  displayName: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: TYPOGRAPHY.size.lg,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  vibeBadge: {
    backgroundColor: COLORS.primary,
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
    alignSelf: 'flex-start',
    marginVertical: 4,
  },
  vibeBadgeText: {
    fontFamily: TYPOGRAPHY.fontFamily.pixel,
    fontSize: 11,
    fontWeight: '900',
    color: COLORS.textPrimary,
    letterSpacing: 1,
  },
  emailText: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: TYPOGRAPHY.size.xs,
    color: COLORS.textSecondary,
  },
  privacyPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF2C6',
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    borderRadius: 16,
    paddingVertical: 4,
    paddingHorizontal: SPACING.sm,
    marginTop: SPACING.md,
    alignSelf: 'flex-start',
  },
  privacyPillText: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 11,
    color: COLORS.textPrimary,
    marginLeft: 4,
    fontWeight: '600',
  },
  bioCard: {
    backgroundColor: '#FFF8F0',
    borderWidth: 1.5,
    borderColor: '#D5C4A1',
    borderRadius: 8,
    padding: SPACING.md,
    marginTop: SPACING.md,
  },
  bioText: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: TYPOGRAPHY.size.sm,
    color: COLORS.textPrimary,
    fontStyle: 'italic',
    lineHeight: 20,
  },
  interestsHeader: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: TYPOGRAPHY.size.xs + 1,
    fontWeight: '800',
    color: COLORS.secondary,
    marginTop: SPACING.md,
    marginBottom: SPACING.xs,
  },
  interestsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  interestTag: {
    backgroundColor: COLORS.primary,
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    borderRadius: 12,
    paddingVertical: 4,
    paddingHorizontal: 10,
  },
  interestText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  actionButtonsRow: {
    flexDirection: 'row',
    marginTop: SPACING.xl,
  },
});
