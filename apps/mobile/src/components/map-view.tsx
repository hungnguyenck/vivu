import Constants, { ExecutionEnvironment } from 'expo-constants';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';

import { Image } from 'expo-image';

import { AppText } from '@/components/app-text';
import { coverSource } from '@/lib/cover';
import { env } from '@/lib/env';
import { colors, spacing } from '@/theme';

import type { MapViewProps } from './map-view.types';

/**
 * Bản đồ trên iOS và Android: MapLibre native. Bản web nằm ở map-view.web.tsx, cùng props.
 * MapLibre là mã native nên không có trong Expo Go. Khi chạy trong Expo Go, hiện khung báo thay vì
 * làm sập app, để vẫn demo được phần còn lại; bản dev build (expo run:ios|android hoặc EAS) có bản đồ thật.
 */
const isExpoGo = Constants.executionEnvironment === ExecutionEnvironment.StoreClient;

// Chỉ nạp MapLibre khi có mã native, nếu không require sẽ ném lỗi ngay lúc mở app.
const MapLibre: typeof import('@maplibre/maplibre-react-native') | null = isExpoGo
  ? null
  : require('@maplibre/maplibre-react-native');

export function MapView({ center, zoom = 14, places, onPressPlace, style, interactive = true, photoPins, selectedId, savedIds }: MapViewProps) {
  const { t } = useTranslation();

  if (!MapLibre) {
    return (
      <View style={[styles.container, styles.fallback, style]}>
        <AppText variant="heading">{t('map.expoGoTitle')}</AppText>
        <AppText variant="small" style={styles.fallbackText}>
          {t('map.expoGoBody', { count: places.length })}
        </AppText>
      </View>
    );
  }

  const { Camera, Map, Marker } = MapLibre;
  return (
    <View style={[styles.container, style]} pointerEvents={interactive ? 'auto' : 'none'}>
      <Map style={StyleSheet.absoluteFill} mapStyle={env.mapStyleUrl}>
        <Camera initialViewState={{ center: [center.lng, center.lat], zoom }} />
        {places.map((place) => (
          <Marker key={place.id} id={place.id} lngLat={[place.lng, place.lat]}>
            {photoPins ? (
              <Pressable onPress={() => onPressPlace?.(place)} style={styles.photoPin}>
                <Image
                  source={coverSource(place)}
                  style={[styles.photo, place.id === selectedId && styles.photoOn]}
                  contentFit="cover"
                />
                <AppText variant="tiny" numberOfLines={1} style={styles.pinLabel}>
                  {place.name}
                </AppText>
              </Pressable>
            ) : (
              <Pressable
                onPress={() => onPressPlace?.(place)}
                style={[
                  styles.pin,
                  savedIds?.includes(place.id) && { backgroundColor: colors.gold },
                  place.id === selectedId && styles.pinOn,
                ]}
              />
            )}
          </Marker>
        ))}
      </Map>
    </View>
  );
}

const styles = StyleSheet.create({
  photoPin: { alignItems: 'center', width: 96 },
  photo: { width: 38, height: 38, borderRadius: 19, borderWidth: 3, borderColor: '#FFFFFF' },
  photoOn: { width: 48, height: 48, borderRadius: 24, borderColor: colors.blue },
  pinLabel: { fontSize: 10, textShadowColor: '#fff', textShadowRadius: 3 },
  container: { overflow: 'hidden', backgroundColor: colors.primarySoft },
  fallback: { alignItems: 'center', justifyContent: 'center', padding: spacing.lg, gap: spacing.xs },
  fallbackText: { color: colors.textMuted, textAlign: 'center' },
  pinOn: { width: 26, height: 26, borderRadius: 13 },
  pin: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: colors.primary,
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
});
