import * as Linking from 'expo-linking';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { supabase } from '@/lib/supabase';
import { colors, radius, spacing } from '@/theme';

/**
 * Đăng nhập bằng link qua email (Supabase Auth). Apple và Google thêm ở tuần 2 đến 4,
 * khi CK đã tạo Services ID của Apple và OAuth client của Google.
 */
export default function SignInScreen() {
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [message, setMessage] = useState<string | null>(null);

  const send = async () => {
    if (!supabase) {
      setStatus('error');
      setMessage(t('common.demoBanner'));
      return;
    }
    setStatus('sending');
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: { emailRedirectTo: Linking.createURL('/') },
    });
    if (error) {
      setStatus('error');
      setMessage(error.message);
    } else {
      setStatus('sent');
      setMessage(t('auth.linkSent'));
    }
  };

  return (
    <View style={styles.screen}>
      <AppText variant="title">{t('auth.title')}</AppText>
      <TextInput
        value={email}
        onChangeText={setEmail}
        placeholder={t('auth.emailPlaceholder')}
        placeholderTextColor={colors.textMuted}
        autoCapitalize="none"
        keyboardType="email-address"
        autoComplete="email"
        style={styles.input}
      />
      <Pressable
        onPress={send}
        disabled={status === 'sending' || !email.includes('@')}
        style={[styles.button, (status === 'sending' || !email.includes('@')) && styles.disabled]}>
        <AppText style={styles.buttonText}>{t('auth.sendLink')}</AppText>
      </Pressable>
      {message && (
        <AppText style={{ color: status === 'error' ? colors.closed : colors.open }}>{message}</AppText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: spacing.xl, gap: spacing.lg, backgroundColor: colors.background },
  input: {
    height: 48,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    fontSize: 16,
    color: colors.text,
  },
  button: {
    height: 48,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabled: { opacity: 0.5 },
  buttonText: { color: '#FFFFFF', fontWeight: '700' },
});
