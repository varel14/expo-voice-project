import React from 'react';
import { View, Text, Image, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { CartItem } from '../../types';
import { QuantitySelector } from '../ui/QuantitySelector';

interface CartItemCardProps {
  item: CartItem;
  onUpdateQuantity: (itemId: string, quantity: number) => void;
  onRemove: (itemId: string) => void;
}

export const CartItemCard: React.FC<CartItemCardProps> = ({
  item,
  onUpdateQuantity,
  onRemove,
}) => {
  return (
    <View className="flex-row items-center bg-white rounded-card p-4 mx-4 mb-3 shadow-sm">
      <Image
        source={{ uri: 'https://via.placeholder.com/80' }}
        className="w-20 h-20 rounded-lg"
        resizeMode="cover"
      />
      <View className="flex-1 ml-4">
        <Text className="text-base font-medium text-foreground" numberOfLines={1}>
          {item.product?.name || 'Produit'}
        </Text>
        <Text className="text-sm text-muted mt-1">
          {item.unitPrice} fcfa chaque
        </Text>
        <View className="flex-row items-center justify-between mt-2">
          <QuantitySelector
            quantity={item.quantity}
            onIncrease={() => onUpdateQuantity(item.id, item.quantity + 1)}
            onDecrease={() => onUpdateQuantity(item.id, item.quantity - 1)}
            size="sm"
          />
          <Text className="text-lg font-bold text-foreground">
            {item.subtotal} fcfa
          </Text>
        </View>
      </View>
      <TouchableOpacity
        onPress={() => onRemove(item.id)}
        className="ml-2 p-2"
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
      >
        <Ionicons name="trash-outline" size={20} color="#EF4444" />
      </TouchableOpacity>
    </View>
  );
};
