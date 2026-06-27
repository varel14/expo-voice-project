import React, { useState } from 'react';
import { View, Text, FlatList, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRoute, useNavigation } from '@react-navigation/native';
import { useProducts } from '../../hooks/useProducts';
import { ProductCard } from '../../components/cards/ProductCard';
import { ProductCardSkeleton } from '../../components/ui/SkeletonLoader';
import { EmptyState } from '../../components/ui/EmptyState';
import { AppHeader } from '../../components/ui/AppHeader';
import { SearchBar } from '../../components/ui/SearchBar';
import { DEFAULT_STORE_ID } from '../../constants/config';

const filters = ['Tout', 'Populaire', 'Le plus récent', 'Prix : Croissant', 'Prix : Décroissant'];

export const ProductListingScreen: React.FC = () => {
  const route = useRoute<any>();
  const navigation = useNavigation<any>();
  const { categoryId, categoryName, search } = route.params || {};

  const [searchQuery, setSearchQuery] = useState(search || '');
  const [activeFilter, setActiveFilter] = useState('Tout');

  const { data: productsData, isLoading } = useProducts({
    storeId: DEFAULT_STORE_ID,
    categoryId,
    search: searchQuery || undefined,
    limit: 20,
  });

  const products = productsData?.data || [];

  const handleProductPress = (product: any) => {
    navigation.navigate('ProductDetails', { productId: product.id });
  };

  const title = categoryName || (searchQuery ? 'Résultats de la recherche' : 'Tous les produits');

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-white">
      <AppHeader title={title} showBack onBack={() => navigation.goBack()} />

      <SearchBar
        value={searchQuery}
        onChangeText={setSearchQuery}
        placeholder="Rechercher des produits..."
        onClear={() => setSearchQuery('')}
      />

      {/* Filter Chips */}
      <View className="px-4 mb-4">
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={filters}
          renderItem={({ item }) => (
            <TouchableOpacity
              onPress={() => setActiveFilter(item)}
              className={`mr-2 px-4 py-2 rounded-full ${
                activeFilter === item ? 'bg-primary' : 'bg-secondary'
              }`}
            >
              <Text
                className={`text-sm font-medium ${
                  activeFilter === item ? 'text-white' : 'text-foreground'
                }`}
              >
                {item}
              </Text>
            </TouchableOpacity>
          )}
          keyExtractor={(item) => item}
        />
      </View>

      <FlatList
        data={isLoading ? Array.from({ length: 6 }) : products}
        renderItem={({ item }) => {
          if (isLoading) {
            return <ProductCardSkeleton />;
          }
          return (
            <ProductCard
              product={item as any}
              onPress={handleProductPress}
            />
          );
        }}
        keyExtractor={(item, index) => (item as any)?.id || `skeleton-${index}`}
        numColumns={2}
        contentContainerStyle={{ padding: 8, paddingBottom: 24 }}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          !isLoading ? (
            <EmptyState
              icon="search-outline"
              title="Aucun produit trouvé"
              message="Nous n'avons rien trouvé correspondant à votre recherche."
              actionLabel="Effacer les filtres"
              onAction={() => setSearchQuery('')}
            />
          ) : null
        }
      />
    </SafeAreaView>
  );
};
