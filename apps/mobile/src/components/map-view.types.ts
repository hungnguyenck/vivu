import type { StyleProp, ViewStyle } from 'react-native';

import type { PlaceSummary } from '@vivu/shared';

export interface MapViewProps {
  center: { lat: number; lng: number };
  zoom?: number;
  places: PlaceSummary[];
  onPressPlace?: (place: PlaceSummary) => void;
  style?: StyleProp<ViewStyle>;
  /** Bản đồ nhỏ ở trang chủ: tắt kéo, chạm để mở bản đồ lớn. */
  interactive?: boolean;
}
