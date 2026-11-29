import React, { useState, useEffect } from 'react';
import {
  Animated,
  PanResponder,
  StyleSheet,
  Text,
  View,
  ViewStyle,
  StyleProp,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SPRING_CONFIGS } from '../../lib/motion';
import { hapticFeedback } from '../../lib/haptics';
import { playSound } from '../../lib/sounds';

interface ThreeDKeycardBadgeProps {
  email?: string;
  badgeId?: string;
  verified?: boolean;
  style?: StyleProp<ViewStyle>;
}

export const ThreeDKeycardBadge: React.FC<ThreeDKeycardBadgeProps> = ({
  email = 'student@rguktn.ac.in',
  badgeId = 'SEC-RGUKT-2026',
  verified = false,
  style,
}) => {
  const [rotateX] = useState(() => new Animated.Value(0));
  const [rotateY] = useState(() => new Animated.Value(0));
  const [floatY] = useState(() => new Animated.Value(0));

  // Idle hover animation
  useEffect(() => {
    const floatLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(floatY, {
          toValue: -4,
          duration: 1800,
          useNativeDriver: true,
        }),
        Animated.timing(floatY, {
          toValue: 4,
          duration: 1800,
          useNativeDriver: true,
        }),
      ])
    );
    floatLoop.start();
    return () => floatLoop.stop();
  }, [floatY]);

  const panResponder = React.useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onPanResponderGrant: () => {
          hapticFeedback.light();
          playSound('tap');
        },
        onPanResponderMove: (_, gesture) => {
          const maxTilt = 14;
          const tiltX = Math.max(-maxTilt, Math.min(maxTilt, -gesture.dy / 5));
          const tiltY = Math.max(-maxTilt, Math.min(maxTilt, gesture.dx / 5));
          rotateX.setValue(tiltX);
          rotateY.setValue(tiltY);
        },
        onPanResponderRelease: () => {
          Animated.parallel([
            Animated.spring(rotateX, { toValue: 0, ...SPRING_CONFIGS.bouncy }),
            Animated.spring(rotateY, { toValue: 0, ...SPRING_CONFIGS.bouncy }),
          ]).start();
        },
      }),
    [rotateX, rotateY]
  );

  const rotateXStr = rotateX.interpolate({
    inputRange: [-15, 15],
    outputRange: ['-15deg', '15deg'],
  });

  const rotateYStr = rotateY.interpolate({
    inputRange: [-15, 15],
    outputRange: ['-15deg', '15deg'],
  });

  return (
    <Animated.View
      {...panResponder.panHandlers}
      style={[
        styles.badgeContainer,
        {
          transform: [
            { perspective: 1000 },
            { translateY: floatY },
            { rotateX: rotateXStr },
            { rotateY: rotateYStr },
          ],
        },
        style,
      ]}
    >
      {/* Top Lanyard Slot */}
      <View style={styles.lanyardSlot} />

      {/* Header Row */}
      <View style={styles.badgeHeader}>
        <View style={styles.chipGraphic}>
          <View style={styles.chipLineHorizontal} />
          <View style={styles.chipLineVertical} />
        </View>
        <View style={styles.badgeTitleBox}>
          <Text style={styles.badgeOrg}>RGUKT NUZVID</Text>
          <Text style={styles.badgeType}>CAMPUS PASS</Text>
        </View>
        <Ionicons
          name={verified ? 'checkmark-circle' : 'shield-checkmark'}
          size={24}
          color={verified ? '#10B981' : '#FBBF24'}
        />
      </View>

      {/* Security Chip Details */}
      <View style={styles.badgeBody}>
        <Text style={styles.badgeEmail} numberOfLines={1}>
          {email}
        </Text>
        <View style={styles.statusRow}>
          <Text style={styles.badgeIdText}>{badgeId}</Text>
          <View
            style={[
              styles.statusPill,
              { backgroundColor: verified ? '#10B981' : '#FBBF24' },
            ]}
          >
            <Text style={styles.statusText}>
              {verified ? 'VERIFIED' : 'PENDING OTP'}
            </Text>
          </View>
        </View>
      </View>

      {/* Barcode Strip */}
      <View style={styles.barcodeStrip}>
        <View style={[styles.bar, { width: 4 }]} />
        <View style={[styles.bar, { width: 2 }]} />
        <View style={[styles.bar, { width: 6 }]} />
        <View style={[styles.bar, { width: 1 }]} />
        <View style={[styles.bar, { width: 3 }]} />
        <View style={[styles.bar, { width: 8 }]} />
        <View style={[styles.bar, { width: 2 }]} />
        <View style={[styles.bar, { width: 5 }]} />
        <View style={[styles.bar, { width: 2 }]} />
        <View style={[styles.bar, { width: 7 }]} />
        <View style={[styles.bar, { width: 3 }]} />
        <View style={[styles.bar, { width: 4 }]} />
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  badgeContainer: {
    backgroundColor: '#1E1E1E',
    borderWidth: 2,
    borderColor: '#FBBF24',
    borderRadius: 16,
    padding: 16,
    marginVertical: 12,
    shadowColor: '#1E1E1E',
    shadowOffset: { width: 4, height: 6 },
    shadowOpacity: 0.8,
    shadowRadius: 0,
    elevation: 8,
    alignItems: 'center',
    width: '100%',
    maxWidth: 320,
    alignSelf: 'center',
  },
  lanyardSlot: {
    width: 38,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#FFF8F0',
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#000000',
  },
  badgeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 12,
  },
  chipGraphic: {
    width: 32,
    height: 24,
    borderRadius: 4,
    backgroundColor: '#FBBF24',
    borderWidth: 1.5,
    borderColor: '#B45309',
    position: 'relative',
    overflow: 'hidden',
  },
  chipLineHorizontal: {
    position: 'absolute',
    top: 10,
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: '#92400E',
  },
  chipLineVertical: {
    position: 'absolute',
    left: 14,
    top: 0,
    bottom: 0,
    width: 1,
    backgroundColor: '#92400E',
  },
  badgeTitleBox: {
    flex: 1,
    marginLeft: 10,
  },
  badgeOrg: {
    color: '#FFF8F0',
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 1,
  },
  badgeType: {
    color: '#FBBF24',
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  badgeBody: {
    width: '100%',
    backgroundColor: '#2A2A2A',
    borderRadius: 8,
    padding: 10,
    borderWidth: 1,
    borderColor: '#444444',
    marginBottom: 10,
  },
  badgeEmail: {
    color: '#FFF8F0',
    fontSize: 13,
    fontWeight: '700',
    fontFamily: 'monospace',
    marginBottom: 6,
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  badgeIdText: {
    color: '#9CA3AF',
    fontSize: 10,
    fontFamily: 'monospace',
  },
  statusPill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  statusText: {
    color: '#1E1E1E',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  barcodeStrip: {
    flexDirection: 'row',
    height: 14,
    width: '100%',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 10,
    opacity: 0.7,
  },
  bar: {
    height: '100%',
    backgroundColor: '#FFF8F0',
    borderRadius: 1,
  },
});
