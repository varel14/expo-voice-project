import React from 'react';
import { View, Text, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../hooks/useAuth';

const registerSchema = z.object({
  firstName: z.string().min(1, 'Le prénom est requis'),
  lastName: z.string().min(1, 'Le nom de famille est requis'),
  email: z.string().email('Adresse e-mail invalide'),
  password: z.string().min(8, 'Le mot de passe doit comporter au moins 8 caractères'),
});

type RegisterForm = z.infer<typeof registerSchema>;

interface RegisterScreenProps {
  navigation: any;
}

export const RegisterScreen: React.FC<RegisterScreenProps> = ({ navigation }) => {
  const { registerMutation } = useAuth();

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterForm) => {
    await registerMutation.mutateAsync(data);
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        <View className="flex-1 px-6 justify-center">
          <View className="items-center mb-8">
            <Text className="text-3xl font-bold text-foreground">Créer un compte</Text>
            <Text className="text-muted mt-2">Commencez votre parcours d'achat vocal</Text>
          </View>

          <View className="space-y-4">
            <View className="flex-row space-x-4">
              <View className="flex-1">
                <Text className="text-sm font-medium text-foreground mb-2">Prénom</Text>
                <Controller
                  control={control}
                  name="firstName"
                  render={({ field: { onChange, value } }) => (
                    <TextInput
                      value={value}
                      onChangeText={onChange}
                      placeholder="John"
                      className="bg-secondary rounded-input px-4 py-3 text-foreground"
                    />
                  )}
                />
                {errors.firstName && (
                  <Text className="text-error text-sm mt-1">{errors.firstName.message}</Text>
                )}
              </View>
              <View className="flex-1">
                <Text className="text-sm font-medium text-foreground mb-2">Nom de famille</Text>
                <Controller
                  control={control}
                  name="lastName"
                  render={({ field: { onChange, value } }) => (
                    <TextInput
                      value={value}
                      onChangeText={onChange}
                      placeholder="Doe"
                      className="bg-secondary rounded-input px-4 py-3 text-foreground"
                    />
                  )}
                />
                {errors.lastName && (
                  <Text className="text-error text-sm mt-1">{errors.lastName.message}</Text>
                )}
              </View>
            </View>

            <View>
              <Text className="text-sm font-medium text-foreground mb-2">Email</Text>
              <Controller
                control={control}
                name="email"
                render={({ field: { onChange, value } }) => (
                  <TextInput
                    value={value}
                    onChangeText={onChange}
                    placeholder="votre@email.com"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    className="bg-secondary rounded-input px-4 py-3 text-foreground"
                  />
                )}
              />
              {errors.email && (
                <Text className="text-error text-sm mt-1">{errors.email.message}</Text>
              )}
            </View>

            <View>
              <Text className="text-sm font-medium text-foreground mb-2">Mot de passe</Text>
              <Controller
                control={control}
                name="password"
                render={({ field: { onChange, value } }) => (
                  <TextInput
                    value={value}
                    onChangeText={onChange}
                    placeholder="••••••••"
                    secureTextEntry
                    className="bg-secondary rounded-input px-4 py-3 text-foreground"
                  />
                )}
              />
              {errors.password && (
                <Text className="text-error text-sm mt-1">{errors.password.message}</Text>
              )}
            </View>
          </View>

          <TouchableOpacity
            onPress={handleSubmit(onSubmit)}
            disabled={registerMutation.isLoading}
            className="bg-primary py-4 rounded-button items-center mt-8"
            style={{ opacity: registerMutation.isLoading ? 0.7 : 1 }}
          >
            <Text className="text-white font-semibold text-lg">
              {registerMutation.isLoading ? 'Création de compte en cours...' : 'Créer un compte'}
            </Text>
          </TouchableOpacity>

          <View className="flex-row justify-center mt-6">
            <Text className="text-muted">Vous avez déjà un compte ? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Login')}>
              <Text className="text-primary font-semibold">Se connecter</Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};
