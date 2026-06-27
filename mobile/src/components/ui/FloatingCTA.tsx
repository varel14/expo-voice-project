import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';

interface FloatingCTAProps {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  secondaryLabel?: string;
  secondaryAmount?: string;
}

export const FloatingCTA: React.FC<FloatingCTAProps> = ({
  label,
  onPress,
  disabled = false,
  secondaryLabel,
  secondaryAmount,
}) => {
  return (
    <View className="absolute bottom-0 left-0 right-0 bg-white border-t border-gray-100 px-4 py-4">
      <View className="flex-row items-center justify-between mb-3">
        {secondaryLabel && (
          <Text className="text-sm text-muted">{secondaryLabel}</Text>
        )}
        {secondaryAmount && (
          <Text className="text-lg font-bold text-foreground">{secondaryAmount}</Text>
        )}
      </View>
      <TouchableOpacity
        onPress={onPress}
        disabled={disabled}
        className="bg-primary py-4 rounded-button items-center"
        style={{ opacity: disabled ? 0.6 : 1 }}
      >
        <Text className="text-white font-semibold text-lg">{label}</Text>
      </TouchableOpacity>
    </View>
  );
};
