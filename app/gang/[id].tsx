import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, BORDERS, SHADOWS, TYPOGRAPHY, SPACING } from '../../constants/theme';
import { RetroLogo } from '../../components/RetroLogo';
import { RetroButton } from '../../components/RetroButton';
import { useAuthStore } from '../../store/authStore';
import { useGangStore } from '../../store/gangStore';

export default function GangDetailsScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id: string }>();
  const { user } = useAuthStore();
  const { selectedGang, fetchGangDetails, checkOneGangRule } = useGangStore();

  const gangId = (Array.isArray(params.id) ? params.id[0] : params.id) || '';

  useEffect(() => {
    if (gangId) {
      fetchGangDetails(gangId);
    }
  }, [gangId, fetchGangDetails]);

  const gang = selectedGang;
  const capacity = gang?.capacity || 8;
  const memberCount = (gang as any)?.members?.length || 1;
  const spotsLeft = Math.max(0, capacity - memberCount);

  const handleRequestToJoin = async () => {
    if (!user?.id) {
      Alert.alert('Sign In Required', 'Please sign in with your RGUKT institutional email to join a gang.');
      return;
    }
    const ruleCheck = await checkOneGangRule(user.id);

    if (!ruleCheck.canApply) {
      Alert.alert('One User = One Gang Rule', ruleCheck.reason);
      return;
    }

    // Direct navigation to Vibe Check questionnaire for this gang
    Alert.alert(
      'Ready for Vibe Check?',
      `You are applying to "${gang?.name || 'this Gang'}". You will answer 10 questions to test compatibility with the gang.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Start Vibe Check →',
          onPress: () => {
            router.push(`/vibe-check/${gangId}` as any);
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Header */}
        <View style={styles.topHeader}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.backButton}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          >
            <Ionicons name="arrow-back" size={26} color={COLORS.textPrimary} />
          </TouchableOpacity>
          <RetroLogo size="small" showSubtitle={true} />
          <TouchableOpacity
            style={styles.menuButton}
            onPress={() => {
              Alert.alert('Gang Options', 'Share Gang Link • Report Gang');
            }}
          >
            <Ionicons name="ellipsis-horizontal" size={24} color={COLORS.textPrimary} />
          </TouchableOpacity>
        </View>

        {/* Title */}
        <Text style={styles.title}>Gang Details</Text>

        {/* Hero Banner Card */}
        <View style={styles.heroBanner}>
          <View style={styles.heroTextContent}>
            <Text style={styles.heroTitle}>{gang?.name || 'Gang Details'}</Text>
            <Text style={styles.heroTags}>
              {gang?.interests?.join(' • ') || 'Campus Circle'}
            </Text>
          </View>

          {/* Sunset Illustration with Friends */}
          <View style={styles.bannerScene}>
            <View style={styles.miniSun}>
              <View style={[styles.sunStripe, { backgroundColor: '#FF5500' }]} />
              <View style={[styles.sunStripe, { backgroundColor: '#FF9900' }]} />
              <View style={[styles.sunStripe, { backgroundColor: '#FFCC00' }]} />
            </View>
            <View style={styles.miniPalmTree}>
              <Ionicons name="leaf" size={22} color="#1E824C" />
            </View>
            <View style={styles.friendsCluster}>
              <Text style={{ fontSize: 32 }}>🌅 🧑‍🤝‍🧑</Text>
            </View>
          </View>
        </View>

        {/* 4-Column Stats Row */}
        <View style={styles.statsRow}>
          {/* Col 1: Members */}
          <View style={styles.statBox}>
            <Text style={styles.statIcon}>👥</Text>
            <Text style={styles.statValue}>
              {memberCount}/{capacity}
            </Text>
            <Text style={styles.statLabel}>Members</Text>
          </View>

          <View style={styles.statDivider} />

          {/* Col 2: Campus Verified */}
          <View style={styles.statBox}>
            <Text style={styles.statIcon}>🛡️</Text>
            <Text style={styles.statValue}>RGUKT Nuzvid</Text>
            <Text style={styles.statLabel}>Verified</Text>
          </View>

          <View style={styles.statDivider} />

          {/* Col 3: Age Range */}
          <View style={styles.statBox}>
            <Text style={styles.statIcon}>🧑‍🤝‍🧑</Text>
            <Text style={styles.statValue}>
              {gang?.age_range_min || 19}–{gang?.age_range_max || 22} yrs
            </Text>
            <Text style={styles.statLabel}>Age Range</Text>
          </View>

          <View style={styles.statDivider} />

          {/* Col 4: Private by Approval */}
          <View style={styles.statBox}>
            <Text style={styles.statIcon}>🔒</Text>
            <Text style={styles.statValue}>Private</Text>
            <Text style={styles.statLabel}>By Approval</Text>
          </View>
        </View>

        {/* Section: About This Gang */}
        <View style={styles.sectionBadge}>
          <Text style={styles.sectionBadgeText}>About This Gang</Text>
        </View>
        <View style={styles.infoCard}>
          <Text style={styles.aboutText}>
            {gang?.description ||
              'A chill space to talk, share memes, discuss life, college and everything in between. 🌙'}
          </Text>
        </View>

        {/* Section: Members (6/8) with spots left badge */}
        <View style={styles.membersHeaderRow}>
          <View style={styles.sectionBadge}>
            <Text style={styles.sectionBadgeText}>
              Members ({memberCount}/{capacity})
            </Text>
          </View>
          <View style={styles.spotsLeftBadge}>
            <Text style={styles.spotsLeftText}>{spotsLeft} spots left</Text>
          </View>
        </View>

        {/* Member Avatar Slots Row */}
        <View style={styles.slotsCard}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {/* Filled member slots */}
            {Array.from({ length: memberCount }).map((_, i) => (
              <View key={`member-${i}`} style={styles.memberSlotItem}>
                <View style={styles.memberSlotCircle}>
                  <Text style={{ fontSize: 24 }}>
                    {i === 0 ? '👑' : i % 2 === 0 ? '🎧' : '🧢'}
                  </Text>
                </View>
              </View>
            ))}

            {/* Empty slots with dashed outline and '+' */}
            {Array.from({ length: spotsLeft }).map((_, j) => (
              <View key={`empty-${j}`} style={styles.memberSlotItem}>
                <View style={styles.emptySlotCircle}>
                  <Text style={styles.plusIcon}>+</Text>
                </View>
              </View>
            ))}
          </ScrollView>
        </View>

        {/* Section: Shared Interests */}
        <View style={styles.sectionBadge}>
          <Text style={styles.sectionBadgeText}>Shared Interests</Text>
        </View>
        <View style={styles.interestsRow}>
          {(gang?.interests || ['Chats', 'Movies', 'Gaming', 'Music']).map(
            (tag, idx) => (
              <View key={idx} style={styles.sharedInterestChip}>
                <Text style={styles.sharedInterestText}>
                  {tag.includes('Chat')
                    ? '💬'
                    : tag.includes('Movie')
                    ? '🎬'
                    : tag.includes('Game')
                    ? '🎮'
                    : '🎵'}{' '}
                  {tag}
                </Text>
              </View>
            )
          )}
        </View>

        {/* Main CTA: Request to Join */}
        <RetroButton
          title="Request to Join →"
          onPress={handleRequestToJoin}
          style={styles.requestCta}
        />

        {/* Decorative Bush Foliage along bottom */}
        <View style={styles.bushDecoration}>
          <View style={[styles.bushCircle, { width: 44, height: 44, left: 10 }]} />
          <View style={[styles.bushCircle, { width: 60, height: 60, left: 38 }]} />
          <View style={[styles.bushCircle, { width: 50, height: 50, left: 82 }]} />
          <View style={[styles.bushCircle, { width: 52, height: 52, right: 64 }]} />
          <View style={[styles.bushCircle, { width: 60, height: 60, right: 26 }]} />
          <View style={[styles.bushCircle, { width: 40, height: 40, right: 6 }]} />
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
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.md,
  },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginVertical: -SPACING.xs,
  },
  backButton: {
    padding: SPACING.xs,
  },
  menuButton: {
    padding: SPACING.xs,
  },
  title: {
    fontFamily: TYPOGRAPHY.fontFamily.pixel,
    fontSize: TYPOGRAPHY.size.xxl,
    fontWeight: '900',
    color: COLORS.textPrimary,
    textAlign: 'center',
    letterSpacing: 1,
    marginTop: SPACING.xs,
    marginBottom: SPACING.sm,
  },
  heroBanner: {
    backgroundColor: COLORS.surface,
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.lg,
    padding: SPACING.lg,
    position: 'relative',
    overflow: 'hidden',
    marginBottom: SPACING.md,
    ...SHADOWS.retro,
  },
  heroTextContent: {
    zIndex: 2,
    marginBottom: SPACING.sm,
  },
  heroTitle: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: TYPOGRAPHY.size.xl,
    fontWeight: '900',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  heroTags: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: TYPOGRAPHY.size.xs,
    color: COLORS.textSecondary,
  },
  bannerScene: {
    height: 70,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  miniSun: {
    width: 60,
    height: 30,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    borderWidth: 1.5,
    borderColor: '#121212',
    overflow: 'hidden',
    position: 'absolute',
    right: 20,
    top: 5,
  },
  sunStripe: {
    width: '100%',
    height: 10,
  },
  miniPalmTree: {
    position: 'absolute',
    right: 5,
    top: -4,
  },
  friendsCluster: {
    alignItems: 'center',
  },
  statsRow: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.md,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.xs,
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
    ...SHADOWS.small,
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
  },
  statIcon: {
    fontSize: 16,
    marginBottom: 2,
  },
  statValue: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.textPrimary,
    textAlign: 'center',
  },
  statLabel: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 10,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  statDivider: {
    width: 1,
    height: 28,
    backgroundColor: '#E5E7EB',
  },
  sectionBadge: {
    backgroundColor: '#FFE8A3',
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    borderRadius: 12,
    paddingVertical: 3,
    paddingHorizontal: SPACING.sm,
    alignSelf: 'flex-start',
    marginBottom: SPACING.xs,
  },
  sectionBadgeText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: TYPOGRAPHY.size.xs + 1,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  infoCard: {
    backgroundColor: COLORS.surface,
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.md,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    ...SHADOWS.small,
  },
  aboutText: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: TYPOGRAPHY.size.sm,
    color: COLORS.textPrimary,
    lineHeight: 20,
  },
  membersHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  spotsLeftBadge: {
    backgroundColor: '#FEF3C7',
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    borderRadius: 10,
    paddingVertical: 2,
    paddingHorizontal: 8,
  },
  spotsLeftText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  slotsCard: {
    backgroundColor: COLORS.surface,
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.md,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    ...SHADOWS.small,
  },
  memberSlotItem: {
    marginRight: 10,
    alignItems: 'center',
  },
  memberSlotCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    backgroundColor: '#FFF2C6',
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.small,
  },
  emptySlotCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: BORDERS.color,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  plusIcon: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.textSecondary,
  },
  interestsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: SPACING.lg,
  },
  sharedInterestChip: {
    backgroundColor: COLORS.surface,
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.pill,
    paddingVertical: 5,
    paddingHorizontal: SPACING.md,
    ...SHADOWS.small,
  },
  sharedInterestText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: TYPOGRAPHY.size.xs + 1,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  requestCta: {
    width: '100%',
    marginBottom: SPACING.lg,
  },
  bushDecoration: {
    width: '100%',
    height: 44,
    position: 'relative',
    marginTop: SPACING.sm,
  },
  bushCircle: {
    borderRadius: 30,
    backgroundColor: '#27AE60',
    borderWidth: 2,
    borderColor: '#121212',
    position: 'absolute',
    bottom: 0,
  },
});
