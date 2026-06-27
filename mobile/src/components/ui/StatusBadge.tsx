import React from 'react';
import { View, Text } from 'react-native';
import { StatusColors } from '../../constants/colors';

interface StatusBadgeProps {
  status: string;
  size?: 'sm' | 'md';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, size = 'md' }) => {
  const color = StatusColors[status as keyof typeof StatusColors] || '#6B7280';
  const sizeClasses = size === 'sm' ? 'px-2 py-0.5' : 'px-3 py-1';
  const textSize = size === 'sm' ? 'text-xs' : 'text-sm';

  return (
    <View
      className={`rounded-full ${sizeClasses}`}
      style={{ backgroundColor: `${color}15` }}
    >
      <Text className={`${textSize} font-medium`} style={{ color }}>
        {status}
      </Text>
    </View>
  );
};
