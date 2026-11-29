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
import { RetroLogo } from '../../components/RetroLogo';

export default function AboutGangScreen() {
  const router = useRouter();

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

        <Text style={styles.headerTitle}>About GANG</Text>
        <View style={{ width: 38 }} />
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Brand Banner */}
        <View style={styles.heroSection}>
          <RetroLogo size="large" />
          <Text style={styles.appName}>GANG</Text>
          <Text style={styles.tagline}>FIND YOUR CIRCLE • RGUKT NUZVID</Text>
          <View style={styles.versionBadge}>
            <Text style={styles.versionText}>Version 1.0.0 (Production Release)</Text>
          </View>
        </View>

        {/* What is GANG */}
        <View style={styles.contentCard}>
          <Text style={styles.cardHeader}>WHAT IS GANG?</Text>
          <Text style={styles.cardParagraph}>
            GANG is a student-first social platform created exclusively for RGUKT IIIT Nuzvid. It helps students discover and form small, temporary 8-10 member circles based on mutual interests, personality vibe checks, and verified campus compatibility.
          </Text>
        </View>

        {/* Our Mission */}
        <View style={styles.contentCard}>
          <Text style={styles.cardHeader}>OUR CORE PHILOSOPHY</Text>
          <Text style={styles.cardParagraph}>
            We believe social apps shouldn&apos;t keep you glued to your phone screen. GANG uses temporary 24-hour vanishing circles so you chat anonymously, mutually agree, and then meet up in real life for chai and friendship on campus!
          </Text>
        </View>

        {/* 5-Step Journey */}
        <View style={styles.contentCard}>
          <Text style={styles.cardHeader}>THE 5-STEP JOURNEY</Text>

          <View style={styles.journeyItem}>
            <Text style={styles.journeyNum}>1</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.journeyTitle}>Campus Verification</Text>
              <Text style={styles.journeyDesc}>Strictly for verified @rguktn.ac.in student emails.</Text>
            </View>
          </View>

          <View style={styles.journeyItem}>
            <Text style={styles.journeyNum}>2</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.journeyTitle}>10-Question Vibe Check</Text>
              <Text style={styles.journeyDesc}>4 MCQs, 3 Short & 3 Long answers for AI compatibility scoring.</Text>
            </View>
          </View>

          <View style={styles.journeyItem}>
            <Text style={styles.journeyNum}>3</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.journeyTitle}>Single Anonymous Room</Text>
              <Text style={styles.journeyDesc}>All candidates and confirmed gang interact in ONE shared space.</Text>
            </View>
          </View>

          <View style={styles.journeyItem}>
            <Text style={styles.journeyNum}>4</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.journeyTitle}>Two-Way Mutual Approval</Text>
              <Text style={styles.journeyDesc}>Identities unlock ONLY when ≥ 70% gang members vote YES + you agree.</Text>
            </View>
          </View>

          <View style={styles.journeyItem}>
            <Text style={styles.journeyNum}>5</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.journeyTitle}>24-Hour Meetup Window</Text>
              <Text style={styles.journeyDesc}>Connect on WhatsApp, grab cafeteria chai, and take friendship offline.</Text>
            </View>
          </View>
        </View>

        {/* Legal & Policy Links */}
        <View style={styles.legalRow}>
          <TouchableOpacity
            onPress={() => Alert.alert('Community Guidelines', 'Respect your fellow RGUKT peers. Zero tolerance for harassment or contact leaking.')}
          >
            <Text style={styles.legalLink}>Community Guidelines</Text>
          </TouchableOpacity>
          <Text style={styles.legalDot}>•</Text>
          <TouchableOpacity
            onPress={() => Alert.alert('Terms of Service', 'GANG adheres to student data privacy standards and strict local campus rules.')}
          >
            <Text style={styles.legalLink}>Terms of Service</Text>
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
  heroSection: {
    alignItems: 'center',
    paddingVertical: SPACING.lg,
  },
  appName: {
    fontSize: 28,
    fontWeight: '900',
    color: COLORS.textPrimary,
    letterSpacing: 2,
    marginTop: 8,
  },
  tagline: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.textSecondary,
    letterSpacing: 1,
    marginTop: 2,
  },
  versionBadge: {
    backgroundColor: '#FEF3C7',
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.full,
    paddingHorizontal: 10,
    paddingVertical: 3,
    marginTop: 8,
  },
  versionText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  contentCard: {
    backgroundColor: COLORS.surface,
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.lg,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    ...SHADOWS.retro,
  },
  cardHeader: {
    fontSize: 11,
    fontWeight: '900',
    color: COLORS.textSecondary,
    letterSpacing: 0.8,
    marginBottom: 6,
  },
  cardParagraph: {
    fontSize: 12,
    color: COLORS.textPrimary,
    lineHeight: 18,
  },
  journeyItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginVertical: 6,
  },
  journeyNum: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: COLORS.primary,
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    textAlign: 'center',
    lineHeight: 19,
    fontSize: 11,
    fontWeight: '900',
    color: COLORS.textPrimary,
    marginRight: 10,
  },
  journeyTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  journeyDesc: {
    fontSize: 11,
    color: COLORS.textSecondary,
    lineHeight: 16,
    marginTop: 1,
  },
  legalRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    marginVertical: SPACING.md,
  },
  legalLink: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.orange,
    textDecorationLine: 'underline',
  },
  legalDot: {
    color: COLORS.textSecondary,
  },
});
