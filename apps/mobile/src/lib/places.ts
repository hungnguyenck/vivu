import { useCallback, useEffect, useState } from 'react';

import type { PlaceDetail, PlaceKind, PlaceSummary } from '@vivu/shared';

import { DEMO_CENTER, DEMO_PLACES } from './demo-data';
import { supabase } from './supabase';

export interface NearbyQuery {
  lat: number;
  lng: number;
  radiusM: number;
  kind?: PlaceKind | null;
  labelKeys?: string[];
  openNow?: boolean;
}

interface AsyncState<T> {
  data: T;
  loading: boolean;
  error: string | null;
  reload: () => void;
}

/** Quán quanh một điểm, qua hàm nearby_places (giới hạn 50 kết quả mỗi lần gọi). */
export function useNearbyPlaces(query: NearbyQuery): AsyncState<PlaceSummary[]> {
  const [data, setData] = useState<PlaceSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);
  const { lat, lng, radiusM, kind, openNow } = query;
  const labelKey = (query.labelKeys ?? []).join(',');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    const run = async () => {
      if (!supabase) {
        const rows = DEMO_PLACES.filter(
          (p) => (!kind || p.kind === kind) && (p.distance_m ?? 0) <= radiusM,
        );
        return rows;
      }
      const { data: rows, error: rpcError } = await supabase.rpc('nearby_places', {
        p_lat: lat,
        p_lng: lng,
        p_radius_m: radiusM,
        p_kind: kind ?? null,
        p_label_keys: labelKey ? labelKey.split(',') : null,
        p_open_now: openNow ?? false,
        p_limit: 50,
      });
      if (rpcError) throw new Error(rpcError.message);
      return (rows ?? []) as PlaceSummary[];
    };

    run()
      .then((rows) => !cancelled && setData(rows))
      .catch((e: unknown) => !cancelled && setError(e instanceof Error ? e.message : String(e)))
      .finally(() => !cancelled && setLoading(false));

    return () => {
      cancelled = true;
    };
  }, [lat, lng, radiusM, kind, openNow, labelKey, tick]);

  const reload = useCallback(() => setTick((t) => t + 1), []);
  return { data, loading, error, reload };
}

/** Trang quán theo đường dẫn /quan/<slug>, qua hàm get_place. */
export function usePlace(slug: string | undefined): AsyncState<PlaceDetail | null> {
  const [data, setData] = useState<PlaceDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (!slug) return;
    let cancelled = false;
    setLoading(true);
    setError(null);

    const run = async (): Promise<PlaceDetail | null> => {
      if (!supabase) return DEMO_PLACES.find((p) => p.slug === slug) ?? null;
      const { data: row, error: rpcError } = await supabase.rpc('get_place', { p_slug: slug });
      if (rpcError) throw new Error(rpcError.message);
      return (row as PlaceDetail | null) ?? null;
    };

    run()
      .then((row) => !cancelled && setData(row))
      .catch((e: unknown) => !cancelled && setError(e instanceof Error ? e.message : String(e)))
      .finally(() => !cancelled && setLoading(false));

    return () => {
      cancelled = true;
    };
  }, [slug, tick]);

  const reload = useCallback(() => setTick((t) => t + 1), []);
  return { data, loading, error, reload };
}

/** Tìm theo chữ (tên, địa chỉ, không dấu vẫn ra), qua hàm search_places. */
export function useSearchPlaces(text: string, near: { lat: number; lng: number }): AsyncState<PlaceSummary[]> {
  const [data, setData] = useState<PlaceSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);
  const { lat, lng } = near;

  useEffect(() => {
    let cancelled = false;
    if (!text.trim()) {
      setData([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    const run = async () => {
      if (!supabase) {
        const q = text.toLowerCase();
        return DEMO_PLACES.filter((p) => p.name.toLowerCase().includes(q));
      }
      const { data: rows, error: rpcError } = await supabase.rpc('search_places', {
        p_query: text,
        p_lat: lat,
        p_lng: lng,
        p_limit: 30,
      });
      if (rpcError) throw new Error(rpcError.message);
      return (rows ?? []) as PlaceSummary[];
    };
    run()
      .then((rows) => !cancelled && setData(rows))
      .catch((e: unknown) => !cancelled && setError(e instanceof Error ? e.message : String(e)))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [text, lat, lng, tick]);

  const reload = useCallback(() => setTick((t) => t + 1), []);
  return { data, loading, error, reload };
}

export { DEMO_CENTER };
