import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { CATEGORY_ICONS } from '@/data/mockData';
import { useColors } from '@/hooks/useColors';
import type { Category } from '@/types/api';

interface CategoryCardProps {
  category: Category;
  onPress: () => void;
  size?: 'small' | 'large';
}

export function CategoryCard({ category, onPress, size = 'large' }: CategoryCardProps) {
  const colors = useColors();
  const iconName = (CATEGORY_ICONS[category.id] ?? 'basket') as keyof typeof Ionicons.glyphMap;

  if (size === 'small') {
    return (
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [
          styles.small,
          { backgroundColor: colors.secondary, borderRadius: colors.radius, opacity: pressed ? 0.8 : 1 },
        ]}
      >
        <Ionicons name={iconName} size={20} color={colors.primary} />
        <Text style={[styles.smallLabel, { color: colors.secondaryForeground }]} numberOfLines={1}>
          {category.name.split(' ')[0]}
        </Text>
      </Pressable>
    );
  }

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.large,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          borderRadius: colors.radius,
          opacity: pressed ? 0.85 : 1,
        },
      ]}
    >
      <View style={[styles.iconBox, { backgroundColor: colors.secondary, borderRadius: 28 }]}>
        <Ionicons name={iconName} size={28} color={colors.primary} />
      </View>
      <Text style={[styles.name, { color: colors.foreground }]} numberOfLines={1}>
        {category.name}
      </Text>
      {category.description ? (
        <Text style={[styles.desc, { color: colors.mutedForeground }]} numberOfLines={1}>
          {category.description}
        </Text>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  large: {
    width: 150,
    alignItems: 'center',
    padding: 16,
    borderWidth: 1,
    gap: 8,
    marginRight: 12,
  },
  iconBox: {
    width: 56,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: {
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
    textAlign: 'center',
  },
  desc: {
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
    textAlign: 'center',
  },
  small: {
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 4,
    marginRight: 8,
    minWidth: 70,
  },
  smallLabel: {
    fontSize: 11,
    fontFamily: 'Inter_500Medium',
  },
});
