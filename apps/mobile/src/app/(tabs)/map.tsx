import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { formatDistance, NEARBY_RADII, type Locale } from '@vivu/shared';

import { AppText } from '@/components/app-text';
import { MapView } from '@/components/map-view';
import { useCurrentLocation } from '@/lib/location';
import { useNearbyPlaces } from '@/lib/places';
import { colors, radius, spacing } from '@/theme';

/** Bản đồ lớn: tìm quanh đây với bán kính 1, 3, 5 km. */
export default function MapScreen() {
  const { t, i18n } = useTranslation();
  const locale: Locale = i18n.language === 'en' ? 'en' : 'vi';
  const { coords } = useCurrentLocation();
  const [radiusM, setRadiusM] = useState<number>(NEARBY_RADII[0]);
  const nearby = useNearbyPlaces({ lat: coords.lat, lng: coords.lng, radiusM });

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <MapView
        center={coords}
        zoom={radiusM <= 1000 ? 15 : radiusM <= 3000 ? 13.5 : 12.5}
        places={nearby.data}
        style={StyleSheet.absoluteFill}
        onPressPlace={(p) => router.push({ pathname: '/quan/[slug]', params: { slug: p.slug } })}
      />
      <View style={styles.radii}>
        {NEARBY_RADII.map((r) => (
          <Pressable
            key={r}
            onPress={() => setRadiusM(r)}
            style={[styles.chip, r === radiusM && styles.chipSelected]}>
            <AppText variant="small" style={r === radiusM ? styles.selectedText : undefined}>
              {formatDistance(r, locale)}
            </AppText>
          </Pressable>
        ))}
      </View>
      <View style={styles.footer}>
        <AppText variant="small" muted>
          {t('screens.mapIntro')}
        </AppText>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.primarySoft },
  radii: { flexDirection: 'row', gap: spacing.sm, padding: spacing.lg },
  chip: {
    backgroundColor: colors.background,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipSelected: { backgroundColor: colors.primary, borderColor: colors.primary },
  selectedText: { color: '#FFFFFF' },
  footer: {
    position: 'absolute',
    bottom: spacing.lg,
    left: spacing.lg,
    right: spacing.lg,
    backgroundColor: 'rgba(255,255,255,0.92)',
    padding: spacing.md,
    borderRadius: radius.md,
  },
});
