import { Camera, Map, Marker } from '@maplibre/maplibre-react-native';
import { Pressable, StyleSheet, View } from 'react-native';

import { env } from '@/lib/env';
import { colors } from '@/theme';

import type { MapViewProps } from './map-view.types';

/**
 * Bản đồ trên iOS và Android: MapLibre native. Bản web nằm ở map-view.web.tsx, cùng props.
 * Cần development build (npx expo run:ios|android hoặc EAS), không chạy trong Expo Go.
 */
export function MapView({ center, zoom = 14, places, onPressPlace, style, interactive = true }: MapViewProps) {
  return (
    <View style={[styles.container, style]} pointerEvents={interactive ? 'auto' : 'none'}>
      <Map style={StyleSheet.absoluteFill} mapStyle={env.mapStyleUrl}>
        <Camera initialViewState={{ center: [center.lng, center.lat], zoom }} />
        {places.map((place) => (
          <Marker key={place.id} id={place.id} lngLat={[place.lng, place.lat]}>
            <Pressable onPress={() => onPressPlace?.(place)} style={styles.pin} />
          </Marker>
        ))}
      </Map>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { overflow: 'hidden', backgroundColor: colors.primarySoft },
  pin: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: colors.primary,
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
});
