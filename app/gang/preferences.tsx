import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, BORDERS, SHADOWS, TYPOGRAPHY, SPACING } from '../../constants/theme';
import { RetroLogo } from '../../components/RetroLogo';
import { RetroButton } from '../../components/RetroButton';
import { useGangStore } from '../../store/gangStore';

const CAPACITY_OPTIONS = [8, 9, 10]; // Mandatory 8 to 10 capacity (default: 8)

export default function SetGangPreferencesScreen() {
  const router = useRouter();
  const { creationDraft, updateCreationDraft } = useGangStore();

  const [capacity, setCapacity] = useState(creationDraft.capacity || 8);

  const handleNext = () => {
    updateCreationDraft({ capacity });
    router.push('/gang/questionnaire');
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
          <View style={styles.headerRightSpacer} />
        </View>

        {/* Title & Subtitle */}
        <View style={styles.headerTitleRow}>
          <Text style={styles.gearIcon}>⚙️</Text>
          <Text style={styles.title}>Set Gang Preferences</Text>
        </View>
        <Text style={styles.subtitle}>
          Customize your gang, application process, and vibe check to find the right people.
        </Text>

        {/* Card 1: Gang Basics */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardIcon}>🧑‍🤝‍🧑</Text>
            <Text style={styles.cardTitle}>Gang Basics</Text>
          </View>
          <View style={styles.basicsRow}>
            <Text style={styles.basicsLabel}>🏷️ Gang Name</Text>
            <Text style={styles.basicsValue}>{creationDraft.name || 'Late Night Talks'}</Text>
          </View>
          <View style={styles.basicsRow}>
            <Text style={styles.basicsLabel}>✏️ Description</Text>
            <Text style={styles.basicsValue} numberOfLines={2}>
              {creationDraft.description || 'For chill talks, movies and real friends.'}
            </Text>
          </View>
        </View>

        {/* Card 2: Gang Settings (Capacity 8-10 Members) */}
        <View style={[styles.card, { backgroundColor: '#FDF4FF' }]}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardIcon}>🎯</Text>
            <Text style={styles.cardTitle}>Gang Settings</Text>
          </View>
          <Text style={styles.settingLabel}>Gang Capacity (Total Members):</Text>
          <View style={styles.capacityRow}>
            {CAPACITY_OPTIONS.map((cap) => {
              const isSelected = capacity === cap;
              return (
                <TouchableOpacity
                  key={cap}
                  style={[
                    styles.capacityPill,
                    isSelected && styles.capacityPillSelected,
                  ]}
                  onPress={() => setCapacity(cap)}
                  activeOpacity={0.8}
                >
                  <Text
                    style={[
                      styles.capacityPillText,
                      isSelected && styles.capacityPillTextSelected,
                    ]}
                  >
                    {cap} Members {cap === 8 ? '(Default)' : ''}
                  </Text>
                  {isSelected && (
                    <Ionicons
                      name="checkmark"
                      size={16}
                      color={COLORS.textPrimary}
                      style={{ marginLeft: 6 }}
                    />
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
          <Text style={styles.capacityHelp}>
            * Creator counts as Member #1. Total group will hold {capacity} campus students.
          </Text>
        </View>

        {/* Card 3: Vibe Check (Questionnaire) Breakdown */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardIcon}>📋</Text>
            <Text style={styles.cardTitle}>Vibe Check (Questionnaire)</Text>
          </View>
          <Text style={styles.vibeCheckSub}>
            Applicants answer 10 questions to check the vibe match.
          </Text>

          {/* 3 Type Pills */}
          <View style={styles.vibeStructureBox}>
            <View style={[styles.vibeTypeRow, { backgroundColor: '#F3E8FF' }]}>
              <View style={[styles.typeBadge, { backgroundColor: '#C084FC' }]}>
                <Text style={styles.typeBadgeNum}>4</Text>
              </View>
              <Text style={styles.typeLabel}>Multiple Choice Questions (MCQs)</Text>
            </View>

            <View style={[styles.vibeTypeRow, { backgroundColor: '#FEF9C3' }]}>
              <View style={[styles.typeBadge, { backgroundColor: '#FDE047' }]}>
                <Text style={styles.typeBadgeNum}>3</Text>
              </View>
              <Text style={styles.typeLabel}>Short Answer Questions</Text>
            </View>

            <View style={[styles.vibeTypeRow, { backgroundColor: '#DCFCE7' }]}>
              <View style={[styles.typeBadge, { backgroundColor: '#86EFAC' }]}>
                <Text style={styles.typeBadgeNum}>3</Text>
              </View>
              <Text style={styles.typeLabel}>Long Answer Questions</Text>
            </View>
          </View>

          {/* Checklist */}
          <View style={styles.checklistRow}>
            <Ionicons name="checkbox" size={18} color="#FFCC00" />
            <Text style={styles.checklistText}>Match based on selected interests.</Text>
          </View>
          <View style={styles.checklistRow}>
            <Ionicons name="checkbox" size={18} color="#FFCC00" />
            <Text style={styles.checklistText}>Answer the 10-question vibe check.</Text>
          </View>
          <View style={styles.checklistRow}>
            <Ionicons name="checkbox" size={18} color="#FFCC00" />
            <Text style={styles.checklistText}>Mutual approval (≥70% gang + applicant).</Text>
          </View>
        </View>

        {/* Card 4: Rules & Limits */}
        <View style={[styles.card, { backgroundColor: '#F0FDF4' }]}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardIcon}>🔒</Text>
            <Text style={styles.cardTitle}>Rules &amp; Limits</Text>
          </View>
          <View style={styles.ruleItem}>
            <Text style={styles.ruleEmoji}>👥</Text>
            <Text style={styles.ruleText}>
              One user can be part of only one gang at a time.
            </Text>
          </View>
          <View style={styles.ruleItem}>
            <Text style={styles.ruleEmoji}>⏱️</Text>
            <Text style={styles.ruleText}>
              After mutual approval, the gang reveals real details and vanishes after 24 hours.
            </Text>
          </View>
        </View>

        {/* CTA: Next Step */}
        <RetroButton
          title="Configure Questionnaire →"
          onPress={handleNext}
          style={styles.ctaButton}
        />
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
    paddingBottom: SPACING.xl,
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
  headerRightSpacer: {
    width: 36,
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SPACING.xs,
  },
  gearIcon: {
    fontSize: 20,
    marginRight: 6,
  },
  title: {
    fontFamily: TYPOGRAPHY.fontFamily.pixel,
    fontSize: TYPOGRAPHY.size.xl,
    fontWeight: '900',
    color: COLORS.textPrimary,
  },
  subtitle: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: TYPOGRAPHY.size.xs + 1,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: 4,
    marginBottom: SPACING.md,
    lineHeight: 18,
  },
  card: {
    backgroundColor: '#FFFBEF',
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.lg,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    ...SHADOWS.retro,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  cardIcon: {
    fontSize: 18,
    marginRight: 6,
  },
  cardTitle: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: TYPOGRAPHY.size.md,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  basicsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  basicsLabel: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 11,
    color: COLORS.textSecondary,
    width: 100,
  },
  basicsValue: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 11,
    color: COLORS.textPrimary,
    flex: 1,
    textAlign: 'right',
  },
  settingLabel: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 11,
    color: COLORS.textPrimary,
    marginBottom: 6,
  },
  capacityRow: {
    flexDirection: 'row',
    gap: 8,
    marginVertical: 4,
  },
  capacityPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.surface,
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    borderRadius: 8,
    paddingVertical: 8,
  },
  capacityPillSelected: {
    backgroundColor: COLORS.primary, // Yellow
  },
  capacityPillText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  capacityPillTextSelected: {
    fontWeight: '900',
  },
  capacityHelp: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 10,
    color: COLORS.textSecondary,
    marginTop: 6,
  },
  vibeCheckSub: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 11,
    color: COLORS.textSecondary,
    marginBottom: SPACING.sm,
  },
  vibeStructureBox: {
    marginBottom: SPACING.sm,
    gap: 6,
  },
  vibeTypeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: BORDERS.color,
    paddingVertical: 5,
    paddingHorizontal: 8,
  },
  typeBadge: {
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  typeBadgeNum: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 11,
    fontWeight: '900',
    color: COLORS.textPrimary,
  },
  typeLabel: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 11,
    color: COLORS.textPrimary,
  },
  checklistRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  checklistText: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 11,
    color: COLORS.textPrimary,
    marginLeft: 6,
  },
  ruleItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 6,
  },
  ruleEmoji: {
    fontSize: 14,
    marginRight: 6,
  },
  ruleText: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 11,
    color: COLORS.textPrimary,
    flex: 1,
    lineHeight: 16,
  },
  ctaButton: {
    width: '100%',
    marginBottom: SPACING.xl,
  },
});
