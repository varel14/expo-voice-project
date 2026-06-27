import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAuth } from '@/contexts/AuthContext';
import { useColors } from '@/hooks/useColors';

export default function RegisterScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { register } = useAuth();

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const topInset = Platform.OS === 'web' ? 67 : insets.top;
  const bottomInset = Platform.OS === 'web' ? 34 : insets.bottom;

  function validate(): boolean {
    const next: Record<string, string> = {};
    if (!firstName.trim()) next.firstName = 'Prénom requis';
    if (!lastName.trim()) next.lastName = 'Nom requis';
    if (!email.trim()) next.email = 'E-mail requis';
    else if (!email.includes('@')) next.email = 'E-mail invalide';
    if (!password.trim()) next.password = 'Mot de passe requis';
    else if (password.length < 6) next.password = 'Au moins 6 caractères';
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleRegister() {
    if (!validate()) return;
    setLoading(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    try {
      await register(firstName.trim(), lastName.trim(), email.trim(), password);
      router.replace('/(tabs)');
    } catch {
      Alert.alert('Erreur', 'Impossible de créer le compte. Veuillez réessayer.');
    } finally {
      setLoading(false);
    }
  }

  function renderField(
    label: string,
    value: string,
    onChange: (v: string) => void,
    key: string,
    opts?: {
      placeholder?: string;
      keyboard?: 'default' | 'email-address';
      secure?: boolean;
      autoCapitalize?: 'none' | 'words';
    }
  ) {
    return (
      <View>
        <Text style={[styles.label, { color: colors.foreground }]}>{label}</Text>
        <View>
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: colors.card,
                borderColor: errors[key] ? colors.destructive : colors.input,
                color: colors.foreground,
                borderRadius: colors.radius,
                paddingRight: key === 'password' ? 52 : 16,
              },
            ]}
            placeholder={opts?.placeholder ?? ''}
            placeholderTextColor={colors.mutedForeground}
            value={value}
            onChangeText={onChange}
            keyboardType={opts?.keyboard ?? 'default'}
            autoCapitalize={opts?.autoCapitalize ?? 'words'}
            autoCorrect={false}
            secureTextEntry={key === 'password' && !showPassword}
          />
          {key === 'password' && (
            <Pressable onPress={() => setShowPassword(!showPassword)} style={styles.eyeBtn} hitSlop={8}>
              <Ionicons
                name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                size={20}
                color={colors.mutedForeground}
              />
            </Pressable>
          )}
        </View>
        {errors[key] ? (
          <Text style={[styles.error, { color: colors.destructive }]}>{errors[key]}</Text>
        ) : null}
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={[styles.root, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={[styles.content, { paddingTop: topInset + 32, paddingBottom: bottomInset + 24 }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topRow}>
          <Pressable onPress={() => router.back()} hitSlop={12}>
            <Ionicons name="arrow-back" size={24} color={colors.foreground} />
          </Pressable>
        </View>

        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.foreground }]}>Créer un compte</Text>
          <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
            Rejoignez VoiceShop et commandez en un clin d'œil
          </Text>
        </View>

        <View style={styles.form}>
          <View style={styles.row}>
            <View style={styles.half}>
              {renderField('Prénom', firstName, setFirstName, 'firstName', { placeholder: 'Marie' })}
            </View>
            <View style={styles.half}>
              {renderField('Nom', lastName, setLastName, 'lastName', { placeholder: 'Dupont' })}
            </View>
          </View>
          {renderField('Adresse e-mail', email, setEmail, 'email', {
            placeholder: 'marie@exemple.fr',
            keyboard: 'email-address',
            autoCapitalize: 'none',
          })}
          {renderField('Mot de passe', password, setPassword, 'password', {
            placeholder: 'Minimum 6 caractères',
            autoCapitalize: 'none',
            secure: true,
          })}

          <Pressable
            onPress={handleRegister}
            disabled={loading}
            style={({ pressed }) => [
              styles.btn,
              {
                backgroundColor: colors.primary,
                borderRadius: colors.radius,
                opacity: loading ? 0.7 : pressed ? 0.85 : 1,
              },
            ]}
          >
            {loading ? (
              <ActivityIndicator color={colors.primaryForeground} />
            ) : (
              <Text style={[styles.btnText, { color: colors.primaryForeground }]}>Créer mon compte</Text>
            )}
          </Pressable>
        </View>

        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: colors.mutedForeground }]}>Déjà un compte ?{'  '}</Text>
          <Pressable onPress={() => router.push('/login')}>
            <Text style={[styles.footerLink, { color: colors.primary }]}>Se connecter</Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { paddingHorizontal: 24, gap: 28 },
  topRow: { marginBottom: -16 },
  header: { gap: 8 },
  title: { fontSize: 28, fontFamily: 'Inter_700Bold' },
  subtitle: { fontSize: 15, fontFamily: 'Inter_400Regular', lineHeight: 22 },
  form: { gap: 16 },
  row: { flexDirection: 'row', gap: 12 },
  half: { flex: 1 },
  label: { fontSize: 14, fontFamily: 'Inter_500Medium', marginBottom: 8 },
  input: { height: 50, borderWidth: 1.5, paddingHorizontal: 16, fontSize: 16, fontFamily: 'Inter_400Regular' },
  eyeBtn: { position: 'absolute', right: 14, top: 14 },
  error: { fontSize: 12, fontFamily: 'Inter_400Regular', marginTop: 4 },
  btn: { height: 54, alignItems: 'center', justifyContent: 'center', marginTop: 8 },
  btnText: { fontSize: 17, fontFamily: 'Inter_600SemiBold' },
  footer: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', flexWrap: 'wrap' },
  footerText: { fontSize: 14, fontFamily: 'Inter_400Regular' },
  footerLink: { fontSize: 14, fontFamily: 'Inter_600SemiBold' },
});
