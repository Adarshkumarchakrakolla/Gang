import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Platform,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, BORDERS, SHADOWS, TYPOGRAPHY, SPACING } from '../../constants/theme';
import { RetroButton } from '../../components/RetroButton';
import { useMeetupStore } from '../../store/meetupStore';
import { useGangStore } from '../../store/gangStore';

export default function MeetupHubScreen() {
  const router = useRouter();
  const { gangId } = useLocalSearchParams();
  const gId = (Array.isArray(gangId) ? gangId[0] : gangId) || '';

  const { gangs, fetchGangDetails } = useGangStore();
  const [fetchedGang, setFetchedGang] = useState<any>(null);
  const currentGang = gangs.find((g) => g.id === gId) || fetchedGang || null;

  const { fetchPlan, getPlan, toggleContactSharing } = useMeetupStore();
  const plan = getPlan(gId);

  const [secondsRemaining, setSecondsRemaining] = useState(86400);

  useEffect(() => {
    if (gId) {
      fetchPlan(gId);
      if (!gangs.some((g) => g.id === gId)) {
        fetchGangDetails(gId).then((g) => {
          if (g) setFetchedGang(g);
        });
      }
    }
  }, [gId, gangs, fetchPlan, fetchGangDetails]);

  // Real countdown timer based on gang.expires_at
  useEffect(() => {
    if (!currentGang?.expires_at) return;

    const calculateRemaining = () => {
      const expiryMs = new Date(currentGang.expires_at).getTime();
      const diffSecs = Math.max(0, Math.floor((expiryMs - Date.now()) / 1000));
      setSecondsRemaining(diffSecs);
    };

    calculateRemaining();
    const timer = setInterval(calculateRemaining, 1000);
    return () => clearInterval(timer);
  }, [currentGang?.expires_at]);

  const formatCountdown = (totalSeconds: number) => {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes
      .toString()
      .padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  const handleShareWhatsApp = () => {
    toggleContactSharing(gId);
    Alert.alert(
      'Contact Sharing Status',
      plan.contactSharingConsent
        ? 'Contact sharing enabled! Other verified members will now be able to view your campus contact.'
        : 'Contact sharing disabled.',
      [{ text: 'OK' }]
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

        <View style={styles.headerTitleContainer}>
          <Text style={styles.headerTitle}>Meetup Hub</Text>
          <Text style={styles.headerSubtitle} numberOfLines={1}>
            {currentGang?.name || 'Gang Circle'} • 24h Window
          </Text>
        </View>

        <TouchableOpacity
          style={styles.membersNavBtn}
          onPress={() => router.push(`/gang/revealed?gangId=${gId}` as any)}
        >
          <Ionicons name="people" size={18} color={COLORS.textPrimary} />
          <Text style={styles.membersNavText}>8</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Giant Retro Countdown Box */}
        <View style={styles.countdownCard}>
          <View style={styles.timerBadge}>
            <Ionicons name="timer" size={14} color="#FFF" />
            <Text style={styles.timerBadgeText}>TEMPORARY GANG COUNTDOWN</Text>
          </View>

          <Text style={styles.clockNumbers}>{formatCountdown(secondsRemaining)}</Text>
          <Text style={styles.clockSub}>HOURS : MINUTES : SECONDS REMAINING</Text>

          <View style={styles.timerDivider} />

          <Text style={styles.timerDesc}>
            GANG is designed for real-world connections. This circle vanishes from the app after 24 hours so you take your friendship onto campus!
          </Text>
        </View>

        {/* Location Spotlight */}
        <View style={styles.locationCard}>
          <View style={styles.locationHeaderRow}>
            <View style={styles.pinBubble}>
              <Ionicons name="location" size={20} color={COLORS.textPrimary} />
            </View>
            <View style={{ flex: 1, marginLeft: 10 }}>
              <Text style={styles.locationLabel}>CAMPUS MEETUP LOCATION</Text>
              <Text style={styles.locationTitle}>{plan.location}</Text>
            </View>
          </View>

          <View style={styles.locationTimeRow}>
            <Ionicons name="time-outline" size={16} color={COLORS.textSecondary} />
            <Text style={styles.locationTimeText}>{plan.time} ({plan.date})</Text>
          </View>
        </View>

        {/* Journey Checklist */}
        <Text style={styles.checklistSectionTitle}>GANG JOURNEY STATUS</Text>
        <View style={styles.checklistCard}>
          <View style={styles.checkItem}>
            <Ionicons name="checkmark-circle" size={18} color="#10B981" />
            <Text style={styles.checkTextActive}>Vibe Check Questionnaire Passed</Text>
          </View>
          <View style={styles.checkItem}>
            <Ionicons name="checkmark-circle" size={18} color="#10B981" />
            <Text style={styles.checkTextActive}>Mutual Approval Verified (≥70% + You)</Text>
          </View>
          <View style={styles.checkItem}>
            <Ionicons name="checkmark-circle" size={18} color="#10B981" />
            <Text style={styles.checkTextActive}>8 Real Identities Revealed</Text>
          </View>
          <View style={styles.checkItem}>
            <Ionicons
              name={plan.contactSharingConsent ? 'checkmark-circle' : 'ellipse-outline'}
              size={18}
              color={plan.contactSharingConsent ? '#10B981' : COLORS.textSecondary}
            />
            <Text
              style={[
                styles.checkText,
                plan.contactSharingConsent && styles.checkTextActive,
              ]}
            >
              WhatsApp Contacts Exchanged
            </Text>
          </View>
        </View>

        {/* Action Buttons */}
        <RetroButton
          title="PLAN MEET-UP NOW →"
          variant="primary"
          onPress={() => router.push(`/meetup/plan?gangId=${gId}` as any)}
          style={{ marginBottom: SPACING.md, width: '100%' }}
        />

        <RetroButton
          title="SHARE WHATSAPP CONTACT"
          variant="surface"
          onPress={handleShareWhatsApp}
          icon={<Ionicons name="logo-whatsapp" size={18} color="#10B981" />}
          style={{ marginBottom: SPACING.md, width: '100%' }}
        />

        <RetroButton
          title="VIEW REVEALED IDENTITIES (8)"
          variant="surface"
          onPress={() => router.push(`/gang/revealed?gangId=${gId}` as any)}
          style={{ width: '100%' }}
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
  headerTitleContainer: {
    flex: 1,
    marginHorizontal: SPACING.sm,
  },
  headerTitle: {
    fontSize: TYPOGRAPHY.size.lg,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  headerSubtitle: {
    fontSize: TYPOGRAPHY.size.xs,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  membersNavBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.surface,
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.md,
    paddingHorizontal: 8,
    paddingVertical: 6,
    ...SHADOWS.retro,
  },
  membersNavText: {
    fontSize: 12,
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
  countdownCard: {
    backgroundColor: COLORS.surface,
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.lg,
    padding: SPACING.lg,
    alignItems: 'center',
    marginBottom: SPACING.md,
    ...SHADOWS.retro,
  },
  timerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#DC2626',
    borderRadius: BORDERS.radius.full,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginBottom: SPACING.md,
  },
  timerBadgeText: {
    fontSize: 10,
    fontWeight: '900',
    color: '#FFF',
    letterSpacing: 0.5,
  },
  clockNumbers: {
    fontSize: 38,
    fontWeight: '900',
    color: COLORS.textPrimary,
    letterSpacing: 2,
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
  clockSub: {
    fontSize: 9,
    fontWeight: '800',
    color: COLORS.textSecondary,
    letterSpacing: 1,
    marginTop: 4,
  },
  timerDivider: {
    width: '100%',
    height: 1.5,
    backgroundColor: BORDERS.color,
    marginVertical: SPACING.md,
  },
  timerDesc: {
    fontSize: 12,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 18,
  },
  locationCard: {
    backgroundColor: '#FEF3C7',
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.lg,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    ...SHADOWS.retro,
  },
  locationHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  pinBubble: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.surface,
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    justifyContent: 'center',
    alignItems: 'center',
  },
  locationLabel: {
    fontSize: 9,
    fontWeight: '900',
    color: COLORS.textSecondary,
    letterSpacing: 0.8,
  },
  locationTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginTop: 2,
  },
  locationTimeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.sm,
    paddingHorizontal: 8,
    paddingVertical: 4,
    alignSelf: 'flex-start',
  },
  locationTimeText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  checklistSectionTitle: {
    fontSize: 11,
    fontWeight: '900',
    color: COLORS.textSecondary,
    letterSpacing: 0.8,
    marginBottom: 8,
  },
  checklistCard: {
    backgroundColor: COLORS.surface,
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.lg,
    padding: SPACING.md,
    marginBottom: SPACING.lg,
    gap: 10,
    ...SHADOWS.retro,
  },
  checkItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  checkText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  checkTextActive: {
    color: COLORS.textPrimary,
    fontWeight: '700',
  },
});
