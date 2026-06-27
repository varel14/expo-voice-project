import React from 'react';
import { View, Text, TouchableOpacity, StatusBar } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

interface AppHeaderProps {
  title: string;
  showBack?: boolean;
  onBack?: () => void;
  rightAction?: React.ReactNode;
  subtitle?: string;
}

export const AppHeader: React.FC<AppHeaderProps> = ({
  title,
  showBack = false,
  onBack,
  rightAction,
  subtitle,
}) => {
  return (
    <SafeAreaView edges={['top']} className="bg-white">
      <StatusBar barStyle="dark-content" />
      <View className="flex-row items-center px-4 py-3">
        {showBack ? (
          <TouchableOpacity
            onPress={onBack}
            className="w-10 h-10 items-center justify-center rounded-full bg-secondary"
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons name="chevron-back" size={24} color="#1A1A1A" />
          </TouchableOpacity>
        ) : (
          <View className="w-10" />
        )}

        <View className="flex-1 items-center">
          <Text className="text-lg font-semibold text-foreground">{title}</Text>
          {subtitle && (
            <Text className="text-sm text-muted">{subtitle}</Text>
          )}
        </View>

        <View className="w-10 items-end">
          {rightAction}
        </View>
      </View>
    </SafeAreaView>
  );
};
