import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import React from 'react';
import {
  Alert,
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useCart } from '@/contexts/CartContext';
import { formatPrice } from '@/data/mockData';
import { useColors } from '@/hooks/useColors';
import type { LocalCartItem } from '@/contexts/CartContext';

const DELIVERY_FEE = 2.99;

export default function CartScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { items, totalAmount, updateQuantity, removeItem, clearCart } = useCart();

  const topInset = Platform.OS === 'web' ? 67 : insets.top;
  const bottomInset = Platform.OS === 'web' ? 34 : insets.bottom;

  const deliveryFee = items.length > 0 ? DELIVERY_FEE : 0;
  const total = totalAmount + deliveryFee;

  function handleRemove(item: LocalCartItem) {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Alert.alert(
      'Supprimer',
      `Retirer "${item.productName}" du panier ?`,
      [
        { text: 'Annuler', style: 'cancel' },
        { text: 'Supprimer', style: 'destructive', onPress: () => removeItem(item.productId) },
      ]
    );
  }

  function handleClear() {
    Alert.alert(
      'Vider le panier',
      'Supprimer tous les articles ?',
      [
        { text: 'Annuler', style: 'cancel' },
        { text: 'Vider', style: 'destructive', onPress: clearCart },
      ]
    );
  }

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: topInset + 16, backgroundColor: colors.background }]}>
        <Pressable onPress={() => router.back()} hitSlop={12}>
          <Ionicons name="arrow-back" size={24} color={colors.foreground} />
        </Pressable>
        <Text style={[styles.title, { color: colors.foreground }]}>Mon panier</Text>
        {items.length > 0 && (
          <Pressable onPress={handleClear} hitSlop={8}>
            <Text style={[styles.clearBtn, { color: colors.destructive }]}>Vider</Text>
          </Pressable>
        )}
        {items.length === 0 && <View style={{ width: 40 }} />}
      </View>

      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        scrollEnabled={items.length > 0}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="bag-outline" size={64} color={colors.border} />
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>Panier vide</Text>
            <Text style={[styles.emptyDesc, { color: colors.mutedForeground }]}>
              Ajoutez des produits pour commencer
            </Text>
            <Pressable
              onPress={() => router.push('/(tabs)/categories')}
              style={({ pressed }) => [
                styles.shopBtn,
                { backgroundColor: colors.primary, borderRadius: colors.radius, opacity: pressed ? 0.85 : 1 },
              ]}
            >
              <Text style={[styles.shopBtnText, { color: colors.primaryForeground }]}>Parcourir les produits</Text>
            </Pressable>
          </View>
        }
        renderItem={({ item }) => (
          <View style={[styles.cartItem, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
            <View style={[styles.itemIcon, { backgroundColor: colors.muted, borderRadius: 8 }]}>
              <Ionicons name="bag-handle-outline" size={24} color={colors.primary} />
            </View>
            <View style={styles.itemInfo}>
              <Text style={[styles.itemName, { color: colors.foreground }]} numberOfLines={2}>{item.productName}</Text>
              <Text style={[styles.itemPrice, { color: colors.primary }]}>{formatPrice(item.price.toFixed(2))}</Text>
            </View>
            <View style={styles.qtyControl}>
              <Pressable
                onPress={() => updateQuantity(item.productId, item.quantity - 1)}
                hitSlop={8}
                style={({ pressed }) => [styles.qtyBtn, { borderColor: colors.border, opacity: pressed ? 0.7 : 1 }]}
              >
                <Ionicons name={item.quantity === 1 ? 'trash-outline' : 'remove'} size={16} color={item.quantity === 1 ? colors.destructive : colors.foreground} />
              </Pressable>
              <Text style={[styles.qtyText, { color: colors.foreground }]}>{item.quantity}</Text>
              <Pressable
                onPress={() => updateQuantity(item.productId, item.quantity + 1)}
                hitSlop={8}
                style={({ pressed }) => [styles.qtyBtn, { borderColor: colors.border, opacity: pressed ? 0.7 : 1 }]}
              >
                <Ionicons name="add" size={16} color={colors.foreground} />
              </Pressable>
            </View>
          </View>
        )}
        ListFooterComponent={
          items.length > 0 ? (
            <View style={[styles.summary, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
              <View style={styles.summaryRow}>
                <Text style={[styles.summaryLabel, { color: colors.mutedForeground }]}>Sous-total</Text>
                <Text style={[styles.summaryValue, { color: colors.foreground }]}>{formatPrice(totalAmount.toFixed(2))}</Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={[styles.summaryLabel, { color: colors.mutedForeground }]}>Livraison</Text>
                <Text style={[styles.summaryValue, { color: colors.foreground }]}>{formatPrice(deliveryFee.toFixed(2))}</Text>
              </View>
              <View style={[styles.divider, { backgroundColor: colors.border }]} />
              <View style={styles.summaryRow}>
                <Text style={[styles.totalLabel, { color: colors.foreground }]}>Total</Text>
                <Text style={[styles.totalValue, { color: colors.primary }]}>{formatPrice(total.toFixed(2))}</Text>
              </View>
            </View>
          ) : null
        }
      />

      {items.length > 0 && (
        <View style={[styles.bottomBar, { backgroundColor: colors.background, borderTopColor: colors.border, paddingBottom: bottomInset + 16 }]}>
          <Pressable
            onPress={() => router.push('/checkout')}
            style={({ pressed }) => [
              styles.checkoutBtn,
              { backgroundColor: colors.primary, borderRadius: colors.radius, opacity: pressed ? 0.85 : 1 },
            ]}
          >
            <Ionicons name="bag-check-outline" size={20} color={colors.primaryForeground} />
            <Text style={[styles.checkoutBtnText, { color: colors.primaryForeground }]}>
              Commander · {formatPrice(total.toFixed(2))}
            </Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  title: { fontSize: 20, fontFamily: 'Inter_700Bold' },
  clearBtn: { fontSize: 14, fontFamily: 'Inter_500Medium' },
  list: { paddingHorizontal: 20, gap: 10 },
  empty: { alignItems: 'center', paddingTop: 80, gap: 12, paddingHorizontal: 32 },
  emptyTitle: { fontSize: 20, fontFamily: 'Inter_700Bold' },
  emptyDesc: { fontSize: 15, fontFamily: 'Inter_400Regular', textAlign: 'center' },
  shopBtn: { height: 48, paddingHorizontal: 24, alignItems: 'center', justifyContent: 'center', marginTop: 8 },
  shopBtnText: { fontSize: 15, fontFamily: 'Inter_600SemiBold' },
  cartItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderWidth: 1,
  },
  itemIcon: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  itemInfo: { flex: 1, gap: 4 },
  itemName: { fontSize: 14, fontFamily: 'Inter_500Medium' },
  itemPrice: { fontSize: 14, fontFamily: 'Inter_700Bold' },
  qtyControl: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  qtyBtn: { width: 32, height: 32, borderRadius: 16, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  qtyText: { fontSize: 16, fontFamily: 'Inter_700Bold', minWidth: 20, textAlign: 'center' },
  summary: {
    marginTop: 16,
    padding: 16,
    borderWidth: 1,
    gap: 12,
    marginBottom: 8,
  },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  summaryLabel: { fontSize: 14, fontFamily: 'Inter_400Regular' },
  summaryValue: { fontSize: 14, fontFamily: 'Inter_500Medium' },
  divider: { height: 1 },
  totalLabel: { fontSize: 16, fontFamily: 'Inter_700Bold' },
  totalValue: { fontSize: 20, fontFamily: 'Inter_700Bold' },
  bottomBar: { paddingHorizontal: 20, paddingTop: 12, borderTopWidth: 1 },
  checkoutBtn: { height: 54, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  checkoutBtnText: { fontSize: 16, fontFamily: 'Inter_600SemiBold' },
});
