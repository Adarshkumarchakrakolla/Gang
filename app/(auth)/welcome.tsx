import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  FlatList,
  Animated,
  NativeSyntheticEvent,
  NativeScrollEvent,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, BORDERS, SHADOWS, TYPOGRAPHY, SPACING } from '../../constants/theme';
import { RetroLogo } from '../../components/RetroLogo';
import { RetroButton } from '../../components/RetroButton';
import { AnimatedPressable } from '../../components/animated/AnimatedPressable';
import { triggerHaptic } from '../../lib/haptics';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface CarouselItem {
  id: string;
  title: string;
  description: string;
  renderIllustration: () => React.ReactNode;
}

export default function WelcomeScreen() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);

  // Animated progress bar for Screen 1 Splash
  const [loadingProgress] = useState(() => new Animated.Value(0));
  const flatListRef = useRef<FlatList>(null);

  useEffect(() => {
    // Animate splash progress bar
    Animated.timing(loadingProgress, {
      toValue: 1,
      duration: 1600,
      useNativeDriver: false,
    }).start(() => {
      setIsLoading(false);
    });
  }, [loadingProgress]);

  const carouselData: CarouselItem[] = [
    {
      id: '1',
      title: 'EXPAND\nYOUR CIRCLE',
      description:
        'Discover friend groups, share your vibes and make new connections on campus.',
      renderIllustration: () => (
        <View style={styles.friendsIllustration}>
          {/* 4 Friends grouped together */}
          <View style={styles.friendCluster}>
            <View style={[styles.avatarCircle, { backgroundColor: '#3498DB', left: 20 }]}>
              <Text style={styles.avatarEmoji}>🧑‍🎓</Text>
            </View>
            <View style={[styles.avatarCircle, { backgroundColor: '#F1C40F', left: 70 }]}>
              <Text style={styles.avatarEmoji}>🎧</Text>
            </View>
            <View style={[styles.avatarCircle, { backgroundColor: '#9B59B6', left: 120 }]}>
              <Text style={styles.avatarEmoji}>🧢</Text>
            </View>
            <View style={[styles.avatarCircle, { backgroundColor: '#E67E22', left: 170 }]}>
              <Text style={styles.avatarEmoji}>✌️</Text>
            </View>
          </View>
          {/* Confetti / Sparkle accents */}
          <Text style={[styles.sparkle, { top: 0, left: 15 }]}>✦</Text>
          <Text style={[styles.sparkle, { top: 10, right: 20 }]}>✦</Text>
        </View>
      ),
    },
    {
      id: '2',
      title: 'GANG CHECK\nFIRST',
      description:
        'Chat anonymously and get to know the group through text and voice before joining.',
      renderIllustration: () => (
        <View style={styles.chatIllustration}>
          {/* Blue Speech Bubble */}
          <View style={[styles.speechBubble, styles.blueBubble]}>
            <View style={styles.bubbleDotsRow}>
              <View style={styles.whiteDot} />
              <View style={styles.whiteDot} />
              <View style={styles.whiteDot} />
            </View>
          </View>
          {/* Yellow Speech Bubble */}
          <View style={[styles.speechBubble, styles.yellowBubble]}>
            <View style={styles.bubbleDotsRow}>
              <View style={styles.whiteDot} />
              <View style={styles.whiteDot} />
              <View style={styles.whiteDot} />
            </View>
          </View>
          {/* Sparkles */}
          <Text style={[styles.sparkle, { top: 10, left: 25 }]}>✦</Text>
          <Text style={[styles.sparkle, { bottom: 10, right: 30 }]}>✦</Text>
        </View>
      ),
    },
    {
      id: '3',
      title: 'MUTUAL\nAPPROVAL',
      description: 'Join only when both you and the group are comfortable.',
      renderIllustration: () => (
        <View style={styles.handshakeIllustration}>
          {/* Left Check Bubble */}
          <View style={[styles.checkBubble, { top: 15, left: 20 }]}>
            <Ionicons name="checkmark-sharp" size={20} color="#27AE60" />
          </View>

          {/* Handshake center icon */}
          <View style={styles.handshakeCenter}>
            <Text style={{ fontSize: 56 }}>🤝</Text>
          </View>

          {/* Right Check Bubble */}
          <View style={[styles.checkBubble, { bottom: 15, right: 20 }]}>
            <Ionicons name="checkmark-sharp" size={20} color="#27AE60" />
          </View>

          {/* Sparkles */}
          <Text style={[styles.sparkle, { top: 0, right: 70 }]}>✦</Text>
        </View>
      ),
    },
  ];

  const handleNext = () => {
    if (activeIndex < carouselData.length - 1) {
      flatListRef.current?.scrollToIndex({
        index: activeIndex + 1,
        animated: true,
      });
      setActiveIndex(activeIndex + 1);
    } else {
      router.push('/(auth)/verify-email');
    }
  };

  const handleSkip = () => {
    router.push('/(auth)/verify-email');
  };

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const scrollOffset = event.nativeEvent.contentOffset.x;
    const index = Math.round(scrollOffset / SCREEN_WIDTH);
    if (index !== activeIndex && index >= 0 && index < carouselData.length) {
      triggerHaptic('selection');
      setActiveIndex(index);
    }
  };

  // Render Screen 1: Splash / Loading Screen
  if (isLoading) {
    const progressWidth = loadingProgress.interpolate({
      inputRange: [0, 1],
      outputRange: ['0%', '100%'],
    });

    return (
      <SafeAreaView style={styles.splashContainer}>
        <View style={styles.splashTop}>
          <RetroLogo size="large" showSubtitle={true} />
        </View>

        {/* Sunset Beach Scene */}
        <View style={styles.beachScene}>
          {/* Sun */}
          <View style={styles.bigSun}>
            <View style={[styles.sunBand, { backgroundColor: '#FF4500' }]} />
            <View style={[styles.sunBand, { backgroundColor: '#FF6F00' }]} />
            <View style={[styles.sunBand, { backgroundColor: '#FFA000' }]} />
            <View style={[styles.sunBand, { backgroundColor: '#FFD54F' }]} />
          </View>

          {/* Sea */}
          <View style={styles.sea}>
            <View style={styles.waveStripe} />
          </View>

          {/* Sand & 4 Friends sitting */}
          <View style={styles.sandShore}>
            <View style={styles.friendsSitting}>
              <View style={[styles.sittingPerson, { backgroundColor: '#2980B9' }]} />
              <View style={[styles.sittingPerson, { backgroundColor: '#F39C12' }]} />
              <View style={[styles.sittingPerson, { backgroundColor: '#34495E' }]} />
              <View style={[styles.sittingPerson, { backgroundColor: '#D35400' }]} />
            </View>
          </View>
        </View>

        {/* Loading Progress Bar */}
        <View style={styles.loadingSection}>
          <Text style={styles.loadingText}>LOADING...</Text>
          <View style={styles.progressBarWrapper}>
            <Animated.View style={[styles.progressBarFill, { width: progressWidth }]} />
          </View>
        </View>
      </SafeAreaView>
    );
  }

  // Render Screens 2, 3, 4: Onboarding Carousel
  return (
    <SafeAreaView style={styles.container}>
      {/* Header with SKIP button */}
      <View style={styles.header}>
        <AnimatedPressable onPress={handleSkip} style={styles.skipButton} hapticFeedback="light">
          <Text style={styles.skipText}>SKIP</Text>
        </AnimatedPressable>
      </View>

      {/* Retro Logo */}
      <View style={styles.logoWrapper}>
        <RetroLogo size="medium" showSubtitle={true} />
      </View>

      {/* Carousel FlatList */}
      <FlatList
        ref={flatListRef}
        data={carouselData}
        keyExtractor={(item) => item.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={handleScroll}
        renderItem={({ item }) => (
          <View style={styles.slide}>
            {/* Visual Illustration */}
            <View style={styles.illustrationWrapper}>
              {item.renderIllustration()}
            </View>

            {/* Title */}
            <Text style={styles.slideTitle}>{item.title}</Text>

            {/* Description */}
            <Text style={styles.slideDescription}>{item.description}</Text>
          </View>
        )}
      />

      {/* Footer: Pagination Dots & Action Button */}
      <View style={styles.footer}>
        {/* Pagination 3-dot indicator */}
        <View style={styles.pagination}>
          {carouselData.map((_, i) => (
            <View
              key={i}
              style={[
                styles.dot,
                i === activeIndex ? styles.dotActive : styles.dotInactive,
              ]}
            />
          ))}
        </View>

        {/* Main CTA */}
        <RetroButton
          title={activeIndex === carouselData.length - 1 ? 'GET STARTED →' : 'NEXT →'}
          onPress={handleNext}
          style={styles.ctaButton}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  splashContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: SPACING.xl,
  },
  splashTop: {
    marginTop: SPACING.lg,
  },
  beachScene: {
    width: '100%',
    height: 240,
    alignItems: 'center',
    justifyContent: 'flex-end',
    position: 'relative',
    overflow: 'hidden',
  },
  bigSun: {
    width: 140,
    height: 70,
    borderTopLeftRadius: 70,
    borderTopRightRadius: 70,
    borderWidth: 2,
    borderColor: '#121212',
    overflow: 'hidden',
    marginBottom: -4,
  },
  sunBand: {
    width: '100%',
    height: 18,
  },
  sea: {
    width: '100%',
    height: 50,
    backgroundColor: '#3498DB',
    borderTopWidth: 2,
    borderColor: '#121212',
    justifyContent: 'center',
  },
  waveStripe: {
    width: '100%',
    height: 4,
    backgroundColor: '#AED6F1',
  },
  sandShore: {
    width: '100%',
    height: 60,
    backgroundColor: '#FAD7A0',
    borderTopWidth: 2,
    borderColor: '#121212',
    alignItems: 'center',
    justifyContent: 'center',
  },
  friendsSitting: {
    flexDirection: 'row',
    gap: 16,
  },
  sittingPerson: {
    width: 26,
    height: 36,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#121212',
  },
  loadingSection: {
    width: '80%',
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  loadingText: {
    fontFamily: TYPOGRAPHY.fontFamily.pixel,
    fontSize: TYPOGRAPHY.size.md,
    fontWeight: '900',
    color: COLORS.textPrimary,
    letterSpacing: 2,
    marginBottom: SPACING.sm,
  },
  progressBarWrapper: {
    width: '100%',
    height: 22,
    backgroundColor: COLORS.surface,
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: 11,
    overflow: 'hidden',
    padding: 2,
    ...SHADOWS.small,
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: 8,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.sm,
  },
  skipButton: {
    paddingVertical: SPACING.xs,
    paddingHorizontal: SPACING.sm,
  },
  skipText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: TYPOGRAPHY.size.sm,
    fontWeight: '800',
    color: COLORS.textPrimary,
    letterSpacing: 1,
  },
  logoWrapper: {
    alignItems: 'center',
    marginTop: -SPACING.sm,
  },
  slide: {
    width: SCREEN_WIDTH,
    alignItems: 'center',
    paddingHorizontal: SPACING.xxl,
    justifyContent: 'center',
  },
  illustrationWrapper: {
    height: 180,
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: SPACING.md,
  },
  friendsIllustration: {
    width: 260,
    height: 140,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  friendCluster: {
    flexDirection: 'row',
    position: 'relative',
    width: 250,
    height: 100,
  },
  avatarCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.small,
  },
  avatarEmoji: {
    fontSize: 30,
  },
  chatIllustration: {
    width: 220,
    height: 140,
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  speechBubble: {
    width: 120,
    height: 64,
    borderRadius: 14,
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'absolute',
    ...SHADOWS.small,
  },
  blueBubble: {
    backgroundColor: '#5DADE2',
    top: 10,
    left: 20,
  },
  yellowBubble: {
    backgroundColor: COLORS.primary,
    bottom: 10,
    right: 20,
  },
  bubbleDotsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  whiteDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#121212',
  },
  handshakeIllustration: {
    width: 240,
    height: 140,
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  handshakeCenter: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: COLORS.surface,
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.small,
  },
  checkBubble: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#D5F5E3',
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'absolute',
    ...SHADOWS.small,
  },
  sparkle: {
    position: 'absolute',
    fontSize: 22,
    color: '#FFB800',
    fontWeight: '900',
  },
  slideTitle: {
    fontFamily: TYPOGRAPHY.fontFamily.pixel,
    fontSize: TYPOGRAPHY.size.xxl,
    fontWeight: '900',
    color: COLORS.textPrimary,
    textAlign: 'center',
    letterSpacing: 1.5,
    marginBottom: SPACING.md,
    lineHeight: 34,
  },
  slideDescription: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: TYPOGRAPHY.size.md,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: SPACING.sm,
  },
  footer: {
    paddingHorizontal: SPACING.xl,
    paddingBottom: SPACING.xl,
    alignItems: 'center',
  },
  pagination: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: SPACING.lg,
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
  },
  dotActive: {
    backgroundColor: COLORS.primary, // #FFCC00
  },
  dotInactive: {
    backgroundColor: '#121212',
  },
  ctaButton: {
    width: '100%',
  },
});
