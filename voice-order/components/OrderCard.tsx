import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { formatPrice, getOrderStatusLabel } from '@/data/mockData';
import { useColors } from '@/hooks/useColors';
import type { Order } from '@/types/api';

interface OrderCardProps {
  order: Order;
  onPress: () => void;
}

function getStatusStyle(status: string, colors: ReturnType<typeof useColors>) {
  switch (status) {
    case 'DELIVERED': return { bg: colors.success + '20', text: colors.success };
    case 'CANCELLED': return { bg: colors.destructive + '20', text: colors.destructive };
    case 'DELIVERING': return { bg: colors.primary + '20', text: colors.primary };
    case 'PREPARING':
    case 'READY': return { bg: colors.accent + '20', text: colors.accent };
    case 'CONFIRMED': return { bg: colors.primary + '15', text: colors.primary };
    default: return { bg: colors.muted, text: colors.mutedForeground };
  }
}

function formatDate(isoDate: string): string {
  const date = new Date(isoDate);
  return date.toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' });
}

export function OrderCard({ order, onPress }: OrderCardProps) {
  const colors = useColors();
  const statusStyle = getStatusStyle(order.status, colors);
  const itemCount = order.items?.length ?? 0;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius, opacity: pressed ? 0.85 : 1 },
      ]}
    >
      <View style={styles.header}>
        <View>
          <Text style={[styles.orderNumber, { color: colors.foreground }]}>
            Commande #{order.orderNumber}
          </Text>
          <Text style={[styles.date, { color: colors.mutedForeground }]}>{formatDate(order.createdAt)}</Text>
        </View>
        <View style={[styles.badge, { backgroundColor: statusStyle.bg }]}>
          <Text style={[styles.badgeText, { color: statusStyle.text }]}>
            {getOrderStatusLabel(order.status)}
          </Text>
        </View>
      </View>

      <View style={[styles.divider, { backgroundColor: colors.border }]} />

      <View style={styles.footer}>
        <View style={styles.footerLeft}>
          <Ionicons name="receipt-outline" size={14} color={colors.mutedForeground} />
          <Text style={[styles.itemCount, { color: colors.mutedForeground }]}>
            {itemCount > 0 ? `${itemCount} article${itemCount > 1 ? 's' : ''}` : 'Voir les articles'}
          </Text>
        </View>
        <Text style={[styles.total, { color: colors.primary }]}>
          {formatPrice(order.totalAmount)}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    marginBottom: 12,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    padding: 16,
  },
  orderNumber: {
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
  },
  date: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    marginTop: 2,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  badgeText: {
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
  },
  divider: {
    height: 1,
    marginHorizontal: 16,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
  },
  footerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  itemCount: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
  },
  total: {
    fontSize: 16,
    fontFamily: 'Inter_700Bold',
  },
});
