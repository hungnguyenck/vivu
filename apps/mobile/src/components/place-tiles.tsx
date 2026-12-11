import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import type { PlaceSummary } from '@vivu/shared';

import { KIND_NAMES } from '@/lib/catalog';
import { coverSource } from '@/lib/cover';
import { cardTags, demoScore, distanceText } from '@/lib/needs';
import { toggleSaved, useStore } from '@/lib/store';
import { colors } from '@/theme';

import { Ionicons, MiniTags, OpenBadge, Score, T, Thumb, Tick } from './ui';

export const openPlace = (slug: string) => router.push({ pathname: '/quan/[slug]', params: { slug } });

export function PlaceThumb({ place, size = 54, r = 14 }: { place: PlaceSummary; size?: number; r?: number }) {
  return <Thumb src={coverSource(place)} size={size} r={r} />;
}

/** Thẻ quán ngang ở trang chủ (.place): ảnh vuông 150, khoảng cách, nút lưu, tên, Mở, 2 nhãn. */
export function PlaceTile({ place, width = 150 }: { place: PlaceSummary; width?: number }) {
  const saved = useStore((s) => s.saved.some((x) => x.place.id === place.id));
  return (
    <Pressable onPress={() => openPlace(place.slug)} style={{ width }}>
      <View>
        <Image source={coverSource(place)} style={[styles.img, { width, height: width }]} contentFit="cover" transition={150} />
        {place.distance_m != null && (
          <View style={styles.ovl}>
            <T size={9.5} w={600}>
              {distanceText(place.distance_m)}
            </T>
          </View>
        )}
        <Pressable style={styles.save} onPress={() => toggleSaved(place)} hitSlop={6} accessibilityLabel="Lưu quán">
          <Ionicons name={saved ? 'bookmark' : 'bookmark-outline'} size={14} color={colors.blueDeep} />
        </Pressable>
      </View>
      <View style={styles.nm}>
        <T size={12.5} w={600} numberOfLines={1} style={{ flexShrink: 1 }}>
          {place.name}
        </T>
        {place.is_verified && <Tick size={13} />}
        <View style={{ flex: 1 }} />
        <OpenBadge open={place.is_open_now} />
      </View>
      <View style={{ marginTop: 3 }}>
        <MiniTags items={cardTags(place)} />
      </View>
    </Pressable>
  );
}

/** Dòng kết quả (M04): ảnh 54, tên + tích, loại · khoảng cách · mở, nhãn, điểm. */
export function PlaceRow({ place, first, right }: { place: PlaceSummary; first?: boolean; right?: React.ReactNode }) {
  const open = place.is_open_now;
  return (
    <Pressable onPress={() => openPlace(place.slug)} style={[styles.row, !first && styles.line]}>
      <PlaceThumb place={place} />
      <View style={{ flex: 1, minWidth: 0, gap: 1 }}>
        <View style={styles.nm0}>
          <T size={13} w={700} numberOfLines={1} style={{ flexShrink: 1 }}>
            {place.name}
          </T>
          {place.is_verified && <Tick size={13} />}
        </View>
        <T size={11} color={colors.muted} numberOfLines={1}>
          {KIND_NAMES[place.kind]}
          {place.distance_m != null ? ` · ${distanceText(place.distance_m)}` : ''}
          {open != null && (
            <T size={11} color={open ? colors.open : colors.closed}>
              {open ? ' · Đang mở' : ' · Đã đóng'}
            </T>
          )}
        </T>
        <MiniTags items={cardTags(place)} />
      </View>
      {right ?? <Score value={demoScore(place.slug)} />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  img: { borderRadius: 16, backgroundColor: colors.blueSoft },
  ovl: { position: 'absolute', left: 6, top: 6, backgroundColor: 'rgba(255,255,255,0.93)', borderRadius: 99, paddingHorizontal: 7, paddingVertical: 1 },
  save: {
    position: 'absolute',
    right: 6,
    top: 6,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: 'rgba(255,255,255,0.93)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  nm: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 5 },
  nm0: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8 },
  line: { borderTopWidth: 1, borderTopColor: colors.line },
});
