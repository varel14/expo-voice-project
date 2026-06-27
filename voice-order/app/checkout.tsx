import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAuth } from '@/contexts/AuthContext';
import { useCart } from '@/contexts/CartContext';
import { formatPrice } from '@/data/mockData';
import { useColors } from '@/hooks/useColors';
import type { Order, OrderItem } from '@/types/api';
import { ORDERS_KEY } from './(tabs)/orders';

const DELIVERY_FEE = 2.99;

type PaymentMethod = 'CASH' | 'CARD';

export default function CheckoutScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { items, totalAmount, clearCart } = useCart();

  const topInset = Platform.OS === 'web' ? 67 : insets.top;
  const bottomInset = Platform.OS === 'web' ? 34 : insets.bottom;

  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('CARD');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const deliveryFee = DELIVERY_FEE;
  const total = totalAmount + deliveryFee;

  function validate(): boolean {
    const next: Record<string, string> = {};
    if (!address.trim()) next.address = 'Adresse requise';
    if (!city.trim()) next.city = 'Ville requise';
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleConfirm() {
    if (!validate()) return;
    if (items.length === 0) return;
    setLoading(true);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    const orderId = 'ord-' + Date.now();
    const orderNumber = String(Math.floor(100000 + Math.random() * 900000));

    const orderItems: OrderItem[] = items.map((item, idx) => ({
      id: `item-${orderId}-${idx}`,
      orderId,
      productId: item.productId,
      variantId: null,
      productName: item.productName,
      quantity: item.quantity,
      unitPrice: item.price.toFixed(2),
      subtotal: (item.price * item.quantity).toFixed(2),
    }));

    const order: Order = {
      id: orderId,
      storeId: 'store-001',
      customerId: user?.customer?.id ?? 'guest',
      cartId: 'cart-' + Date.now(),
      orderNumber,
      status: 'CONFIRMED',
      subtotal: totalAmount.toFixed(2),
      deliveryFee: deliveryFee.toFixed(2),
      totalAmount: total.toFixed(2),
      notes: notes.trim() || null,
      createdAt: new Date().toISOString(),
      items: orderItems,
      payment: {
        status: 'PAID',
        provider: paymentMethod === 'CARD' ? 'card' : 'cash',
      },
    };

    const existing = await AsyncStorage.getItem(ORDERS_KEY);
    const orders: Order[] = existing ? JSON.parse(existing) as Order[] : [];
    orders.unshift(order);
    await AsyncStorage.setItem(ORDERS_KEY, JSON.stringify(orders));

    clearCart();
    setLoading(false);

    Alert.alert(
      'Commande confirmée !',
      `Votre commande #${orderNumber} a été passée avec succès.`,
      [
        {
          text: 'Voir mes commandes',
          onPress: () => {
            router.replace('/(tabs)/orders');
          },
        },
      ]
    );
  }

  return (
    <KeyboardAvoidingView
      style={[styles.root, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={[styles.header, { paddingTop: topInset + 16, backgroundColor: colors.background }]}>
        <Pressable onPress={() => router.back()} hitSlop={12}>
          <Ionicons name="arrow-back" size={24} color={colors.foreground} />
        </Pressable>
        <Text style={[styles.title, { color: colors.foreground }]}>Finaliser</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: bottomInset + 100 }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Delivery section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Livraison</Text>
          <View style={styles.fields}>
            <View>
              <Text style={[styles.label, { color: colors.foreground }]}>Adresse</Text>
              <TextInput
                style={[styles.input, { backgroundColor: colors.card, borderColor: errors.address ? colors.destructive : colors.input, color: colors.foreground, borderRadius: colors.radius }]}
                placeholder="12 Rue de la Paix"
                placeholderTextColor={colors.mutedForeground}
                value={address}
                onChangeText={setAddress}
              />
              {errors.address && <Text style={[styles.error, { color: colors.destructive }]}>{errors.address}</Text>}
            </View>
            <View>
              <Text style={[styles.label, { color: colors.foreground }]}>Ville</Text>
              <TextInput
                style={[styles.input, { backgroundColor: colors.card, borderColor: errors.city ? colors.destructive : colors.input, color: colors.foreground, borderRadius: colors.radius }]}
                placeholder="Paris"
                placeholderTextColor={colors.mutedForeground}
                value={city}
                onChangeText={setCity}
              />
              {errors.city && <Text style={[styles.error, { color: colors.destructive }]}>{errors.city}</Text>}
            </View>
            <View>
              <Text style={[styles.label, { color: colors.foreground }]}>Notes (optionnel)</Text>
              <TextInput
                style={[styles.input, styles.textarea, { backgroundColor: colors.card, borderColor: colors.input, color: colors.foreground, borderRadius: colors.radius }]}
                placeholder="Instructions de livraison..."
                placeholderTextColor={colors.mutedForeground}
                value={notes}
                onChangeText={setNotes}
                multiline
                numberOfLines={3}
              />
            </View>
          </View>
        </View>

        {/* Payment */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Paiement</Text>
          <View style={styles.paymentOptions}>
            {(['CARD', 'CASH'] as PaymentMethod[]).map((method) => (
              <Pressable
                key={method}
                onPress={() => setPaymentMethod(method)}
                style={({ pressed }) => [
                  styles.paymentOption,
                  {
                    backgroundColor: paymentMethod === method ? colors.secondary : colors.card,
                    borderColor: paymentMethod === method ? colors.primary : colors.border,
                    borderRadius: colors.radius,
                    opacity: pressed ? 0.85 : 1,
                  },
                ]}
              >
                <Ionicons
                  name={method === 'CARD' ? 'card-outline' : 'cash-outline'}
                  size={24}
                  color={paymentMethod === method ? colors.primary : colors.mutedForeground}
                />
                <Text style={[styles.paymentLabel, { color: paymentMethod === method ? colors.primary : colors.foreground }]}>
                  {method === 'CARD' ? 'Carte bancaire' : 'Espèces'}
                </Text>
                {paymentMethod === method && (
                  <Ionicons name="checkmark-circle" size={20} color={colors.primary} />
                )}
              </Pressable>
            ))}
          </View>
        </View>

        {/* Summary */}
        <View style={[styles.summary, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Récapitulatif</Text>
          {items.map((item) => (
            <View key={item.id} style={styles.summaryRow}>
              <Text style={[styles.summaryItemName, { color: colors.mutedForeground }]} numberOfLines={1}>
                {item.productName} x{item.quantity}
              </Text>
              <Text style={[styles.summaryItemPrice, { color: colors.foreground }]}>
                {formatPrice((item.price * item.quantity).toFixed(2))}
              </Text>
            </View>
          ))}
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <View style={styles.summaryRow}>
            <Text style={[styles.summaryLabel, { color: colors.mutedForeground }]}>Livraison</Text>
            <Text style={[styles.summaryValue, { color: colors.foreground }]}>{formatPrice(deliveryFee.toFixed(2))}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={[styles.totalLabel, { color: colors.foreground }]}>Total</Text>
            <Text style={[styles.totalValue, { color: colors.primary }]}>{formatPrice(total.toFixed(2))}</Text>
          </View>
        </View>
      </ScrollView>

      <View style={[styles.bottomBar, { backgroundColor: colors.background, borderTopColor: colors.border, paddingBottom: bottomInset + 16 }]}>
        <Pressable
          onPress={handleConfirm}
          disabled={loading || items.length === 0}
          style={({ pressed }) => [
            styles.confirmBtn,
            { backgroundColor: colors.primary, borderRadius: colors.radius, opacity: loading || items.length === 0 ? 0.6 : pressed ? 0.85 : 1 },
          ]}
        >
          {loading ? (
            <ActivityIndicator color={colors.primaryForeground} />
          ) : (
            <>
              <Ionicons name="checkmark-circle-outline" size={20} color={colors.primaryForeground} />
              <Text style={[styles.confirmBtnText, { color: colors.primaryForeground }]}>
                Confirmer · {formatPrice(total.toFixed(2))}
              </Text>
            </>
          )}
        </Pressable>
      </View>
    </KeyboardAvoidingView>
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
  content: { paddingHorizontal: 20, gap: 24 },
  section: { gap: 12 },
  sectionTitle: { fontSize: 18, fontFamily: 'Inter_700Bold' },
  fields: { gap: 14 },
  label: { fontSize: 14, fontFamily: 'Inter_500Medium', marginBottom: 8 },
  input: { height: 50, borderWidth: 1.5, paddingHorizontal: 16, fontSize: 15, fontFamily: 'Inter_400Regular' },
  textarea: { height: 90, paddingTop: 14, textAlignVertical: 'top' },
  error: { fontSize: 12, fontFamily: 'Inter_400Regular', marginTop: 4 },
  paymentOptions: { gap: 10 },
  paymentOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
    borderWidth: 2,
  },
  paymentLabel: { flex: 1, fontSize: 15, fontFamily: 'Inter_500Medium' },
  summary: { padding: 16, borderWidth: 1, gap: 12 },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  summaryItemName: { flex: 1, fontSize: 13, fontFamily: 'Inter_400Regular', marginRight: 8 },
  summaryItemPrice: { fontSize: 13, fontFamily: 'Inter_500Medium' },
  summaryLabel: { fontSize: 14, fontFamily: 'Inter_400Regular' },
  summaryValue: { fontSize: 14, fontFamily: 'Inter_500Medium' },
  divider: { height: 1 },
  totalLabel: { fontSize: 16, fontFamily: 'Inter_700Bold' },
  totalValue: { fontSize: 20, fontFamily: 'Inter_700Bold' },
  bottomBar: { paddingHorizontal: 20, paddingTop: 12, borderTopWidth: 1 },
  confirmBtn: { height: 54, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  confirmBtnText: { fontSize: 16, fontFamily: 'Inter_600SemiBold' },
});
