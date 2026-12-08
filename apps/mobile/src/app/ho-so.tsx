import { Link } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { useSession } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import { colors, radius, spacing } from '@/theme';

/** Hồ sơ: cấp độ, XP, danh hiệu, điểm uy tín sẽ thêm ở tuần 5 đến 6. Bây giờ chỉ có đăng nhập, đăng xuất. */
export default function ProfileScreen() {
  const { t } = useTranslation();
  const session = useSession();

  return (
    <View style={styles.screen}>
      {session ? (
        <>
          <AppText variant="heading">{session.user.email}</AppText>
          <Pressable style={styles.button} onPress={() => void supabase?.auth.signOut()}>
            <AppText style={styles.buttonText}>{t('common.signOut')}</AppText>
          </Pressable>
        </>
      ) : (
        <Link href="/dang-nhap" asChild>
          <Pressable style={styles.button}>
            <AppText style={styles.buttonText}>{t('common.signIn')}</AppText>
          </Pressable>
        </Link>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: spacing.xl, gap: spacing.lg, backgroundColor: colors.background },
  button: {
    height: 48,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: { color: '#FFFFFF', fontWeight: '700' },
});
