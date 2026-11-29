import React, { useState } from 'react';
import {
  Animated,
  PanResponder,
  StyleSheet,
  ViewStyle,
  StyleProp,
  GestureResponderEvent,
  PanResponderGestureState,
} from 'react-native';
import { SPRING_CONFIGS } from '../../lib/motion';
import { hapticFeedback } from '../../lib/haptics';
import { playSound } from '../../lib/sounds';

interface ThreeDCardProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  maxTilt?: number; // max tilt in degrees, default 8
  pressScale?: number; // scale when touched, default 0.98
  enableSound?: boolean;
  enableHaptics?: boolean;
  onPress?: () => void;
}

export const ThreeDCard: React.FC<ThreeDCardProps> = ({
  children,
  style,
  maxTilt = 8,
  pressScale = 0.98,
  enableSound = true,
  enableHaptics = true,
  onPress,
}) => {
  const [rotateX] = useState(() => new Animated.Value(0));
  const [rotateY] = useState(() => new Animated.Value(0));
  const [scale] = useState(() => new Animated.Value(1));

  const [cardLayout, setCardLayout] = useState({ width: 0, height: 0 });

  const panResponder = React.useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: (_, gesture) =>
          Math.abs(gesture.dx) > 3 || Math.abs(gesture.dy) > 3,

        onPanResponderGrant: (evt: GestureResponderEvent) => {
          if (enableHaptics) {
            hapticFeedback.light();
          }
          if (enableSound) {
            playSound('tap');
          }

          Animated.spring(scale, {
            toValue: pressScale,
            ...SPRING_CONFIGS.snappy,
          }).start();

          if (cardLayout.width > 0 && cardLayout.height > 0) {
            const touchX = evt.nativeEvent.locationX;
            const touchY = evt.nativeEvent.locationY;
            const normX = (touchX / cardLayout.width - 0.5) * 2;
            const normY = (touchY / cardLayout.height - 0.5) * 2;

            rotateX.setValue(-normY * maxTilt);
            rotateY.setValue(normX * maxTilt);
          }
        },

        onPanResponderMove: (_: GestureResponderEvent, gesture: PanResponderGestureState) => {
          if (cardLayout.width > 0 && cardLayout.height > 0) {
            const deltaX = Math.max(-1, Math.min(1, gesture.dx / (cardLayout.width / 2)));
            const deltaY = Math.max(-1, Math.min(1, gesture.dy / (cardLayout.height / 2)));

            rotateX.setValue(-deltaY * maxTilt);
            rotateY.setValue(deltaX * maxTilt);
          }
        },

        onPanResponderRelease: (_, gesture) => {
          Animated.parallel([
            Animated.spring(rotateX, {
              toValue: 0,
              ...SPRING_CONFIGS.bouncy,
            }),
            Animated.spring(rotateY, {
              toValue: 0,
              ...SPRING_CONFIGS.bouncy,
            }),
            Animated.spring(scale, {
              toValue: 1,
              ...SPRING_CONFIGS.bouncy,
            }),
          ]).start();

          if (Math.abs(gesture.dx) < 10 && Math.abs(gesture.dy) < 10 && onPress) {
            onPress();
          }
        },

        onPanResponderTerminate: () => {
          Animated.parallel([
            Animated.spring(rotateX, { toValue: 0, ...SPRING_CONFIGS.snappy }),
            Animated.spring(rotateY, { toValue: 0, ...SPRING_CONFIGS.snappy }),
            Animated.spring(scale, { toValue: 1, ...SPRING_CONFIGS.snappy }),
          ]).start();
        },
      }),
    [cardLayout, maxTilt, pressScale, enableSound, enableHaptics, onPress, rotateX, rotateY, scale]
  );

  const rotateXInterpolated = rotateX.interpolate({
    inputRange: [-maxTilt, maxTilt],
    outputRange: [`${-maxTilt}deg`, `${maxTilt}deg`],
  });

  const rotateYInterpolated = rotateY.interpolate({
    inputRange: [-maxTilt, maxTilt],
    outputRange: [`${-maxTilt}deg`, `${maxTilt}deg`],
  });

  return (
    <Animated.View
      onLayout={(e) => setCardLayout({ width: e.nativeEvent.layout.width, height: e.nativeEvent.layout.height })}
      {...panResponder.panHandlers}
      style={[
        styles.cardContainer,
        {
          transform: [
            { perspective: 1000 },
            { scale },
            { rotateX: rotateXInterpolated },
            { rotateY: rotateYInterpolated },
          ],
        },
        style,
      ]}
    >
      {children}
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    backgroundColor: '#FFF8F0',
    borderWidth: 2,
    borderColor: '#1E1E1E',
    borderRadius: 14,
    shadowColor: '#1E1E1E',
    shadowOffset: { width: 4, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 5,
  },
});
