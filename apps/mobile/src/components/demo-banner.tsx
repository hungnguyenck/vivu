import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { isDemoMode } from '@/lib/env';
import { colors, spacing } from '@/theme';

import { AppText } from './app-text';

export function DemoBanner() {
  const { t } = useTranslation();
  if (!isDemoMode) return null;
  return (
    <View style={styles.banner}>
      <AppText variant="tiny" style={styles.text}>
        {t('common.demoBanner')}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: { backgroundColor: colors.reward, paddingVertical: spacing.xs, alignItems: 'center' },
  text: { color: colors.text },
});
