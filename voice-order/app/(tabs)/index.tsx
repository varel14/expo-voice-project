import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CategoryCard } from '@/components/CategoryCard';
import { ProductCard } from '@/components/ProductCard';
import { useAuth } from '@/contexts/AuthContext';
import { useCart } from '@/contexts/CartContext';
import {
  CATEGORIES,
  FEATURED_PRODUCT_IDS,
  getProductById,
} from '@/data/mockData';
import { useColors } from '@/hooks/useColors';

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { totalItems } = useCart();

  const topInset = Platform.OS === 'web' ? 67 : insets.top;
  const firstName = user?.firstName ?? 'là';

  const featuredProducts = FEATURED_PRODUCT_IDS
    .map((id) => getProductById(id))
    .filter(Boolean) as NonNullable<ReturnType<typeof getProductById>>[];

  return (
    <ScrollView
      style={[styles.root, { backgroundColor: colors.background }]}
      contentContainerStyle={[styles.content, { paddingTop: topInset + 16 }]}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={[styles.greeting, { color: colors.mutedForeground }]}>Bonjour,</Text>
          <Text style={[styles.name, { color: colors.foreground }]}>{firstName}</Text>
        </View>
        <Pressable
          onPress={() => router.push('/cart')}
          style={({ pressed }) => [
            styles.cartBtn,
            { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius, opacity: pressed ? 0.8 : 1 },
          ]}
        >
          <Ionicons name="bag-outline" size={22} color={colors.foreground} />
          {totalItems > 0 && (
            <View style={[styles.badge, { backgroundColor: colors.primary }]}>
              <Text style={[styles.badgeText, { color: colors.primaryForeground }]}>{totalItems}</Text>
            </View>
          )}
        </Pressable>
      </View>

      {/* Hero Banner */}
      <Pressable
        onPress={() => router.push('/(tabs)/voice')}
        style={({ pressed }) => [
          styles.banner,
          { backgroundColor: colors.primary, borderRadius: colors.radius + 4, opacity: pressed ? 0.9 : 1 },
        ]}
      >
        <View style={styles.bannerContent}>
          <Text style={[styles.bannerLabel, { color: colors.primaryForeground + 'BB' }]}>
            Nouveau
          </Text>
          <Text style={[styles.bannerTitle, { color: colors.primaryForeground }]}>
            Commandez à la voix
          </Text>
          <Text style={[styles.bannerDesc, { color: colors.primaryForeground + 'CC' }]}>
            Parlez à notre assistant IA pour commander
          </Text>
        </View>
        <View style={[styles.bannerIcon, { backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: 36 }]}>
          <Ionicons name="mic" size={40} color={colors.primaryForeground} />
        </View>
      </Pressable>

      {/* Categories */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Catégories</Text>
          <Pressable onPress={() => router.push('/(tabs)/categories')}>
            <Text style={[styles.seeAll, { color: colors.primary }]}>Voir tout</Text>
          </Pressable>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hScroll}>
          {CATEGORIES.map((cat) => (
            <CategoryCard
              key={cat.id}
              category={cat}
              size="small"
              onPress={() => router.push({ pathname: '/products/[categoryId]', params: { categoryId: cat.id } })}
            />
          ))}
        </ScrollView>
      </View>

      {/* Featured Products */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Produits vedettes</Text>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hScroll}>
          {featuredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onPress={() => router.push({ pathname: '/products/detail/[id]', params: { id: product.id } })}
            />
          ))}
        </ScrollView>
      </View>

      <View style={{ height: 100 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { paddingHorizontal: 20, gap: 24 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  greeting: { fontSize: 14, fontFamily: 'Inter_400Regular' },
  name: { fontSize: 22, fontFamily: 'Inter_700Bold' },
  cartBtn: {
    width: 46,
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -4,
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: { fontSize: 10, fontFamily: 'Inter_700Bold' },
  banner: {
    padding: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 120,
  },
  bannerContent: { flex: 1, gap: 4 },
  bannerLabel: { fontSize: 12, fontFamily: 'Inter_600SemiBold', textTransform: 'uppercase', letterSpacing: 1 },
  bannerTitle: { fontSize: 20, fontFamily: 'Inter_700Bold' },
  bannerDesc: { fontSize: 13, fontFamily: 'Inter_400Regular' },
  bannerIcon: {
    width: 72,
    height: 72,
    alignItems: 'center',
    justifyContent: 'center',
  },
  section: { gap: 14 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sectionTitle: { fontSize: 18, fontFamily: 'Inter_700Bold' },
  seeAll: { fontSize: 14, fontFamily: 'Inter_500Medium' },
  hScroll: { paddingRight: 20 },
});
