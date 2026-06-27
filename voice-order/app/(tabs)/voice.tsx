import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { VoiceWave } from '@/components/VoiceWave';
import { useCart } from '@/contexts/CartContext';
import { getProductById, VOICE_DEMOS } from '@/data/mockData';
import { useColors } from '@/hooks/useColors';

type MessageRole = 'USER' | 'AI';

interface Message {
  id: string;
  role: MessageRole;
  text: string;
}

type VoiceState = 'idle' | 'listening' | 'processing' | 'done';

export default function VoiceScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { addItem } = useCart();

  const topInset = Platform.OS === 'web' ? 67 : insets.top;
  const bottomInset = Platform.OS === 'web' ? 34 : insets.bottom;

  const [state, setState] = useState<VoiceState>('idle');
  const [messages, setMessages] = useState<Message[]>([]);
  const [demoIndex, setDemoIndex] = useState(0);
  const listRef = useRef<FlatList<Message>>(null);

  const micScale = useSharedValue(1);

  useEffect(() => {
    if (state === 'listening') {
      micScale.value = withRepeat(
        withSequence(
          withTiming(1.08, { duration: 400, easing: Easing.inOut(Easing.ease) }),
          withTiming(1, { duration: 400, easing: Easing.inOut(Easing.ease) })
        ),
        -1
      );
    } else {
      micScale.value = withTiming(1, { duration: 200 });
    }
  }, [state]);

  const micStyle = useAnimatedStyle(() => ({
    transform: [{ scale: micScale.value }],
  }));

  async function handleMicPress() {
    if (state !== 'idle' && state !== 'done') return;

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    setState('listening');

    const demo = VOICE_DEMOS[demoIndex % VOICE_DEMOS.length]!;
    const nextIndex = (demoIndex + 1) % VOICE_DEMOS.length;

    await sleep(2200);
    setState('processing');

    const userMsg: Message = {
      id: `u-${Date.now()}`,
      role: 'USER',
      text: demo.user,
    };
    setMessages((prev) => [...prev, userMsg]);

    await sleep(1000);

    const aiMsg: Message = {
      id: `ai-${Date.now()}`,
      role: 'AI',
      text: demo.ai,
    };
    setMessages((prev) => [...prev, aiMsg]);

    for (const item of demo.items) {
      const product = getProductById(item.productId);
      if (product) {
        addItem({
          productId: product.id,
          productName: product.name,
          price: parseFloat(product.price),
          imageUrl: product.imageUrl,
        }, item.quantity);
      }
    }

    setDemoIndex(nextIndex);
    setState('done');
    setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 100);
  }

  function handleReset() {
    setState('idle');
    setMessages([]);
  }

  const micBgColor = state === 'listening'
    ? colors.destructive
    : state === 'processing'
    ? colors.accent
    : colors.primary;

  const stateLabel =
    state === 'idle' ? 'Appuyez pour parler'
    : state === 'listening' ? 'Écoute en cours...'
    : state === 'processing' ? 'Traitement...'
    : 'Terminé';

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: topInset + 16, backgroundColor: colors.background }]}>
        <Text style={[styles.title, { color: colors.foreground }]}>Assistant vocal</Text>
        <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
          Parlez naturellement pour commander
        </Text>
      </View>

      {/* Messages */}
      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={(item) => item.id}
        style={styles.messageList}
        contentContainerStyle={styles.messageContent}
        showsVerticalScrollIndicator={false}
        scrollEnabled={!!messages.length}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="chatbubbles-outline" size={48} color={colors.border} />
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
              Appuyez sur le micro et dites ce que vous souhaitez commander
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={[styles.messageBubble, item.role === 'USER' ? styles.userBubble : styles.aiBubble]}>
            {item.role === 'AI' && (
              <View style={[styles.aiAvatar, { backgroundColor: colors.primary }]}>
                <Ionicons name="mic" size={14} color={colors.primaryForeground} />
              </View>
            )}
            <View
              style={[
                styles.bubble,
                {
                  backgroundColor: item.role === 'USER' ? colors.primary : colors.card,
                  borderColor: item.role === 'USER' ? colors.primary : colors.border,
                  borderRadius: colors.radius,
                  maxWidth: '78%',
                },
              ]}
            >
              <Text
                style={[
                  styles.bubbleText,
                  { color: item.role === 'USER' ? colors.primaryForeground : colors.foreground },
                ]}
              >
                {item.text}
              </Text>
            </View>
          </View>
        )}
      />

      {/* Cart shortcut */}
      {state === 'done' && (
        <View style={styles.cartShortcut}>
          <Pressable
            onPress={() => router.push('/cart')}
            style={({ pressed }) => [
              styles.cartBtn,
              { backgroundColor: colors.accent, borderRadius: colors.radius, opacity: pressed ? 0.85 : 1 },
            ]}
          >
            <Ionicons name="bag-outline" size={18} color={colors.accentForeground} />
            <Text style={[styles.cartBtnText, { color: colors.accentForeground }]}>Voir le panier</Text>
          </Pressable>
          <Pressable onPress={handleReset} hitSlop={12}>
            <Text style={[styles.resetText, { color: colors.mutedForeground }]}>Nouvelle commande</Text>
          </Pressable>
        </View>
      )}

      {/* Mic area */}
      <View style={[styles.micArea, { paddingBottom: bottomInset + 24 }]}>
        {state === 'processing' ? (
          <View style={[styles.micButton, { backgroundColor: colors.muted }]}>
            <ActivityIndicator size="large" color={colors.accent} />
          </View>
        ) : (
          <View style={styles.micWrapper}>
            <VoiceWave isActive={state === 'listening'} color={colors.voiceRing} size={90} />
            <Animated.View style={micStyle}>
              <Pressable
                onPress={handleMicPress}
                disabled={state === 'processing'}
                style={({ pressed }) => [
                  styles.micButton,
                  { backgroundColor: micBgColor, opacity: pressed ? 0.85 : 1 },
                ]}
              >
                <Ionicons
                  name={state === 'listening' ? 'stop' : 'mic'}
                  size={36}
                  color={colors.primaryForeground}
                />
              </Pressable>
            </Animated.View>
          </View>
        )}
        <Text style={[styles.stateLabel, { color: colors.mutedForeground }]}>{stateLabel}</Text>
      </View>
    </View>
  );
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 12,
    gap: 4,
  },
  title: { fontSize: 26, fontFamily: 'Inter_700Bold' },
  subtitle: { fontSize: 14, fontFamily: 'Inter_400Regular' },
  messageList: { flex: 1 },
  messageContent: {
    paddingHorizontal: 16,
    paddingBottom: 16,
    gap: 12,
    flexGrow: 1,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    paddingHorizontal: 40,
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 15,
    fontFamily: 'Inter_400Regular',
    textAlign: 'center',
    lineHeight: 22,
  },
  messageBubble: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
  },
  userBubble: { justifyContent: 'flex-end' },
  aiBubble: { justifyContent: 'flex-start' },
  aiAvatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  bubble: {
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  bubbleText: { fontSize: 15, fontFamily: 'Inter_400Regular', lineHeight: 22 },
  cartShortcut: {
    paddingHorizontal: 20,
    paddingBottom: 8,
    gap: 10,
    alignItems: 'center',
  },
  cartBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: 46,
    paddingHorizontal: 24,
  },
  cartBtnText: { fontSize: 15, fontFamily: 'Inter_600SemiBold' },
  resetText: { fontSize: 14, fontFamily: 'Inter_400Regular' },
  micArea: {
    alignItems: 'center',
    paddingTop: 16,
    gap: 12,
  },
  micWrapper: {
    width: 90,
    height: 90,
    alignItems: 'center',
    justifyContent: 'center',
  },
  micButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stateLabel: { fontSize: 14, fontFamily: 'Inter_400Regular' },
});
