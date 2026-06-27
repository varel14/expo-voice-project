import { router } from 'expo-router';
import React from 'react';
import { FlatList, Platform, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CategoryCard } from '@/components/CategoryCard';
import { CATEGORIES } from '@/data/mockData';
import { useColors } from '@/hooks/useColors';
import type { Category } from '@/types/api';

export default function CategoriesScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const topInset = Platform.OS === 'web' ? 67 : insets.top;

  function handleCategoryPress(category: Category) {
    router.push({ pathname: '/products/[categoryId]', params: { categoryId: category.id } });
  }

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topInset + 16 }]}>
        <Text style={[styles.title, { color: colors.foreground }]}>Catégories</Text>
        <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
          {CATEGORIES.length} catégories disponibles
        </Text>
      </View>

      <FlatList
        data={CATEGORIES}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        scrollEnabled={CATEGORIES.length > 4}
        renderItem={({ item }) => (
          <View style={styles.cell}>
            <CategoryCard category={item} onPress={() => handleCategoryPress(item)} />
          </View>
        )}
        ListFooterComponent={<View style={{ height: 100 }} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 16,
    gap: 4,
  },
  title: { fontSize: 26, fontFamily: 'Inter_700Bold' },
  subtitle: { fontSize: 14, fontFamily: 'Inter_400Regular' },
  list: { paddingHorizontal: 20 },
  row: { gap: 12, marginBottom: 12 },
  cell: { flex: 1 },
});
