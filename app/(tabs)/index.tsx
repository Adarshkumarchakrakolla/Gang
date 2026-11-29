import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { COLORS, BORDERS, SHADOWS, TYPOGRAPHY, SPACING } from '../../constants/theme';
import { RetroLogo } from '../../components/RetroLogo';
import { useAuthStore } from '../../store/authStore';
import { useGangStore } from '../../store/gangStore';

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

  useEffect(() => {
    fetchGangs();
  }, [fetchGangs]);

  const displayName = profile?.display_name || 'Midnight_Crew';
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
      >
        {/* Header with Retro Logo & Notification Bell */}
        <View style={styles.topHeader}>
          <View style={styles.headerLeftSpacer} />
          <RetroLogo size="small" showSubtitle={true} />
          <TouchableOpacity
            style={styles.bellButton}
            onPress={() => router.push('/settings')}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons name="notifications-outline" size={26} color={COLORS.textPrimary} />
            <View style={styles.bellBadgeDot} />
          </TouchableOpacity>
        </View>

        {/* Greeting Row */}
        <View style={styles.greetingRow}>
          <View style={styles.avatarWrapper}>
            <Image source={{ uri: avatarUrl }} style={styles.avatarImage} contentFit="cover" />
          </View>
          <View style={styles.greetingTextCol}>
            <Text style={styles.greetingName}>Hey, {displayName}! 👋</Text>
            <Text style={styles.greetingVibeId}>{vibeId}</Text>
          </View>
        </View>

        {/* Hero Banner Card */}
        <View style={styles.heroBanner}>
          <View style={styles.heroTextCol}>
            <Text style={styles.heroTitle}>Your Campus Circles Await!</Text>
            <Text style={styles.heroSubtitle}>Small groups • Same vibes • Real people</Text>
          </View>
          <View style={styles.heroIllustration}>
            <Text style={{ fontSize: 52 }}>🎧</Text>
          </View>
        </View>

        {/* Quick Action 4-Grid */}
        <View style={styles.actionGrid}>
          {/* 1: Discover Gangs */}
          <TouchableOpacity
            style={[styles.actionCard, styles.actionCardPrimary]}
            onPress={() => router.push('/(tabs)/discover')}
            activeOpacity={0.8}
          >
            <View style={styles.actionIconBox}>
              <Ionicons name="search" size={22} color={COLORS.textPrimary} />
            </View>
            <Text style={styles.actionCardText}>Discover{'\n'}Gangs</Text>
          </TouchableOpacity>

          {/* 2: Create Gang */}
          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => router.push('/gang/create')}
            activeOpacity={0.8}
          >
            <View style={styles.actionIconBox}>
              <Ionicons name="people" size={22} color={COLORS.textPrimary} />
            </View>
            <Text style={styles.actionCardText}>Create{'\n'}Gang</Text>
          </TouchableOpacity>

          {/* 3: Quick Join */}
          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => {
              if (tailoredGangs.length > 0) {
                router.push({
                  pathname: '/gang/[id]',
                  params: { id: tailoredGangs[0].id },
                });
              }
            }}
            activeOpacity={0.8}
          >
            <View style={styles.actionIconBox}>
              <Ionicons name="flash" size={22} color={COLORS.secondary} />
            </View>
            <Text style={styles.actionCardText}>Quick{'\n'}Join</Text>
          </TouchableOpacity>

          {/* 4: Saved Gangs */}
          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => router.push('/(tabs)/my-gangs')}
            activeOpacity={0.8}
          >
            <View style={styles.actionIconBox}>
              <Ionicons name="bookmark-outline" size={22} color={COLORS.textPrimary} />
            </View>
            <Text style={styles.actionCardText}>Saved{'\n'}Gangs</Text>
          </TouchableOpacity>
        </View>

        {/* Section: Gangs Tailored For You */}
        <View style={styles.sectionHeaderBadge}>
          <Text style={styles.sectionHeaderIcon}>🎯</Text>
          <Text style={styles.sectionHeaderText}>Gangs Tailored For You</Text>
        </View>
        <Text style={styles.sectionSubtext}>
          Picked based on your interests: Gaming, Movies, Travel
        </Text>

        {/* Tailored Gangs Horizontal Carousel */}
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
            <TouchableOpacity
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
              activeOpacity={0.85}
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
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Carousel Pagination Dots */}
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

        {/* Section: Interesting Gangs */}
        <View style={styles.interestingHeaderRow}>
          <View style={styles.sectionHeaderBadge}>
            <Text style={styles.sectionHeaderIcon}>💡</Text>
            <Text style={styles.sectionHeaderText}>Interesting Gangs</Text>
          </View>
          <TouchableOpacity onPress={() => router.push('/(tabs)/discover')}>
            <Text style={styles.seeAllText}>See All →</Text>
          </TouchableOpacity>
        </View>

        {/* Category Filter Pills */}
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
              <TouchableOpacity
                key={cat.id}
                style={[
                  styles.categoryPill,
                  isSelected && styles.categoryPillActive,
                ]}
                onPress={() => setSelectedInterest(cat.label)}
                activeOpacity={0.7}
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
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Feed of Interesting Gangs */}
        <View style={styles.gangsList}>
          {filteredGangs.slice(0, 3).map((item) => (
            <TouchableOpacity
              key={item.id}
              style={styles.feedCard}
              onPress={() =>
                router.push({
                  pathname: '/gang/[id]',
                  params: { id: item.id },
                })
              }
              activeOpacity={0.8}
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
            </TouchableOpacity>
          ))}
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
    borderWidth: 1.5,
    borderColor: COLORS.background,
  },
  greetingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: SPACING.sm,
  },
  avatarWrapper: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    backgroundColor: COLORS.primary,
    overflow: 'hidden',
    marginRight: SPACING.md,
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
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.textSecondary,
    letterSpacing: 1,
  },
  heroBanner: {
    backgroundColor: COLORS.surface,
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.lg,
    padding: SPACING.lg,
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: SPACING.sm,
    ...SHADOWS.retro,
  },
  heroTextCol: {
    flex: 1,
  },
  heroTitle: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: TYPOGRAPHY.size.lg,
    fontWeight: '900',
    color: COLORS.textPrimary,
    lineHeight: 22,
    marginBottom: 4,
  },
  heroSubtitle: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: TYPOGRAPHY.size.xs,
    color: COLORS.textSecondary,
  },
  heroIllustration: {
    marginLeft: SPACING.sm,
  },
  actionGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: SPACING.md,
  },
  actionCard: {
    width: '23%',
    backgroundColor: COLORS.surface,
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.md,
    paddingVertical: SPACING.sm,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.small,
  },
  actionCardPrimary: {
    backgroundColor: COLORS.primary, // Yellow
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
    backgroundColor: '#FFE8A3',
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    borderRadius: 14,
    paddingVertical: 3,
    paddingHorizontal: SPACING.sm,
    alignSelf: 'flex-start',
    marginTop: SPACING.sm,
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
  sectionSubtext: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 4,
    marginBottom: SPACING.sm,
  },
  horizontalScroll: {
    marginVertical: SPACING.xs,
  },
  tailoredCard: {
    width: SCREEN_WIDTH * 0.58,
    backgroundColor: COLORS.surface,
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.lg,
    padding: SPACING.md,
    marginRight: SPACING.md,
    position: 'relative',
    ...SHADOWS.retro,
  },
  cardTintPurple: {
    backgroundColor: '#F3E8FF',
  },
  cardTintOrange: {
    backgroundColor: '#FFEDD5',
  },
  cardTintGreen: {
    backgroundColor: '#DCFCE7',
  },
  matchPillBadge: {
    position: 'absolute',
    top: SPACING.sm,
    right: SPACING.sm,
    backgroundColor: COLORS.surface,
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    borderRadius: 8,
    paddingVertical: 2,
    paddingHorizontal: 6,
  },
  matchPillText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  cardCenterArt: {
    height: 74,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SPACING.sm,
  },
  cardBottomInfo: {
    marginTop: SPACING.xs,
  },
  tailoredTitle: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: TYPOGRAPHY.size.md,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  tailoredMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  tailoredSpots: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 11,
    color: COLORS.textSecondary,
  },
  tagPill: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: BORDERS.color,
    borderRadius: 6,
    paddingVertical: 1,
    paddingHorizontal: 6,
  },
  tagPillText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  dotsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    marginVertical: SPACING.sm,
  },
  miniDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: BORDERS.color,
  },
  miniDotActive: {
    backgroundColor: COLORS.primary,
  },
  miniDotInactive: {
    backgroundColor: 'transparent',
  },
  interestingHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: SPACING.sm,
  },
  seeAllText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: TYPOGRAPHY.size.xs + 1,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  categoryScroll: {
    marginVertical: SPACING.xs,
  },
  categoryPill: {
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
  categoryPillActive: {
    backgroundColor: COLORS.primary,
  },
  catEmoji: {
    marginRight: 4,
    fontSize: 13,
  },
  catText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: TYPOGRAPHY.size.xs,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  catTextActive: {
    color: COLORS.textPrimary,
  },
  gangsList: {
    marginTop: SPACING.xs,
  },
  feedCard: {
    backgroundColor: COLORS.surface,
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.md,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    ...SHADOWS.small,
  },
  feedCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  feedCardTitle: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: TYPOGRAPHY.size.md,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  feedMatchBadge: {
    backgroundColor: '#FEF3C7',
    borderWidth: 1,
    borderColor: BORDERS.color,
    borderRadius: 6,
    paddingVertical: 2,
    paddingHorizontal: 6,
  },
  feedMatchText: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  feedCardDesc: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: TYPOGRAPHY.size.xs + 1,
    color: COLORS.textSecondary,
    marginBottom: SPACING.sm,
    lineHeight: 16,
  },
  feedCardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  feedCardSpots: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 11,
    color: COLORS.textSecondary,
  },
  feedActionPill: {
    backgroundColor: COLORS.primary,
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    borderRadius: 6,
    paddingVertical: 3,
    paddingHorizontal: 8,
  },
  feedActionText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.textPrimary,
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
