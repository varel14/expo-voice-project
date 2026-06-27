import type { Category, Product } from '@/types/api';

export const STORE_ID = 'store-001';

export const CATEGORIES: Category[] = [
  { id: 'cat-1', storeId: STORE_ID, name: 'Fruits & Légumes', description: 'Produits frais de saison' },
  { id: 'cat-2', storeId: STORE_ID, name: 'Boissons', description: 'Eaux, jus et sodas' },
  { id: 'cat-3', storeId: STORE_ID, name: 'Produits laitiers', description: 'Fromages, yaourts et laits' },
  { id: 'cat-4', storeId: STORE_ID, name: 'Boulangerie', description: 'Pains et viennoiseries' },
  { id: 'cat-5', storeId: STORE_ID, name: 'Épicerie', description: 'Pâtes, riz et conserves' },
  { id: 'cat-6', storeId: STORE_ID, name: 'Viandes & Poissons', description: 'Produits frais de qualité' },
];

export const CATEGORY_ICONS: Record<string, string> = {
  'cat-1': 'leaf',
  'cat-2': 'water',
  'cat-3': 'cafe',
  'cat-4': 'restaurant',
  'cat-5': 'basket',
  'cat-6': 'fish',
};

export const PRODUCTS: Product[] = [
  // Fruits & Légumes
  { id: 'p-1', storeId: STORE_ID, categoryId: 'cat-1', name: 'Pommes Fuji', description: 'Pommes croquantes et sucrées, origine France', sku: 'FRU-001', price: '1.99', currency: 'EUR', imageUrl: null, isAvailable: true },
  { id: 'p-2', storeId: STORE_ID, categoryId: 'cat-1', name: 'Bananes', description: 'Bananes mûres, 1 kg', sku: 'FRU-002', price: '1.49', currency: 'EUR', imageUrl: null, isAvailable: true },
  { id: 'p-3', storeId: STORE_ID, categoryId: 'cat-1', name: 'Tomates cerises', description: 'Tomates cerises sur vigne, barquette 250g', sku: 'FRU-003', price: '2.99', currency: 'EUR', imageUrl: null, isAvailable: true },
  { id: 'p-4', storeId: STORE_ID, categoryId: 'cat-1', name: 'Carottes', description: 'Carottes nouvelles, botte 500g', sku: 'FRU-004', price: '0.99', currency: 'EUR', imageUrl: null, isAvailable: true },
  { id: 'p-5', storeId: STORE_ID, categoryId: 'cat-1', name: 'Salade verte', description: 'Laitue fraîche, origine locale', sku: 'FRU-005', price: '1.29', currency: 'EUR', imageUrl: null, isAvailable: true },
  { id: 'p-6', storeId: STORE_ID, categoryId: 'cat-1', name: 'Courgettes', description: 'Courgettes fraîches, lot de 3', sku: 'FRU-006', price: '2.49', currency: 'EUR', imageUrl: null, isAvailable: true },

  // Boissons
  { id: 'p-7', storeId: STORE_ID, categoryId: 'cat-2', name: 'Eau minérale', description: 'Eau minérale naturelle, 1.5L', sku: 'BOI-001', price: '0.79', currency: 'EUR', imageUrl: null, isAvailable: true },
  { id: 'p-8', storeId: STORE_ID, categoryId: 'cat-2', name: "Jus d'orange", description: 'Jus d\'orange pur fruit pressé, 1L', sku: 'BOI-002', price: '2.99', currency: 'EUR', imageUrl: null, isAvailable: true },
  { id: 'p-9', storeId: STORE_ID, categoryId: 'cat-2', name: 'Café moulu', description: 'Café arabica 100%, sachet 250g', sku: 'BOI-003', price: '4.99', currency: 'EUR', imageUrl: null, isAvailable: true },
  { id: 'p-10', storeId: STORE_ID, categoryId: 'cat-2', name: 'Limonade artisanale', description: 'Limonade provençale, bouteille 75cl', sku: 'BOI-004', price: '2.49', currency: 'EUR', imageUrl: null, isAvailable: true },

  // Produits laitiers
  { id: 'p-11', storeId: STORE_ID, categoryId: 'cat-3', name: 'Camembert de Normandie', description: 'Camembert AOP au lait cru, 250g', sku: 'LAI-001', price: '3.49', currency: 'EUR', imageUrl: null, isAvailable: true },
  { id: 'p-12', storeId: STORE_ID, categoryId: 'cat-3', name: 'Yaourt nature', description: 'Yaourts brassés bio, lot de 4', sku: 'LAI-002', price: '2.29', currency: 'EUR', imageUrl: null, isAvailable: true },
  { id: 'p-13', storeId: STORE_ID, categoryId: 'cat-3', name: 'Lait entier', description: 'Lait entier frais pasteurisé, 1L', sku: 'LAI-003', price: '1.19', currency: 'EUR', imageUrl: null, isAvailable: true },
  { id: 'p-14', storeId: STORE_ID, categoryId: 'cat-3', name: 'Beurre doux', description: 'Beurre de qualité supérieure, 250g', sku: 'LAI-004', price: '2.29', currency: 'EUR', imageUrl: null, isAvailable: true },

  // Boulangerie
  { id: 'p-15', storeId: STORE_ID, categoryId: 'cat-4', name: 'Baguette tradition', description: 'Baguette artisanale au levain', sku: 'BOU-001', price: '1.20', currency: 'EUR', imageUrl: null, isAvailable: true },
  { id: 'p-16', storeId: STORE_ID, categoryId: 'cat-4', name: 'Pain de campagne', description: 'Pain de campagne à la farine de seigle, 500g', sku: 'BOU-002', price: '2.80', currency: 'EUR', imageUrl: null, isAvailable: true },
  { id: 'p-17', storeId: STORE_ID, categoryId: 'cat-4', name: 'Croissant pur beurre', description: 'Croissant feuilleté artisanal', sku: 'BOU-003', price: '1.30', currency: 'EUR', imageUrl: null, isAvailable: true },

  // Épicerie
  { id: 'p-18', storeId: STORE_ID, categoryId: 'cat-5', name: 'Pâtes Penne', description: 'Pâtes de blé dur, 500g', sku: 'EPI-001', price: '1.89', currency: 'EUR', imageUrl: null, isAvailable: true },
  { id: 'p-19', storeId: STORE_ID, categoryId: 'cat-5', name: 'Riz basmati', description: 'Riz basmati premium, 1kg', sku: 'EPI-002', price: '3.49', currency: 'EUR', imageUrl: null, isAvailable: true },
  { id: 'p-20', storeId: STORE_ID, categoryId: 'cat-5', name: "Huile d'olive extra vierge", description: 'Huile de première pression à froid, 50cl', sku: 'EPI-003', price: '7.99', currency: 'EUR', imageUrl: null, isAvailable: true },

  // Viandes
  { id: 'p-21', storeId: STORE_ID, categoryId: 'cat-6', name: 'Poulet fermier', description: 'Poulet label rouge entier, environ 1.2kg', sku: 'VIA-001', price: '13.99', currency: 'EUR', imageUrl: null, isAvailable: true },
  { id: 'p-22', storeId: STORE_ID, categoryId: 'cat-6', name: 'Saumon frais', description: 'Filet de saumon atlantique, 300g', sku: 'VIA-002', price: '8.99', currency: 'EUR', imageUrl: null, isAvailable: true },
  { id: 'p-23', storeId: STORE_ID, categoryId: 'cat-6', name: 'Boeuf haché', description: 'Boeuf haché 15% MG, 400g', sku: 'VIA-003', price: '6.49', currency: 'EUR', imageUrl: null, isAvailable: true },
];

export const FEATURED_PRODUCT_IDS = ['p-15', 'p-11', 'p-1', 'p-9', 'p-8', 'p-21'];

export function getProductsByCategory(categoryId: string): Product[] {
  return PRODUCTS.filter((p) => p.categoryId === categoryId);
}

export function getProductById(id: string): Product | undefined {
  return PRODUCTS.find((p) => p.id === id);
}

export function getCategoryById(id: string): Category | undefined {
  return CATEGORIES.find((c) => c.id === id);
}

export function formatPrice(price: string, currency: string = 'EUR'): string {
  return `${parseFloat(price).toFixed(2).replace('.', ',')} €`;
}

export function getOrderStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    PENDING: 'En attente',
    CONFIRMED: 'Confirmé',
    PREPARING: 'En préparation',
    READY: 'Prêt',
    DELIVERING: 'En livraison',
    DELIVERED: 'Livré',
    CANCELLED: 'Annulé',
  };
  return labels[status] ?? status;
}

export const VOICE_DEMOS = [
  {
    user: 'Je voudrais deux pommes et un litre de lait s\'il vous plaît.',
    ai: 'Parfait ! J\'ai ajouté 2 Pommes Fuji et 1 Lait entier à votre panier.',
    items: [
      { productId: 'p-1', name: 'Pommes Fuji', quantity: 2 },
      { productId: 'p-13', name: 'Lait entier', quantity: 1 },
    ],
  },
  {
    user: 'Commande une baguette et du camembert.',
    ai: 'Bien sûr ! J\'ai ajouté 1 Baguette tradition et 1 Camembert de Normandie à votre panier.',
    items: [
      { productId: 'p-15', name: 'Baguette tradition', quantity: 1 },
      { productId: 'p-11', name: 'Camembert de Normandie', quantity: 1 },
    ],
  },
  {
    user: 'Ajoute deux bouteilles d\'eau et un jus d\'orange.',
    ai: 'C\'est noté ! 2 Eaux minérales et 1 Jus d\'orange ont été ajoutés à votre panier.',
    items: [
      { productId: 'p-7', name: 'Eau minérale', quantity: 2 },
      { productId: 'p-8', name: "Jus d'orange", quantity: 1 },
    ],
  },
  {
    user: 'Je veux du saumon et des carottes pour ce soir.',
    ai: 'Excellent choix ! J\'ai ajouté 1 Saumon frais et 1 Carottes à votre panier.',
    items: [
      { productId: 'p-22', name: 'Saumon frais', quantity: 1 },
      { productId: 'p-4', name: 'Carottes', quantity: 1 },
    ],
  },
];
