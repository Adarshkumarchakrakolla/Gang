import React, { useState } from 'react';
import {
  Text,
  StyleSheet,
  ActivityIndicator,
  Pressable,
  ViewStyle,
  TextStyle,
  StyleProp,
  Animated,
  View,
} from 'react-native';
import { COLORS, BORDERS, SHADOWS, TYPOGRAPHY, SPACING } from '../constants/theme';
import { MOTION, getIsReducedMotion } from '../lib/motion';
import { triggerHaptic } from '../lib/haptics';

export interface RetroButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'surface' | 'danger';
  disabled?: boolean;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  icon?: React.ReactNode;
}

export const RetroButton: React.FC<RetroButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  style,
  textStyle,
  icon,
}) => {
  const [scaleAnim] = useState(() => new Animated.Value(1));
  const [translateAnim] = useState(() => new Animated.Value(0));

  const handlePressIn = () => {
    if (disabled || loading) return;
    triggerHaptic('light');

    if (!getIsReducedMotion()) {
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: MOTION.scale.pressed,
          ...MOTION.spring.snappy,
        }),
        Animated.timing(translateAnim, {
          toValue: 2,
          duration: MOTION.timing.fast,
          useNativeDriver: true,
        }),
      ]).start();
    }
  };

  const handlePressOut = () => {
    if (disabled || loading) return;

    if (!getIsReducedMotion()) {
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          ...MOTION.spring.tactile,
        }),
        Animated.timing(translateAnim, {
          toValue: 0,
          duration: MOTION.timing.standard,
          useNativeDriver: true,
        }),
      ]).start();
    }
  };

  const getBackgroundColor = () => {
    if (disabled) return COLORS.surfaceSecondary;
    switch (variant) {
      case 'primary':
        return COLORS.primary; // #FBBF24
      case 'secondary':
        return COLORS.secondary; // #F97316
      case 'surface':
        return COLORS.surface; // #FFFFFF
      case 'danger':
        return COLORS.error;
      default:
        return COLORS.primary;
    }
  };

  return (
    <Pressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={disabled || loading}
    >
      <Animated.View
        style={[
          styles.button,
          {
            backgroundColor: getBackgroundColor(),
            transform: [
              { scale: scaleAnim },
              { translateX: translateAnim },
              { translateY: translateAnim },
            ],
          },
          disabled && styles.disabled,
          style,
        ]}
      >
        {loading ? (
          <ActivityIndicator color={COLORS.textPrimary} size="small" />
        ) : (
          <View style={styles.contentRow}>
            {icon}
            <Text
              style={[
                styles.text,
                icon ? { marginLeft: SPACING.sm } : undefined,
                textStyle,
              ]}
            >
              {title}
            </Text>
          </View>
        )}
      </Animated.View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  button: {
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.md,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.retro,
  },
  contentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabled: {
    opacity: 0.6,
    shadowOffset: { width: 0, height: 0 },
    elevation: 0,
  },
  text: {
    fontFamily: TYPOGRAPHY.fontFamily.pixel,
    fontSize: TYPOGRAPHY.size.sm + 1,
    fontWeight: '900',
    color: COLORS.textPrimary,
    letterSpacing: 1,
    textAlign: 'center',
  },
});
