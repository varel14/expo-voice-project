import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useCart } from '@/contexts/CartContext';
import { formatPrice } from '@/data/mockData';
import { useColors } from '@/hooks/useColors';
import type { Product } from '@/types/api';

interface ProductCardProps {
  product: Product;
  onPress?: () => void;
  horizontal?: boolean;
}

export function ProductCard({ product, onPress, horizontal = false }: ProductCardProps) {
  const colors = useColors();
  const { addItem } = useCart();

  function handleAdd() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    addItem({
      productId: product.id,
      productName: product.name,
      price: parseFloat(product.price),
      imageUrl: product.imageUrl,
    });
  }

  if (horizontal) {
    return (
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [
          styles.horizontal,
          { backgroundColor: colors.card, borderColor: colors.border, opacity: pressed ? 0.85 : 1 },
        ]}
      >
        <View style={[styles.imageBox, { backgroundColor: colors.muted, borderRadius: colors.radius }]}>
          <Ionicons name="bag-handle-outline" size={28} color={colors.primary} />
        </View>
        <View style={styles.horizontalInfo}>
          <Text style={[styles.name, { color: colors.foreground }]} numberOfLines={1}>{product.name}</Text>
          <Text style={[styles.desc, { color: colors.mutedForeground }]} numberOfLines={1}>{product.description}</Text>
          <View style={styles.row}>
            <Text style={[styles.price, { color: colors.primary }]}>{formatPrice(product.price)}</Text>
            <Pressable
              onPress={handleAdd}
              hitSlop={8}
              style={({ pressed }) => [styles.addBtn, { backgroundColor: colors.primary, opacity: pressed ? 0.8 : 1 }]}
            >
              <Ionicons name="add" size={16} color={colors.primaryForeground} />
            </Pressable>
          </View>
        </View>
      </Pressable>
    );
  }

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius, opacity: pressed ? 0.85 : 1 },
      ]}
    >
      <View style={[styles.cardImage, { backgroundColor: colors.muted, borderRadius: colors.radius - 2 }]}>
        <Ionicons name="bag-handle-outline" size={36} color={colors.primary} />
      </View>
      <View style={styles.cardBody}>
        <Text style={[styles.name, { color: colors.foreground }]} numberOfLines={2}>{product.name}</Text>
        <View style={styles.cardFooter}>
          <Text style={[styles.price, { color: colors.primary }]}>{formatPrice(product.price)}</Text>
          <Pressable
            onPress={handleAdd}
            hitSlop={8}
            style={({ pressed }) => [styles.addBtn, { backgroundColor: colors.primary, opacity: pressed ? 0.8 : 1 }]}
          >
            <Ionicons name="add" size={16} color={colors.primaryForeground} />
          </Pressable>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 160,
    borderWidth: 1,
    overflow: 'hidden',
    marginRight: 12,
  },
  cardImage: {
    height: 110,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardBody: {
    padding: 10,
    gap: 8,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  horizontal: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    gap: 12,
    marginBottom: 10,
  },
  imageBox: {
    width: 60,
    height: 60,
    alignItems: 'center',
    justifyContent: 'center',
  },
  horizontalInfo: {
    flex: 1,
    gap: 4,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  name: {
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
  },
  desc: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
  },
  price: {
    fontSize: 15,
    fontFamily: 'Inter_700Bold',
  },
  addBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
