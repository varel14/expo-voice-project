import React from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../../store/authStore';

const menuItems = [
  { icon: 'receipt-outline', label: 'Historique des commandes', screen: 'Orders' },
  { icon: 'location-outline', label: 'Adresses', screen: 'Addresses' },
  { icon: 'card-outline', label: 'Moyens de paiement', screen: 'PaymentMethods' },
  { icon: 'notifications-outline', label: 'Notifications', screen: 'Notifications' },
  { icon: 'help-circle-outline', label: 'Aide et support', screen: 'Help' },
  { icon: 'settings-outline', label: 'Paramètres', screen: 'Settings' },
];

export const ProfileScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const { user, logout } = useAuthStore();

  const handleLogout = async () => {
    await logout();
  };

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-secondary">
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Profile Card */}
        <View className="mx-4 mt-4 p-6 bg-white rounded-card shadow-sm">
          <View className="flex-row items-center">
            <View className="w-16 h-16 rounded-full bg-primary items-center justify-center">
              <Text className="text-white text-2xl font-bold">
                {user?.firstName?.[0] || 'G'}
                {user?.lastName?.[0] || ''}
              </Text>
            </View>
            <View className="ml-4 flex-1">
              <Text className="text-xl font-bold text-foreground">
                {user?.firstName} {user?.lastName}
              </Text>
              <Text className="text-muted text-sm">{user?.email}</Text>
            </View>
          </View>
        </View>

        {/* Menu Items */}
        <View className="mx-4 mt-4 bg-white rounded-card overflow-hidden">
          {menuItems.map((item, index) => (
            <TouchableOpacity
              key={item.label}
              onPress={() => navigation.navigate(item.screen)}
              className={`flex-row items-center px-6 py-4 ${
                index < menuItems.length - 1 ? 'border-b border-gray-100' : ''
              }`}
            >
              <Ionicons name={item.icon as any} size={22} color="#1B5E20" />
              <Text className="flex-1 ml-4 text-base text-foreground">{item.label}</Text>
              <Ionicons name="chevron-forward" size={20} color="#6B7280" />
            </TouchableOpacity>
          ))}
        </View>

        {/* Logout */}
        <TouchableOpacity
          onPress={handleLogout}
          className="mx-4 mt-4 mb-8 bg-white rounded-card p-4 items-center flex-row justify-center"
        >
          <Ionicons name="log-out-outline" size={22} color="#EF4444" />
          <Text className="text-error font-semibold ml-2">Déconnexion</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};
