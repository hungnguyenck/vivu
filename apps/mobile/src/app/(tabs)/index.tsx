import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { formatDistance, removeDiacritics, type Locale, type PlaceKind } from '@vivu/shared';

import { AppText } from '@/components/app-text';
import { CategoryRow } from '@/components/category-row';
import { MapView } from '@/components/map-view';
import { PlaceCard } from '@/components/place-card';
import { SearchBar } from '@/components/search-bar';
import { setBrowseHanoi, useCurrentLocation } from '@/lib/location';
import { useNearbyPlaces } from '@/lib/places';
import { colors, layout, radius, spacing } from '@/theme';

const RADIUS_M = 1000;

/**
 * Trang chủ phương án A, 4 tầng trong màn đầu tiên:
 * đầu trang (tìm kiếm, lọc, hồ sơ) · 1 hạng mục · 2 bản đồ quanh đây · 3 quán gần bạn · 4 ảnh bạn bè và tin nhắn.
 * Trên máy tính chia hai cột: danh sách bên trái, bản đồ lớn bên phải.
 */
export default function HomeScreen() {
  const { t, i18n } = useTranslation();
  const locale: Locale = i18n.language === 'en' ? 'en' : 'vi';
  const { width } = useWindowDimensions();
  const isDesktop = width >= layout.desktopBreakpoint;
  const { coords, isFallback } = useCurrentLocation();
  const [kind, setKind] = useState<PlaceKind | null>(null);
  const [query, setQuery] = useState('');

  const nearby = useNearbyPlaces({ lat: coords.lat, lng: coords.lng, radiusM: 5000, kind });

  const places = useMemo(() => {
    const q = removeDiacritics(query.trim().toLowerCase());
    if (!q) return nearby.data;
    return nearby.data.filter((p) => removeDiacritics(p.name.toLowerCase()).includes(q));
  }, [nearby.data, query]);

  const openWithinRadius = places.filter(
    (p) => p.is_open_now && (p.distance_m ?? Infinity) <= RADIUS_M,
  ).length;

  const map = (
    <Pressable
      onPress={() => router.push('/map')}
      disabled={isDesktop}
      style={isDesktop ? styles.desktopMap : styles.mapCard}>
      <MapView
        center={coords}
        places={places}
        style={StyleSheet.absoluteFill}
        interactive={isDesktop}
        onPressPlace={(p) => router.push({ pathname: '/quan/[slug]', params: { slug: p.slug } })}
      />
      {!isDesktop && (
        <View style={styles.mapOverlay}>
          <AppText variant="small">
            {t('home.openNearby', {
              count: openWithinRadius,
              radius: formatDistance(RADIUS_M, locale),
            })}
          </AppText>
          <View style={styles.mapLink}>
            <AppText variant="small" style={{ color: colors.primary }}>
              {t('home.openMap')}
            </AppText>
            <Ionicons name="expand" size={14} color={colors.primary} />
          </View>
        </View>
      )}
    </Pressable>
  );

  const list = (
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <SearchBar value={query} onChangeText={setQuery} onPressFilter={() => {}} />
      <CategoryRow value={kind} onChange={setKind} />
      {!isDesktop && map}

      <AppText variant="heading">{t('home.nearYou')}</AppText>
      {nearby.loading ? (
        <AppText muted>{t('common.loading')}</AppText>
      ) : nearby.error ? (
        <Pressable onPress={nearby.reload}>
          <AppText style={{ color: colors.closed }}>
            {nearby.error} · {t('common.retry')}
          </AppText>
        </Pressable>
      ) : places.length === 0 ? (
        <View style={{ gap: spacing.sm }}>
          <AppText muted>{t('home.noPlaces')}</AppText>
          {!isFallback && !query && (
            <Pressable onPress={() => setBrowseHanoi(true)}>
              <AppText style={{ color: colors.primary, fontWeight: '600' }}>{t('home.browseHanoi')}</AppText>
            </Pressable>
          )}
        </View>
      ) : (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.cards}>
          {places.map((p) => (
            <PlaceCard key={p.id} place={p} />
          ))}
        </ScrollView>
      )}

      <View style={styles.social}>
        <View style={styles.socialBox}>
          <Ionicons name="camera-outline" size={22} color={colors.primary} />
          <AppText variant="small">{t('home.friendsPhotos')}</AppText>
          <AppText variant="tiny" muted>
            {t('common.comingSoon')}
          </AppText>
        </View>
        <Pressable style={styles.socialBox} onPress={() => router.push('/messages')}>
          <Ionicons name="chatbubbles-outline" size={22} color={colors.primary} />
          <AppText variant="small">{t('home.inbox')}</AppText>
          <AppText variant="tiny" muted>
            {t('common.comingSoon')}
          </AppText>
        </Pressable>
      </View>
    </ScrollView>
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {isDesktop ? (
        <View style={styles.desktop}>
          <View style={styles.desktopList}>{list}</View>
          {map}
        </View>
      ) : (
        list
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, gap: spacing.lg },
  mapCard: {
    height: 180,
    borderRadius: radius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
  },
  mapOverlay: {
    position: 'absolute',
    left: spacing.sm,
    right: spacing.sm,
    bottom: spacing.sm,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.92)',
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  mapLink: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  cards: { gap: spacing.md },
  social: { flexDirection: 'row', gap: spacing.md },
  socialBox: {
    flex: 1,
    height: 110,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.xs,
  },
  desktop: { flex: 1, flexDirection: 'row' },
  desktopList: { width: 480, borderRightWidth: 1, borderRightColor: colors.border },
  desktopMap: { flex: 1 },
});
