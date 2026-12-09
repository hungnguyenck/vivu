import * as Location from 'expo-location';
import { useEffect, useState, useSyncExternalStore } from 'react';

import { DEMO_CENTER } from './demo-data';

export interface Coords {
  lat: number;
  lng: number;
}

/**
 * Vị trí hiện tại để tìm quanh đây. Chỉ dùng trong máy, không gửi lên lưu lịch sử.
 * Người dùng từ chối quyền vị trí thì dùng trung tâm Hà Nội.
 */
// Khi quanh người dùng chưa có quán (dữ liệu mới có ở Hà Nội), cho xem thử quanh Hồ Gươm.
// Lưu chung cho mọi màn để trang chủ và bản đồ cùng một tâm.
let browseHanoi = false;
const listeners = new Set<() => void>();
export function setBrowseHanoi(value: boolean) {
  browseHanoi = value;
  listeners.forEach((l) => l());
}
function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

export function useCurrentLocation(): { coords: Coords; isFallback: boolean; isBrowsingHanoi: boolean } {
  const forced = useSyncExternalStore(subscribe, () => browseHanoi, () => browseHanoi);
  const [coords, setCoords] = useState<Coords>(DEMO_CENTER);
  const [isFallback, setIsFallback] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') return;
        const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
        if (!cancelled) {
          setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
          setIsFallback(false);
        }
      } catch {
        // Giữ vị trí mặc định.
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  if (forced) return { coords: DEMO_CENTER, isFallback: true, isBrowsingHanoi: true };
  return { coords, isFallback, isBrowsingHanoi: false };
}
