import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import type { PlaceKind } from '@vivu/shared';

import { openPlace, PlaceThumb } from '@/components/place-tiles';
import { Screen } from '@/components/screen';
import { Act, Card, Chip, Head, Ionicons, ListRow, Score, Segmented, T } from '@/components/ui';
import { DEMO_CENTER } from '@/lib/demo-data';
import { demoScore, demoVotes } from '@/lib/needs';
import { useNearbyPlaces } from '@/lib/places';
import { colors } from '@/theme';

const CATS: { label: string; kind?: PlaceKind; label_key?: string }[] = [
  { label: 'Cafe', kind: 'cafe' },
  { label: 'Specialty', label_key: 'specialty' },
  { label: 'Cà phê trứng', label_key: 'egg_coffee' },
  { label: 'Trong ngõ', label_key: 'in_alley' },
  { label: 'Quán ăn', kind: 'eatery' },
  { label: 'Bar', kind: 'bar' },
];

/** Bảng xếp hạng quán theo thành phố (M20). Quán thật ở Hà Nội, điểm cộng đồng là điểm mẫu. */
export default function CityRanking() {
  const [cat, setCat] = useState(0);
  const [tab, setTab] = useState(0);
  const c = CATS[cat]!;
  const q = useNearbyPlaces({ lat: DEMO_CENTER.lat, lng: DEMO_CENTER.lng, radiusM: 6000, kind: c.kind ?? null, labelKeys: c.label_key ? [c.label_key] : undefined });
  const list = useMemo(() => {
    const salt = ['', 'b', 'w'][tab]!;
    return [...q.data].sort((a, b) => demoScore(b.slug + salt) - demoScore(a.slug + salt)).slice(0, 10);
  }, [q.data, tab]);
  const salt = ['', 'b', 'w'][tab]!;

  return (
    <Screen contentStyle={{ gap: 10 }}>
      <Head title="Top Hà Nội" right={<Act label="Đổi thành phố" />} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
        {CATS.map((x, i) => (
          <Chip key={x.label} label={x.label} on={i === cat} onPress={() => setCat(i)} />
        ))}
      </ScrollView>
      <Segmented items={['Cộng đồng', 'Bạn bè', 'Tuần này']} value={tab} onChange={setTab} />
      <Card style={{ paddingVertical: 4 }}>
        {q.loading ? (
          <T size={12} color={colors.muted} style={{ paddingVertical: 10 }}>
            Đang tải…
          </T>
        ) : list.length ? (
          list.map((p, i) => (
            <ListRow
              key={p.id}
              first={i === 0}
              onPress={() => openPlace(p.slug)}
              thumb={
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <T size={16} display color={i < 3 ? colors.gold : colors.muted} style={{ width: 20, textAlign: 'center' }}>
                    {i + 1}
                  </T>
                  <PlaceThumb place={p} size={44} r={12} />
                </View>
              }
              title={p.name}
              sub={
                <T size={11} color={colors.muted}>
                  {demoVotes(p.slug).toLocaleString('vi-VN')} lượt chấm
                  {i % 3 === 1 ? (
                    <T size={10.5} w={700} color={colors.open}>
                      {' '}
                      ▲ {(i % 4) + 2}
                    </T>
                  ) : null}
                </T>
              }
              right={<Score value={demoScore(p.slug + salt)} />}
            />
          ))
        ) : (
          <T size={12} color={colors.muted} style={{ paddingVertical: 10 }}>
            Chưa có quán trong mục này.
          </T>
        )}
      </Card>
      <View style={styles.note}>
        <Ionicons name="trophy-outline" size={16} color={colors.blueDeep} />
        <T size={11.5} color={colors.blueDeep} style={{ flex: 1 }}>
          Bạn đã ghé 4/10 quán top {c.label.toLowerCase()}. Ghé đủ 10 để nhận danh hiệu Thổ địa {c.label.toLowerCase()}.
        </T>
      </View>
      <T size={10.5} color={colors.muted} style={{ textAlign: 'center' }}>
        Điểm và lượt chấm là dữ liệu mẫu cho tới khi có bảng chấm điểm.
      </T>
    </Screen>
  );
}

const styles = StyleSheet.create({
  note: { flexDirection: 'row', gap: 8, alignItems: 'center', backgroundColor: colors.blueSoft, borderRadius: 14, padding: 10 },
});
