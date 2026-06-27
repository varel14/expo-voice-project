import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { formatPrice, getOrderStatusLabel } from '@/data/mockData';
import { useColors } from '@/hooks/useColors';
import type { Order } from '@/types/api';
import { ORDERS_KEY } from '../(tabs)/orders';

function StatusStep({ label, done, active }: { label: string; done: boolean; active: boolean }) {
  const colors = useColors();
  return (
    <View style={styles.step}>
      <View style={[styles.stepDot, {
        backgroundColor: done || active ? colors.primary : colors.border,
        borderColor: active ? colors.primary : 'transparent',
      }]}>
        {done && <Ionicons name="checkmark" size={12} color={colors.primaryForeground} />}
      </View>
      <Text style={[styles.stepLabel, { color: done || active ? colors.foreground : colors.mutedForeground }]}>
        {label}
      </Text>
    </View>
  );
}

const STATUS_STEPS = ['CONFIRMED', 'PREPARING', 'READY', 'DELIVERING', 'DELIVERED'];
const STEP_LABELS: Record<string, string> = {
  CONFIRMED: 'Confirmé',
  PREPARING: 'Préparation',
  READY: 'Prêt',
  DELIVERING: 'Livraison',
  DELIVERED: 'Livré',
};

export default function OrderDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colors = useColors();
  const insets = useSafeAreaInsets();

  const topInset = Platform.OS === 'web' ? 67 : insets.top;

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    AsyncStorage.getItem(ORDERS_KEY).then((data) => {
      if (data) {
        const orders = JSON.parse(data) as Order[];
        const found = orders.find((o) => o.id === id);
        setOrder(found ?? null);
      }
      setLoading(false);
    });
  }, [id]);

  if (loading) {
    return (
      <View style={[styles.centered, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!order) {
    return (
      <View style={[styles.centered, { backgroundColor: colors.background }]}>
        <Text style={[styles.notFound, { color: colors.mutedForeground }]}>Commande introuvable</Text>
      </View>
    );
  }

  const currentStepIdx = STATUS_STEPS.indexOf(order.status);
  const isCancelled = order.status === 'CANCELLED';

  function formatDate(iso: string) {
    return new Date(iso).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  }

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topInset + 16, backgroundColor: colors.background }]}>
        <Pressable onPress={() => router.back()} hitSlop={12}>
          <Ionicons name="arrow-back" size={24} color={colors.foreground} />
        </Pressable>
        <Text style={[styles.title, { color: colors.foreground }]}>Commande #{order.orderNumber}</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Status tracker */}
        {!isCancelled ? (
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
            <Text style={[styles.cardTitle, { color: colors.foreground }]}>Suivi de commande</Text>
            <View style={styles.steps}>
              {STATUS_STEPS.map((step, idx) => (
                <View key={step} style={styles.stepRow}>
                  <StatusStep
                    label={STEP_LABELS[step] ?? step}
                    done={currentStepIdx > idx}
                    active={currentStepIdx === idx}
                  />
                  {idx < STATUS_STEPS.length - 1 && (
                    <View style={[styles.stepLine, { backgroundColor: currentStepIdx > idx ? colors.primary : colors.border }]} />
                  )}
                </View>
              ))}
            </View>
          </View>
        ) : (
          <View style={[styles.cancelledBanner, { backgroundColor: colors.destructive + '15', borderRadius: colors.radius }]}>
            <Ionicons name="close-circle" size={24} color={colors.destructive} />
            <Text style={[styles.cancelledText, { color: colors.destructive }]}>Commande annulée</Text>
          </View>
        )}

        {/* Info */}
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
          <Text style={[styles.cardTitle, { color: colors.foreground }]}>Informations</Text>
          <View style={styles.infoRow}>
            <Text style={[styles.infoLabel, { color: colors.mutedForeground }]}>Date</Text>
            <Text style={[styles.infoValue, { color: colors.foreground }]}>{formatDate(order.createdAt)}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={[styles.infoLabel, { color: colors.mutedForeground }]}>Statut</Text>
            <Text style={[styles.infoValue, { color: colors.primary }]}>{getOrderStatusLabel(order.status)}</Text>
          </View>
          {order.payment && (
            <View style={styles.infoRow}>
              <Text style={[styles.infoLabel, { color: colors.mutedForeground }]}>Paiement</Text>
              <Text style={[styles.infoValue, { color: colors.foreground }]}>
                {order.payment.provider === 'card' ? 'Carte bancaire' : 'Espèces'} · {order.payment.status === 'PAID' ? 'Payé' : order.payment.status}
              </Text>
            </View>
          )}
          {order.notes && (
            <View style={styles.infoRow}>
              <Text style={[styles.infoLabel, { color: colors.mutedForeground }]}>Notes</Text>
              <Text style={[styles.infoValue, { color: colors.foreground }]}>{order.notes}</Text>
            </View>
          )}
        </View>

        {/* Items */}
        {order.items && order.items.length > 0 && (
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
            <Text style={[styles.cardTitle, { color: colors.foreground }]}>Articles</Text>
            {order.items.map((item, idx) => (
              <View key={item.id}>
                <View style={styles.orderItem}>
                  <View style={[styles.itemDot, { backgroundColor: colors.secondary }]}>
                    <Text style={[styles.itemQty, { color: colors.primary }]}>{item.quantity}</Text>
                  </View>
                  <Text style={[styles.itemName, { color: colors.foreground }]} numberOfLines={2}>{item.productName}</Text>
                  <Text style={[styles.itemPrice, { color: colors.foreground }]}>{formatPrice(item.subtotal)}</Text>
                </View>
                {idx < order.items!.length - 1 && <View style={[styles.divider, { backgroundColor: colors.border }]} />}
              </View>
            ))}
          </View>
        )}

        {/* Total */}
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
          <View style={styles.totalRow}>
            <Text style={[styles.totalLabel, { color: colors.mutedForeground }]}>Sous-total</Text>
            <Text style={[styles.totalValue, { color: colors.foreground }]}>{formatPrice(order.subtotal)}</Text>
          </View>
          <View style={styles.totalRow}>
            <Text style={[styles.totalLabel, { color: colors.mutedForeground }]}>Livraison</Text>
            <Text style={[styles.totalValue, { color: colors.foreground }]}>{formatPrice(order.deliveryFee)}</Text>
          </View>
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <View style={styles.totalRow}>
            <Text style={[styles.grandLabel, { color: colors.foreground }]}>Total</Text>
            <Text style={[styles.grandValue, { color: colors.primary }]}>{formatPrice(order.totalAmount)}</Text>
          </View>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  notFound: { fontSize: 16, fontFamily: 'Inter_400Regular' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  title: { fontSize: 18, fontFamily: 'Inter_700Bold' },
  content: { paddingHorizontal: 20, gap: 16 },
  card: { padding: 16, borderWidth: 1, gap: 14 },
  cardTitle: { fontSize: 16, fontFamily: 'Inter_700Bold' },
  cancelledBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 16,
  },
  cancelledText: { fontSize: 16, fontFamily: 'Inter_600SemiBold' },
  steps: { gap: 0 },
  stepRow: { alignItems: 'flex-start' },
  step: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 4 },
  stepDot: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
  },
  stepLine: { width: 2, height: 20, marginLeft: 10 },
  stepLabel: { fontSize: 14, fontFamily: 'Inter_500Medium' },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 16 },
  infoLabel: { fontSize: 14, fontFamily: 'Inter_400Regular' },
  infoValue: { fontSize: 14, fontFamily: 'Inter_500Medium', flex: 1, textAlign: 'right' },
  orderItem: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8 },
  itemDot: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  itemQty: { fontSize: 13, fontFamily: 'Inter_700Bold' },
  itemName: { flex: 1, fontSize: 14, fontFamily: 'Inter_400Regular' },
  itemPrice: { fontSize: 14, fontFamily: 'Inter_600SemiBold' },
  divider: { height: 1 },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between' },
  totalLabel: { fontSize: 14, fontFamily: 'Inter_400Regular' },
  totalValue: { fontSize: 14, fontFamily: 'Inter_500Medium' },
  grandLabel: { fontSize: 16, fontFamily: 'Inter_700Bold' },
  grandValue: { fontSize: 20, fontFamily: 'Inter_700Bold' },
});
