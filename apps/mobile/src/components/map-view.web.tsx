import 'maplibre-gl/dist/maplibre-gl.css';

import { Asset } from 'expo-asset';
import { Map as MapLibreMap, Marker, setWorkerUrl } from 'maplibre-gl';
import { useEffect, useRef } from 'react';
import { StyleSheet, View } from 'react-native';

import { coverSource } from '@/lib/cover';
import { env } from '@/lib/env';
import { colors } from '@/theme';

import type { MapViewProps } from './map-view.types';

// File worker được chép vào public/ bởi scripts/copy-maplibre-worker.mjs.
if (typeof window !== 'undefined') {
  setWorkerUrl(new URL('/maplibre/maplibre-gl-worker.mjs', window.location.origin).href);
}

/** Bản đồ trên web: maplibre-gl, cùng kiểu bản đồ và cùng props với bản native. */
function imageUrl(src: ReturnType<typeof coverSource>): string {
  return typeof src === 'number' ? (Asset.fromModule(src).uri ?? '') : src.uri;
}

export function MapView({
  center,
  zoom = 14,
  places,
  onPressPlace,
  style,
  interactive = true,
  photoPins,
  selectedId,
  showUser = true,
  savedIds,
}: MapViewProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const markersRef = useRef<Marker[]>([]);
  const userRef = useRef<Marker | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    const map = new MapLibreMap({
      container: containerRef.current,
      style: env.mapStyleUrl,
      center: [center.lng, center.lat],
      zoom,
      interactive,
      attributionControl: { compact: true },
    });
    mapRef.current = map;
    return () => {
      map.remove();
      mapRef.current = null;
    };
    // Chỉ tạo bản đồ một lần; đổi tâm ở effect bên dưới.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    map.jumpTo({ center: [center.lng, center.lat], zoom });
    userRef.current?.remove();
    if (showUser) {
      const el = document.createElement('div');
      Object.assign(el.style, {
        width: '16px',
        height: '16px',
        borderRadius: '8px',
        background: colors.blueDeep,
        border: '3px solid #fff',
        boxShadow: '0 0 0 14px rgba(61,139,253,0.22)',
      });
      userRef.current = new Marker({ element: el }).setLngLat([center.lng, center.lat]).addTo(map);
    }
  }, [center.lat, center.lng, zoom, showUser]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    markersRef.current.forEach((m) => m.remove());
    markersRef.current = places.map((place) => {
      const el = document.createElement('button');
      el.type = 'button';
      el.setAttribute('aria-label', place.name);
      const selected = place.id === selectedId;
      if (photoPins) {
        Object.assign(el.style, {
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          background: 'none',
          border: '0',
          padding: '0',
          cursor: 'pointer',
          font: '700 10px "BeVietnamPro_700Bold", system-ui, sans-serif',
          color: colors.ink,
          textShadow: '0 0 3px #fff, 0 0 3px #fff',
          zIndex: selected ? '2' : '1',
        });
        const img = document.createElement('img');
        img.src = imageUrl(coverSource(place));
        img.alt = '';
        const size = selected ? 48 : 38;
        Object.assign(img.style, {
          width: `${size}px`,
          height: `${size}px`,
          borderRadius: '50%',
          objectFit: 'cover',
          border: `3px solid ${selected ? colors.blue : '#fff'}`,
          boxShadow: '0 4px 10px rgba(15,39,66,0.25)',
          marginBottom: '2px',
        });
        const label = document.createElement('span');
        label.textContent = place.name.length > 18 ? `${place.name.slice(0, 17)}…` : place.name;
        el.append(img, label);
      } else {
        const size = selected ? 26 : 18;
        Object.assign(el.style, {
          width: `${size}px`,
          height: `${size}px`,
          borderRadius: `${size / 2}px`,
          background: savedIds?.includes(place.id) ? colors.gold : colors.blue,
          border: '3px solid #fff',
          boxShadow: selected ? '0 0 0 4px rgba(61,139,253,0.35)' : '0 2px 6px rgba(15,39,66,0.25)',
          cursor: 'pointer',
          padding: '0',
          zIndex: selected ? '2' : '1',
        });
      }
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        onPressPlace?.(place);
      });
      return new Marker({ element: el, anchor: photoPins ? 'top' : 'center' }).setLngLat([place.lng, place.lat]).addTo(map);
    });
  }, [places, onPressPlace, photoPins, selectedId, savedIds]);

  return (
    <View style={[styles.container, style]}>
      <div ref={containerRef} style={{ position: 'absolute', inset: 0 }} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { overflow: 'hidden', backgroundColor: colors.blueSoft },
});
