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
  /** Ghim là ảnh tròn kèm tên quán (bản đồ lớn), thay cho chấm xanh. */
  photoPins?: boolean;
  /** Quán đang chọn: ghim to hơn, viền xanh. */
  selectedId?: string | null;
  /** Chấm vị trí của người dùng ở tâm. */
  showUser?: boolean;
  /** Quán đã lưu: chấm vàng thay cho chấm xanh. */
  savedIds?: string[];
}
