import * as Location from 'expo-location';
import { useEffect, useState } from 'react';

import { DEMO_CENTER } from './demo-data';

export interface Coords {
  lat: number;
  lng: number;
}

/**
 * Vị trí hiện tại để tìm quanh đây. Chỉ dùng trong máy, không gửi lên lưu lịch sử.
 * Người dùng từ chối quyền vị trí thì dùng trung tâm Hà Nội.
 */
export function useCurrentLocation(): { coords: Coords; isFallback: boolean } {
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

  return { coords, isFallback };
}
