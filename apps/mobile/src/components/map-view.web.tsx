import 'maplibre-gl/dist/maplibre-gl.css';

import { Map as MapLibreMap, Marker, setWorkerUrl } from 'maplibre-gl';
import { useEffect, useRef } from 'react';
import { StyleSheet, View } from 'react-native';

import { env } from '@/lib/env';
import { colors } from '@/theme';

import type { MapViewProps } from './map-view.types';

// File worker được chép vào public/ bởi scripts/copy-maplibre-worker.mjs.
if (typeof window !== 'undefined') {
  setWorkerUrl(new URL('/maplibre/maplibre-gl-worker.mjs', window.location.origin).href);
}

/** Bản đồ trên web: maplibre-gl, cùng kiểu bản đồ và cùng props với bản native. */
export function MapView({ center, zoom = 14, places, onPressPlace, style, interactive = true }: MapViewProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const markersRef = useRef<Marker[]>([]);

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
    mapRef.current?.jumpTo({ center: [center.lng, center.lat], zoom });
  }, [center.lat, center.lng, zoom]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    markersRef.current.forEach((m) => m.remove());
    markersRef.current = places.map((place) => {
      const el = document.createElement('button');
      el.type = 'button';
      el.setAttribute('aria-label', place.name);
      Object.assign(el.style, {
        width: '18px',
        height: '18px',
        borderRadius: '9px',
        background: colors.primary,
        border: '3px solid #fff',
        cursor: 'pointer',
        padding: '0',
      });
      el.addEventListener('click', () => onPressPlace?.(place));
      return new Marker({ element: el }).setLngLat([place.lng, place.lat]).addTo(map);
    });
  }, [places, onPressPlace]);

  return (
    <View style={[styles.container, style]}>
      <div ref={containerRef} style={{ position: 'absolute', inset: 0 }} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { overflow: 'hidden', backgroundColor: colors.primarySoft },
});
