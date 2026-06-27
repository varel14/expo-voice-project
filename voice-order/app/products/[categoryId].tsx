import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import React from 'react';
import {
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ProductCard } from '@/components/ProductCard';
import { getCategoryById, getProductsByCategory } from '@/data/mockData';
import { useColors } from '@/hooks/useColors';

export default function ProductListingScreen() {
  const { categoryId } = useLocalSearchParams<{ categoryId: string }>();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const topInset = Platform.OS === 'web' ? 67 : insets.top;

  const category = getCategoryById(categoryId ?? '');
  const products = getProductsByCategory(categoryId ?? '');

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topInset + 16 }]}>
        <Pressable onPress={() => router.back()} hitSlop={12} style={styles.back}>
          <Ionicons name="arrow-back" size={24} color={colors.foreground} />
        </Pressable>
        <View>
          <Text style={[styles.title, { color: colors.foreground }]}>{category?.name ?? 'Produits'}</Text>
          <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
            {products.length} produit{products.length !== 1 ? 's' : ''}
          </Text>
        </View>
      </View>

      <FlatList
        data={products}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        scrollEnabled={products.length > 0}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="basket-outline" size={56} color={colors.border} />
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
              Aucun produit dans cette catégorie
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <ProductCard
            product={item}
            horizontal
            onPress={() => router.push({ pathname: '/products/detail/[id]', params: { id: item.id } })}
          />
        )}
        ListFooterComponent={<View style={{ height: 100 }} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { paddingHorizontal: 20, paddingBottom: 16, gap: 12 },
  back: { marginBottom: 4 },
  title: { fontSize: 24, fontFamily: 'Inter_700Bold' },
  subtitle: { fontSize: 14, fontFamily: 'Inter_400Regular' },
  list: { paddingHorizontal: 20 },
  empty: {
    alignItems: 'center',
    paddingTop: 80,
    gap: 12,
  },
  emptyText: { fontSize: 15, fontFamily: 'Inter_400Regular' },
});
