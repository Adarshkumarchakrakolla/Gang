import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, BORDERS, SHADOWS, TYPOGRAPHY, SPACING } from '../../constants/theme';
import { RetroButton } from '../../components/RetroButton';

export default function GangExpiredScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Hourglass Hero Graphic */}
        <View style={styles.heroSection}>
          <View style={styles.hourglassBubble}>
            <Text style={styles.hourglassEmoji}>⏳</Text>
          </View>
          <Text style={styles.heroTitle}>THIS GANG HAS VANISHED!</Text>
          <Text style={styles.heroSubtitle}>
            The 24-hour temporary circle window has concluded.
          </Text>
        </View>

        {/* Unlocked Slot Notice Card */}
        <View style={styles.unlockedCard}>
          <View style={styles.unlockedIconCircle}>
            <Ionicons name="key" size={20} color={COLORS.textPrimary} />
          </View>
          <View style={{ flex: 1, marginLeft: 12 }}>
            <Text style={styles.unlockedTitle}>Membership Slot Unlocked!</Text>
            <Text style={styles.unlockedDesc}>
              Under the <Text style={styles.boldText}>One User = One Gang</Text> rule, you are now completely free to apply for or create another gang on campus.
            </Text>
          </View>
        </View>

        {/* Recap & Memories Card */}
        <View style={styles.recapCard}>
          <Text style={styles.recapTitle}>MEMORIES & NEXT STEPS</Text>
          <View style={styles.recapRow}>
            <Ionicons name="checkmark-circle" size={16} color="#10B981" />
            <Text style={styles.recapText}>8 RGUKT members met and connected.</Text>
          </View>
          <View style={styles.recapRow}>
            <Ionicons name="checkmark-circle" size={16} color="#10B981" />
            <Text style={styles.recapText}>WhatsApp contact numbers exchanged.</Text>
          </View>
          <View style={styles.recapRow}>
            <Ionicons name="checkmark-circle" size={16} color="#10B981" />
            <Text style={styles.recapText}>Real-world friendships continue outside the app!</Text>
          </View>
        </View>

        {/* Action CTAs */}
        <View style={styles.actionButtons}>
          <RetroButton
            title="DISCOVER NEW GANGS →"
            variant="primary"
            onPress={() => router.replace('/(tabs)/discover')}
            style={{ marginBottom: SPACING.md, width: '100%' }}
          />

          <RetroButton
            title="CREATE A NEW GANG"
            variant="surface"
            onPress={() => router.replace('/gang/create')}
            style={{ width: '100%' }}
          />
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
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: SPACING.lg,
    paddingBottom: SPACING.xxl,
  },
  heroSection: {
    alignItems: 'center',
    paddingVertical: SPACING.xl,
  },
  hourglassBubble: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#FEF3C7',
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.md,
    ...SHADOWS.retro,
  },
  hourglassEmoji: {
    fontSize: 40,
  },
  heroTitle: {
    fontSize: TYPOGRAPHY.size.xxl,
    fontWeight: '900',
    color: COLORS.textPrimary,
    letterSpacing: 0.5,
    textAlign: 'center',
    marginBottom: 6,
  },
  heroSubtitle: {
    fontSize: TYPOGRAPHY.size.sm,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    paddingHorizontal: SPACING.md,
  },
  unlockedCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#D1FAE5',
    borderWidth: 2,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.lg,
    padding: SPACING.md,
    marginBottom: SPACING.lg,
    ...SHADOWS.retro,
  },
  unlockedIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFF',
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    justifyContent: 'center',
    alignItems: 'center',
  },
  unlockedTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#065F46',
    marginBottom: 2,
  },
  unlockedDesc: {
    fontSize: 11,
    color: '#065F46',
    lineHeight: 16,
  },
  boldText: {
    fontWeight: '800',
  },
  recapCard: {
    backgroundColor: COLORS.surface,
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.lg,
    padding: SPACING.md,
    marginBottom: SPACING.xl,
    ...SHADOWS.retro,
  },
  recapTitle: {
    fontSize: 11,
    fontWeight: '900',
    color: COLORS.textSecondary,
    letterSpacing: 0.8,
    marginBottom: SPACING.md,
  },
  recapRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: SPACING.sm,
  },
  recapText: {
    fontSize: 12,
    color: COLORS.textPrimary,
    fontWeight: '600',
  },
  actionButtons: {
    marginTop: SPACING.sm,
  },
});
