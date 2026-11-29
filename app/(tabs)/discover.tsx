import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, BORDERS, SHADOWS, TYPOGRAPHY, SPACING } from '../../constants/theme';
import { RetroLogo } from '../../components/RetroLogo';
import { AnimatedPressable } from '../../components/animated/AnimatedPressable';
import { AnimatedCard } from '../../components/animated/AnimatedCard';
import { AnimatedFadeIn } from '../../components/animated/AnimatedFadeIn';
import { useGangStore } from '../../store/gangStore';
import { triggerHaptic } from '../../lib/haptics';
import { playSound } from '../../lib/sounds';

const FILTER_PILLS = [
  { id: 'for_you', label: 'For You', icon: '✦' },
  { id: 'gaming', label: 'Gaming', icon: '🎮' },
  { id: 'movies', label: 'Movies', icon: '🎬' },
  { id: 'travel', label: 'Travel', icon: '✈️' },
  { id: 'more', label: 'More', icon: '•••' },
];

export default function DiscoverScreen() {
  const router = useRouter();
  const { gangs, searchQuery, setSearchQuery } = useGangStore();
  const [activeFilter, setActiveFilter] = useState('for_you');

  const filteredGangs = gangs.filter((g) => {
    const matchesSearch =
      !searchQuery.trim() ||
      g.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      g.interests.some((i) => i.toLowerCase().includes(searchQuery.toLowerCase())) ||
      g.description.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesFilter =
      activeFilter === 'for_you' ||
      activeFilter === 'more' ||
      g.interests.some((i) => i.toLowerCase() === activeFilter.toLowerCase());

    return matchesSearch && matchesFilter;
  });

  const getGangIcon = (gangName: string, interests: string[]) => {
    if (gangName.includes('Gamer') || interests.includes('Gaming')) return '🎮';
    if (gangName.includes('Movie') || interests.includes('Movies')) return '🎬';
    if (gangName.includes('Roamer') || interests.includes('Travel')) return '✈️';
    return '🌅';
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Header with Back Arrow & Logo */}
        <AnimatedFadeIn delay={0}>
          <View style={styles.topHeader}>
            <AnimatedPressable
              onPress={() => router.back()}
              style={styles.backButton}
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
              hapticFeedback="light"
            >
              <Ionicons name="arrow-back" size={26} color={COLORS.textPrimary} />
            </AnimatedPressable>
            <RetroLogo size="small" showSubtitle={true} />
            <View style={styles.headerRightSpacer} />
          </View>
        </AnimatedFadeIn>

        {/* Title & Subtitle */}
        <AnimatedFadeIn delay={40}>
          <Text style={styles.title}>Discover Gangs</Text>
          <Text style={styles.subtitle}>
            Find small, like-minded gangs on campus.
          </Text>
        </AnimatedFadeIn>

        {/* Search Bar */}
        <AnimatedFadeIn delay={80}>
          <View style={styles.searchBarWrapper}>
            <Ionicons
              name="search"
              size={22}
              color={COLORS.textPrimary}
              style={styles.searchIcon}
            />
            <TextInput
              style={styles.searchInput}
              placeholder="Search gangs (e.g., Gaming, Movies...)"
              placeholderTextColor={COLORS.textMuted}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            {searchQuery ? (
              <AnimatedPressable onPress={() => setSearchQuery('')} hapticFeedback="light">
                <Ionicons name="close-circle" size={18} color={COLORS.textMuted} />
              </AnimatedPressable>
            ) : null}
          </View>
        </AnimatedFadeIn>

        {/* Filter Pills Row */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.pillsScroll}
          contentContainerStyle={{ paddingVertical: 4 }}
        >
          {FILTER_PILLS.map((pill) => {
            const isActive = activeFilter === pill.id;
            return (
              <AnimatedPressable
                key={pill.id}
                style={[styles.filterPill, isActive && styles.filterPillActive]}
                onPress={() => {
                  triggerHaptic('selection');
                  playSound('pop');
                  setActiveFilter(pill.id);
                }}
                hapticFeedback={false}
              >
                <Text style={styles.pillIcon}>{pill.icon}</Text>
                <Text style={[styles.pillText, isActive && styles.pillTextActive]}>
                  {pill.label}
                </Text>
              </AnimatedPressable>
            );
          })}
        </ScrollView>

        {/* Section Header: Recommended for You */}
        <AnimatedFadeIn delay={120}>
          <View style={styles.sectionHeaderBadge}>
            <Text style={styles.sectionHeaderIcon}>🎯</Text>
            <Text style={styles.sectionHeaderText}>Recommended for You</Text>
          </View>
        </AnimatedFadeIn>

        {/* Gang Cards List with Staggered AnimatedCard */}
        <View style={styles.gangsList}>
          {filteredGangs.map((gang, index) => {
            const artIcon = getGangIcon(gang.name, gang.interests);
            return (
              <AnimatedCard
                key={gang.id}
                delay={index * 40}
                style={styles.gangCard}
                onPress={() =>
                  router.push({
                    pathname: '/gang/[id]',
                    params: { id: gang.id },
                  })
                }
              >
                {/* Left Illustration Box */}
                <View style={styles.cardArtBox}>
                  <Text style={{ fontSize: 36 }}>{artIcon}</Text>
                </View>

                {/* Right Details */}
                <View style={styles.cardDetailsCol}>
                  <View style={styles.cardHeaderRow}>
                    <Text style={styles.gangTitle} numberOfLines={1}>
                      {gang.name}
                    </Text>
                    <View style={styles.matchBadge}>
                      <Text style={styles.matchText}>✦ {gang.matchPercentage}% Match</Text>
                    </View>
                  </View>

                  {/* Spots & Campus Verification */}
                  <View style={styles.metaRow}>
                    <Text style={styles.spotsText}>
                      👥 {gang.member_count}/{gang.capacity}
                    </Text>
                    <Text style={styles.metaDivider}>|</Text>
                    <Text style={styles.campusVerified}>🏛️ RGUKT Nuzvid</Text>
                  </View>

                  {/* Tags & Action Button Row */}
                  <View style={styles.bottomRow}>
                    <View style={styles.tagsRow}>
                      {gang.interests.slice(0, 3).map((tag, i) => (
                        <View key={i} style={styles.interestTag}>
                          <Text style={styles.interestTagText}>{tag}</Text>
                        </View>
                      ))}
                    </View>

                    <TouchableOpacity
                      style={styles.requestButton}
                      onPress={() =>
                        router.push({
                          pathname: '/gang/[id]',
                          params: { id: gang.id },
                        })
                      }
                      activeOpacity={0.8}
                    >
                      <Text style={styles.requestButtonText}>Request →</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </AnimatedCard>
            );
          })}
        </View>

        {/* 3 Pagination Dots */}
        <View style={styles.dotsRow}>
          <View style={[styles.dot, styles.dotActive]} />
          <View style={styles.dot} />
          <View style={styles.dot} />
        </View>

        {/* Decorative Bush Pixel Art */}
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
  headerRightSpacer: {
    width: 36,
  },
  title: {
    fontFamily: TYPOGRAPHY.fontFamily.pixel,
    fontSize: TYPOGRAPHY.size.xxl,
    fontWeight: '900',
    color: COLORS.textPrimary,
    textAlign: 'center',
    letterSpacing: 1,
    marginTop: SPACING.xs,
    marginBottom: 4,
  },
  subtitle: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: TYPOGRAPHY.size.sm,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: SPACING.md,
  },
  searchBarWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.pill,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs + 3,
    marginBottom: SPACING.md,
    ...SHADOWS.small,
  },
  searchIcon: {
    marginRight: SPACING.sm,
  },
  searchInput: {
    flex: 1,
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: TYPOGRAPHY.size.sm,
    color: COLORS.textPrimary,
  },
  pillsScroll: {
    marginBottom: SPACING.md,
  },
  filterPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.pill,
    paddingVertical: SPACING.xs + 2,
    paddingHorizontal: SPACING.md,
    marginRight: SPACING.sm,
    ...SHADOWS.small,
  },
  filterPillActive: {
    backgroundColor: COLORS.primary, // Yellow
  },
  pillIcon: {
    marginRight: 6,
    fontSize: 12,
    color: COLORS.textPrimary,
  },
  pillText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: TYPOGRAPHY.size.xs,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  pillTextActive: {
    color: COLORS.textPrimary,
  },
  sectionHeaderBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFE8A3',
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    borderRadius: 14,
    paddingVertical: 3,
    paddingHorizontal: SPACING.sm,
    alignSelf: 'flex-start',
    marginBottom: SPACING.md,
  },
  sectionHeaderIcon: {
    fontSize: 14,
    marginRight: 4,
  },
  sectionHeaderText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: TYPOGRAPHY.size.sm,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  gangsList: {
    marginBottom: SPACING.md,
  },
  gangCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.lg,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    alignItems: 'center',
    ...SHADOWS.retro,
  },
  cardArtBox: {
    width: 64,
    height: 64,
    borderRadius: BORDERS.radius.md,
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    backgroundColor: '#FFF2C6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
    ...SHADOWS.small,
  },
  cardDetailsCol: {
    flex: 1,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  gangTitle: {
    flex: 1,
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: TYPOGRAPHY.size.md,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginRight: 6,
  },
  matchBadge: {
    backgroundColor: '#FEF3C7',
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    borderRadius: 6,
    paddingVertical: 2,
    paddingHorizontal: 6,
  },
  matchText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  spotsText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  metaDivider: {
    marginHorizontal: 6,
    color: COLORS.textMuted,
  },
  campusVerified: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 11,
    color: COLORS.textSecondary,
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
    flex: 1,
    marginRight: 8,
  },
  interestTag: {
    backgroundColor: '#FFF8F0',
    borderWidth: 1,
    borderColor: BORDERS.color,
    borderRadius: 6,
    paddingVertical: 2,
    paddingHorizontal: 6,
  },
  interestTagText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  requestButton: {
    backgroundColor: COLORS.primary,
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    borderRadius: 8,
    paddingVertical: 4,
    paddingHorizontal: 10,
    ...SHADOWS.small,
  },
  requestButtonText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  dotsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    marginVertical: SPACING.sm,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: BORDERS.color,
  },
  dotActive: {
    backgroundColor: COLORS.primary,
  },
  bushDecoration: {
    width: '100%',
    height: 44,
    position: 'relative',
    marginTop: SPACING.md,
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
