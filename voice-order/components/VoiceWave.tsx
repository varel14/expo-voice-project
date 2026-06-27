import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

interface RingProps {
  delay: number;
  size: number;
  color: string;
  isActive: boolean;
}

function Ring1({ delay, size, color, isActive }: RingProps) {
  const opacity = useSharedValue(0);
  const scale = useSharedValue(0.8);

  useEffect(() => {
    if (isActive) {
      opacity.value = withRepeat(
        withDelay(delay, withSequence(
          withTiming(0.6, { duration: 200, easing: Easing.out(Easing.ease) }),
          withTiming(0, { duration: 1200, easing: Easing.out(Easing.ease) }),
        )),
        -1
      );
      scale.value = withRepeat(
        withDelay(delay, withSequence(
          withTiming(1, { duration: 0 }),
          withTiming(1.8, { duration: 1400, easing: Easing.out(Easing.ease) }),
        )),
        -1
      );
    } else {
      opacity.value = withTiming(0, { duration: 300 });
      scale.value = withTiming(0.8, { duration: 300 });
    }
  }, [isActive, delay]);

  const animStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View
      style={[
        styles.ring,
        { width: size, height: size, borderRadius: size / 2, borderColor: color },
        animStyle,
      ]}
    />
  );
}

function Ring2({ delay, size, color, isActive }: RingProps) {
  const opacity = useSharedValue(0);
  const scale = useSharedValue(0.8);

  useEffect(() => {
    if (isActive) {
      opacity.value = withRepeat(
        withDelay(delay, withSequence(
          withTiming(0.5, { duration: 200, easing: Easing.out(Easing.ease) }),
          withTiming(0, { duration: 1200, easing: Easing.out(Easing.ease) }),
        )),
        -1
      );
      scale.value = withRepeat(
        withDelay(delay, withSequence(
          withTiming(1, { duration: 0 }),
          withTiming(1.8, { duration: 1400, easing: Easing.out(Easing.ease) }),
        )),
        -1
      );
    } else {
      opacity.value = withTiming(0, { duration: 300 });
      scale.value = withTiming(0.8, { duration: 300 });
    }
  }, [isActive, delay]);

  const animStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View
      style={[
        styles.ring,
        { width: size, height: size, borderRadius: size / 2, borderColor: color },
        animStyle,
      ]}
    />
  );
}

function Ring3({ delay, size, color, isActive }: RingProps) {
  const opacity = useSharedValue(0);
  const scale = useSharedValue(0.8);

  useEffect(() => {
    if (isActive) {
      opacity.value = withRepeat(
        withDelay(delay, withSequence(
          withTiming(0.35, { duration: 200, easing: Easing.out(Easing.ease) }),
          withTiming(0, { duration: 1200, easing: Easing.out(Easing.ease) }),
        )),
        -1
      );
      scale.value = withRepeat(
        withDelay(delay, withSequence(
          withTiming(1, { duration: 0 }),
          withTiming(1.8, { duration: 1400, easing: Easing.out(Easing.ease) }),
        )),
        -1
      );
    } else {
      opacity.value = withTiming(0, { duration: 300 });
      scale.value = withTiming(0.8, { duration: 300 });
    }
  }, [isActive, delay]);

  const animStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View
      style={[
        styles.ring,
        { width: size, height: size, borderRadius: size / 2, borderColor: color },
        animStyle,
      ]}
    />
  );
}

interface VoiceWaveProps {
  isActive: boolean;
  color: string;
  size?: number;
}

export function VoiceWave({ isActive, color, size = 120 }: VoiceWaveProps) {
  return (
    <View style={styles.container}>
      <Ring1 delay={0} size={size} color={color} isActive={isActive} />
      <Ring2 delay={400} size={size} color={color} isActive={isActive} />
      <Ring3 delay={800} size={size} color={color} isActive={isActive} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  ring: {
    position: 'absolute',
    borderWidth: 2,
  },
});
