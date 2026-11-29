import React, { useState } from 'react';
import {
  Animated,
  Pressable,
  PressableProps,
  StyleProp,
  ViewStyle,
  GestureResponderEvent,
} from 'react-native';
import { MOTION, getIsReducedMotion } from '../../lib/motion';
import { triggerHaptic, HapticType } from '../../lib/haptics';

export interface AnimatedPressableProps extends Omit<PressableProps, 'style'> {
  style?: StyleProp<ViewStyle>;
  hapticFeedback?: HapticType | false;
  pressScale?: number;
  translateOffset?: number;
  children: React.ReactNode | ((state: { pressed: boolean }) => React.ReactNode);
}

export const AnimatedPressable: React.FC<AnimatedPressableProps> = ({
  children,
  style,
  hapticFeedback = 'light',
  pressScale = MOTION.scale.pressed,
  translateOffset = 2,
  disabled,
  onPressIn,
  onPressOut,
  ...rest
}) => {
  const [scaleAnim] = useState(() => new Animated.Value(1));
  const [translateAnim] = useState(() => new Animated.Value(0));

  const handlePressIn = (e: GestureResponderEvent) => {
    if (!disabled) {
      if (hapticFeedback) {
        triggerHaptic(hapticFeedback);
      }
      if (!getIsReducedMotion()) {
        Animated.parallel([
          Animated.spring(scaleAnim, {
            toValue: pressScale,
            ...MOTION.spring.snappy,
          }),
          Animated.timing(translateAnim, {
            toValue: translateOffset,
            duration: MOTION.timing.fast,
            useNativeDriver: true,
          }),
        ]).start();
      }
    }
    onPressIn?.(e);
  };

  const handlePressOut = (e: GestureResponderEvent) => {
    if (!disabled && !getIsReducedMotion()) {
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
    onPressOut?.(e);
  };

  return (
    <Pressable
      disabled={disabled}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      {...rest}
    >
      {(state) => (
        <Animated.View
          style={[
            style,
            {
              transform: [
                { scale: scaleAnim },
                { translateX: translateAnim },
                { translateY: translateAnim },
              ],
            },
          ]}
        >
          {typeof children === 'function' ? children(state) : children}
        </Animated.View>
      )}
    </Pressable>
  );
};
