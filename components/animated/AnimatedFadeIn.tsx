import React, { useState, useEffect } from 'react';
import { Animated, StyleProp, ViewStyle } from 'react-native';
import { MOTION, getIsReducedMotion } from '../../lib/motion';

export interface AnimatedFadeInProps {
  children: React.ReactNode;
  delay?: number;
  duration?: number;
  slideDistance?: number;
  direction?: 'up' | 'down' | 'none';
  style?: StyleProp<ViewStyle>;
}

export const AnimatedFadeIn: React.FC<AnimatedFadeInProps> = ({
  children,
  delay = 0,
  duration = MOTION.timing.entrance,
  slideDistance = 12,
  direction = 'up',
  style,
}) => {
  const [opacityAnim] = useState(() => new Animated.Value(0));
  const [translateAnim] = useState(
    () => new Animated.Value(direction === 'up' ? slideDistance : direction === 'down' ? -slideDistance : 0)
  );

  useEffect(() => {
    if (getIsReducedMotion()) {
      opacityAnim.setValue(1);
      translateAnim.setValue(0);
      return;
    }

    const timer = setTimeout(() => {
      Animated.parallel([
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration,
          useNativeDriver: true,
        }),
        Animated.spring(translateAnim, {
          toValue: 0,
          ...MOTION.spring.gentle,
        }),
      ]).start();
    }, delay);

    return () => clearTimeout(timer);
  }, [delay, duration, opacityAnim, translateAnim]);

  return (
    <Animated.View
      style={[
        style,
        {
          opacity: opacityAnim,
          transform: [{ translateY: translateAnim }],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
};
