import React, { useState, useEffect } from 'react';
import {
  Animated,
  Pressable,
  StyleProp,
  ViewStyle,
  StyleSheet,
  GestureResponderEvent,
} from 'react-native';
import { COLORS, BORDERS, SHADOWS, SPACING } from '../../constants/theme';
import { MOTION, getIsReducedMotion } from '../../lib/motion';
import { triggerHaptic } from '../../lib/haptics';

export interface AnimatedCardProps {
  children: React.ReactNode;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  selected?: boolean;
  selectedColor?: string;
  delay?: number;
  interactive?: boolean;
  hapticOnPress?: boolean;
  elevationLevel?: 'small' | 'retro' | 'none';
}

export const AnimatedCard: React.FC<AnimatedCardProps> = ({
  children,
  onPress,
  style,
  selected = false,
  selectedColor = COLORS.primary,
  delay = 0,
  interactive = true,
  hapticOnPress = true,
  elevationLevel = 'retro',
}) => {
  const [opacityAnim] = useState(() => new Animated.Value(0));
  const [translateYAnim] = useState(() => new Animated.Value(14));
  const [scaleAnim] = useState(() => new Animated.Value(1));
  const [selectBounceAnim] = useState(() => new Animated.Value(1));

  // Staggered entrance
  useEffect(() => {
    if (getIsReducedMotion()) {
      opacityAnim.setValue(1);
      translateYAnim.setValue(0);
      return;
    }

    const timer = setTimeout(() => {
      Animated.parallel([
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: MOTION.timing.entrance,
          useNativeDriver: true,
        }),
        Animated.spring(translateYAnim, {
          toValue: 0,
          ...MOTION.spring.gentle,
        }),
      ]).start();
    }, delay);

    return () => clearTimeout(timer);
  }, [delay, opacityAnim, translateYAnim]);

  // Selected state bounce
  useEffect(() => {
    if (selected && !getIsReducedMotion()) {
      triggerHaptic('selection');
      Animated.sequence([
        Animated.spring(selectBounceAnim, {
          toValue: 1.025,
          ...MOTION.spring.snappy,
        }),
        Animated.spring(selectBounceAnim, {
          toValue: 1,
          ...MOTION.spring.tactile,
        }),
      ]).start();
    }
  }, [selected, selectBounceAnim]);

  const handlePressIn = (_e: GestureResponderEvent) => {
    if (!interactive || !onPress) return;
    if (hapticOnPress) {
      triggerHaptic('light');
    }
    if (!getIsReducedMotion()) {
      Animated.spring(scaleAnim, {
        toValue: MOTION.scale.subtlePressed,
        ...MOTION.spring.snappy,
      }).start();
    }
  };

  const handlePressOut = () => {
    if (!interactive || !onPress) return;
    if (!getIsReducedMotion()) {
      Animated.spring(scaleAnim, {
        toValue: 1,
        ...MOTION.spring.tactile,
      }).start();
    }
  };

  const getShadowStyle = () => {
    switch (elevationLevel) {
      case 'small':
        return SHADOWS.retroSmall;
      case 'retro':
        return SHADOWS.retro;
      case 'none':
        return undefined;
      default:
        return SHADOWS.retro;
    }
  };

  const content = (
    <Animated.View
      style={[
        styles.card,
        getShadowStyle(),
        selected && {
          borderColor: selectedColor,
          borderWidth: BORDERS.width + 0.5,
          backgroundColor: '#FFFDF0',
        },
        {
          opacity: opacityAnim,
          transform: [
            { translateY: translateYAnim },
            { scale: Animated.multiply(scaleAnim, selectBounceAnim) },
          ],
        },
        style,
      ]}
    >
      {children}
    </Animated.View>
  );

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={{ width: '100%' }}
      >
        {content}
      </Pressable>
    );
  }

  return content;
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.lg,
    padding: SPACING.md,
  },
});
