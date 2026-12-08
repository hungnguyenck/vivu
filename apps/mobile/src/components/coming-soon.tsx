import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, spacing } from '@/theme';

import { AppText } from './app-text';

/** Màn chờ cho các tab sẽ làm ở các tuần sau, theo lộ trình. */
export function ComingSoon({
  title,
  intro,
  icon,
}: {
  title: string;
  intro: string;
  icon: ComponentProps<typeof Ionicons>['name'];
}) {
  const { t } = useTranslation();
  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.center}>
        <Ionicons name={icon} size={40} color={colors.primary} />
        <AppText variant="title">{title}</AppText>
        <AppText muted style={styles.intro}>
          {intro}
        </AppText>
        <AppText variant="tiny" style={styles.badge}>
          {t('common.comingSoon')}
        </AppText>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.md, padding: spacing.xl },
  intro: { textAlign: 'center' },
  badge: {
    color: colors.primary,
    backgroundColor: colors.primarySoft,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: 999,
    overflow: 'hidden',
  },
});
