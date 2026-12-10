import Ionicons from '@expo/vector-icons/Ionicons';
import { Link } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Image } from 'expo-image';
import { Pressable, StyleSheet, View } from 'react-native';

import { formatDistance, type Locale, type PlaceSummary } from '@vivu/shared';

import { coverSource } from '@/lib/cover';
import { colors, radius, spacing } from '@/theme';

import { AppText } from './app-text';

/** Tầng 3: thẻ quán gần bạn, cỡ lớn: ảnh, tên, Mở hoặc Đóng, loại hình và khoảng cách. */
export function PlaceCard({ place }: { place: PlaceSummary }) {
  const { t, i18n } = useTranslation();
  const locale = (i18n.language === 'en' ? 'en' : 'vi') as Locale;

  return (
    <Link href={{ pathname: '/quan/[slug]', params: { slug: place.slug } }} asChild>
      <Pressable style={styles.card} accessibilityRole="link">
        <Image source={coverSource(place)} style={styles.photo} contentFit="cover" transition={150} />
        <View style={styles.body}>
          <View style={styles.titleRow}>
            <AppText variant="heading" numberOfLines={1} style={styles.title}>
              {place.name}
            </AppText>
            {place.is_verified && (
              <Ionicons name="checkmark-circle" size={16} color={colors.verified} />
            )}
          </View>
          <View style={styles.metaRow}>
            {place.is_open_now !== null && (
              <AppText
                variant="small"
                style={{ color: place.is_open_now ? colors.open : colors.closed }}>
                {place.is_open_now ? t('place.open') : t('place.closed')}
              </AppText>
            )}
            <AppText variant="small" muted>
              {t(`categories.${place.kind}`)}
              {place.distance_m !== null ? ` · ${formatDistance(place.distance_m, locale)}` : ''}
            </AppText>
          </View>
        </View>
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 260,
    borderRadius: radius.lg,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  photo: {
    height: 150,
    width: '100%',
    backgroundColor: colors.primarySoft,
  },
  body: { padding: spacing.md, gap: spacing.xs },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  title: { flexShrink: 1 },
  metaRow: { flexDirection: 'row', gap: spacing.sm },
});
