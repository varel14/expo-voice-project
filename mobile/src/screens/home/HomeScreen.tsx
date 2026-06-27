import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { useAuthStore } from '../../store/authStore';
import { useProducts, useCategories } from '../../hooks/useProducts';
import { useCart } from '../../hooks/useCart';
import { ProductCard } from '../../components/cards/ProductCard';
import { CategoryCard } from '../../components/cards/CategoryCard';
import { SearchBar } from '../../components/ui/SearchBar';
import { ProductCardSkeleton, CategorySkeleton } from '../../components/ui/SkeletonLoader';
import { EmptyState } from '../../components/ui/EmptyState';
import { mockProducts } from '../../constants/mockData';
import { DEFAULT_STORE_ID } from '../../constants/config';

export const HomeScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const user = useAuthStore((state) => state.user);
  const { itemCount } = useCart();
  const [searchQuery, setSearchQuery] = useState('');

  const { data: productsData, isLoading: productsLoading } = useProducts({
    storeId: DEFAULT_STORE_ID,
    limit: 10,
  });

  const { data: categoriesData, isLoading: categoriesLoading } = useCategories(DEFAULT_STORE_ID);

  const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Bonjour';
    if (hour < 18) return 'Bon après-midi';
    return 'Bonsoir';
  };

  const handleSearch = () => {
    if (searchQuery.trim()) {
      navigation.navigate('ProductListing', { search: searchQuery });
    }
  };

  const handleProductPress = (product: any) => {
    navigation.navigate('ProductDetails', { productId: product.id });
  };

  const handleCategoryPress = (category: any) => {
    navigation.navigate('ProductListing', { categoryId: category.id, categoryName: category.name });
  };

  const handleCartPress = () => {
    navigation.navigate('Cart');
  };

  const products = productsData?.data || mockProducts;
  const categories = categoriesData?.data || [];

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-white">
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="px-4 pt-2 pb-4">
          <View className="flex-row justify-between items-center mb-4">
            <View>
              <Text className="text-sm text-muted">{greeting()}</Text>
              <Text className="text-xl font-bold text-foreground">
                {user?.firstName ? `Salut, ${user.firstName}` : 'Bienvenue!'}
              </Text>
            </View>
            <TouchableOpacity
              onPress={handleCartPress}
              className="w-10 h-10 rounded-full bg-secondary items-center justify-center relative"
            >
              <Ionicons name="cart-outline" size={22} color="#1A1A1A" />
              {itemCount > 0 && (
                <View className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-error items-center justify-center">
                  <Text className="text-white text-xs font-bold">{itemCount}</Text>
                </View>
              )}
            </TouchableOpacity>
          </View>

          {/* Search */}
          <SearchBar
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSubmit={handleSearch}
            onClear={() => setSearchQuery('')}
          />
        </View>

        {/* Promotional Banner */}
        <Animated.View entering={FadeInUp.delay(100)} className="px-4 mb-6">
          <View className="bg-primary rounded-card overflow-hidden">
            <Image
              source={{ uri: 'https://images.unsplash.com/photo-1764795850248-97a5e986b242?w=600' }}
              className="w-full h-40"
              resizeMode="cover"
            />
            <View className="p-4">
              <Text className="text-white font-bold text-lg">Offres fraîches aujourd'hui</Text>
              <Text className="text-white/80 text-sm mt-1">Obtenez 20% de réduction sur tous les produits bio</Text>
            </View>
          </View>
        </Animated.View>

        {/* Categories */}
        <View className="mb-6">
          <View className="flex-row justify-between items-center px-4 mb-4">
            <Text className="text-lg font-bold text-foreground">Catégories</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Categories')}>
              <Text className="text-primary font-medium">Voir tout</Text>
            </TouchableOpacity>
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 12 }}
          >
            {categoriesLoading
              ? Array.from({ length: 6 }).map((_, i) => <CategorySkeleton key={i} />)
              : categories.map((category) => (
                  <CategoryCard
                    key={category.id}
                    category={category}
                    onPress={handleCategoryPress}
                  />
                ))}
          </ScrollView>
        </View>

        {/* Recommended Products */}
        <View className="mb-6">
          <View className="flex-row justify-between items-center px-4 mb-4">
            <Text className="text-lg font-bold text-foreground">Recommandé</Text>
            <TouchableOpacity onPress={() => navigation.navigate('ProductListing')}>
              <Text className="text-primary font-medium">Voir tout</Text>
            </TouchableOpacity>
          </View>
          <View className="flex-row flex-wrap px-2">
            {productsLoading
              ? Array.from({ length: 3 }).map((_, i) => <ProductCardSkeleton key={i} />)
              : products.slice(0, 3).map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onPress={handleProductPress}
                  />
                ))}
          </View>
        </View>

        {/* Popular Products */}
        <View className="mb-8">
          <Text className="text-lg font-bold text-foreground px-4 mb-4">Populaire</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 12 }}
          >
            {products.slice(0, 6).map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onPress={handleProductPress}
                variant="grid"
              />
            ))}
          </ScrollView>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};
