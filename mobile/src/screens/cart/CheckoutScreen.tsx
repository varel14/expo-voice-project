import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useCart } from '../../hooks/useCart';
import { useCreateOrder } from '../../hooks/useOrders';
import { useAuthStore } from '../../store/authStore';
import { AppHeader } from '../../components/ui/AppHeader';
import { FloatingCTA } from '../../components/ui/FloatingCTA';
import Toast from 'react-native-toast-message';
import { DEFAULT_STORE_ID } from '../../constants/config';

export const CheckoutScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const { cart, items, totalAmount, clearCart } = useCart();
  const createOrder = useCreateOrder();
  const user = useAuthStore((state) => state.user);

  const [notes, setNotes] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const deliveryFee = 2.99;
  const finalTotal = totalAmount + deliveryFee;

  const isCustomer = user?.role === 'CUSTOMER';
  const customerId = isCustomer ? user?.customer?.id : undefined;
  const storeId = user?.storeId || DEFAULT_STORE_ID;
  const cartId = cart?.id;

  const handlePlaceOrder = async () => {
    if (!deliveryAddress.trim()) {
      Toast.show({ type: 'error', text1: 'Veuillez saisir une adresse de livraison' });
      return;
    }

    if (!cartId) {
      Toast.show({ type: 'error', text1: 'Panier introuvable' });
      return;
    }

    setIsProcessing(true);
    try {
      const result = await createOrder.mutateAsync({
        storeId,
        customerId: customerId || 'walk-in-customer',
        cartId,
        deliveryFee,
        notes: notes || undefined,
      });

      if (result.success) {
        clearCart();
        Toast.show({ type: 'success', text1: 'Commande passée avec succès !' });
        navigation.navigate('OrderValidation', { order: result.data });
      }
    } catch (error) {
      Toast.show({ type: 'error', text1: 'Échec de la commande' });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-white">
      <AppHeader title="Passer à la caisse" showBack onBack={() => navigation.goBack()} />

      <ScrollView showsVerticalScrollIndicator={false} className="flex-1">
        {/* Order Items Summary */}
        <View className="mx-4 mt-4 p-4 bg-secondary rounded-card">
          <Text className="text-lg font-semibold text-foreground mb-3">Résumé de la commande</Text>
          {items.map((item) => (
            <View key={item.id} className="flex-row justify-between py-2">
              <Text className="text-sm text-foreground flex-1" numberOfLines={1}>
                {item.product?.name} x{item.quantity}
              </Text>
              <Text className="text-sm font-medium text-foreground">{item.subtotal} fcfa</Text>
            </View>
          ))}
        </View>

        {/* Delivery Address */}
        <View className="mx-4 mt-4 p-4 bg-secondary rounded-card">
          <Text className="text-lg font-semibold text-foreground mb-3">Adresse de livraison</Text>
          <TextInput
            value={deliveryAddress}
            onChangeText={setDeliveryAddress}
            placeholder="Saisissez votre adresse de livraison"
            multiline
            numberOfLines={3}
            className="bg-white rounded-input px-4 py-3 text-foreground"
            textAlignVertical="top"
          />
        </View>

        {/* Notes */}
        <View className="mx-4 mt-4 p-4 bg-secondary rounded-card">
          <Text className="text-lg font-semibold text-foreground mb-3">Remarques</Text>
          <TextInput
            value={notes}
            onChangeText={setNotes}
            placeholder="Des instructions spéciales ?"
            multiline
            numberOfLines={2}
            className="bg-white rounded-input px-4 py-3 text-foreground"
            textAlignVertical="top"
          />
        </View>

        {/* Payment Method */}
        <View className="mx-4 mt-4 p-4 bg-secondary rounded-card mb-4">
          <Text className="text-lg font-semibold text-foreground mb-3">Moyen de paiement</Text>
          <TouchableOpacity className="flex-row items-center bg-white rounded-input p-4">
            <Ionicons name="card-outline" size={24} color="#1B5E20" />
            <Text className="ml-3 text-foreground flex-1">Carte de crédit</Text>
            <Ionicons name="chevron-forward" size={20} color="#6B7280" />
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Floating CTA */}
      <FloatingCTA
        label={isProcessing ? 'Commande en cours...' : 'Passer la commande'}
        onPress={handlePlaceOrder}
        disabled={isProcessing}
        secondaryLabel="Total"
        secondaryAmount={`${finalTotal.toFixed(2)} fcfa`}
      />
    </SafeAreaView>
  );
};
