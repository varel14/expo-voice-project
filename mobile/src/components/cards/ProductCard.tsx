import React from 'react';
import { View, Text, Image, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Product } from '../../types';
import { useCart } from '../../hooks/useCart';

interface ProductCardProps {
  product: Product;
  onPress: (product: Product) => void;
  variant?: 'grid' | 'horizontal';
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onPress,
  variant = 'grid',
}) => {
  const { addToCart } = useCart();

  const handleAddToCart = async (e: any) => {
    e.stopPropagation();
    await addToCart(product, 1);
  };

  if (variant === 'horizontal') {
    return (
      <TouchableOpacity
        onPress={() => onPress(product)}
        className="mr-4 w-40"
        activeOpacity={0.9}
      >
        <View className="bg-white rounded-card overflow-hidden shadow-sm">
          <Image
            source={{ uri: product.imageUrl || 'https://via.placeholder.com/200' }}
            className="w-full h-32"
            resizeMode="cover"
          />
          <View className="p-3">
            <Text className="text-sm font-medium text-foreground" numberOfLines={1}>
              {product.name}
            </Text>
            <Text className="text-base font-bold text-primary mt-1">
              {product.price} fcfa
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      onPress={() => onPress(product)}
      className="flex-1 p-2"
      activeOpacity={0.9}
    >
      <View className="bg-white rounded-card overflow-hidden shadow-sm">
        <Image
          source={{ uri: product.imageUrl || 'https://via.placeholder.com/200' }}
          className="w-full h-40"
          resizeMode="cover"
        />
        <View className="p-3">
          <Text className="text-sm font-medium text-foreground" numberOfLines={2}>
            {product.name}
          </Text>
          <View className="flex-row items-center justify-between mt-2">
            <Text className="text-lg font-bold text-primary">
              {product.price} fcfa
            </Text>
            <TouchableOpacity
              onPress={handleAddToCart}
              className="w-8 h-8 rounded-full bg-primary items-center justify-center"
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Ionicons name="add" size={18} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};
