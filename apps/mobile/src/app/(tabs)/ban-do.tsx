import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { PlaceSummary } from '@vivu/shared';

import { MapView } from '@/components/map-view';
import { openPlace, PlaceThumb } from '@/components/place-tiles';
import { Chip, Grad, Ionicons, MiniTags, OpenBadge, Score, T, Tick } from '@/components/ui';
import { useDiscover } from '@/lib/discover';
import { setFilters, useFilters } from '@/lib/filters';
import { setBrowseHanoi, useCurrentLocation } from '@/lib/location';
import { cardTags, demoScore, distanceText, needByKey } from '@/lib/needs';
import { ROOM_PREVIEW } from '@/lib/sample';
import { useStore } from '@/lib/store';
import { colors, gradients, layout, shadow } from '@/theme';

/** Bản đồ khám phá (M05): ghim theo bộ lọc, chấm vàng là quán đã lưu, thẻ quán ở đáy. */
export default function MapScreen() {
  const { coords, isBrowsingHanoi } = useCurrentLocation();
  const f = useFilters();
  const [savedOnly, setSavedOnly] = useState(false);
  const [sunset, setSunset] = useState(false);
  const [selected, setSelected] = useState<PlaceSummary | null>(null);
  const saved = useStore((s) => s.saved);
  const savedIds = useMemo(() => saved.map((s) => s.place.id), [saved]);
  const { list } = useDiscover({ ...f, needs: sunset ? [...f.needs, 'sunset'] : f.needs, radiusM: Math.max(f.radiusM, 1500) }, coords);

  const places = useMemo(() => {
    if (!savedOnly) return list;
    const ids = new Set(savedIds);
    const merged = [...list.filter((p) => ids.has(p.id)), ...saved.map((s) => s.place).filter((p) => !list.some((x) => x.id === p.id))];
    return merged;
  }, [list, savedOnly, saved, savedIds]);
  const shown = selected ?? places[0] ?? null;
  const need = needByKey(f.needs[0] ?? '');

  return (
    <View style={{ flex: 1, backgroundColor: '#EEF4FB' }}>
      <MapView
        center={coords}
        zoom={15}
        places={places}
        savedIds={savedIds}
        selectedId={shown?.id}
        style={StyleSheet.absoluteFill}
        onPressPlace={setSelected}
      />
      <SafeAreaView edges={['top']} style={styles.topWrap} pointerEvents="box-none">
        <View style={styles.col} pointerEvents="box-none">
          <View style={styles.searchRow}>
            <Pressable style={styles.search} onPress={() => router.push('/ket-qua')}>
              <Ionicons name="search" size={14} color={colors.muted} />
              <T size={12.5} color={colors.muted} style={{ flex: 1 }}>
                Tìm quanh đây...
              </T>
              <Pressable onPress={() => router.push('/bo-loc')} style={styles.filterBtn}>
                <T size={12.5} w={600} color={colors.blueDeep}>
                  Lọc
                </T>
              </Pressable>
            </Pressable>
            <Pressable onPress={() => router.push('/ho-so')}>
              <Grad colors={gradients.g7} style={styles.pbtn} />
            </Pressable>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
            {need && <Chip label={need.label} ic={need.ic} on onPress={() => setFilters({ needs: [] })} />}
            <Chip label="Đang mở" on={f.openNow} onPress={() => setFilters({ openNow: !f.openNow })} />
            <Chip label="Hoàng hôn" ic="partly-sunny-outline" on={sunset} onPress={() => setSunset(!sunset)} />
            <Chip label="Đã lưu" on={savedOnly} onPress={() => setSavedOnly(!savedOnly)} />
          </ScrollView>
        </View>
      </SafeAreaView>

      <View style={styles.bottom} pointerEvents="box-none">
        <View style={styles.col} pointerEvents="box-none">
          <Pressable style={styles.locate} onPress={() => setBrowseHanoi(!isBrowsingHanoi)}>
            <Ionicons name="navigate-outline" size={13} color={colors.ink} />
            <T size={11.5} w={600}>
              {isBrowsingHanoi ? 'Vị trí của tôi' : 'Xem quanh Hồ Gươm'}
            </T>
          </Pressable>
          {shown ? (
            <Pressable style={[styles.card, shadow]} onPress={() => openPlace(shown.slug)}>
              <PlaceThumb place={shown} size={80} />
              <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                  <T size={14} w={700} numberOfLines={1} style={{ flexShrink: 1 }}>
                    {shown.name}
                  </T>
                  {shown.is_verified && <Tick />}
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                  <OpenBadge open={shown.is_open_now} label={shown.is_open_now ? 'Đang mở' : 'Đã đóng'} />
                  <T size={11} color={colors.muted}>
                    {distanceText(shown.distance_m)}
                  </T>
                </View>
                <MiniTags items={cardTags(shown, 3)} />
                <T size={11} color={colors.muted} numberOfLines={2}>
                  3 bạn đã ghé · {ROOM_PREVIEW.here} người trong phòng chat
                </T>
              </View>
              <Score value={demoScore(shown.slug)} />
            </Pressable>
          ) : (
            <View style={[styles.card, shadow]}>
              <T size={12} color={colors.muted}>
                Quanh đây chưa có quán hợp bộ lọc. Bấm "Xem quanh Hồ Gươm" để xem dữ liệu Hà Nội.
              </T>
            </View>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  topWrap: { position: 'absolute', left: 0, right: 0, top: 0 },
  col: { width: '100%', maxWidth: layout.maxContentWidth, alignSelf: 'center', paddingHorizontal: 12, gap: 8, paddingTop: 6 },
  searchRow: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  search: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 99,
    paddingVertical: 9,
    paddingHorizontal: 12,
  },
  filterBtn: { borderLeftWidth: 1, borderLeftColor: colors.line, paddingLeft: 8 },
  pbtn: { width: 38, height: 38, borderRadius: 19, borderWidth: 2, borderColor: colors.blue },
  bottom: { position: 'absolute', left: 0, right: 0, bottom: 10 },
  locate: {
    alignSelf: 'flex-end',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.card,
    borderRadius: 99,
    paddingVertical: 6,
    paddingHorizontal: 11,
    borderWidth: 1,
    borderColor: colors.line,
  },
  card: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.card, borderRadius: 20, padding: 10 },
});
