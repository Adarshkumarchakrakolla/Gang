import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Animated, StyleProp, ViewStyle } from 'react-native';
import { COLORS, BORDERS } from '../../constants/theme';
import { MOTION, getIsReducedMotion } from '../../lib/motion';

export interface AnimatedProgressBarProps {
  /**
   * Value between 0 and 1, or 0 and 100
   */
  progress: number;
  height?: number;
  trackColor?: string;
  fillColor?: string;
  style?: StyleProp<ViewStyle>;
  animated?: boolean;
}

export const AnimatedProgressBar: React.FC<AnimatedProgressBarProps> = ({
  progress,
  height = 14,
  trackColor = COLORS.surface,
  fillColor = COLORS.primary,
  style,
  animated = true,
}) => {
  // Normalize progress to 0..100
  const normalized = progress > 1 ? Math.min(100, Math.max(0, progress)) : Math.min(100, Math.max(0, progress * 100));
  const [animatedWidth] = useState(() => new Animated.Value(normalized));

  useEffect(() => {
    if (!animated || getIsReducedMotion()) {
      animatedWidth.setValue(normalized);
      return;
    }

    Animated.spring(animatedWidth, {
      toValue: normalized,
      ...MOTION.spring.tactile,
    }).start();
  }, [normalized, animated, animatedWidth]);

  const widthInterpolation = animatedWidth.interpolate({
    inputRange: [0, 100],
    outputRange: ['0%', '100%'],
  });

  return (
    <View
      style={[
        styles.track,
        {
          height,
          backgroundColor: trackColor,
          borderRadius: height / 2,
        },
        style,
      ]}
    >
      <Animated.View
        style={[
          styles.fill,
          {
            backgroundColor: fillColor,
            width: widthInterpolation,
            borderRadius: Math.max(2, (height - 4) / 2),
          },
        ]}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  track: {
    width: '100%',
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    overflow: 'hidden',
    padding: 2,
  },
  fill: {
    height: '100%',
  },
});
