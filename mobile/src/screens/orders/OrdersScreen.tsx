import React, { useState } from 'react';
import { View, Text, FlatList, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useOrders } from '../../hooks/useOrders';
import { useAuthStore } from '../../store/authStore';
import { OrderCard } from '../../components/cards/OrderCard';
import { OrderCardSkeleton } from '../../components/ui/SkeletonLoader';
import { EmptyState } from '../../components/ui/EmptyState';
import { AppHeader } from '../../components/ui/AppHeader';
import { StatusBadge } from '../../components/ui/StatusBadge';

const tabs = ['Actives', 'Terminées', 'Annulées'];

export const OrdersScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const [activeTab, setActiveTab] = useState('Actives');
  const user = useAuthStore((state) => state.user);

  const statusMap: Record<string, string> = {
    Actives: 'PENDING,CONFIRMED,PREPARING,READY,DELIVERING',
    Terminées: 'DELIVERED',
    Annulées: 'CANCELLED',
  };

  const isCustomer = user?.role === 'CUSTOMER';

  const { data: ordersData, isLoading } = useOrders({
    status: statusMap[activeTab],
    limit: 20,
    ...(isCustomer && user?.customer?.id ? { customerId: user.customer.id } : {}),
    ...(!isCustomer && user?.storeId ? { storeId: user.storeId } : {}),
  });

  const orders = ordersData?.data || [];

  const handleOrderPress = (order: any) => {
    navigation.navigate('OrderDetails', { orderId: order.id });
  };

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-white">
      <AppHeader title="Commandes" />

      {/* Tabs */}
      <View className="flex-row px-4 mb-4">
        {tabs.map((tab) => (
          <TouchableOpacity
            key={tab}
            onPress={() => setActiveTab(tab)}
            className={`flex-1 py-3 items-center border-b-2 ${
              activeTab === tab ? 'border-primary' : 'border-transparent'
            }`}
          >
            <Text
              className={`font-medium ${
                activeTab === tab ? 'text-primary' : 'text-muted'
              }`}
            >
              {tab}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={isLoading ? Array.from({ length: 4 }) : orders}
        renderItem={({ item }) => {
          if (isLoading) return <OrderCardSkeleton />;
          return <OrderCard order={item as any} onPress={handleOrderPress} />;
        }}
        keyExtractor={(item, index) => (item as any)?.id || `skeleton-${index}`}
        contentContainerStyle={{ paddingTop: 8, paddingBottom: 24 }}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          !isLoading ? (
            <EmptyState
              icon="receipt-outline"
              title={`Aucune commande ${activeTab.toLowerCase()}`}
              message={
                activeTab === 'Actives'
                  ? "Vous n'avez aucune commande active."
                  : activeTab === 'Terminées'
                  ? "Vous n'avez encore terminé aucune commande."
                  : 'Aucune commande annulée.'
              }
              actionLabel="Commencer les achats"
              onAction={() => navigation.navigate('Home')}
            />
          ) : null
        }
      />
    </SafeAreaView>
  );
};
