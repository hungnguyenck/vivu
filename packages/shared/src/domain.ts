/** Kiểu dữ liệu dùng chung giữa app, web và CMS. Khớp với supabase/migrations. */

export type Locale = 'vi' | 'en';

export const PLACE_KINDS = ['cafe', 'restaurant', 'eatery', 'bar', 'dessert', 'spot', 'attraction'] as const;
export type PlaceKind = (typeof PLACE_KINDS)[number];

export const PLACE_STATUSES = ['pending', 'published', 'rejected', 'closed'] as const;
export type PlaceStatus = (typeof PLACE_STATUSES)[number];

export type LabelSource = 'staff' | 'community';

export interface Label {
  id: string;
  group_key: string;
  key: string;
  name_vi: string;
  name_en: string;
  source: LabelSource;
}

/** Một quán trong kết quả tìm kiếm (hàm nearby_places, search_places). */
export interface PlaceSummary {
  id: string;
  slug: string;
  name: string;
  kind: PlaceKind;
  address: string | null;
  lat: number;
  lng: number;
  distance_m: number | null;
  is_verified: boolean;
  is_open_now: boolean | null;
  cover_photo_path: string | null;
  label_keys: string[];
}

/** Khoảng giá theo đầu người, khớp nhóm label "price". */
export const PRICE_BANDS = ['under_50k', '50k_150k', '150k_400k', 'over_400k'] as const;
export type PriceBand = (typeof PRICE_BANDS)[number];

/** Bán kính tìm quanh đây (mét). */
export const NEARBY_RADII = [1000, 3000, 5000] as const;

/** Trang quán (hàm get_place). */
export interface PlaceDetail extends PlaceSummary {
  description: string | null;
  phone: string | null;
  website: string | null;
  price_band: PriceBand | null;
  best_time_note: string | null;
  labels: Pick<Label, 'group_key' | 'key' | 'name_vi' | 'name_en'>[];
  photo_paths: string[];
}
