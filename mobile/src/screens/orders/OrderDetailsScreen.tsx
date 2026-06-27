import React from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRoute, useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useOrder } from '../../hooks/useOrders';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { AppHeader } from '../../components/ui/AppHeader';
import { OrderCardSkeleton } from '../../components/ui/SkeletonLoader';

const timelineSteps = [
  { status: 'PENDING', label: 'Commande confirmée', icon: 'checkmark-circle' },
  { status: 'CONFIRMED', label: 'Confirmée', icon: 'checkmark-circle' },
  { status: 'PREPARING', label: 'En préparation', icon: 'restaurant' },
  { status: 'READY', label: 'Prête', icon: 'bag-check' },
  { status: 'DELIVERING', label: 'En cours de livraison', icon: 'bicycle' },
  { status: 'DELIVERED', label: 'Livrée', icon: 'home' },
];

export const OrderDetailsScreen: React.FC = () => {
  const route = useRoute<any>();
  const navigation = useNavigation<any>();
  const { orderId } = route.params;
  const { data: orderData, isLoading } = useOrder(orderId);

  const order = orderData?.data;

  const getStepStatus = (stepStatus: string) => {
    if (!order) return 'pending';
    const orderStatusIndex = timelineSteps.findIndex((s) => s.status === order.status);
    const stepIndex = timelineSteps.findIndex((s) => s.status === stepStatus);
    if (stepIndex < orderStatusIndex) return 'completed';
    if (stepIndex === orderStatusIndex) return 'current';
    return 'pending';
  };

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 bg-white">
        <AppHeader title="Détails de la commande" showBack onBack={() => navigation.goBack()} />
        <OrderCardSkeleton />
      </SafeAreaView>
    );
  }

  if (!order) {
    return (
      <SafeAreaView className="flex-1 bg-white">
        <AppHeader title="Détails de la commande" showBack onBack={() => navigation.goBack()} />
        <View className="flex-1 items-center justify-center">
          <Text className="text-muted">Commande non trouvée</Text>
        </View>
      </SafeAreaView>
    );
  }

  const formattedDate = new Date(order.createdAt).toLocaleDateString('fr-FR', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-white">
      <AppHeader title="Détails de la commande" showBack onBack={() => navigation.goBack()} />

      <ScrollView showsVerticalScrollIndicator={false} className="flex-1">
        {/* Order Info */}
        <View className="mx-4 mt-4 p-4 bg-secondary rounded-card">
          <View className="flex-row justify-between items-center mb-2">
            <Text className="text-lg font-bold text-foreground">{order.orderNumber}</Text>
            <StatusBadge status={order.status} />
          </View>
          <Text className="text-sm text-muted">{formattedDate}</Text>
        </View>

        {/* Timeline */}
        <View className="mx-4 mt-4 p-4 bg-secondary rounded-card">
          <Text className="text-lg font-semibold text-foreground mb-4">Statut de la commande</Text>
          {timelineSteps.map((step, index) => {
            const status = getStepStatus(step.status);
            return (
              <View key={step.status} className="flex-row items-center mb-4">
                <View className="items-center">
                  <View
                    className={`w-10 h-10 rounded-full items-center justify-center ${
                      status === 'completed'
                        ? 'bg-success'
                        : status === 'current'
                        ? 'bg-primary'
                        : 'bg-gray-200'
                    }`}
                  >
                    <Ionicons
                      name={step.icon as any}
                      size={18}
                      color={status === 'pending' ? '#9CA3AF' : '#FFFFFF'}
                    />
                  </View>
                  {index < timelineSteps.length - 1 && (
                    <View
                      className={`w-0.5 h-6 mt-1 ${
                        status === 'completed' ? 'bg-success' : 'bg-gray-200'
                      }`}
                    />
                  )}
                </View>
                <Text
                  className={`ml-4 font-medium ${
                    status === 'current'
                      ? 'text-primary'
                      : status === 'completed'
                      ? 'text-foreground'
                      : 'text-muted'
                  }`}
                >
                  {step.label}
                </Text>
              </View>
            );
          })}
        </View>

        {/* Items */}
        <View className="mx-4 mt-4 p-4 bg-secondary rounded-card">
          <Text className="text-lg font-semibold text-foreground mb-3">Articles</Text>
          {order.items?.map((item) => (
            <View key={item.id} className="flex-row justify-between py-3 border-b border-gray-100">
              <View className="flex-1">
                <Text className="text-sm font-medium text-foreground">{item.productName}</Text>
                <Text className="text-xs text-muted">Qté : {item.quantity}</Text>
              </View>
              <Text className="text-sm font-medium text-foreground">{item.subtotal} fcfa</Text>
            </View>
          ))}
        </View>

        {/* Totals */}
        <View className="mx-4 mt-4 p-4 bg-secondary rounded-card mb-4">
          <Text className="text-lg font-semibold text-foreground mb-3">Résumé du paiement</Text>
          <View className="flex-row justify-between py-2">
            <Text className="text-sm text-muted">Sous-total</Text>
            <Text className="text-sm text-foreground">{order.subtotal} fcfa</Text>
          </View>
          <View className="flex-row justify-between py-2">
            <Text className="text-sm text-muted">Frais de livraison</Text>
            <Text className="text-sm text-foreground">{order.deliveryFee} fcfa</Text>
          </View>
          <View className="flex-row justify-between py-2 border-t border-gray-200 mt-2">
            <Text className="text-base font-bold text-foreground">Total</Text>
            <Text className="text-base font-bold text-primary">{order.totalAmount} fcfa</Text>
          </View>
        </View>
      </ScrollView>

      {/* Reorder Button */}
      <View className="absolute bottom-0 left-0 right-0 bg-white border-t border-gray-100 px-4 py-4">
        <TouchableOpacity className="bg-primary py-4 rounded-button items-center">
          <Text className="text-white font-semibold text-lg">Recommander</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};
