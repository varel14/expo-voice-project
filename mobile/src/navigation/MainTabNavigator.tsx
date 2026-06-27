import React from 'react';
import { View, TouchableOpacity, Text } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { HomeScreen } from '../screens/home/HomeScreen';
import { CategoriesScreen } from '../screens/categories/CategoriesScreen';
import { OrdersScreen } from '../screens/orders/OrdersScreen';
import { ProfileScreen } from '../screens/profile/ProfileScreen';
import { VoiceScreen } from '../screens/voice/VoiceScreen';
import { ProductListingScreen } from '../screens/products/ProductListingScreen';
import { ProductDetailsScreen } from '../screens/products/ProductDetailsScreen';
import { CartScreen } from '../screens/cart/CartScreen';
import { CheckoutScreen } from '../screens/cart/CheckoutScreen';
import { OrderDetailsScreen } from '../screens/orders/OrderDetailsScreen';
import OrderValidationScreen from '../screens/orders/OrderValidationScreen';
import { VoiceButton } from '../components/ui/VoiceButton';

const Tab = createBottomTabNavigator();
const HomeStack = createNativeStackNavigator();
const OrdersStack = createNativeStackNavigator();

function HomeStackNavigator() {
  return (
    <HomeStack.Navigator screenOptions={{ headerShown: false }}>
      <HomeStack.Screen name="HomeMain" component={HomeScreen} />
      <HomeStack.Screen name="ProductListing" component={ProductListingScreen} />
      <HomeStack.Screen name="ProductDetails" component={ProductDetailsScreen} />
      <HomeStack.Screen name="Cart" component={CartScreen} />
      <HomeStack.Screen name="Checkout" component={CheckoutScreen} />
      {/* <HomeStack.Screen name="OrderValidation" component={OrderValidationScreen} /> */}
    </HomeStack.Navigator>
  );
}

function OrdersStackNavigator() {
  return (
    <OrdersStack.Navigator screenOptions={{ headerShown: false }}>
      <OrdersStack.Screen name="OrdersMain" component={OrdersScreen} />
      <OrdersStack.Screen name="OrderDetails" component={OrderDetailsScreen} />
    </OrdersStack.Navigator>
  );
}

function CustomTabBar({ state, descriptors, navigation }: any) {
  return (
    <View className="flex-row bg-white border-t border-gray-100 px-2 pb-6 pt-2">
      {state.routes.map((route: any, index: number) => {
        const { options } = descriptors[route.key];
        const isFocused = state.index === index;

        const onPress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });
          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name);
          }
        };

        if (route.name === 'Voice') {
          return (
            <View key={route.key} className="flex-1 items-center justify-center">
              <VoiceButton
                onPress={() => navigation.navigate('Voice')}
                isListening={false}
                size="lg"
              />
            </View>
          );
        }

        const icons: Record<string, string> = {
          Accueil: 'home',
          Catégories: 'grid',
          Commandes: 'receipt',
          Profil: 'person',
        };

        return (
          <TouchableOpacity
            key={route.key}
            onPress={onPress}
            className="flex-1 items-center justify-center py-2"
          >
            <Ionicons
              name={isFocused ? `${icons[route.name]}` as any : `${icons[route.name]}-outline` as any}
              size={24}
              color={isFocused ? '#1B5E20' : '#9CA3AF'}
            />
            <Text
              className={`text-xs mt-1 ${isFocused ? 'text-primary font-medium' : 'text-muted'}`}
            >
              {route.name}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

export default function MainTabNavigator() {
  return (
    <Tab.Navigator
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tab.Screen name="Accueil" component={HomeStackNavigator} />
      <Tab.Screen name="Catégories" component={CategoriesScreen} />
      <Tab.Screen name="Voice" component={VoiceScreen} />
      <Tab.Screen name="Commandes" component={OrdersStackNavigator} />
      <Tab.Screen name="Profil" component={ProfileScreen} />
    </Tab.Navigator>
  );
}
