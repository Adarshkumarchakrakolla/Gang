import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, BORDERS, SHADOWS, TYPOGRAPHY, SPACING } from '../../constants/theme';
import { RetroLogo } from '../../components/RetroLogo';
import { RetroButton } from '../../components/RetroButton';
import { RetroInput } from '../../components/RetroInput';
import { StepProgressBar } from '../../components/StepProgressBar';
import { InterestChip } from '../../components/InterestChip';
import { AnimatedPressable } from '../../components/animated/AnimatedPressable';
import { AnimatedFadeIn } from '../../components/animated/AnimatedFadeIn';
import { useAuthStore, generateVibeId } from '../../store/authStore';

const DEFAULT_AVATARS = [
  'https://api.dicebear.com/7.x/bottts/png?seed=gang_1',
  'https://api.dicebear.com/7.x/bottts/png?seed=gang_2',
  'https://api.dicebear.com/7.x/bottts/png?seed=gang_3',
];

interface InterestItem {
  id: string;
  label: string;
  emoji: string;
}

const INTERESTS_LIST: InterestItem[] = [
  { id: 'gaming', label: 'Gaming', emoji: '🎮' },
  { id: 'movies', label: 'Movies', emoji: '🎬' },
  { id: 'music', label: 'Music', emoji: '🎵' },
  { id: 'sports', label: 'Sports', emoji: '⚽' },
  { id: 'travel', label: 'Travel', emoji: '✈️' },
  { id: 'tech', label: 'Tech', emoji: '💻' },
  { id: 'food', label: 'Food', emoji: '🍔' },
  { id: 'books', label: 'Books', emoji: '📖' },
  { id: 'other', label: 'Other', emoji: '•••' },
];

export default function CompleteProfileScreen() {
  const router = useRouter();
  const { createProfile, isLoading, error: storeError, setError } = useAuthStore();

  const [vibeId] = useState(() => generateVibeId());
  const [avatarUri, setAvatarUri] = useState<string>(DEFAULT_AVATARS[0]);
  const [displayName, setDisplayName] = useState('');
  const [bio, setBio] = useState('');
  const [selectedInterests, setSelectedInterests] = useState<string[]>([
    'Gaming',
    'Movies',
    'Music',
    'Travel',
  ]);
  const [localError, setLocalError] = useState<string | null>(null);

  const handlePickAvatar = async () => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        Alert.alert(
          'Permission Required',
          'Camera roll permissions are needed to select an avatar.'
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]?.uri) {
        setAvatarUri(result.assets[0].uri);
      }
    } catch {
      // Fallback: cycle through default avatars
      const nextIdx = (DEFAULT_AVATARS.indexOf(avatarUri) + 1) % DEFAULT_AVATARS.length;
      setAvatarUri(DEFAULT_AVATARS[nextIdx]);
    }
  };

  const toggleInterest = (label: string) => {
    if (selectedInterests.includes(label)) {
      setSelectedInterests(selectedInterests.filter((item) => item !== label));
    } else {
      setSelectedInterests([...selectedInterests, label]);
    }
    setLocalError(null);
  };

  const handleCreateAccount = async () => {
    setLocalError(null);
    setError(null);

    const cleanName = displayName.trim();
    if (!cleanName || cleanName.length < 2) {
      setLocalError('Please enter a display name (minimum 2 characters).');
      return;
    }

    if (cleanName.length > 30) {
      setLocalError('Display name must not exceed 30 characters.');
      return;
    }

    if (selectedInterests.length < 3) {
      setLocalError('Please select at least 3 interests.');
      return;
    }

    const res = await createProfile({
      displayName: cleanName,
      bio: bio.trim(),
      interests: selectedInterests,
      avatarUrl: avatarUri,
    });

    if (res.success) {
      // Direct navigation to main app tabs
      router.replace('/(tabs)');
    } else if (res.error) {
      setLocalError(res.error);
    }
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
          <AnimatedFadeIn delay={0}>
            <View style={styles.topBar}>
              <AnimatedPressable
                onPress={() => router.back()}
                style={styles.backButton}
                hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
                hapticFeedback="light"
              >
                <Ionicons name="arrow-back" size={26} color={COLORS.textPrimary} />
              </AnimatedPressable>
            </View>
          </AnimatedFadeIn>

          {/* Retro Logo */}
          <AnimatedFadeIn delay={40}>
            <View style={styles.logoWrapper}>
              <RetroLogo size="medium" showSubtitle={true} />
            </View>
          </AnimatedFadeIn>

          {/* Step Progress Bar (Step 3 Active) */}
          <AnimatedFadeIn delay={80}>
            <StepProgressBar currentStep={3} />
          </AnimatedFadeIn>

          {/* Title & Subtitle */}
          <AnimatedFadeIn delay={110}>
            <View style={styles.titleSection}>
              <Text style={styles.title}>Complete Your Profile</Text>
              <Text style={styles.subtitle}>
                Set up your GANG identity and tell us about your vibes.
              </Text>
            </View>
          </AnimatedFadeIn>

          {/* Avatar Selection Circle with Camera Icon */}
          <AnimatedFadeIn delay={150}>
            <View style={styles.avatarSection}>
              <AnimatedPressable
                onPress={handlePickAvatar}
                style={styles.avatarContainer}
                hapticFeedback="light"
              >
                <Image
                  source={{ uri: avatarUri }}
                  style={styles.avatarImage}
                  contentFit="cover"
                />
                <View style={styles.cameraBadge}>
                  <Ionicons name="camera" size={18} color="#121212" />
                </View>
              </AnimatedPressable>
            </View>
          </AnimatedFadeIn>

          {/* Gang ID Immutable Badge */}
          <View style={styles.gangIdBadgeCard}>
            <View style={styles.gangIdPill}>
              <Text style={styles.gangIdPillText}>YOUR GANG ID</Text>
            </View>
            <View style={styles.dividerV} />
            <Text style={styles.vibeIdText}>{vibeId}</Text>
            <Text style={styles.sparkleIcon}>✦</Text>
          </View>
          <Text style={styles.gangIdHelpText}>
            (Automatically generated &amp; cannot be changed)
          </Text>

          {/* Display Name Input */}
          <View style={styles.fieldSection}>
            <Text style={styles.fieldLabel}>[ DISPLAY NAME ]</Text>
            <RetroInput
              value={displayName}
              onChangeText={setDisplayName}
              placeholder="e.g. Midnight_Crew"
              maxLength={30}
              autoCapitalize="words"
            />
          </View>

          {/* Short Bio Text Area */}
          <View style={styles.fieldSection}>
            <Text style={styles.fieldLabel}>[ SHORT BIO ]</Text>
            <View style={styles.bioWrapper}>
              <RetroInput
                value={bio}
                onChangeText={(text) => {
                  if (text.length <= 100) setBio(text);
                }}
                placeholder="Love movies, gaming and late night discussions. 😄"
                multiline
                numberOfLines={3}
                style={styles.bioInput}
              />
              <Text style={styles.charCounter}>{bio.length}/100</Text>
            </View>
          </View>

          {/* Interests Selector */}
          <View style={styles.fieldSection}>
            <View style={styles.interestsHeader}>
              <Text style={styles.fieldLabel}>[ INTERESTS ]</Text>
              <Text style={styles.interestsSubLabel}> (Select at least 3)</Text>
            </View>
            <View style={styles.chipsGrid}>
              {INTERESTS_LIST.map((item) => (
                <InterestChip
                  key={item.id}
                  label={item.label}
                  emoji={item.emoji}
                  selected={selectedInterests.includes(item.label)}
                  onToggle={() => toggleInterest(item.label)}
                />
              ))}
            </View>
          </View>

          {/* Error Message if present */}
          {(localError || storeError) && (
            <Text style={styles.errorText}>{localError || storeError}</Text>
          )}

          {/* Create Account Button */}
          <RetroButton
            title="CREATE ACCOUNT →"
            onPress={handleCreateAccount}
            loading={isLoading}
            style={styles.createButton}
          />

          {/* Decorative Bush Pixel Art */}
          <View style={styles.bushDecoration}>
            <View style={[styles.bushCircle, { width: 40, height: 40, left: 10 }]} />
            <View style={[styles.bushCircle, { width: 56, height: 56, left: 35 }]} />
            <View style={[styles.bushCircle, { width: 44, height: 44, left: 75 }]} />
            <View style={[styles.bushCircle, { width: 50, height: 50, right: 60 }]} />
            <View style={[styles.bushCircle, { width: 56, height: 56, right: 25 }]} />
            <View style={[styles.bushCircle, { width: 38, height: 38, right: 5 }]} />
          </View>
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
    paddingHorizontal: SPACING.xl,
    paddingBottom: SPACING.xl,
    alignItems: 'center',
  },
  topBar: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'flex-start',
    paddingTop: SPACING.xs,
  },
  backButton: {
    padding: SPACING.xs,
  },
  logoWrapper: {
    marginTop: -SPACING.sm,
    marginBottom: SPACING.xs,
  },
  titleSection: {
    alignItems: 'center',
    marginVertical: SPACING.xs,
  },
  title: {
    fontFamily: TYPOGRAPHY.fontFamily.pixel,
    fontSize: TYPOGRAPHY.size.xl,
    fontWeight: '900',
    color: COLORS.textPrimary,
    textAlign: 'center',
    letterSpacing: 1,
    marginBottom: 4,
  },
  subtitle: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: TYPOGRAPHY.size.sm,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  avatarSection: {
    marginVertical: SPACING.md,
    alignItems: 'center',
  },
  avatarContainer: {
    width: 96,
    height: 96,
    borderRadius: 48,
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    backgroundColor: COLORS.primary, // Yellow #FFCC00
    position: 'relative',
    ...SHADOWS.retro,
  },
  avatarImage: {
    width: '100%',
    height: '100%',
    borderRadius: 48,
  },
  cameraBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.surface,
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.small,
  },
  gangIdBadgeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.md,
    paddingVertical: SPACING.xs + 3,
    paddingHorizontal: SPACING.md,
    width: '100%',
    ...SHADOWS.retro,
  },
  gangIdPill: {
    backgroundColor: COLORS.primary,
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    borderRadius: 6,
    paddingVertical: 3,
    paddingHorizontal: 8,
  },
  gangIdPillText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 11,
    fontWeight: '900',
    color: COLORS.textPrimary,
  },
  dividerV: {
    width: 2,
    height: 22,
    backgroundColor: '#D1C2A5',
    marginHorizontal: SPACING.sm,
  },
  vibeIdText: {
    flex: 1,
    fontFamily: TYPOGRAPHY.fontFamily.pixel,
    fontSize: TYPOGRAPHY.size.md,
    fontWeight: '900',
    color: COLORS.textPrimary,
    letterSpacing: 2,
    textAlign: 'center',
  },
  sparkleIcon: {
    fontSize: 18,
    color: '#FFB800',
    fontWeight: '900',
  },
  gangIdHelpText: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 4,
    marginBottom: SPACING.sm,
  },
  fieldSection: {
    width: '100%',
    marginTop: SPACING.xs,
  },
  fieldLabel: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: TYPOGRAPHY.size.sm,
    fontWeight: '800',
    color: COLORS.secondary, // Orange [ DISPLAY NAME ]
    letterSpacing: 0.5,
  },
  bioWrapper: {
    position: 'relative',
  },
  bioInput: {
    minHeight: 64,
    textAlignVertical: 'top',
    paddingBottom: 24,
  },
  charCounter: {
    position: 'absolute',
    bottom: 12,
    right: 14,
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 11,
    color: COLORS.textMuted,
  },
  interestsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  interestsSubLabel: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  chipsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 4,
  },
  errorText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: TYPOGRAPHY.size.xs + 1,
    color: COLORS.error,
    marginTop: SPACING.sm,
    textAlign: 'center',
  },
  createButton: {
    width: '100%',
    marginTop: SPACING.md,
    marginBottom: SPACING.lg,
  },
  bushDecoration: {
    width: '100%',
    height: 40,
    position: 'relative',
    marginTop: SPACING.sm,
  },
  bushCircle: {
    borderRadius: 28,
    backgroundColor: '#27AE60',
    borderWidth: 2,
    borderColor: '#121212',
    position: 'absolute',
    bottom: 0,
  },
});
