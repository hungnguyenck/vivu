import type { PlaceDetail } from '@vivu/shared';

/**
 * Dữ liệu mẫu chỉ để xem giao diện khi chưa nối Supabase. Không phải dữ liệu thật đã kiểm chứng.
 * Toạ độ quanh Hồ Gươm, Hà Nội.
 */
export const DEMO_CENTER = { lat: 21.0285, lng: 105.8542 };

export const DEMO_PLACES: PlaceDetail[] = [
  {
    id: 'demo-1',
    slug: 'demo-cafe-specialty-pho-co',
    name: 'Cafe specialty mẫu (Phố cổ)',
    kind: 'cafe',
    address: 'Phố cổ, Hoàn Kiếm, Hà Nội',
    lat: 21.0335,
    lng: 105.8519,
    distance_m: 600,
    is_verified: true,
    is_open_now: true,
    cover_photo_path: null,
    label_keys: ['specialty', 'work_study', 'quiet'],
    description: 'Quán mẫu để xem giao diện.',
    phone: null,
    website: null,
    price_band: '50k_150k',
    best_time_note: null,
    labels: [
      { group_key: 'cafe_style', key: 'specialty', name_vi: 'Specialty coffee', name_en: 'Specialty coffee' },
      { group_key: 'occasion', key: 'work_study', name_vi: 'Làm việc / học bài', name_en: 'Work / study' },
      { group_key: 'vibe', key: 'quiet', name_vi: 'Yên tĩnh', name_en: 'Quiet' },
    ],
    photo_paths: [],
  },
  {
    id: 'demo-2',
    slug: 'demo-pho-gia-truyen',
    name: 'Phở gia truyền mẫu',
    kind: 'eatery',
    address: 'Hoàn Kiếm, Hà Nội',
    lat: 21.0301,
    lng: 105.8478,
    distance_m: 700,
    is_verified: false,
    is_open_now: true,
    cover_photo_path: null,
    label_keys: ['pho', 'heritage', 'under_50k'],
    description: 'Quán mẫu để xem giao diện.',
    phone: null,
    website: null,
    price_band: 'under_50k',
    best_time_note: null,
    labels: [
      { group_key: 'signature_dish', key: 'pho', name_vi: 'Phở', name_en: 'Pho' },
      { group_key: 'venue_style', key: 'heritage', name_vi: 'Gia truyền', name_en: 'Heritage' },
      { group_key: 'price', key: 'under_50k', name_vi: 'Dưới 50k', name_en: 'Under 50k' },
    ],
    photo_paths: [],
  },
  {
    id: 'demo-3',
    slug: 'demo-spot-hoang-hon-ho-tay',
    name: 'Spot ngắm hoàng hôn mẫu (Hồ Tây)',
    kind: 'spot',
    address: 'Tây Hồ, Hà Nội',
    lat: 21.0545,
    lng: 105.8247,
    distance_m: 4200,
    is_verified: false,
    is_open_now: null,
    cover_photo_path: null,
    label_keys: ['sunset', 'lakeside'],
    description: 'Spot mẫu để xem giao diện.',
    phone: null,
    website: null,
    price_band: null,
    best_time_note: 'Đẹp nhất khoảng 17h30',
    labels: [
      { group_key: 'spot_type', key: 'sunset', name_vi: 'Ngắm hoàng hôn', name_en: 'Sunset view' },
      { group_key: 'spot_type', key: 'lakeside', name_vi: 'Ven sông hồ', name_en: 'Lakeside' },
    ],
    photo_paths: [],
  },
];
