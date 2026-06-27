import React, { useState, useRef } from 'react';
import { View, Text, FlatList, Dimensions, TouchableOpacity } from 'react-native';
import Animated, { FadeIn, FadeInUp } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS } from '../../constants/config';

const { width } = Dimensions.get('window');

const slides = [
  {
    id: '1',
    title: 'Parcourir les produits',
    description: 'Découvrez des milliers de produits frais de vos magasins locaux préférés.',
    icon: 'basket-outline',
    color: '#1B5E20',
  },
  {
    id: '2',
    title: 'Commandez avec votre voix',
    description: 'Parlez simplement à notre assistant IA et passez des commandes naturellement.',
    icon: 'mic-circle-outline',
    color: '#2E7D32',
  },
  {
    id: '3',
    title: 'Suivre les livraisons',
    description: 'Suivi en temps réel du magasin à votre porte.',
    icon: 'location-outline',
    color: '#0D3B10',
  },
];

interface OnboardingScreenProps {
  onComplete: () => void;
}

export const OnboardingScreen: React.FC<OnboardingScreenProps> = ({ onComplete }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const flatListRef = useRef<FlatList>(null);

  const handleNext = async () => {
    if (currentIndex < slides.length - 1) {
      flatListRef.current?.scrollToIndex({ index: currentIndex + 1 });
    } else {
      await AsyncStorage.setItem(STORAGE_KEYS.ONBOARDING_COMPLETE, 'true');
      onComplete();
    }
  };

  const handleSkip = async () => {
    await AsyncStorage.setItem(STORAGE_KEYS.ONBOARDING_COMPLETE, 'true');
    onComplete();
  };

  const renderSlide = ({ item }: { item: typeof slides[0] }) => (
    <View className="w-full items-center justify-center px-8" style={{ width }}>
      <Animated.View
        entering={FadeInUp.duration(600)}
        className="w-48 h-48 rounded-full items-center justify-center mb-8"
        style={{ backgroundColor: `${item.color}15` }}
      >
        <Ionicons name={item.icon as any} size={80} color={item.color} />
      </Animated.View>
      <Animated.Text
        entering={FadeInUp.delay(200).duration(600)}
        className="text-3xl font-bold text-foreground text-center mb-4"
      >
        {item.title}
      </Animated.Text>
      <Animated.Text
        entering={FadeInUp.delay(400).duration(600)}
        className="text-base text-muted text-center leading-6"
      >
        {item.description}
      </Animated.Text>
    </View>
  );

  return (
    <SafeAreaView className="flex-1 bg-white">
      <TouchableOpacity
        onPress={handleSkip}
        className="absolute top-4 right-4 z-10 px-4 py-2"
      >
        <Text className="text-muted font-medium">Passer</Text>
      </TouchableOpacity>

      <FlatList
        ref={flatListRef}
        data={slides}
        renderItem={renderSlide}
        keyExtractor={(item) => item.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={(e) => {
          const index = Math.round(e.nativeEvent.contentOffset.x / width);
          setCurrentIndex(index);
        }}
        scrollEventThrottle={16}
      />

      <View className="px-8 pb-8">
        <View className="flex-row justify-center mb-8">
          {slides.map((_, index) => (
            <View
              key={index}
              className="h-2 rounded-full mx-1"
              style={{
                width: index === currentIndex ? 24 : 8,
                backgroundColor: index === currentIndex ? '#1B5E20' : '#E5E7EB',
              }}
            />
          ))}
        </View>

        <TouchableOpacity
          onPress={handleNext}
          className="bg-primary py-4 rounded-button items-center"
        >
          <Text className="text-white font-semibold text-lg">
            {currentIndex === slides.length - 1 ? 'Commencer' : 'Suivant'}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};
