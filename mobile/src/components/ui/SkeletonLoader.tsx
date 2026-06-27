import React from 'react';
import { View, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  interpolate,
} from 'react-native-reanimated';

const { width } = Dimensions.get('window');

const Shimmer = ({ children, style }: { children: React.ReactNode; style?: any }) => {
  const shimmerValue = useSharedValue(0);

  React.useEffect(() => {
    shimmerValue.value = withRepeat(
      withTiming(1, { duration: 1500 }),
      -1,
      true
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: interpolate(shimmerValue.value, [0, 1], [0.4, 0.8]),
  }));

  return (
    <Animated.View style={[style, animatedStyle]}>
      {children}
    </Animated.View>
  );
};

export const ProductCardSkeleton = () => (
  <View className="flex-1 p-2">
    <Shimmer style={{ backgroundColor: '#E5E7EB', borderRadius: 16, height: 200 }}>
      <View />
    </Shimmer>
    <Shimmer style={{ backgroundColor: '#E5E7EB', borderRadius: 8, height: 16, marginTop: 8, width: '80%' }}>
      <View />
    </Shimmer>
    <Shimmer style={{ backgroundColor: '#E5E7EB', borderRadius: 8, height: 14, marginTop: 4, width: '50%' }}>
      <View />
    </Shimmer>
  </View>
);

export const CategorySkeleton = () => (
  <View className="mr-4">
    <Shimmer style={{ backgroundColor: '#E5E7EB', borderRadius: 16, width: 100, height: 100 }}>
      <View />
    </Shimmer>
    <Shimmer style={{ backgroundColor: '#E5E7EB', borderRadius: 4, height: 14, marginTop: 8, width: 80 }}>
      <View />
    </Shimmer>
  </View>
);

export const OrderCardSkeleton = () => (
  <View className="mx-4 mb-4 p-4 bg-white rounded-card shadow-sm">
    <Shimmer style={{ backgroundColor: '#E5E7EB', borderRadius: 8, height: 16, width: 120 }}>
      <View />
    </Shimmer>
    <Shimmer style={{ backgroundColor: '#E5E7EB', borderRadius: 8, height: 14, marginTop: 8, width: '60%' }}>
      <View />
    </Shimmer>
  </View>
);
