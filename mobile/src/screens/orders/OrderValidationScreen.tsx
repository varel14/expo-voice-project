import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Dimensions,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRoute, useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { Order, OrderItem } from '../types';
import { useAuthStore } from '../store/authStore';

const { width } = Dimensions.get('window');

// ─── Colors ─────────────────────────────────────────────────
const C = {
  primary: '#1B5E20',
  primaryLight: '#2E7D32',
  primaryDark: '#0D3B10',
  secondary: '#F5F5F0',
  white: '#FFFFFF',
  foreground: '#1A1A1A',
  muted: '#6B7280',
  success: '#10B981',
  warning: '#F59E0B',
  error: '#EF4444',
  border: '#E5E7EB',
  gold: '#D4A853',
};

// ─── Helpers ────────────────────────────────────────────────
const formatFcfa = (amount: number) =>
  amount.toLocaleString('fr-FR').replace(/\s/g, ' ') + ' FCFA';

const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('fr-FR', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

// ─── Components ─────────────────────────────────────────────

const StatusBadge = ({ status }: { status: string }) => {
  const colors: Record<string, string> = {
    PENDING: C.warning,
    CONFIRMED: C.success,
    PREPARING: C.primary,
    READY: C.primaryLight,
    DELIVERING: C.primary,
    DELIVERED: C.success,
    CANCELLED: C.error,
  };
  const labels: Record<string, string> = {
    PENDING: 'En attente',
    CONFIRMED: 'Confirmée',
    PREPARING: 'En préparation',
    READY: 'Prête',
    DELIVERING: 'En livraison',
    DELIVERED: 'Livrée',
    CANCELLED: 'Annulée',
  };
  return (
    <View style={[s.badge, { backgroundColor: (colors[status] || C.muted) + '18' }]}>
      <View style={[s.dot, { backgroundColor: colors[status] || C.muted }]} />
      <Text style={[s.badgeText, { color: colors[status] || C.muted }]}>
        {labels[status] || status}
      </Text>
    </View>
  );
};

const ItemRow = ({ item, index }: { item: OrderItem; index: number }) => {
  const fadeAnim = React.useRef(new Animated.Value(0)).current;
  React.useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 400,
      delay: index * 100,
      useNativeDriver: true,
    }).start();
  }, []);

  return (
    <Animated.View style={[s.itemRow, { opacity: fadeAnim }]}>
      <View style={s.itemImageBox}>
        <Text style={s.itemEmoji}>📦</Text>
      </View>
      <View style={s.itemInfo}>
        <Text style={s.itemName}>{item.productName}</Text>
        <View style={s.itemQtyRow}>
          <View style={s.qtyBadge}>
            <Text style={s.qtyText}>×{item.quantity}</Text>
          </View>
          <Text style={s.itemPrice}>{formatFcfa(Number(item.unitPrice))}</Text>
        </View>
      </View>
      <Text style={s.itemTotal}>{formatFcfa(Number(item.subtotal))}</Text>
    </Animated.View>
  );
};

const ChatBubble = ({ msg, isLast }: { msg: { id: string; sender: string; text: string }; isLast?: boolean }) => {
  const isAI = msg.sender === 'AI';
  return (
    <View style={[s.chatRow, isAI ? s.chatAI : s.chatUser]}>
      {isAI && <View style={s.aiAvatar}><Text style={s.aiAvatarText}>🤖</Text></View>}
      <View style={[s.chatBubble, isAI ? s.chatBubbleAI : s.chatBubbleUser]}>
        <Text style={[s.chatText, isAI ? s.chatTextAI : s.chatTextUser]}>{msg.text}</Text>
      </View>
    </View>
  );
};

// ─── Main Screen ────────────────────────────────────────────

export default function OrderValidationScreen() {
  const route = useRoute();
  const navigation = useNavigation();
  const { order } = route.params as { order: Order };
  const { user } = useAuthStore();

  const [confirmed, setConfirmed] = useState(false);

  const scaleAnim = React.useRef(new Animated.Value(0)).current;
  const fadeAnim = React.useRef(new Animated.Value(0)).current;

  const handleConfirm = () => {
    setConfirmed(true);
    Animated.parallel([
      Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true, friction: 6 }),
      Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
    ]).start();
  };

  const handleTrackOrder = () => {
    navigation.navigate('Orders' as never);
  };

  const handleContinueShopping = () => {
    navigation.navigate('Home' as never);
  };

  // ─── Success State ────────────────────────────────────────
  if (confirmed) {
    return (
      <SafeAreaView style={s.container} edges={['top']}>
        <StatusBar barStyle="dark-content" backgroundColor={C.white} />
        <ScrollView contentContainerStyle={s.successScroll}>
          <View style={s.successContent}>
            <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
              <View style={s.successCircle}>
                <Ionicons name="checkmark" size={48} color={C.white} />
              </View>
            </Animated.View>

            <Animated.View style={{ opacity: fadeAnim }}>
              <Text style={s.successTitle}>Commande confirmée !</Text>
              <Text style={s.successSubtitle}>
                Votre commande <Text style={s.successOrderNum}>{order.orderNumber}</Text> a été validée avec succès.
              </Text>

              <View style={s.successCard}>
                <View style={s.successRow}>
                  <Ionicons name="time-outline" size={20} color={C.primary} />
                  <Text style={s.successLabel}>Livraison estimée</Text>
                </View>
                <Text style={s.successValue}>25-30 min</Text>

                <View style={[s.successDivider, { marginVertical: 12 }]} />

                <View style={s.successRow}>
                  <Ionicons name="location-outline" size={20} color={C.primary} />
                  <Text style={s.successLabel}>Adresse de livraison</Text>
                </View>
                <Text style={s.successValue} numberOfLines={1}>
                  {user?.customer?.address || 'Votre adresse'}
                </Text>
              </View>

              <TouchableOpacity style={s.trackButton} onPress={handleTrackOrder}>
                <Ionicons name="navigate-outline" size={20} color={C.white} />
                <Text style={s.trackButtonText}>Suivre ma commande</Text>
              </TouchableOpacity>

              <TouchableOpacity style={s.continueButton} onPress={handleContinueShopping}>
                <Text style={s.continueButtonText}>Continuer mes achats</Text>
              </TouchableOpacity>
            </Animated.View>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  // ─── Validation State ─────────────────────────────────────
  return (
    <SafeAreaView style={s.container} edges={['top']}>
      <StatusBar barStyle="dark-content" backgroundColor={C.white} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.scrollContent}>
        {/* ─── Header ─────────────────────────────────────── */}
        <View style={s.header}>
          <TouchableOpacity style={s.backBtn} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={22} color={C.foreground} />
          </TouchableOpacity>
          <View style={s.headerCenter}>
            <Text style={s.headerTitle}>Valider la commande</Text>
            <Text style={s.headerSub}>Vérifiez avant de confirmer</Text>
          </View>
          <View style={{ width: 40 }} />
        </View>

        {/* ─── Order Summary Card ────────────────────────── */}
        <View style={s.summaryCard}>
          <View style={s.summaryRow}>
            <View>
              <Text style={s.summaryNumber}>{order.orderNumber}</Text>
              <Text style={s.storeText}>Boutique #{order.storeId.slice(0, 8)}</Text>
            </View>
            <StatusBadge status={order.status} />
          </View>
          <View style={[s.summaryDivider, { marginVertical: 12 }]} />
          <View style={s.summaryMetaRow}>
            <View style={s.metaItem}>
              <Ionicons name="calendar-outline" size={16} color={C.muted} />
              <Text style={s.metaText}>{formatDate(order.createdAt)}</Text>
            </View>
            <View style={s.metaItem}>
              <Ionicons name="time-outline" size={16} color={C.muted} />
              <Text style={s.metaText}>Livraison estimée : 25-30 min</Text>
            </View>
          </View>
        </View>

        {/* ─── Customer Info ─────────────────────────────── */}
        <View style={s.sectionCard}>
          <Text style={s.sectionTitle}>👤 Client</Text>
          <View style={s.customerRow}>
            <View style={s.customerInitial}>
              <Text style={s.customerInitialText}>
                {user?.customer?.firstName?.charAt(0) || user?.customer?.lastName?.charAt(0) || 'C'}
              </Text>
            </View>
            <View style={s.customerInfo}>
              <Text style={s.customerName}>
                {user?.customer?.firstName && user?.customer?.lastName
                  ? `${user.customer.firstName} ${user.customer.lastName}`
                  : user?.customer?.phone || 'Client'}
              </Text>
              {user?.customer?.phone ? <Text style={s.customerPhone}>{user.customer.phone}</Text> : null}
              {user?.customer?.address ? <Text style={s.customerAddress}>{user.customer.address}</Text> : null}
            </View>
          </View>
        </View>

        {/* ─── Items ─────────────────────────────────────── */}
        <View style={s.sectionCard}>
          <Text style={s.sectionTitle}>🛒 Articles ({order.items?.length || 0})</Text>
          {(order.items || []).map((item, i) => (
            <ItemRow key={item.id || i} item={item} index={i} />
          ))}
        </View>

        {/* ─── Voice Conversation ────────────────────────── */}
        <View style={s.sectionCard}>
          <View style={s.chatHeader}>
            <Ionicons name="mic" size={18} color={C.primary} />
            <Text style={s.sectionTitle}>Conversation vocale</Text>
          </View>
          <View style={s.chatContainer}>
            {[
              { id: '1', sender: 'AI', text: 'Bonjour ! Je suis votre assistant. Que puis-je vous commander ?' },
              { id: '2', sender: 'USER', text: 'Je veux commander des articles.' },
              { id: '3', sender: 'AI', text: 'Parfait ! Quelle catégorie vous intéresse ?' },
            ].map((msg, i) => (
              <ChatBubble key={msg.id} msg={msg} isLast={i === 2} />
            ))}
          </View>
        </View>

        {/* ─── Totals ────────────────────────────────────── */}
        <View style={s.totalsCard}>
          <View style={s.totalRow}>
            <Text style={s.totalLabel}>Sous-total</Text>
            <Text style={s.totalValue}>{formatFcfa(Number(order.subtotal))}</Text>
          </View>
          <View style={s.totalRow}>
            <Text style={s.totalLabel}>Frais de livraison</Text>
            <Text style={s.totalValue}>{formatFcfa(Number(order.deliveryFee))}</Text>
          </View>
          <View style={[s.totalDivider, { marginVertical: 12 }]} />
          <View style={s.totalRow}>
            <Text style={s.totalLabelBold}>Total</Text>
            <Text style={s.totalValueFinal}>{formatFcfa(Number(order.totalAmount))}</Text>
          </View>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* ─── Bottom Bar ─────────────────────────────────── */}
      <View style={s.bottomBar}>
        <View style={s.bottomTotalRow}>
          <Text style={s.bottomTotalLabel}>Total à payer</Text>
          <Text style={s.bottomTotalValue}>{formatFcfa(Number(order.totalAmount))}</Text>
        </View>
        <TouchableOpacity style={s.confirmBtn} onPress={handleConfirm}>
          <Ionicons name="checkmark-circle" size={22} color={C.white} />
          <Text style={s.confirmBtnText}>Confirmer la commande</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

// ─── Styles ─────────────────────────────────────────────────
const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.secondary },
  scrollContent: { paddingBottom: 20 },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: C.white,
  },
  backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: C.white, alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.08, shadowRadius: 4, elevation: 2 },
  headerCenter: { alignItems: 'center' },
  headerTitle: { fontSize: 17, fontWeight: '700', color: C.foreground },
  headerSub: { fontSize: 12, color: C.muted, marginTop: 2 },

  // Summary Card
  summaryCard: { backgroundColor: C.white, marginHorizontal: 16, borderRadius: 20, padding: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 3, marginBottom: 12 },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  summaryNumber: { fontSize: 16, fontWeight: '700', color: C.foreground },
  storeText: { fontSize: 13, color: C.muted, marginTop: 2 },
  summaryDivider: { height: 1, backgroundColor: C.border },
  summaryMetaRow: { gap: 8 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  metaText: { fontSize: 13, color: C.muted },

  // Badge
  badge: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  dot: { width: 7, height: 7, borderRadius: 3.5 },
  badgeText: { fontSize: 12, fontWeight: '600' },

  // Section Card
  sectionCard: { backgroundColor: C.white, marginHorizontal: 16, borderRadius: 20, padding: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 3, marginBottom: 12 },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: C.foreground, marginBottom: 14 },
  chatHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 14 },

  // Customer
  customerRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  customerInitial: { width: 44, height: 44, borderRadius: 22, backgroundColor: C.primary + '18', alignItems: 'center', justifyContent: 'center' },
  customerInitialText: { fontSize: 18, fontWeight: '700', color: C.primary },
  customerInfo: { flex: 1 },
  customerName: { fontSize: 15, fontWeight: '600', color: C.foreground },
  customerPhone: { fontSize: 13, color: C.muted, marginTop: 2 },
  customerAddress: { fontSize: 13, color: C.muted, marginTop: 1 },

  // Items
  itemRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: C.border },
  itemImageBox: { width: 44, height: 44, borderRadius: 12, backgroundColor: C.secondary, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  itemEmoji: { fontSize: 22 },
  itemInfo: { flex: 1 },
  itemName: { fontSize: 14, fontWeight: '600', color: C.foreground },
  itemQtyRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 },
  qtyBadge: { backgroundColor: C.primary + '14', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  qtyText: { fontSize: 12, fontWeight: '600', color: C.primary },
  itemPrice: { fontSize: 13, color: C.muted },
  itemTotal: { fontSize: 14, fontWeight: '700', color: C.foreground },

  // Chat
  chatContainer: { gap: 10 },
  chatRow: { flexDirection: 'row', marginBottom: 8 },
  chatAI: { justifyContent: 'flex-start' },
  chatUser: { justifyContent: 'flex-end' },
  aiAvatar: { width: 28, height: 28, borderRadius: 14, backgroundColor: C.primary + '18', alignItems: 'center', justifyContent: 'center', marginRight: 8 },
  aiAvatarText: { fontSize: 14 },
  chatBubble: { maxWidth: '78%', paddingHorizontal: 14, paddingVertical: 10, borderRadius: 16 },
  chatBubbleAI: { backgroundColor: C.secondary, borderBottomLeftRadius: 4 },
  chatBubbleUser: { backgroundColor: C.primary, borderBottomRightRadius: 4 },
  chatText: { fontSize: 14, lineHeight: 20 },
  chatTextAI: { color: C.foreground },
  chatTextUser: { color: C.white },

  // Totals
  totalsCard: { backgroundColor: C.white, marginHorizontal: 16, borderRadius: 20, padding: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 3, marginBottom: 12 },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  totalLabel: { fontSize: 14, color: C.muted },
  totalValue: { fontSize: 14, color: C.foreground },
  totalDivider: { height: 1, backgroundColor: C.border },
  totalLabelBold: { fontSize: 16, fontWeight: '700', color: C.foreground },
  totalValueFinal: { fontSize: 18, fontWeight: '800', color: C.primary },

  // Bottom Bar
  bottomBar: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: C.white, borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingHorizontal: 20, paddingTop: 16, paddingBottom: 28, shadowColor: '#000', shadowOffset: { width: 0, height: -2 }, shadowOpacity: 0.08, shadowRadius: 12, elevation: 8 },
  bottomTotalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  bottomTotalLabel: { fontSize: 14, color: C.muted },
  bottomTotalValue: { fontSize: 20, fontWeight: '800', color: C.primary },
  confirmBtn: { backgroundColor: C.primary, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 16, borderRadius: 16, shadowColor: C.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 4 },
  confirmBtnText: { color: C.white, fontSize: 16, fontWeight: '700', marginLeft: 8 },

  // Success
  successScroll: { flexGrow: 1 },
  successContent: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24, paddingTop: 60 },
  successCircle: { width: 88, height: 88, borderRadius: 44, backgroundColor: C.success, alignItems: 'center', justifyContent: 'center', marginBottom: 24, shadowColor: C.success, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 12, elevation: 6 },
  successTitle: { fontSize: 24, fontWeight: '800', color: C.foreground, marginBottom: 8 },
  successSubtitle: { fontSize: 15, color: C.muted, textAlign: 'center', marginBottom: 28, lineHeight: 22 },
  successOrderNum: { fontWeight: '700', color: C.primary },
  successCard: { backgroundColor: C.white, borderRadius: 20, padding: 20, width: '100%', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 3, marginBottom: 24 },
  successRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 4 },
  successLabel: { fontSize: 13, color: C.muted },
  successValue: { fontSize: 15, fontWeight: '600', color: C.foreground, marginLeft: 30 },
  successDivider: { height: 1, backgroundColor: C.border },
  trackButton: { backgroundColor: C.primary, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 16, paddingHorizontal: 32, borderRadius: 16, shadowColor: C.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 4, width: '100%', marginBottom: 12 },
  trackButtonText: { color: C.white, fontSize: 16, fontWeight: '700', marginLeft: 8 },
  continueButton: { paddingVertical: 14, width: '100%', alignItems: 'center' },
  continueButtonText: { color: C.primary, fontSize: 15, fontWeight: '600' },
});
