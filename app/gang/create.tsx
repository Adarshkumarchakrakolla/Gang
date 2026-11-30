import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, BORDERS, SHADOWS, TYPOGRAPHY, SPACING } from '../../constants/theme';
import { RetroLogo } from '../../components/RetroLogo';
import { RetroButton } from '../../components/RetroButton';
import { RetroInput } from '../../components/RetroInput';
import { InterestChip } from '../../components/InterestChip';
import { useAuthStore } from '../../store/authStore';
import { useGangStore } from '../../store/gangStore';

const AVAILABLE_INTERESTS = [
  { id: 'movies', label: 'Movies', emoji: '🎬' },
  { id: 'gaming', label: 'Gaming', emoji: '🎮' },
  { id: 'music', label: 'Music', emoji: '🎵' },
  { id: 'travel', label: 'Travel', emoji: '✈️' },
  { id: 'books', label: 'Books', emoji: '📖' },
  { id: 'fitness', label: 'Fitness', emoji: '🏋️' },
  { id: 'tech', label: 'Tech', emoji: '💻' },
  { id: 'food', label: 'Food', emoji: '🍔' },
  { id: 'photography', label: 'Photography', emoji: '📷' },
  { id: 'more', label: 'Other', emoji: '•••' },
];

export default function CreateGangScreen() {
  const router = useRouter();
  const { user } = useAuthStore();
  const { creationDraft, updateCreationDraft, checkOneGangRule } = useGangStore();

  const [name, setName] = useState(creationDraft.name);
  const [description, setDescription] = useState(creationDraft.description);
  const [interests, setInterests] = useState<string[]>(creationDraft.interests);
  const [localError, setLocalError] = useState<string | null>(null);
  const [canCreate, setCanCreate] = useState(true);
  const [ruleReason, setRuleReason] = useState<string | null>(null);

  useEffect(() => {
    async function verifyEligibility() {
      if (!user?.id) {
        setCanCreate(false);
        setRuleReason('Please log in with your RGUKT email to create a gang.');
        return;
      }
      const res = await checkOneGangRule(user.id);
      setCanCreate(res.canCreate);
      if (!res.canCreate && res.reason) {
        setRuleReason(res.reason);
      }
    }
    verifyEligibility();
  }, [user, checkOneGangRule]);

  const toggleInterest = (label: string) => {
    if (interests.includes(label)) {
      setInterests(interests.filter((i) => i !== label));
    } else {
      if (interests.length >= 5) {
        Alert.alert('Limit Reached', 'You can select up to 5 interests.');
        return;
      }
      setInterests([...interests, label]);
    }
    setLocalError(null);
  };

  const handleNext = () => {
    setLocalError(null);

    if (!canCreate) {
      Alert.alert('One User = One Gang Rule', ruleReason || 'You already have an active gang or application.');
      return;
    }

    const cleanName = name.trim();
    if (!cleanName || cleanName.length < 3) {
      setLocalError('Gang name must be at least 3 characters.');
      return;
    }

    if (cleanName.length > 50) {
      setLocalError('Gang name must not exceed 50 characters.');
      return;
    }

    const cleanDesc = description.trim();
    if (!cleanDesc || cleanDesc.length < 5) {
      setLocalError('Please write a brief description of your gang.');
      return;
    }

    if (interests.length < 1) {
      setLocalError('Please select at least 1 interest (up to 5).');
      return;
    }

    updateCreationDraft({
      name: cleanName,
      description: cleanDesc,
      interests,
    });

    router.push('/gang/preferences');
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Top Bar with Back Arrow */}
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

          {/* Heading */}
          <View style={styles.headerTitleRow}>
            <Text style={styles.partyIcon}>🎉</Text>
            <Text style={styles.title}>Create Your Own Gang!</Text>
          </View>
          <Text style={styles.subtitle}>
            Can&apos;t find the right vibe? Start your own gang, set the vibe, and bring your people together.
          </Text>

          {/* Creator Capabilities Hero Banner */}
          <View style={styles.creatorBanner}>
            <View style={styles.bannerSceneBox}>
              <Text style={{ fontSize: 44 }}>🌅 🧑‍🤝‍🧑</Text>
            </View>
            <View style={styles.bannerTextCol}>
              <Text style={styles.bannerHeading}>As a Gang Creator, you can</Text>
              <View style={styles.bulletRow}>
                <Ionicons name="checkmark-circle" size={18} color="#27AE60" />
                <Text style={styles.bulletText}>Set the gang name and description.</Text>
              </View>
              <View style={styles.bulletRow}>
                <Ionicons name="checkmark-circle" size={18} color="#27AE60" />
                <Text style={styles.bulletText}>Choose interests and vibe.</Text>
              </View>
              <View style={styles.bulletRow}>
                <Ionicons name="checkmark-circle" size={18} color="#27AE60" />
                <Text style={styles.bulletText}>Review and accept applications.</Text>
              </View>
            </View>
          </View>

          {/* Main Form Card */}
          <View style={styles.formCard}>
            <View style={styles.formCardHeader}>
              <Text style={styles.formCardIcon}>🧑‍🤝‍🧑</Text>
              <Text style={styles.formCardTitle}>Create Gang</Text>
            </View>

            {/* Field: Gang Name */}
            <Text style={styles.fieldLabel}>Gang Name *</Text>
            <RetroInput
              value={name}
              onChangeText={setName}
              placeholder="e.g., Late Night Talks"
              maxLength={50}
            />

            {/* Field: Description */}
            <Text style={styles.fieldLabel}>Description *</Text>
            <View style={styles.descWrapper}>
              <RetroInput
                value={description}
                onChangeText={(text) => {
                  if (text.length <= 120) setDescription(text);
                }}
                placeholder="A short line about your gang and its vibe..."
                multiline
                numberOfLines={3}
                style={styles.descInput}
              />
              <Text style={styles.charCounter}>{description.length}/120</Text>
            </View>

            {/* Field: Select Interests */}
            <Text style={styles.fieldLabel}>Select Interests (up to 5) *</Text>
            <View style={styles.chipsGrid}>
              {AVAILABLE_INTERESTS.map((item) => (
                <InterestChip
                  key={item.id}
                  label={item.label}
                  emoji={item.emoji}
                  selected={interests.includes(item.label)}
                  onToggle={() => toggleInterest(item.label)}
                />
              ))}
            </View>

            {/* Error Message */}
            {localError && <Text style={styles.errorText}>{localError}</Text>}
          </View>

          {/* One User = One Gang Rule Banner */}
          <View style={[styles.ruleBanner, !canCreate ? styles.ruleBannerWarning : undefined]}>
            <View style={styles.ruleHeaderRow}>
              <Ionicons
                name="information-circle"
                size={22}
                color={!canCreate ? COLORS.error : '#8E44AD'}
              />
              <Text style={styles.ruleTitle}>One User = One Gang</Text>
            </View>
            <Text style={styles.ruleDescription}>
              {ruleReason ||
                'You can create a new gang only when you are not part of any active gang.'}
            </Text>
          </View>

          {/* CTA: Next Step */}
          <RetroButton
            title="Set Preferences →"
            onPress={handleNext}
            disabled={!canCreate}
            style={styles.ctaButton}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  keyboardView: {
    flex: 1,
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
  partyIcon: {
    fontSize: 22,
    marginRight: 6,
  },
  title: {
    fontFamily: TYPOGRAPHY.fontFamily.pixel,
    fontSize: TYPOGRAPHY.size.xl + 2,
    fontWeight: '900',
    color: COLORS.textPrimary,
    letterSpacing: 0.5,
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
  creatorBanner: {
    backgroundColor: COLORS.surface,
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.lg,
    padding: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
    ...SHADOWS.retro,
  },
  bannerSceneBox: {
    width: 80,
    height: 80,
    backgroundColor: '#FFE5B4',
    borderRadius: BORDERS.radius.md,
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  bannerTextCol: {
    flex: 1,
  },
  bannerHeading: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: TYPOGRAPHY.size.sm,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginBottom: 6,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  bulletText: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 11,
    color: COLORS.textPrimary,
    marginLeft: 6,
    flex: 1,
  },
  formCard: {
    backgroundColor: '#FFFBEF',
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
    ...SHADOWS.retro,
  },
  formCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  formCardIcon: {
    fontSize: 20,
    marginRight: 6,
  },
  formCardTitle: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: TYPOGRAPHY.size.md + 1,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  fieldLabel: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: TYPOGRAPHY.size.xs + 1,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginTop: SPACING.xs,
  },
  descWrapper: {
    position: 'relative',
  },
  descInput: {
    minHeight: 64,
    textAlignVertical: 'top',
    paddingBottom: 22,
  },
  charCounter: {
    position: 'absolute',
    bottom: 12,
    right: 14,
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 11,
    color: COLORS.textMuted,
  },
  chipsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: SPACING.xs,
  },
  errorText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: TYPOGRAPHY.size.xs,
    color: COLORS.error,
    marginTop: SPACING.sm,
    textAlign: 'center',
  },
  ruleBanner: {
    backgroundColor: '#F3E8FF', // Light purple
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.md,
    padding: SPACING.md,
    marginBottom: SPACING.lg,
    ...SHADOWS.small,
  },
  ruleBannerWarning: {
    backgroundColor: '#FEE2E2',
    borderColor: COLORS.error,
  },
  ruleHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  ruleTitle: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: TYPOGRAPHY.size.sm,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginLeft: 6,
  },
  ruleDescription: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 11,
    color: COLORS.textSecondary,
    lineHeight: 16,
  },
  ctaButton: {
    width: '100%',
    marginBottom: SPACING.xl,
  },
});
