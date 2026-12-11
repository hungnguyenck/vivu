import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { MapView } from '@/components/map-view';
import { openPlace, PlaceThumb } from '@/components/place-tiles';
import { Screen } from '@/components/screen';
import { Act, Card, Grad, Head, ListRow, Pill, Plat, platName, Segmented, T, type PlatKey } from '@/components/ui';
import { DEMO_CENTER } from '@/lib/demo-data';
import { usePicks } from '@/lib/discover';
import { distanceText } from '@/lib/needs';
import { useStore, type SavedItem } from '@/lib/store';
import { colors } from '@/theme';

const SAMPLE_SRC: { from: PlatKey; handle: string }[] = [
  { from: 'tt', handle: '@hanoi.eats' },
  { from: 'ig', handle: '@saigonsunset' },
  { from: 'gg', handle: 'Google Maps' },
];

/** Đã lưu (M10): các list có ảnh ghép, xem trên bản đồ, nguồn link gốc, nút Rủ đi. */
export default function SavedScreen() {
  const saved = useStore((s) => s.saved);
  const lists = useStore((s) => s.lists);
  const picks = usePicks(10);
  const [tab, setTab] = useState(0);
  const [cur, setCur] = useState(lists[0]!);

  // Chưa lưu gì thì hiện vài quán thật làm ví dụ, ghi rõ là mẫu.
  const isSample = saved.length === 0;
  const items: SavedItem[] = useMemo(
    () =>
      isSample
        ? picks.list.map((place, i) => ({ place, list: i % 3 === 2 ? lists[1]! : lists[0]!, ...SAMPLE_SRC[i % 3]!, at: 0 }))
        : saved,
    [isSample, picks.list, saved, lists],
  );
  const inList = items.filter((s) => s.list === cur);
  const covers = (l: string) => items.filter((s) => s.list === l).slice(0, 4);

  return (
    <Screen contentStyle={{ gap: 10 }}>
      <Head title="Đã lưu" right={<Act label="+ List" />} />
      <Segmented dark items={['List', 'Bản đồ']} value={tab} onChange={setTab} />
      {tab === 0 ? (
        <View style={styles.grid}>
          {lists.slice(0, 4).map((l) => {
            const c = covers(l);
            return (
              <Pressable key={l} style={[styles.coll, l === cur && { opacity: 1 }]} onPress={() => setCur(l)}>
                <View style={[styles.cv, l === cur && styles.cvOn]}>
                  {[0, 1, 2, 3].map((i) =>
                    c[i] ? (
                      <View key={i} style={styles.cell}>
                        <PlaceThumb place={c[i]!.place} size={90} r={0} />
                      </View>
                    ) : (
                      <Grad key={i} g={(['g1', 'g3', 'g4', 'g2'] as const)[i]} style={styles.cell} />
                    ),
                  )}
                </View>
                <T size={12.5} w={700} style={{ marginTop: 5 }}>
                  {l}
                </T>
                <T size={10.5} color={colors.muted}>
                  {items.filter((s) => s.list === l).length} quán
                </T>
              </Pressable>
            );
          })}
        </View>
      ) : null}

      <View style={styles.map}>
        <MapView
          center={inList[0]?.place ?? DEMO_CENTER}
          zoom={14}
          places={inList.map((s) => s.place)}
          savedIds={inList.map((s) => s.place.id)}
          style={StyleSheet.absoluteFill}
          interactive={tab === 1}
          onPressPlace={(p) => openPlace(p.slug)}
        />
        <View style={styles.mapTag}>
          <T size={11.5} w={600}>
            {inList.length} quán trong "{cur}"
          </T>
        </View>
      </View>

      <View style={styles.sec}>
        <T size={15.5} display>
          {cur}
        </T>
        <T size={11.5} w={600} color={colors.blueDeep}>
          Gần nhất trước
        </T>
      </View>
      <Card style={{ paddingVertical: 4 }}>
        {inList.length ? (
          inList.map((s, i) => (
            <ListRow
              key={s.place.id}
              first={i === 0}
              onPress={s.pending ? undefined : () => openPlace(s.place.slug)}
              thumb={<PlaceThumb place={s.place} size={50} />}
              title={s.place.name}
              sub={
                <View style={{ gap: 1 }}>
                  <T size={11} color={colors.muted}>
                    {s.pending ? 'Chờ duyệt' : distanceText(s.place.distance_m) || 'Vừa lưu'}
                  </T>
                  {s.from && (
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                      <Plat p={s.from} />
                      <T size={11} color={colors.muted}>
                        {s.handle ?? platName(s.from)}
                      </T>
                    </View>
                  )}
                </View>
              }
              right={
                <Pill tone="ghost" label="Rủ đi" onPress={() => router.push({ pathname: '/hen/moi', params: { slug: s.place.slug, name: s.place.name } })} />
              }
            />
          ))
        ) : (
          <T size={12} color={colors.muted} style={{ paddingVertical: 10 }}>
            List này chưa có quán.
          </T>
        )}
      </Card>
      {isSample && (
        <T size={10.5} color={colors.muted} style={{ textAlign: 'center' }}>
          Bạn chưa lưu quán nào: đây là ví dụ từ quán thật quanh Hồ Gươm.
        </T>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  coll: { width: '48%' },
  cv: { height: 96, borderRadius: 16, overflow: 'hidden', flexDirection: 'row', flexWrap: 'wrap', gap: 2, borderWidth: 2, borderColor: 'transparent' },
  cvOn: { borderColor: colors.blue },
  cell: { width: '49.3%', height: 45, overflow: 'hidden' },
  map: { height: 160, borderRadius: 20, overflow: 'hidden', backgroundColor: '#EEF4FB' },
  mapTag: { position: 'absolute', left: 10, top: 10, backgroundColor: 'rgba(255,255,255,0.96)', borderRadius: 99, paddingHorizontal: 10, paddingVertical: 4 },
  sec: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
});
