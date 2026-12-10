import { useMemo } from 'react';

import type { PlaceSummary } from '@vivu/shared';

import { DEMO_CENTER } from './demo-data';
import type { Filters } from './filters';
import { demoScore, rankPlaces } from './needs';
import { useNearbyPlaces, useSearchPlaces } from './places';

/**
 * Quán theo bộ lọc: lấy quán gần (nearby_places) theo loại, bán kính, đang mở;
 * có chữ tìm kiếm thì dùng search_places. Sau đó xếp theo độ hợp nhu cầu (rankPlaces).
 */
export function useDiscover(f: Filters, center: { lat: number; lng: number }) {
  const nearby = useNearbyPlaces({ lat: center.lat, lng: center.lng, radiusM: f.radiusM, kind: f.kind, openNow: f.openNow });
  const search = useSearchPlaces(f.text, center);
  const usingText = !!f.text.trim();
  const src = usingText ? search : nearby;

  const ranked = useMemo(() => {
    let list = src.data;
    if (usingText) {
      if (f.kind) list = list.filter((p) => p.kind === f.kind);
      if (f.openNow) list = list.filter((p) => p.is_open_now !== false);
    }
    if (f.verifiedOwner) list = list.filter((p) => p.is_verified);
    return rankPlaces(list, f.needs, f.amenities);
  }, [src.data, usingText, f.kind, f.openNow, f.verifiedOwner, f.needs, f.amenities]);

  return { ...src, list: ranked.list, loose: ranked.loose };
}

/**
 * Quán thật quanh Hồ Gươm, xếp theo điểm mẫu. Dùng cho phần chưa có API (list đã lưu mẫu,
 * top Hà Nội, quán trong kèo) để các màn đó vẫn hiện tên và ảnh quán có thật trong dữ liệu.
 */
export function usePicks(n = 12): { list: PlaceSummary[]; loading: boolean } {
  const q = useNearbyPlaces({ lat: DEMO_CENTER.lat, lng: DEMO_CENTER.lng, radiusM: 2500 });
  const list = useMemo(
    () => [...q.data].sort((a, b) => demoScore(b.slug) - demoScore(a.slug)).slice(0, n),
    [q.data, n],
  );
  return { list, loading: q.loading };
}
