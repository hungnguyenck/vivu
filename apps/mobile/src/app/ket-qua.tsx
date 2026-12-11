import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';

import { MapView } from '@/components/map-view';
import { openPlace, PlaceRow } from '@/components/place-tiles';
import { Screen } from '@/components/screen';
import { Card, Chip, Ionicons, Pill, T } from '@/components/ui';
import { KIND_NAMES } from '@/lib/catalog';
import { useDiscover } from '@/lib/discover';
import { filterCount, setFilters, useFilters } from '@/lib/filters';
import { useCurrentLocation } from '@/lib/location';
import { AMENITIES, needByKey, RADII } from '@/lib/needs';
import { colors, fonts } from '@/theme';

/** Kết quả tìm kiếm (M04): ô tìm, chip điều kiện bấm × để bỏ, danh sách có điểm, chuyển sang bản đồ. */
export default function ResultsScreen() {
  const f = useFilters();
  const { coords } = useCurrentLocation();
  const [text, setText] = useState(f.text);
  const [map, setMap] = useState(false);
  const { list, loading, error, loose } = useDiscover(f, coords);
  const radius = RADII.find((r) => r.m === f.radiusM)?.label ?? '';
  const summary = [...f.needs.map((k) => needByKey(k)?.label), radius].filter(Boolean).join(' · ');

  const chips = [
    ...(f.kind ? [{ key: 'kind', label: KIND_NAMES[f.kind], drop: () => setFilters({ kind: null }) }] : []),
    ...f.needs.map((k) => ({ key: k, label: needByKey(k)?.label ?? k, drop: () => setFilters({ needs: f.needs.filter((x) => x !== k) }) })),
    ...f.amenities.map((k) => ({
      key: k,
      label: AMENITIES.find((a) => a.key === k)?.label ?? k,
      drop: () => setFilters({ amenities: f.amenities.filter((x) => x !== k) }),
    })),
    ...(f.openNow ? [{ key: 'open', label: 'Đang mở', drop: () => setFilters({ openNow: false }) }] : []),
    ...(f.text ? [{ key: 'text', label: `"${f.text}"`, drop: () => (setText(''), setFilters({ text: '' })) }] : []),
  ];

  return (
    <Screen scroll={!map} contentStyle={{ gap: 10 }}>
      <View style={map ? styles.pad : undefined}>
        <View style={styles.top}>
          <Pressable style={styles.bk} onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}>
            <Ionicons name="chevron-back" size={18} color={colors.ink} />
          </Pressable>
          <View style={styles.search}>
            <Ionicons name="search" size={14} color={colors.muted} />
            <TextInput
              value={text}
              onChangeText={setText}
              onSubmitEditing={() => setFilters({ text: text.trim() })}
              placeholder={summary || 'Tìm quán, món, vibe...'}
              placeholderTextColor={colors.muted}
              returnKeyType="search"
              style={styles.input}
            />
            <Pressable onPress={() => router.push('/bo-loc')} style={styles.filterBtn}>
              <T size={12.5} w={600} color={colors.blueDeep}>
                Lọc {filterCount(f) || ''}
              </T>
            </Pressable>
          </View>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6, marginTop: 10 }}>
          {chips.map((c) => (
            <Chip key={c.key} label={`${c.label} ×`} on onPress={c.drop} />
          ))}
          <Chip label="Sắp xếp: Hợp gu" />
        </ScrollView>
        <View style={styles.meta}>
          <T size={11.5} color={colors.muted} style={{ flex: 1 }}>
            {loading ? 'Đang tìm…' : `${list.length} quán · ${loose ? 'chưa có quán khớp, đang hiện quán gần nhất' : 'xếp theo độ hợp với gu của bạn'}`}
          </T>
          <Pill tone="ghost" label={map ? 'Danh sách' : 'Bản đồ'} onPress={() => setMap(!map)} />
        </View>
      </View>

      {map ? (
        <MapView center={coords} places={list} style={{ flex: 1 }} onPressPlace={(p) => openPlace(p.slug)} />
      ) : error ? (
        <Card>
          <T size={12} color={colors.closed}>
            Chưa tải được: {error}
          </T>
        </Card>
      ) : (
        <Card pad={12} style={{ paddingVertical: 4 }}>
          {list.map((p, i) => (
            <PlaceRow key={p.id} place={p} first={i === 0} />
          ))}
          {!loading && !list.length && (
            <T size={12} color={colors.muted} style={{ paddingVertical: 10 }}>
              Không có quán nào. Thử bỏ bớt điều kiện hoặc tăng khoảng cách.
            </T>
          )}
        </Card>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  pad: { paddingHorizontal: 12, paddingTop: 6, paddingBottom: 8 },
  top: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  bk: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  search: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 99,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  input: { flex: 1, fontFamily: fonts[400], fontSize: 12.5, color: colors.ink, paddingVertical: 3, outlineStyle: 'none' } as object,
  filterBtn: { borderLeftWidth: 1, borderLeftColor: colors.line, paddingLeft: 8 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 10 },
});
