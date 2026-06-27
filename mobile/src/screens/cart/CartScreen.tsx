import React from 'react';
import { View, Text, FlatList, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useCart } from '../../hooks/useCart';
import { CartItemCard } from '../../components/cards/CartItemCard';
import { EmptyState } from '../../components/ui/EmptyState';
import { FloatingCTA } from '../../components/ui/FloatingCTA';
import { AppHeader } from '../../components/ui/AppHeader';

export const CartScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const { items, totalAmount, updateQuantity, removeFromCart, clearCart } = useCart();

  const handleCheckout = () => {
    navigation.navigate('Checkout');
  };

  const handleContinueShopping = () => {
    navigation.navigate('Home');
  };

  if (items.length === 0) {
    return (
      <SafeAreaView edges={['top']} className="flex-1 bg-white">
        <AppHeader title="Panier" showBack onBack={() => navigation.goBack()} />
        <EmptyState
          icon="cart-outline"
          title="Votre panier est vide"
          message="Votre panier attend quelque chose de délicieux."
          actionLabel="Parcourir les produits"
          onAction={handleContinueShopping}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-white">
      <AppHeader
        title="Panier"
        showBack
        onBack={() => navigation.goBack()}
        rightAction={
          <TouchableOpacity onPress={clearCart}>
            <Text className="text-error text-sm">Vider</Text>
          </TouchableOpacity>
        }
      />

      <FlatList
        data={items}
        renderItem={({ item }) => (
          <CartItemCard
            item={item}
            onUpdateQuantity={updateQuantity}
            onRemove={removeFromCart}
          />
        )}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingTop: 8, paddingBottom: 140 }}
        showsVerticalScrollIndicator={false}
      />

      {/* Summary */}
      <View className="absolute bottom-0 left-0 right-0 bg-white border-t border-gray-100 px-4 py-4">
        <View className="flex-row justify-between mb-2">
          <Text className="text-muted">Sous-total</Text>
          <Text className="text-foreground">{totalAmount.toFixed(2)} fcfa</Text>
        </View>
        <View className="flex-row justify-between mb-2">
          <Text className="text-muted">Frais de livraison</Text>
          <Text className="text-foreground">2.000 fcfa</Text>
        </View>
        <View className="flex-row justify-between mb-4">
          <Text className="text-lg font-bold text-foreground">Total</Text>
          <Text className="text-lg font-bold text-primary">{(totalAmount + 2000).toFixed(2)} fcfa</Text>
        </View>
        <TouchableOpacity
          onPress={handleCheckout}
          className="bg-primary py-4 rounded-button items-center"
        >
          <Text className="text-white font-semibold text-lg">Passer à la caisse</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};
