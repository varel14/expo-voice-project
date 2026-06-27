import React from 'react';
import { TouchableOpacity, View } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withRepeat,
  withSequence,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';

interface VoiceButtonProps {
  onPress: () => void;
  isListening?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export const VoiceButton: React.FC<VoiceButtonProps> = ({
  onPress,
  isListening = false,
  size = 'lg',
}) => {
  const scale = useSharedValue(1);
  const pulse = useSharedValue(1);

  React.useEffect(() => {
    if (isListening) {
      pulse.value = withRepeat(
        withSequence(
          withSpring(1.2, { damping: 2 }),
          withSpring(1, { damping: 2 })
        ),
        -1
      );
    } else {
      pulse.value = 1;
    }
  }, [isListening]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
  }));

  const sizeMap = {
    sm: { container: 'w-12 h-12', icon: 20 },
    md: { container: 'w-16 h-16', icon: 28 },
    lg: { container: 'w-20 h-20', icon: 36 },
  };

  const sizes = sizeMap[size];

  return (
    <Animated.View style={animatedStyle}>
      <TouchableOpacity
        onPress={onPress}
        activeOpacity={0.8}
        className={`${sizes.container} rounded-full bg-primary items-center justify-center shadow-lg`}
        style={{
          shadowColor: '#1B5E20',
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.3,
          shadowRadius: 8,
          elevation: 8,
        }}
      >
        <Ionicons
          name={isListening ? 'mic' : 'mic-outline'}
          size={sizes.icon}
          color="#FFFFFF"
        />
      </TouchableOpacity>
    </Animated.View>
  );
};
