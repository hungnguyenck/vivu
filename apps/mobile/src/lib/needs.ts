import { formatDistance, type PlaceKind, type PlaceSummary } from '@vivu/shared';

import type { IconName } from '@/components/ui';

import { KIND_NAMES, LABEL_NAMES } from './catalog';

/**
 * "Hôm nay bạn cần gì?": nhu cầu ở đầu trang chủ và trong bộ lọc.
 * match là các label gần nghĩa: quán có ít nhất một label trong danh sách thì tính là hợp.
 * Dữ liệu label cộng đồng còn mỏng nên mỗi nhu cầu dựa vào vài label sẵn có (ví dụ yên tĩnh dựa cả vào "trong ngõ").
 */
export interface Need {
  key: string;
  label: string;
  ic: IconName;
  match: string[];
}

export const NEEDS: Need[] = [
  { key: 'quiet', label: 'Yên tĩnh', ic: 'moon-outline', match: ['quiet', 'in_alley', 'cozy'] },
  { key: 'work', label: 'Làm việc', ic: 'laptop-outline', match: ['work', 'outlets', 'wifi'] },
  { key: 'group', label: 'Đi nhóm', ic: 'people-outline', match: ['group', 'outdoor'] },
  { key: 'partner', label: 'Gặp đối tác', ic: 'briefcase-outline', match: ['specialty', 'aircon'] },
  { key: 'gem', label: 'Hidden gem', ic: 'diamond-outline', match: ['in_alley'] },
  { key: 'luxury', label: 'Sang trọng', ic: 'ribbon-outline', match: ['specialty', 'view'] },
  { key: 'sunset', label: 'Hoàng hôn', ic: 'partly-sunny-outline', match: ['sunset', 'view'] },
  { key: 'date', label: 'Hẹn hò', ic: 'heart-outline', match: ['date', 'cozy', 'view', 'egg_coffee'] },
];
export const needByKey = (k: string) => NEEDS.find((n) => n.key === k);

/** Loại hình trong bộ lọc. */
export const KINDS: { kind: PlaceKind; label: string }[] = [
  { kind: 'cafe', label: 'Cafe' },
  { kind: 'eatery', label: 'Quán ăn' },
  { kind: 'restaurant', label: 'Nhà hàng' },
  { kind: 'bar', label: 'Bar' },
  { kind: 'dessert', label: 'Tráng miệng' },
  { kind: 'spot', label: 'Spot ngắm cảnh' },
];

/** Tiện ích: key là label thật trong bảng labels. */
export const AMENITIES: { key: string; label: string }[] = [
  { key: 'outlets', label: 'Ổ cắm' },
  { key: 'wifi', label: 'Wifi mạnh' },
  { key: 'aircon', label: 'Điều hoà' },
  { key: 'car_parking', label: 'Chỗ để ô tô' },
  { key: 'pet_friendly', label: 'Cho thú cưng' },
  { key: 'private_room', label: 'Phòng riêng' },
];

export const RADII = [
  { m: 500, label: '500 m' },
  { m: 1000, label: '1 km' },
  { m: 3000, label: '3 km' },
  { m: 15000, label: 'Cả thành phố' },
];

/** Số label của quán khớp với các nhu cầu và tiện ích đang chọn. */
export function matchCount(p: { label_keys?: string[] }, needKeys: string[], amenities: string[] = []): number {
  const have = new Set(p.label_keys ?? []);
  let n = 0;
  for (const k of needKeys) if (needByKey(k)?.match.some((l) => have.has(l))) n++;
  for (const a of amenities) if (have.has(a)) n++;
  return n;
}

/**
 * Xếp quán theo độ hợp: quán khớp nhiều nhu cầu lên trước, cùng mức thì gần hơn lên trước.
 * Không quán nào khớp thì trả cả danh sách (loose = true) để màn không trống.
 */
export function rankPlaces<P extends PlaceSummary>(
  places: P[],
  needKeys: string[],
  amenities: string[] = [],
): { list: P[]; loose: boolean } {
  const wanted = needKeys.length + amenities.length;
  if (!wanted) return { list: places, loose: false };
  const scored = places.map((p) => ({ p, n: matchCount(p, needKeys, amenities) }));
  const hit = scored.filter((x) => x.n > 0);
  if (!hit.length) return { list: places, loose: true };
  hit.sort((a, b) => b.n - a.n || (a.p.distance_m ?? 0) - (b.p.distance_m ?? 0));
  return { list: hit.map((x) => x.p), loose: false };
}

function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

/**
 * Điểm cộng đồng MẪU (7,2 đến 9,6), cố định theo quán. Chưa có bảng ratings nên chỉ để thử giao diện.
 */
export function demoScore(slug: string): number {
  return Math.round((7.2 + (hash(slug) % 25) / 10.4) * 10) / 10;
}
export function demoVotes(slug: string): number {
  return 80 + (hash(`${slug}v`) % 1200);
}
/** Số người xác nhận một label (mẫu). */
export function demoConfirms(slug: string, key: string): number {
  return 6 + (hash(slug + key) % 30);
}

/** Tên ngắn của label để in trên thẻ. */
export function labelName(key: string): string {
  return LABEL_NAMES[key] ?? key;
}

/** 2 nhãn nổi bật trên thẻ quán. */
export function cardTags(p: { kind: PlaceKind; label_keys?: string[] }, max = 2): string[] {
  const order = ['quiet', 'specialty', 'work', 'in_alley', 'outlets', 'wifi', 'egg_coffee', 'salt_coffee', 'phin', 'outdoor', 'view', 'sunset'];
  const keys = order.filter((k) => p.label_keys?.includes(k));
  const out = keys.slice(0, max).map(labelName);
  return out.length ? out : [KIND_NAMES[p.kind]];
}

export function distanceText(m: number | null | undefined): string {
  return m == null ? '' : formatDistance(m, 'vi');
}
