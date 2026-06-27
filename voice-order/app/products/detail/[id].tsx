import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useCart } from '@/contexts/CartContext';
import { formatPrice, getCategoryById, getProductById } from '@/data/mockData';
import { useColors } from '@/hooks/useColors';

export default function ProductDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { addItem, items } = useCart();

  const topInset = Platform.OS === 'web' ? 67 : insets.top;
  const bottomInset = Platform.OS === 'web' ? 34 : insets.bottom;

  const product = getProductById(id ?? '');
  const category = product?.categoryId ? getCategoryById(product.categoryId) : null;
  const cartItem = items.find((i) => i.productId === id);

  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  if (!product) {
    return (
      <View style={[styles.centered, { backgroundColor: colors.background }]}>
        <Text style={[styles.notFound, { color: colors.mutedForeground }]}>Produit introuvable</Text>
      </View>
    );
  }

  function handleAdd() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    addItem({
      productId: product!.id,
      productName: product!.name,
      price: parseFloat(product!.price),
      imageUrl: product!.imageUrl,
    }, quantity);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  }

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Image area */}
        <View style={[styles.imageArea, { backgroundColor: colors.secondary, paddingTop: topInset }]}>
          <Pressable onPress={() => router.back()} style={styles.backBtn} hitSlop={12}>
            <Ionicons name="arrow-back" size={24} color={colors.primary} />
          </Pressable>
          <View style={styles.imagePlaceholder}>
            <Ionicons name="bag-handle-outline" size={80} color={colors.primary} />
          </View>
        </View>

        {/* Content */}
        <View style={styles.content}>
          {category && (
            <View style={[styles.categoryChip, { backgroundColor: colors.secondary, borderRadius: 20 }]}>
              <Text style={[styles.categoryText, { color: colors.secondaryForeground }]}>{category.name}</Text>
            </View>
          )}

          <Text style={[styles.productName, { color: colors.foreground }]}>{product.name}</Text>

          {product.description && (
            <Text style={[styles.desc, { color: colors.mutedForeground }]}>{product.description}</Text>
          )}

          <View style={[styles.priceRow, { borderTopColor: colors.border }]}>
            <Text style={[styles.price, { color: colors.primary }]}>{formatPrice(product.price)}</Text>
            <View style={[styles.availBadge, {
              backgroundColor: product.isAvailable ? colors.success + '20' : colors.destructive + '20',
              borderRadius: 20,
            }]}>
              <Text style={[styles.availText, { color: product.isAvailable ? colors.success : colors.destructive }]}>
                {product.isAvailable ? 'En stock' : 'Indisponible'}
              </Text>
            </View>
          </View>

          {/* Quantity */}
          <View style={styles.quantityRow}>
            <Text style={[styles.qtyLabel, { color: colors.foreground }]}>Quantité</Text>
            <View style={styles.qtyControl}>
              <Pressable
                onPress={() => setQuantity((q) => Math.max(1, q - 1))}
                style={({ pressed }) => [
                  styles.qtyBtn,
                  { borderColor: colors.border, opacity: pressed ? 0.7 : 1 },
                ]}
                hitSlop={8}
              >
                <Ionicons name="remove" size={18} color={colors.foreground} />
              </Pressable>
              <Text style={[styles.qtyValue, { color: colors.foreground }]}>{quantity}</Text>
              <Pressable
                onPress={() => setQuantity((q) => q + 1)}
                style={({ pressed }) => [
                  styles.qtyBtn,
                  { borderColor: colors.border, opacity: pressed ? 0.7 : 1 },
                ]}
                hitSlop={8}
              >
                <Ionicons name="add" size={18} color={colors.foreground} />
              </Pressable>
            </View>
          </View>

          {cartItem && (
            <View style={[styles.inCartNote, { backgroundColor: colors.secondary, borderRadius: colors.radius }]}>
              <Ionicons name="checkmark-circle" size={16} color={colors.primary} />
              <Text style={[styles.inCartText, { color: colors.primary }]}>
                {cartItem.quantity} déjà dans le panier
              </Text>
            </View>
          )}
        </View>

        <View style={{ height: 120 }} />
      </ScrollView>

      {/* Bottom bar */}
      <View style={[styles.bottomBar, {
        backgroundColor: colors.background,
        borderTopColor: colors.border,
        paddingBottom: bottomInset + 16,
      }]}>
        <Pressable
          onPress={handleAdd}
          disabled={!product.isAvailable}
          style={({ pressed }) => [
            styles.addBtn,
            {
              backgroundColor: added ? colors.success : colors.primary,
              borderRadius: colors.radius,
              opacity: !product.isAvailable ? 0.5 : pressed ? 0.85 : 1,
            },
          ]}
        >
          <Ionicons name={added ? 'checkmark' : 'bag-add-outline'} size={20} color={colors.primaryForeground} />
          <Text style={[styles.addBtnText, { color: colors.primaryForeground }]}>
            {added ? 'Ajouté !' : `Ajouter au panier · ${formatPrice((parseFloat(product.price) * quantity).toFixed(2))}`}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  notFound: { fontSize: 16, fontFamily: 'Inter_400Regular' },
  imageArea: {
    height: 280,
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: 24,
  },
  backBtn: {
    position: 'absolute',
    left: 20,
    top: 0,
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  imagePlaceholder: { alignItems: 'center', justifyContent: 'center' },
  content: { padding: 20, gap: 14 },
  categoryChip: { alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 4 },
  categoryText: { fontSize: 12, fontFamily: 'Inter_500Medium' },
  productName: { fontSize: 24, fontFamily: 'Inter_700Bold', lineHeight: 32 },
  desc: { fontSize: 15, fontFamily: 'Inter_400Regular', lineHeight: 22 },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    paddingTop: 14,
  },
  price: { fontSize: 28, fontFamily: 'Inter_700Bold' },
  availBadge: { paddingHorizontal: 12, paddingVertical: 4 },
  availText: { fontSize: 13, fontFamily: 'Inter_500Medium' },
  quantityRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  qtyLabel: { fontSize: 16, fontFamily: 'Inter_500Medium' },
  qtyControl: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  qtyBtn: { width: 36, height: 36, borderRadius: 18, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  qtyValue: { fontSize: 18, fontFamily: 'Inter_700Bold', minWidth: 24, textAlign: 'center' },
  inCartNote: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 12 },
  inCartText: { fontSize: 14, fontFamily: 'Inter_500Medium' },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 20,
    paddingTop: 12,
    borderTopWidth: 1,
  },
  addBtn: {
    height: 54,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  addBtnText: { fontSize: 16, fontFamily: 'Inter_600SemiBold' },
});
