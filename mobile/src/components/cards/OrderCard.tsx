import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Order } from '../../types';
import { StatusBadge } from '../ui/StatusBadge';

interface OrderCardProps {
  order: Order;
  onPress: (order: Order) => void;
}

export const OrderCard: React.FC<OrderCardProps> = ({ order, onPress }) => {
  const formattedDate = new Date(order.createdAt).toLocaleDateString('fr-FR', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <TouchableOpacity
      onPress={() => onPress(order)}
      className="mx-4 mb-4 bg-white rounded-card p-4 shadow-sm"
      activeOpacity={0.9}
    >
      <View className="flex-row justify-between items-start mb-3">
        <View>
          <Text className="text-sm font-semibold text-foreground">
            {order.orderNumber}
          </Text>
          <Text className="text-xs text-muted mt-1">{formattedDate}</Text>
        </View>
        <StatusBadge status={order.status} size="sm" />
      </View>

      <View className="flex-row justify-between items-center">
        <View className="flex-row items-center">
          <Ionicons name="receipt-outline" size={16} color="#6B7280" />
          <Text className="text-sm text-muted ml-2">
            {order.items?.length || 0} articles
          </Text>
        </View>
        <Text className="text-lg font-bold text-foreground">
          {order.totalAmount} fcfa
        </Text>
      </View>
    </TouchableOpacity>
  );
};
