import type { PlaceKind } from '@vivu/shared';

import { COVER_ASSETS } from './cover-assets';
import { env } from './env';

/**
 * Ảnh bìa của quán. Có ảnh thật (cover_photo_path) thì lấy từ Supabase Storage.
 * Chưa có thì dùng ảnh minh hoạ vẽ sẵn trong app, chọn theo loại quán và nhãn,
 * cùng một quán luôn ra cùng một ảnh. Ảnh minh hoạ chỉ để demo, thay dần bằng ảnh thật.
 */
export function coverSource(place: {
  slug: string;
  kind: PlaceKind;
  cover_photo_path: string | null;
  label_keys?: string[];
}): { uri: string } | number {
  const path = place.cover_photo_path;
  if (path) {
    if (/^https?:\/\//.test(path)) return { uri: path };
    if (env.supabaseUrl) return { uri: `${env.supabaseUrl}/storage/v1/object/public/${path}` };
  }
  return COVER_ASSETS[illustrationFor(place)] ?? COVER_ASSETS['storefront-a']!;
}

function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** Tên ảnh minh hoạ, ví dụ "phin-a". */
export function illustrationFor(place: { slug: string; kind: PlaceKind; label_keys?: string[] }): string {
  const labels = new Set(place.label_keys ?? []);
  const h = hash(place.slug);
  const pick = <T,>(xs: T[]) => xs[h % xs.length]!;
  const palette = (h >>> 8) % 2 ? 'a' : 'b';

  let scene: string;
  switch (place.kind) {
    case 'eatery':
      scene = 'bowl';
      break;
    case 'restaurant':
      scene = pick(['plate', 'bowl', 'plate']);
      break;
    case 'bar':
      scene = 'beer';
      break;
    case 'dessert':
      scene = 'dessert';
      break;
    case 'spot':
    case 'attraction':
      scene = labels.has('sunrise') ? 'sunrise' : labels.has('sunset') ? 'sunset' : pick(['sunset', 'sunrise']);
      break;
    default: {
      // Cafe: nhãn rõ nhất quyết định cảnh, thêm chút ngẫu nhiên để list không lặp một ảnh.
      const options: string[] = [];
      if (labels.has('egg_coffee')) options.push('egg', 'egg');
      if (labels.has('phin')) options.push('phin', 'phin');
      if (labels.has('specialty')) options.push('pourover', 'pourover');
      if (labels.has('in_alley')) options.push('alley');
      if (labels.has('outdoor')) options.push('terrace');
      if (labels.has('work')) options.push('work');
      if (labels.has('tea')) options.push('tea');
      if (!options.length) options.push('storefront', 'iced', 'tea', 'terrace', 'work', 'phin');
      scene = pick(options);
    }
  }
  return `${scene}-${palette}`;
}
