import React, { useState, useEffect } from 'react';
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
import { Ionicons } from '@expo/vector-icons';
import { COLORS, BORDERS, SHADOWS, TYPOGRAPHY, SPACING } from '../../constants/theme';
import { MOTION, getIsReducedMotion } from '../../lib/motion';
import { triggerHaptic } from '../../lib/haptics';
import { playSound } from '../../lib/sounds';

export interface AnimatedButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'surface' | 'danger' | 'success';
  disabled?: boolean;
  loading?: boolean;
  success?: boolean;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  icon?: React.ReactNode;
  hapticOnPress?: boolean;
}

export const AnimatedButton: React.FC<AnimatedButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  success = false,
  style,
  textStyle,
  icon,
  hapticOnPress = true,
}) => {
  const [scaleAnim] = useState(() => new Animated.Value(1));
  const [translateAnim] = useState(() => new Animated.Value(0));
  const [successScaleAnim] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (success) {
      triggerHaptic('success');
      playSound('success');
      Animated.spring(successScaleAnim, {
        toValue: 1,
        ...MOTION.spring.bouncy,
      }).start();
    } else {
      successScaleAnim.setValue(0);
    }
  }, [success, successScaleAnim]);

  const handlePressIn = () => {
    if (disabled || loading || success) return;
    if (hapticOnPress) {
      triggerHaptic('light');
    }
    playSound('tap');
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
    if (disabled || loading || success) return;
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
    if (success) return COLORS.green;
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
      case 'success':
        return COLORS.green;
      default:
        return COLORS.primary;
    }
  };

  return (
    <Pressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={disabled || loading || success}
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
        ) : success ? (
          <Animated.View
            style={[
              styles.successRow,
              { transform: [{ scale: successScaleAnim }] },
            ]}
          >
            <Ionicons name="checkmark-circle" size={20} color="#FFFFFF" style={{ marginRight: 6 }} />
            <Text style={[styles.text, { color: '#FFFFFF' }, textStyle]}>SUCCESS!</Text>
          </Animated.View>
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
  successRow: {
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
