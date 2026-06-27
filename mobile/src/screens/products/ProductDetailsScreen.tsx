import React, { useState } from 'react';
import { View, Text, Image, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRoute, useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useProduct } from '../../hooks/useProducts';
import { useCart } from '../../hooks/useCart';
import { QuantitySelector } from '../../components/ui/QuantitySelector';
import { AppHeader } from '../../components/ui/AppHeader';
import { ProductCardSkeleton } from '../../components/ui/SkeletonLoader';

export const ProductDetailsScreen: React.FC = () => {
  const route = useRoute<any>();
  const navigation = useNavigation<any>();
  const { productId } = route.params;
  const { data: productData, isLoading } = useProduct(productId);
  const { addToCart } = useCart();

  const [quantity, setQuantity] = useState(1);
  const [selectedVariant, setSelectedVariant] = useState<string | null>(null);

  const product = productData?.data;

  const handleAddToCart = async () => {
    if (product) {
      await addToCart(product, quantity);
      navigation.navigate('Cart');
    }
  };

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 bg-white">
        <AppHeader title="Produit" showBack onBack={() => navigation.goBack()} />
        <ProductCardSkeleton />
      </SafeAreaView>
    );
  }

  if (!product) {
    return (
      <SafeAreaView className="flex-1 bg-white">
        <AppHeader title="Produit" showBack onBack={() => navigation.goBack()} />
        <View className="flex-1 items-center justify-center">
          <Text className="text-muted">Produit non trouvé</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-white">
      <AppHeader title="Détails du produit" showBack onBack={() => navigation.goBack()} />

      <ScrollView showsVerticalScrollIndicator={false}>
        <Image
          source={{ uri: product.imageUrl || 'https://via.placeholder.com/400' }}
          className="w-full h-80"
          resizeMode="cover"
        />

        <View className="px-4 py-6">
          <Text className="text-2xl font-bold text-foreground">{product.name}</Text>
          <Text className="text-3xl font-bold text-primary mt-2">${product.price}</Text>

          {product.description && (
            <Text className="text-base text-muted mt-4 leading-6">{product.description}</Text>
          )}

          {/* Variants */}
          {product.variants && product.variants.length > 0 && (
            <View className="mt-6">
              <Text className="text-lg font-semibold text-foreground mb-3">Options</Text>
              <View className="flex-row flex-wrap">
                {product.variants.map((variant) => (
                  <TouchableOpacity
                    key={variant.id}
                    onPress={() => setSelectedVariant(variant.id)}
                    className={`mr-2 mb-2 px-4 py-2 rounded-full border ${
                      selectedVariant === variant.id
                        ? 'border-primary bg-primary/10'
                        : 'border-gray-200 bg-white'
                    }`}
                  >
                    <Text
                      className={`text-sm font-medium ${
                        selectedVariant === variant.id ? 'text-primary' : 'text-foreground'
                      }`}
                    >
                      {variant.name} - {variant.price} fcfa
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}

          {/* Stock Info */}
          {product.inventory && (
            <View className="mt-4 flex-row items-center">
              <Ionicons
                name={product.inventory.quantityAvailable > 0 ? 'checkmark-circle' : 'close-circle'}
                size={20}
                color={product.inventory.quantityAvailable > 0 ? '#10B981' : '#EF4444'}
              />
              <Text className="ml-2 text-sm text-muted">
                {product.inventory.quantityAvailable > 0
                  ? `${product.inventory.quantityAvailable} en stock`
                  : 'En rupture de stock'}
              </Text>
            </View>
          )}

          {/* Quantity */}
          <View className="mt-6">
            <Text className="text-lg font-semibold text-foreground mb-3">Quantité</Text>
            <QuantitySelector
              quantity={quantity}
              onIncrease={() => setQuantity(q => q + 1)}
              onDecrease={() => setQuantity(q => Math.max(1, q - 1))}
            />
          </View>
        </View>
      </ScrollView>

      {/* Sticky CTA */}
      <View className="absolute bottom-0 left-0 right-0 bg-white border-t border-gray-100 px-4 py-4">
        <TouchableOpacity
          onPress={handleAddToCart}
          className="bg-primary py-4 rounded-button items-center flex-row justify-center"
        >
          <Ionicons name="cart-outline" size={20} color="#FFFFFF" />
          <Text className="text-white font-semibold text-lg ml-2">Ajouter au panier - {(Number(product.price) * quantity).toFixed(2)} fcfa</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};
