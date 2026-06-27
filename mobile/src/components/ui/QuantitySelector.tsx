import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface QuantitySelectorProps {
  quantity: number;
  onIncrease: () => void;
  onDecrease: () => void;
  min?: number;
  max?: number;
  size?: 'sm' | 'md';
}

export const QuantitySelector: React.FC<QuantitySelectorProps> = ({
  quantity,
  onIncrease,
  onDecrease,
  min = 1,
  max = 99,
  size = 'md',
}) => {
  const btnSize = size === 'sm' ? 'w-7 h-7' : 'w-9 h-9';
  const textSize = size === 'sm' ? 'text-sm' : 'text-base';

  return (
    <View className="flex-row items-center">
      <TouchableOpacity
        onPress={onDecrease}
        disabled={quantity <= min}
        className={`${btnSize} rounded-full bg-secondary items-center justify-center`}
        style={{ opacity: quantity <= min ? 0.5 : 1 }}
      >
        <Ionicons name="remove" size={size === 'sm' ? 16 : 20} color="#1A1A1A" />
      </TouchableOpacity>
      <Text className={`${textSize} font-semibold mx-3 min-w-[24px] text-center`}>
        {quantity}
      </Text>
      <TouchableOpacity
        onPress={onIncrease}
        disabled={quantity >= max}
        className={`${btnSize} rounded-full bg-primary items-center justify-center`}
        style={{ opacity: quantity >= max ? 0.5 : 1 }}
      >
        <Ionicons name="add" size={size === 'sm' ? 16 : 20} color="#FFFFFF" />
      </TouchableOpacity>
    </View>
  );
};
