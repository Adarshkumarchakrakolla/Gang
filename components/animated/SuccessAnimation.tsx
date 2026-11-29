import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, BORDERS, SHADOWS, TYPOGRAPHY, SPACING } from '../../constants/theme';
import { MOTION, getIsReducedMotion } from '../../lib/motion';
import { triggerHaptic } from '../../lib/haptics';

export interface SuccessAnimationProps {
  title?: string;
  subtitle?: string;
  iconName?: keyof typeof Ionicons.glyphMap;
}

export const SuccessAnimation: React.FC<SuccessAnimationProps> = ({
  title = 'SUCCESS!',
  subtitle = 'Action completed successfully',
  iconName = 'checkmark-sharp',
}) => {
  const [scaleAnim] = useState(() => new Animated.Value(0));
  const [sparkleAnim] = useState(() => new Animated.Value(0));

  useEffect(() => {
    triggerHaptic('success');

    if (getIsReducedMotion()) {
      scaleAnim.setValue(1);
      sparkleAnim.setValue(1);
      return;
    }

    Animated.sequence([
      Animated.spring(scaleAnim, {
        toValue: 1,
        ...MOTION.spring.bouncy,
      }),
      Animated.timing(sparkleAnim, {
        toValue: 1,
        duration: MOTION.timing.fast,
        useNativeDriver: true,
      }),
    ]).start();
  }, [scaleAnim, sparkleAnim]);

  return (
    <View style={styles.container}>
      {/* Sparkles */}
      <Animated.Text
        style={[
          styles.sparkle,
          { top: 0, left: 16, opacity: sparkleAnim, transform: [{ scale: sparkleAnim }] },
        ]}
      >
        ✦
      </Animated.Text>
      <Animated.Text
        style={[
          styles.sparkle,
          { top: 8, right: 16, opacity: sparkleAnim, transform: [{ scale: sparkleAnim }] },
        ]}
      >
        ✦
      </Animated.Text>

      {/* Main Success Badge */}
      <Animated.View
        style={[
          styles.badge,
          {
            transform: [{ scale: scaleAnim }],
          },
        ]}
      >
        <Ionicons name={iconName} size={36} color="#FFFFFF" />
      </Animated.View>

      {/* Title */}
      <Text style={styles.title}>{title}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.lg,
    position: 'relative',
  },
  sparkle: {
    position: 'absolute',
    fontSize: 22,
    color: '#FFB800',
    fontWeight: '900',
  },
  badge: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: COLORS.green,
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
    ...SHADOWS.retro,
  },
  title: {
    fontFamily: TYPOGRAPHY.fontFamily.pixel,
    fontSize: TYPOGRAPHY.size.xl,
    fontWeight: '900',
    color: COLORS.textPrimary,
    letterSpacing: 1.5,
    marginBottom: 4,
    textAlign: 'center',
  },
  subtitle: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: TYPOGRAPHY.size.sm,
    color: COLORS.textSecondary,
    textAlign: 'center',
    maxWidth: 280,
    lineHeight: 18,
  },
});
