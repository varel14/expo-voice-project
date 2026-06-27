import React from 'react';
import { View, Text, FlatList, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useCategories } from '../../hooks/useProducts';
import { CategoryCard } from '../../components/cards/CategoryCard';
import { CategorySkeleton } from '../../components/ui/SkeletonLoader';
import { AppHeader } from '../../components/ui/AppHeader';
import { DEFAULT_STORE_ID } from '../../constants/config';

export const CategoriesScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const { data: categoriesData, isLoading } = useCategories(DEFAULT_STORE_ID);

  const categories = categoriesData?.data || [];

  const handleCategoryPress = (category: any) => {
    navigation.navigate('ProductListing', { categoryId: category.id, categoryName: category.name });
  };

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-white">
      <AppHeader title="Catégories" />
      <FlatList
        data={isLoading ? Array.from({ length: 8 }) : categories}
        renderItem={({ item }) => {
          if (isLoading) {
            return (
              <View className="flex-1 m-2">
                <CategorySkeleton />
              </View>
            );
          }
          return (
            <CategoryCard
              category={item as any}
              onPress={handleCategoryPress}
              variant="grid"
            />
          );
        }}
        keyExtractor={(item, index) => (item as any)?.id || `skeleton-${index}`}
        numColumns={2}
        contentContainerStyle={{ padding: 8 }}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
};
