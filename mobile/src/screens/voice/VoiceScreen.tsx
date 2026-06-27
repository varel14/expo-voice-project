import React, { useEffect, useCallback } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withSpring, 
  withRepeat,
  withSequence 
} from 'react-native-reanimated';
import { useVoice } from '../../hooks/useVoice';
import { useAuthStore } from '../../store/authStore';
import { DEFAULT_STORE_ID } from '../../constants/config';

export const VoiceScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const user = useAuthStore((state) => state.user);
  const {
    session,
    messages,
    isListening,
    isProcessing,
    transcript,
    startVoiceOrder,
    endVoiceOrder,
    sendMessage,
    setListening,
    setProcessing,
    setTranscript,
  } = useVoice();

  const pulseAnim = useSharedValue(1);
  const waveAnim = useSharedValue(0);

  useEffect(() => {
    if (isListening) {
      pulseAnim.value = withRepeat(
        withSequence(
          withSpring(1.3, { damping: 2 }),
          withSpring(1, { damping: 2 })
        ),
        -1
      );
      waveAnim.value = withRepeat(
        withSequence(
          withSpring(1, { damping: 3 }),
          withSpring(0.5, { damping: 3 })
        ),
        -1
      );
    } else {
      pulseAnim.value = 1;
      waveAnim.value = 0;
    }
  }, [isListening]);

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulseAnim.value }],
  }));

  const waveStyle = useAnimatedStyle(() => ({
    opacity: waveAnim.value,
    transform: [{ scale: 1 + waveAnim.value * 0.5 }],
  }));

  const handleStart = async () => {
    await startVoiceOrder(DEFAULT_STORE_ID, user?.id);
    setListening(true);
  };

  const handleStop = async () => {
    setListening(false);
    if (transcript) {
      setProcessing(true);
      await sendMessage(transcript);
      setTranscript('');
      setProcessing(false);
    }
  };

  const handleEndSession = async () => {
    await endVoiceOrder('COMPLETED');
    navigation.goBack();
  };

  return (
    <SafeAreaView className="flex-1 bg-[#0D3B10]">
      {/* Header */}
      <View className="flex-row items-center justify-between px-4 py-4">
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="close" size={28} color="#FFFFFF" />
        </TouchableOpacity>
        <Text className="text-white font-semibold text-lg">Commande vocale</Text>
        <View className="w-8" />
      </View>

      {/* Store Info */}
      <View className="items-center mt-4">
        <View className="w-16 h-16 rounded-full bg-white/20 items-center justify-center mb-3">
          <Ionicons name="storefront" size={32} color="#FFFFFF" />
        </View>
        <Text className="text-white font-semibold text-lg">Voice Order AI</Text>
        <Text className="text-white/60 text-sm">Assistant IA</Text>
      </View>

      {/* Messages */}
      <View className="flex-1 px-4 py-6">
        {messages.length === 0 && !isListening ? (
          <View className="flex-1 items-center justify-center">
            <Text className="text-white/60 text-center text-lg">
              Appuyez sur le microphone et dites-moi ce que vous souhaitez commander
            </Text>
            <Text className="text-white/40 text-center mt-2">
              Essayez : "J'ai besoin d'une nouvelle television"
            </Text>
          </View>
        ) : (
          <Animated.ScrollView showsVerticalScrollIndicator={false}>
            {messages.map((msg) => (
              <View
                key={msg.id}
                className={`mb-4 max-w-[80%] ${
                  msg.sender === 'USER' ? 'self-end' : 'self-start'
                }`}
              >
                <View
                  className={`rounded-2xl px-4 py-3 ${
                    msg.sender === 'USER'
                      ? 'bg-primary'
                      : msg.sender === 'AI'
                      ? 'bg-white/20'
                      : 'bg-white/10'
                  }`}
                >
                  <Text className="text-white text-base">{msg.content}</Text>
                </View>
                <Text className="text-white/40 text-xs mt-1">
                  {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </Text>
              </View>
            ))}
            {isProcessing && (
              <View className="self-start bg-white/10 rounded-2xl px-4 py-3 mb-4">
                <Text className="text-white/60 text-sm">Recherche de produits...</Text>
              </View>
            )}
          </Animated.ScrollView>
        )}
      </View>

      {/* Transcript */}
      {transcript ? (
        <View className="px-4 py-3 bg-white/10 mx-4 rounded-xl mb-4">
          <Text className="text-white text-base">{transcript}</Text>
        </View>
      ) : null}

      {/* Microphone Button */}
      <View className="items-center pb-8">
        <Animated.View style={[pulseStyle]} className="mb-4">
          <TouchableOpacity
            onPress={isListening ? handleStop : handleStart}
            activeOpacity={0.8}
            className="w-24 h-24 rounded-full bg-white items-center justify-center"
          >
            <Ionicons
              name={isListening ? 'mic' : 'mic-outline'}
              size={40}
              color="#1B5E20"
            />
          </TouchableOpacity>
        </Animated.View>

        {/* Wave Animation */}
        {isListening && (
          <Animated.View
            style={[waveStyle]}
            className="absolute w-32 h-32 rounded-full border-2 border-white/30"
          />
        )}

        <Text className="text-white/60 text-sm">
          {isListening ? 'Écoute...' : isProcessing ? 'Traitement...' : 'Appuyez pour parler'}
        </Text>

        {session && (
          <TouchableOpacity
            onPress={handleEndSession}
            className="mt-4 px-6 py-2 rounded-full bg-white/20"
          >
            <Text className="text-white font-medium">Terminer la session</Text>
          </TouchableOpacity>
        )}
      </View>
    </SafeAreaView>
  );
};
