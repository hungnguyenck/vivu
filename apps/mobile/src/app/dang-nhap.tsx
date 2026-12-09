import * as Linking from 'expo-linking';
import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { supabase } from '@/lib/supabase';
import { colors, radius, spacing } from '@/theme';

/**
 * Đăng nhập qua email (Supabase Auth): email chứa cả mã 6 số và link. Trên điện thoại nhập mã
 * (link không tự mở được app trong Expo Go); trên web bấm link hay nhập mã đều được. Apple và Google thêm ở tuần 2 đến 4,
 * khi CK đã tạo Services ID của Apple và OAuth client của Google.
 */
export default function SignInScreen() {
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'verifying' | 'error'>('idle');
  const [message, setMessage] = useState<string | null>(null);
  const [messageIsError, setMessageIsError] = useState(false);

  const send = async () => {
    if (!supabase) {
      setStatus('error');
      setMessage(t('common.demoBanner'));
      setMessageIsError(true);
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
      setMessageIsError(true);
    } else {
      setStatus('sent');
      setMessage(t('auth.codeSent'));
      setMessageIsError(false);
    }
  };

  const verify = async () => {
    if (!supabase) return;
    setStatus('verifying');
    const { error } = await supabase.auth.verifyOtp({ email: email.trim(), token: code.trim(), type: 'email' });
    if (error) {
      setStatus('sent');
      setMessage(error.message);
      setMessageIsError(true);
      return;
    }
    setMessageIsError(false);
    setMessage(t('auth.signedIn'));
    if (router.canGoBack()) router.back();
    else router.replace('/');
  };

  const codeReady = /^\d{6,8}$/.test(code.trim());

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
        <AppText style={styles.buttonText}>{t('auth.sendCode')}</AppText>
      </Pressable>
      {(status === 'sent' || status === 'verifying') && (
        <>
          <TextInput
            value={code}
            onChangeText={setCode}
            placeholder={t('auth.codePlaceholder')}
            placeholderTextColor={colors.textMuted}
            keyboardType="number-pad"
            autoComplete="one-time-code"
            textContentType="oneTimeCode"
            maxLength={8}
            style={[styles.input, styles.code]}
          />
          <Pressable
            onPress={verify}
            disabled={!codeReady || status === 'verifying'}
            style={[styles.button, (!codeReady || status === 'verifying') && styles.disabled]}>
            <AppText style={styles.buttonText}>{t('auth.verify')}</AppText>
          </Pressable>
        </>
      )}
      {message && (
        <AppText style={{ color: messageIsError ? colors.closed : colors.open }}>{message}</AppText>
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
  code: { fontSize: 22, letterSpacing: 6, textAlign: 'center' },
  disabled: { opacity: 0.5 },
  buttonText: { color: '#FFFFFF', fontWeight: '700' },
});
