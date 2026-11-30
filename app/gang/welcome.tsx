import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, BORDERS, SHADOWS, TYPOGRAPHY, SPACING } from '../../constants/theme';
import { RetroLogo } from '../../components/RetroLogo';
import { RetroButton } from '../../components/RetroButton';
import { useGangStore } from '../../store/gangStore';

export default function WelcomeGangScreen() {
  const router = useRouter();
  const { gangId } = useLocalSearchParams();
  const { activeGang, gangs } = useGangStore();
  const gId = (Array.isArray(gangId) ? gangId[0] : gangId) || activeGang?.id || '';

  const currentGang = gangs.find((g) => g.id === gId) || activeGang || {
    name: 'Campus Gang',
    id: gId,
    capacity: 8,
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Celebration Header */}
        <View style={styles.heroSection}>
          <View style={styles.confettiBadge}>
            <Text style={styles.confettiEmoji}>🎉 🌴 ✨</Text>
          </View>
          <RetroLogo size="medium" />
          <Text style={styles.heroTitle}>WELCOME TO YOUR GANG!</Text>
          <Text style={styles.heroSubtitle}>
            Mutual approval has passed! You are now an official member of{' '}
            <Text style={styles.heroGangName}>{currentGang.name}</Text>.
          </Text>
        </View>

        {/* Gang Summary Card */}
        <View style={styles.summaryCard}>
          <View style={styles.cardHeaderRow}>
            <Text style={styles.cardHeaderTitle}>CONFIRMED CIRCLE</Text>
            <View style={styles.verifiedBadge}>
              <Ionicons name="checkmark-circle" size={14} color="#065F46" />
              <Text style={styles.verifiedText}>RGUKT Nuzvid Verified</Text>
            </View>
          </View>

          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <Text style={styles.statNumber}>{currentGang.capacity || 8}</Text>
              <Text style={styles.statLabel}>Members</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statBox}>
              <Text style={styles.statNumber}>100%</Text>
              <Text style={styles.statLabel}>Vibe Match</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statBox}>
              <Text style={styles.statNumber}>24h</Text>
              <Text style={styles.statLabel}>Vanish Timer</Text>
            </View>
          </View>

          <View style={styles.vanishAlertBox}>
            <Ionicons name="timer-outline" size={18} color={COLORS.textPrimary} />
            <Text style={styles.vanishAlertText}>
              <Text style={styles.boldText}>Temporary Circle Active:</Text> This gang has unlocked real identities and will automatically vanish in 24 hours.
            </Text>
          </View>
        </View>

        {/* What Happens Next Guide */}
        <Text style={styles.guideSectionTitle}>WHAT HAPPENS NEXT</Text>

        <View style={styles.guideStepCard}>
          <View style={styles.stepNumberBadge}>
            <Text style={styles.stepNumberText}>1</Text>
          </View>
          <View style={styles.stepInfo}>
            <Text style={styles.stepTitle}>Revealed Identities</Text>
            <Text style={styles.stepDesc}>
              View the real names, academic branch, year, and profiles of all gang members.
            </Text>
          </View>
        </View>

        <View style={styles.guideStepCard}>
          <View style={styles.stepNumberBadge}>
            <Text style={styles.stepNumberText}>2</Text>
          </View>
          <View style={styles.stepInfo}>
            <Text style={styles.stepTitle}>Contact Exchange</Text>
            <Text style={styles.stepDesc}>
              Consent to exchange WhatsApp numbers and join the gang chat group before it vanishes.
            </Text>
          </View>
        </View>

        <View style={styles.guideStepCard}>
          <View style={styles.stepNumberBadge}>
            <Text style={styles.stepNumberText}>3</Text>
          </View>
          <View style={styles.stepInfo}>
            <Text style={styles.stepTitle}>Real-World Meetup</Text>
            <Text style={styles.stepDesc}>
              Coordinate campus meetups at RGUKT Central Cafeteria or SAC grounds!
            </Text>
          </View>
        </View>

        {/* CTA Button */}
        <RetroButton
          title="GO TO GANG →"
          variant="primary"
          onPress={() => router.replace(`/gang/revealed?gangId=${gId}` as any)}
          style={{ marginTop: SPACING.lg, width: '100%' }}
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
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: SPACING.md,
    paddingBottom: SPACING.xxl,
  },
  heroSection: {
    alignItems: 'center',
    paddingVertical: SPACING.lg,
  },
  confettiBadge: {
    backgroundColor: '#FEF3C7',
    borderWidth: 2,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.full,
    paddingHorizontal: 16,
    paddingVertical: 6,
    marginBottom: SPACING.md,
    ...SHADOWS.retro,
  },
  confettiEmoji: {
    fontSize: 24,
  },
  heroTitle: {
    fontSize: TYPOGRAPHY.size.xxl,
    fontWeight: '900',
    color: COLORS.textPrimary,
    letterSpacing: 0.5,
    marginTop: SPACING.sm,
    textAlign: 'center',
  },
  heroSubtitle: {
    fontSize: TYPOGRAPHY.size.sm,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 20,
    paddingHorizontal: SPACING.md,
  },
  heroGangName: {
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  summaryCard: {
    backgroundColor: COLORS.surface,
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.lg,
    padding: SPACING.md,
    marginBottom: SPACING.lg,
    ...SHADOWS.retro,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  cardHeaderTitle: {
    fontSize: 11,
    fontWeight: '900',
    color: COLORS.textSecondary,
    letterSpacing: 0.8,
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#D1FAE5',
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.full,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  verifiedText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#065F46',
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: COLORS.background,
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.md,
    paddingVertical: SPACING.md,
    marginBottom: SPACING.md,
  },
  statBox: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 22,
    fontWeight: '900',
    color: COLORS.textPrimary,
  },
  statLabel: {
    fontSize: 10,
    color: COLORS.textSecondary,
    fontWeight: '700',
    marginTop: 2,
  },
  statDivider: {
    width: 1.5,
    height: 30,
    backgroundColor: BORDERS.color,
  },
  vanishAlertBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.md,
    padding: SPACING.sm,
    gap: 8,
  },
  vanishAlertText: {
    flex: 1,
    fontSize: 11,
    color: COLORS.textPrimary,
    lineHeight: 16,
  },
  boldText: {
    fontWeight: '800',
  },
  guideSectionTitle: {
    fontSize: 11,
    fontWeight: '900',
    color: COLORS.textSecondary,
    letterSpacing: 0.8,
    marginBottom: SPACING.sm,
  },
  guideStepCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderWidth: 2,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.md,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    ...SHADOWS.retro,
  },
  stepNumberBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.primary,
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  stepNumberText: {
    fontSize: 13,
    fontWeight: '900',
    color: COLORS.textPrimary,
  },
  stepInfo: {
    flex: 1,
  },
  stepTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginBottom: 2,
  },
  stepDesc: {
    fontSize: 11,
    color: COLORS.textSecondary,
    lineHeight: 16,
  },
});
