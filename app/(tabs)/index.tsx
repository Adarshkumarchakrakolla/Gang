import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Dimensions,
  Animated,
  RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { COLORS, BORDERS, SHADOWS, TYPOGRAPHY, SPACING } from '../../constants/theme';
import { RetroLogo } from '../../components/RetroLogo';
import { AnimatedPressable } from '../../components/animated/AnimatedPressable';
import { AnimatedCard } from '../../components/animated/AnimatedCard';
import { AnimatedFadeIn } from '../../components/animated/AnimatedFadeIn';
import { useAuthStore } from '../../store/authStore';
import { useGangStore } from '../../store/gangStore';
import { triggerHaptic } from '../../lib/haptics';
import { getIsReducedMotion } from '../../lib/motion';
import { ThreeDCard } from '../../components/3d';
import { playSound } from '../../lib/sounds';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const CATEGORIES = [
  { id: 'all', label: 'All', emoji: '' },
  { id: 'gaming', label: 'Gaming', emoji: '🎮' },
  { id: 'movies', label: 'Movies', emoji: '🎬' },
  { id: 'travel', label: 'Travel', emoji: '✈️' },
  { id: 'music', label: 'Music', emoji: '🎵' },
];

export default function HomeScreen() {
  const router = useRouter();
  const { profile } = useAuthStore();
  const {
    tailoredGangs,
    gangs,
    selectedInterest,
    setSelectedInterest,
    fetchGangs,
  } = useGangStore();

  const [activeCardIndex, setActiveCardIndex] = useState(0);
  const [refreshing, setRefreshing] = useState(false);

  // Subtle floating animation for Hero Banner emoji
  const [floatAnim] = useState(() => new Animated.Value(0));
  // Pulsing animation for notification dot
  const [pulseAnim] = useState(() => new Animated.Value(1));

  useEffect(() => {
    fetchGangs();
  }, [fetchGangs]);

  useEffect(() => {
    if (getIsReducedMotion()) return;

    // Subtle gentle float
    const floatLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, {
          toValue: -6,
          duration: 1400,
          useNativeDriver: true,
        }),
        Animated.timing(floatAnim, {
          toValue: 0,
          duration: 1400,
          useNativeDriver: true,
        }),
      ])
    );

    // Subtle dot pulse
    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.35,
          duration: 900,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 900,
          useNativeDriver: true,
        }),
      ])
    );

    floatLoop.start();
    pulseLoop.start();

    return () => {
      floatLoop.stop();
      pulseLoop.stop();
    };
  }, [floatAnim, pulseAnim]);

  const onRefresh = async () => {
    playSound('pop');
    setRefreshing(true);
    triggerHaptic('light');
    try {
      await fetchGangs();
    } finally {
      setRefreshing(false);
    }
  };

  const displayName = profile?.display_name || 'Campus_Explorer';
  const vibeId = profile?.vibe_id || 'GANG#4827';
  const avatarUrl =
    profile?.avatar_url || 'https://api.dicebear.com/7.x/bottts/png?seed=gang_1';

  const filteredGangs =
    selectedInterest === 'All'
      ? gangs
      : gangs.filter((g) =>
          g.interests.some(
            (i) => i.toLowerCase() === selectedInterest.toLowerCase()
          )
        );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[COLORS.primary]}
            tintColor={COLORS.primary}
          />
        }
      >
        {/* Header with Retro Logo & Animated Notification Bell */}
        <AnimatedFadeIn delay={0}>
          <View style={styles.topHeader}>
            <View style={styles.headerLeftSpacer} />
            <RetroLogo size="small" showSubtitle={true} />
            <AnimatedPressable
              style={styles.bellButton}
              onPress={() => router.push('/settings')}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              hapticFeedback="light"
            >
              <Ionicons name="notifications-outline" size={26} color={COLORS.textPrimary} />
              <Animated.View
                style={[
                  styles.bellBadgeDot,
                  { transform: [{ scale: pulseAnim }] },
                ]}
              />
            </AnimatedPressable>
          </View>
        </AnimatedFadeIn>

        {/* Greeting Row */}
        <AnimatedFadeIn delay={60} slideDistance={10}>
          <View style={styles.greetingRow}>
            <View style={styles.avatarWrapper}>
              <Image source={{ uri: avatarUrl }} style={styles.avatarImage} contentFit="cover" />
            </View>
            <View style={styles.greetingTextCol}>
              <Text style={styles.greetingName}>Hey, {displayName}! 👋</Text>
              <Text style={styles.greetingVibeId}>{vibeId}</Text>
            </View>
          </View>
        </AnimatedFadeIn>

        {/* Hero Banner Card with Floating Decorative Motion */}
        <AnimatedFadeIn delay={110} slideDistance={14}>
          <View style={styles.heroBanner}>
            <View style={styles.heroTextCol}>
              <Text style={styles.heroTitle}>Your Campus Circles Await!</Text>
              <Text style={styles.heroSubtitle}>Small groups • Same vibes • Real people</Text>
            </View>
            <Animated.View
              style={[
                styles.heroIllustration,
                { transform: [{ translateY: floatAnim }] },
              ]}
            >
              <Text style={{ fontSize: 52 }}>🎧</Text>
            </Animated.View>
          </View>
        </AnimatedFadeIn>

        {/* Quick Action 4-Grid with Tactile Press Animation */}
        <View style={styles.actionGrid}>
          {/* 1: Discover Gangs */}
          <AnimatedPressable
            style={[styles.actionCard, styles.actionCardPrimary]}
            onPress={() => router.push('/(tabs)/discover')}
            hapticFeedback="light"
          >
            <View style={styles.actionIconBox}>
              <Ionicons name="search" size={22} color={COLORS.textPrimary} />
            </View>
            <Text style={styles.actionCardText}>Discover{'\n'}Gangs</Text>
          </AnimatedPressable>

          {/* 2: Create Gang */}
          <AnimatedPressable
            style={styles.actionCard}
            onPress={() => router.push('/gang/create')}
            hapticFeedback="light"
          >
            <View style={styles.actionIconBox}>
              <Ionicons name="people" size={22} color={COLORS.textPrimary} />
            </View>
            <Text style={styles.actionCardText}>Create{'\n'}Gang</Text>
          </AnimatedPressable>

          {/* 3: Quick Join */}
          <AnimatedPressable
            style={styles.actionCard}
            onPress={() => {
              if (tailoredGangs.length > 0) {
                router.push({
                  pathname: '/gang/[id]',
                  params: { id: tailoredGangs[0].id },
                });
              }
            }}
            hapticFeedback="light"
          >
            <View style={styles.actionIconBox}>
              <Ionicons name="flash" size={22} color={COLORS.secondary} />
            </View>
            <Text style={styles.actionCardText}>Quick{'\n'}Join</Text>
          </AnimatedPressable>

          {/* 4: Saved Gangs */}
          <AnimatedPressable
            style={styles.actionCard}
            onPress={() => router.push('/(tabs)/my-gangs')}
            hapticFeedback="light"
          >
            <View style={styles.actionIconBox}>
              <Ionicons name="bookmark-outline" size={22} color={COLORS.textPrimary} />
            </View>
            <Text style={styles.actionCardText}>Saved{'\n'}Gangs</Text>
          </AnimatedPressable>
        </View>

        {/* Section: Gangs Tailored For You */}
        <AnimatedFadeIn delay={180}>
          <View style={styles.sectionHeaderBadge}>
            <Text style={styles.sectionHeaderIcon}>🎯</Text>
            <Text style={styles.sectionHeaderText}>Gangs Tailored For You</Text>
          </View>
          <Text style={styles.sectionSubtext}>
            Picked based on your campus interests & vibes
          </Text>
        </AnimatedFadeIn>

        {/* Tailored Gangs Horizontal Carousel or Empty State */}
        {tailoredGangs.length > 0 ? (
          <>
            <ScrollView
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              onScroll={(e) => {
                const idx = Math.round(e.nativeEvent.contentOffset.x / (SCREEN_WIDTH - 48));
                setActiveCardIndex(idx);
              }}
              scrollEventThrottle={16}
              style={styles.horizontalScroll}
              contentContainerStyle={{ paddingRight: SPACING.md }}
            >
              {tailoredGangs.map((gang, index) => (
                <ThreeDCard
                  key={gang.id}
                  style={[
                    styles.tailoredCard,
                    index === 0
                      ? styles.cardTintPurple
                      : index === 1
                      ? styles.cardTintOrange
                      : styles.cardTintGreen,
                  ]}
                  onPress={() =>
                    router.push({
                      pathname: '/gang/[id]',
                      params: { id: gang.id },
                    })
                  }
                >
                  {/* Match Badge */}
                  <View style={styles.matchPillBadge}>
                    <Text style={styles.matchPillText}>✦ {gang.matchPercentage}% Match</Text>
                  </View>

                  {/* Center Artwork Icon */}
                  <View style={styles.cardCenterArt}>
                    <Text style={{ fontSize: 44 }}>
                      {gang.interests.includes('Gaming')
                        ? '🎮'
                        : gang.interests.includes('Movies')
                        ? '🎬'
                        : '✈️'}
                    </Text>
                  </View>

                  {/* Title & Stats */}
                  <View style={styles.cardBottomInfo}>
                    <Text style={styles.tailoredTitle}>{gang.name}</Text>
                    <View style={styles.tailoredMetaRow}>
                      <Text style={styles.tailoredSpots}>
                        👥 {gang.member_count}/{gang.capacity}
                      </Text>
                      <View style={styles.tagPill}>
                        <Text style={styles.tagPillText}>{gang.interests[0] || 'Social'}</Text>
                      </View>
                    </View>
                  </View>
                </ThreeDCard>
              ))}
            </ScrollView>

            {/* Carousel Pagination Dots with Active Expansion */}
            <View style={styles.dotsRow}>
              {tailoredGangs.map((_, i) => (
                <View
                  key={i}
                  style={[
                    styles.miniDot,
                    i === activeCardIndex ? styles.miniDotActive : styles.miniDotInactive,
                  ]}
                />
              ))}
            </View>
          </>
        ) : (
          <View style={styles.tailoredEmptyCard}>
            <Text style={{ fontSize: 32, marginBottom: 8 }}>🎯</Text>
            <Text style={styles.tailoredEmptyTitle}>No Tailored Gangs Yet</Text>
            <Text style={styles.tailoredEmptyDesc}>
              Be the campus pioneer! Create a circle with your favorite interests.
            </Text>
            <AnimatedPressable
              style={styles.tailoredEmptyBtn}
              onPress={() => router.push('/gang/create')}
              hapticFeedback="light"
            >
              <Text style={styles.tailoredEmptyBtnText}>+ Create a Gang</Text>
            </AnimatedPressable>
          </View>
        )}

        {/* Section: Interesting Gangs */}
        <AnimatedFadeIn delay={220}>
          <View style={styles.interestingHeaderRow}>
            <View style={styles.sectionHeaderBadge}>
              <Text style={styles.sectionHeaderIcon}>💡</Text>
              <Text style={styles.sectionHeaderText}>Interesting Gangs</Text>
            </View>
            <AnimatedPressable onPress={() => router.push('/(tabs)/discover')} hapticFeedback="light">
              <Text style={styles.seeAllText}>See All →</Text>
            </AnimatedPressable>
          </View>
        </AnimatedFadeIn>

        {/* Category Filter Pills with Tactile Pop */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.categoryScroll}
          contentContainerStyle={{ paddingVertical: 4 }}
        >
          {CATEGORIES.map((cat) => {
            const isSelected =
              selectedInterest.toLowerCase() === cat.label.toLowerCase() ||
              (selectedInterest === 'All' && cat.id === 'all');
            return (
              <AnimatedPressable
                key={cat.id}
                style={[
                  styles.categoryPill,
                  isSelected && styles.categoryPillActive,
                ]}
                onPress={() => {
                  playSound('pop');
                  setSelectedInterest(cat.label);
                }}
                hapticFeedback="selection"
              >
                {cat.emoji ? (
                  <Text style={styles.catEmoji}>{cat.emoji}</Text>
                ) : null}
                <Text
                  style={[
                    styles.catText,
                    isSelected && styles.catTextActive,
                  ]}
                >
                  {cat.label}
                </Text>
              </AnimatedPressable>
            );
          })}
        </ScrollView>

        {/* Feed of Interesting Gangs with AnimatedCard */}
        <View style={styles.gangsList}>
          {filteredGangs.length > 0 ? (
            filteredGangs.slice(0, 5).map((item, index) => (
              <AnimatedCard
                key={item.id}
                delay={index * 50}
                onPress={() =>
                  router.push({
                    pathname: '/gang/[id]',
                    params: { id: item.id },
                  })
                }
                style={styles.feedCard}
              >
                <View style={styles.feedCardHeader}>
                  <Text style={styles.feedCardTitle}>{item.name}</Text>
                  <View style={styles.feedMatchBadge}>
                    <Text style={styles.feedMatchText}>✦ {item.matchPercentage}% Match</Text>
                  </View>
                </View>
                <Text style={styles.feedCardDesc} numberOfLines={2}>
                  {item.description}
                </Text>
                <View style={styles.feedCardFooter}>
                  <Text style={styles.feedCardSpots}>
                    👥 {item.member_count}/{item.capacity} Members ({item.spotsLeft} spots left)
                  </Text>
                  <View style={styles.feedActionPill}>
                    <Text style={styles.feedActionText}>Request →</Text>
                  </View>
                </View>
              </AnimatedCard>
            ))
          ) : (
            <View style={styles.feedEmptyCard}>
              <Text style={{ fontSize: 30, marginBottom: 6 }}>🔍</Text>
              <Text style={styles.feedEmptyTitle}>No Gangs Available</Text>
              <Text style={styles.feedEmptyDesc}>
                {selectedInterest === 'All'
                  ? 'No active circles currently recruiting on campus. Be the first to create one!'
                  : `No active circles found under "${selectedInterest}". Tap "+ Quick Join" or create one!`}
              </Text>
            </View>
          )}
        </View>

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
  headerLeftSpacer: {
    width: 36,
  },
  bellButton: {
    position: 'relative',
    padding: SPACING.xs,
  },
  bellBadgeDot: {
    position: 'absolute',
    top: 6,
    right: 8,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.error,
  },
  greetingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  avatarWrapper: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#FFE57F',
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.sm,
    ...SHADOWS.small,
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  greetingTextCol: {
    flex: 1,
  },
  greetingName: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: TYPOGRAPHY.size.md + 1,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  greetingVibeId: {
    fontFamily: TYPOGRAPHY.fontFamily.pixel,
    fontSize: 10,
    fontWeight: '900',
    color: '#D97706',
    letterSpacing: 1,
    marginTop: 2,
  },
  heroBanner: {
    backgroundColor: COLORS.primary, // #FBBF24
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.lg,
    padding: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
    overflow: 'hidden',
    ...SHADOWS.retro,
  },
  heroTextCol: {
    flex: 1,
    paddingRight: SPACING.sm,
  },
  heroTitle: {
    fontFamily: TYPOGRAPHY.fontFamily.pixel,
    fontSize: TYPOGRAPHY.size.md + 1,
    fontWeight: '900',
    color: COLORS.textPrimary,
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  heroSubtitle: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: TYPOGRAPHY.size.xs + 1,
    color: COLORS.textPrimary,
    lineHeight: 16,
  },
  heroIllustration: {
    width: 60,
    height: 60,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.lg,
    gap: 8,
  },
  actionCard: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.md,
    paddingVertical: SPACING.sm,
    paddingHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.small,
  },
  actionCardPrimary: {
    backgroundColor: '#FFE57F',
  },
  actionIconBox: {
    marginBottom: 4,
  },
  actionCardText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.textPrimary,
    textAlign: 'center',
    lineHeight: 14,
  },
  sectionHeaderBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 2,
  },
  sectionHeaderIcon: {
    fontSize: 16,
    marginRight: 6,
  },
  sectionHeaderText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: TYPOGRAPHY.size.md,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  sectionSubtext: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: TYPOGRAPHY.size.xs + 1,
    color: COLORS.textSecondary,
    marginBottom: SPACING.sm,
  },
  horizontalScroll: {
    marginBottom: SPACING.xs,
  },
  tailoredCard: {
    width: SCREEN_WIDTH - 64,
    height: 170,
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.lg,
    padding: SPACING.md,
    marginRight: SPACING.md,
    justifyContent: 'space-between',
    ...SHADOWS.retro,
  },
  cardTintPurple: {
    backgroundColor: '#E8EAFF',
  },
  cardTintOrange: {
    backgroundColor: '#FFE8D6',
  },
  cardTintGreen: {
    backgroundColor: '#E0F8E8',
  },
  matchPillBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.pill,
    paddingVertical: 3,
    paddingHorizontal: 8,
  },
  matchPillText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 11,
    fontWeight: '900',
    color: COLORS.textPrimary,
  },
  cardCenterArt: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: -SPACING.xs,
  },
  cardBottomInfo: {
    width: '100%',
  },
  tailoredTitle: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: TYPOGRAPHY.size.md + 1,
    fontWeight: '900',
    color: COLORS.textPrimary,
    marginBottom: 2,
  },
  tailoredMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  tailoredSpots: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  tagPill: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.pill,
    paddingVertical: 2,
    paddingHorizontal: 8,
  },
  tagPillText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  dotsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: SPACING.xs + 2,
    gap: 6,
  },
  miniDot: {
    height: 6,
    borderRadius: 3,
    borderWidth: 1,
    borderColor: BORDERS.color,
  },
  miniDotActive: {
    width: 16,
    backgroundColor: COLORS.primary,
  },
  miniDotInactive: {
    width: 6,
    backgroundColor: COLORS.surfaceSecondary,
  },
  interestingHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: SPACING.sm,
    marginBottom: SPACING.xs,
  },
  seeAllText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: TYPOGRAPHY.size.xs + 1,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  categoryScroll: {
    marginBottom: SPACING.sm,
  },
  categoryPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.lg,
    paddingVertical: 6,
    paddingHorizontal: 12,
    marginRight: SPACING.xs + 2,
    ...SHADOWS.small,
  },
  categoryPillActive: {
    backgroundColor: COLORS.primary,
  },
  catEmoji: {
    fontSize: 14,
    marginRight: 4,
  },
  catText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  catTextActive: {
    color: COLORS.textPrimary,
  },
  gangsList: {
    gap: SPACING.sm,
    marginBottom: SPACING.lg,
  },
  feedCard: {
    width: '100%',
    marginBottom: SPACING.xs,
  },
  feedCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  feedCardTitle: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: TYPOGRAPHY.size.sm + 2,
    fontWeight: '900',
    color: COLORS.textPrimary,
  },
  feedMatchBadge: {
    backgroundColor: '#FFE57F',
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.pill,
    paddingVertical: 2,
    paddingHorizontal: 6,
  },
  feedMatchText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 10,
    fontWeight: '900',
    color: COLORS.textPrimary,
  },
  feedCardDesc: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 12,
    color: COLORS.textSecondary,
    lineHeight: 16,
    marginBottom: 8,
  },
  feedCardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    paddingTop: 6,
  },
  feedCardSpots: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 11,
    color: COLORS.textSecondary,
  },
  feedActionPill: {
    backgroundColor: COLORS.primary,
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.pill,
    paddingVertical: 3,
    paddingHorizontal: 8,
    ...SHADOWS.small,
  },
  feedActionText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 10,
    fontWeight: '900',
    color: COLORS.textPrimary,
  },
  bushDecoration: {
    flexDirection: 'row',
    height: 36,
    width: '100%',
    position: 'relative',
    marginTop: SPACING.xs,
    overflow: 'hidden',
  },
  bushCircle: {
    position: 'absolute',
    bottom: -15,
    backgroundColor: '#78B884',
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: 999,
  },
  tailoredEmptyCard: {
    backgroundColor: COLORS.surface,
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.lg,
    padding: SPACING.lg,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: SPACING.sm,
    ...SHADOWS.retro,
  },
  tailoredEmptyTitle: {
    fontSize: TYPOGRAPHY.size.md,
    fontWeight: '900',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  tailoredEmptyDesc: {
    fontSize: TYPOGRAPHY.size.xs,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: SPACING.md,
  },
  tailoredEmptyBtn: {
    backgroundColor: COLORS.primary,
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: BORDERS.radius.sm,
    ...SHADOWS.retro,
  },
  tailoredEmptyBtnText: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  feedEmptyCard: {
    backgroundColor: COLORS.surface,
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.md,
    padding: SPACING.lg,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: SPACING.xs,
  },
  feedEmptyTitle: {
    fontSize: TYPOGRAPHY.size.sm,
    fontWeight: '900',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  feedEmptyDesc: {
    fontSize: TYPOGRAPHY.size.xs,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 16,
  },
});
