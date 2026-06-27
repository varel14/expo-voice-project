import React from 'react';
import { View, Text, Image, TouchableOpacity } from 'react-native';
import { Category } from '../../types';

interface CategoryCardProps {
  category: Category;
  onPress: (category: Category) => void;
  variant?: 'grid' | 'horizontal';
}

const categoryImages: Record<string, string> = {
  'Épicerie': 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=200',
  'Boissons': 'https://images.unsplash.com/photo-1544145945-f90425340c7e?w=200',
  'Fruits': 'https://images.unsplash.com/photo-1619566636858-adf3ef46400b?w=200',
  'Collations': 'https://images.unsplash.com/photo-1566478989037-eec170784d0b?w=200',
  'Produits laitiers': 'https://images.unsplash.com/photo-1563636619-e9143da7973b?w=200',
  'Boulangerie': 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=200',
  'Smartphones': 'https://images.unsplash.com/photo-1595941069915-4ebc5197c14a?w=200',
  'Ordinateurs': 'https://images.unsplash.com/photo-1763905181401-4f337fe4d651?w=200',
  'Audio': 'https://plus.unsplash.com/premium_photo-1678099940967-73fe30680949?w=200',
  'Accessoires': 'https://images.unsplash.com/photo-1558376679-dc708aa993dc?w=200',
  'Gaming': 'https://images.unsplash.com/photo-1587843618590-dd2f6ea2ccf2?w=200',
  'Maison Connectée': 'https://plus.unsplash.com/premium_photo-1661962493427-910e3333cf5a?w=200',
};

export const CategoryCard: React.FC<CategoryCardProps> = ({
  category,
  onPress,
  variant = 'horizontal',
}) => {
  const imageUrl = categoryImages[category.name] || 'https://via.placeholder.com/100';

  if (variant === 'grid') {
    return (
      <TouchableOpacity
        onPress={() => onPress(category)}
        className="flex-1 m-2"
        activeOpacity={0.9}
      >
        <View className="bg-white rounded-card overflow-hidden shadow-sm">
          <Image
            source={{ uri: imageUrl }}
            className="w-full h-28"
            resizeMode="cover"
          />
          <View className="p-3">
            <Text className="text-sm font-semibold text-foreground text-center">
              {category.name}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      onPress={() => onPress(category)}
      className="mr-4 items-center"
      activeOpacity={0.9}
    >
      <View className="w-20 h-20 rounded-card overflow-hidden shadow-sm">
        <Image
          source={{ uri: imageUrl }}
          className="w-full h-full"
          resizeMode="cover"
        />
      </View>
      <Text className="text-xs font-medium text-foreground mt-2 text-center">
        {category.name}
      </Text>
    </TouchableOpacity>
  );
};
