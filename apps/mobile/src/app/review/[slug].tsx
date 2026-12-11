import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { Screen } from '@/components/screen';
import { Avatar, Card, Chip, Grad, Head, Score, Segmented, T } from '@/components/ui';
import { demoScore, demoVotes } from '@/lib/needs';
import { usePlace } from '@/lib/places';
import { FRIEND_TAKES, PEOPLE, RATING_SPLIT, REVIEWS } from '@/lib/sample';
import { colors } from '@/theme';

const SORTS = ['Hữu ích nhất', 'Mới nhất', 'Có ảnh', 'Tiếng Anh'];

/** Review của cộng đồng (M06b, mới ở v10): điểm chung, tỉ lệ Thích / Ổn / Không thích, các review. Nội dung mẫu. */
export default function ReviewsScreen() {
  const { slug = '' } = useLocalSearchParams<{ slug: string }>();
  const { data: place } = usePlace(slug);
  const [tab, setTab] = useState(1);
  const [sort, setSort] = useState(0);
  const votes = demoVotes(slug).toLocaleString('vi-VN');
  const items =
    tab === 0
      ? FRIEND_TAKES.map((t) => ({ who: t.who, sub: 'Bạn bè', score: t.score, text: t.text, helpful: 0, ago: 'tuần này', photo: false }))
      : REVIEWS.filter((r) => (sort === 2 ? r.photo : sort === 3 ? r.who === 'sarah' : true));

  return (
    <Screen contentStyle={{ gap: 10 }}>
      <Head title={place?.name ?? 'Review'} />
      <Segmented dark items={['Bạn bè (2)', `Cộng đồng (${votes})`]} value={tab} onChange={setTab} />
      <Card>
        <View style={styles.sum}>
          <Score value={demoScore(slug)} big />
          <View style={{ flex: 1, gap: 4 }}>
            {RATING_SPLIT.map((r) => (
              <View key={r.label} style={styles.bar}>
                <T size={11} style={{ width: 70 }}>
                  {r.label}
                </T>
                <View style={styles.track}>
                  <View style={[styles.fill, { width: `${r.v}%` }]} />
                </View>
                <T size={11} w={700} color={colors.blueDeep} style={{ width: 30, textAlign: 'right' }}>
                  {r.v}%
                </T>
              </View>
            ))}
          </View>
        </View>
      </Card>
      {tab === 1 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
          {SORTS.map((x, i) => (
            <Chip key={x} label={x} on={i === sort} onPress={() => setSort(i)} />
          ))}
        </ScrollView>
      )}
      {items.map((r) => {
        const p = PEOPLE[r.who]!;
        return (
          <Card key={r.who} style={{ gap: 6 }}>
            <Pressable style={styles.row} onPress={() => router.push({ pathname: '/nguoi/[id]', params: { id: r.who } })}>
              <Avatar i={p.av} size={32} />
              <View style={{ flex: 1 }}>
                <T size={13} w={700}>
                  {p.name}
                </T>
                <T size={11} color={colors.muted}>
                  {r.sub}
                </T>
              </View>
              <Score value={r.score} />
            </Pressable>
            <T size={12.5}>{r.text}</T>
            {r.photo && <Grad g="g1" style={styles.photo} />}
            {r.helpful > 0 && (
              <T size={11} color={colors.muted}>
                👍 {r.helpful} người thấy hữu ích · {r.ago}
              </T>
            )}
          </Card>
        );
      })}
      <T size={10.5} color={colors.muted} style={{ textAlign: 'center' }}>
        Review là nội dung mẫu cho tới khi có bảng chấm điểm.
      </T>
    </Screen>
  );
}

const styles = StyleSheet.create({
  sum: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  bar: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  track: { flex: 1, height: 7, borderRadius: 99, backgroundColor: colors.blueSoft, overflow: 'hidden' },
  fill: { height: '100%', backgroundColor: colors.blue, borderRadius: 99 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  photo: { width: 120, height: 80, borderRadius: 12 },
});
