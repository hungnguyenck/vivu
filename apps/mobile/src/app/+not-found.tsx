import { Link } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { colors, spacing } from '@/theme';

export default function NotFound() {
  const { t } = useTranslation();
  return (
    <View style={styles.center}>
      <AppText variant="heading">{t('common.notFound')}</AppText>
      <Link href="/">
        <AppText style={{ color: colors.primary }}>{t('common.backHome')}</AppText>
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.md },
});
