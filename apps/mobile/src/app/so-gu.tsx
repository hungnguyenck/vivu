import { router } from 'expo-router';
import { Share, StyleSheet, View } from 'react-native';

import { openPlace, PlaceThumb } from '@/components/place-tiles';
import { Screen } from '@/components/screen';
import { Act, Avatar, Card, Head, ListRow, Pill, T } from '@/components/ui';
import { usePicks } from '@/lib/discover';
import { demoScore } from '@/lib/needs';
import { BLEND, PEOPLE } from '@/lib/sample';
import { colors } from '@/theme';

/** Kết quả Blend (M19b của v10): chỉ có khi cả hai cùng tham gia qua link mời. Số liệu mẫu, quán gợi ý là quán thật. */
export default function BlendScreen() {
  const other = PEOPLE[BLEND.with]!;
  const picks = usePicks(8);
  const together = picks.list.slice(1, 3);

  return (
    <Screen contentStyle={{ gap: 10 }}>
      <Head
        title={`Bạn và ${other.name}`}
        right={<Act label="Chia sẻ" onPress={() => void Share.share({ message: `Mình và ${other.name} hợp gu ${BLEND.pct}% trên Vivu` })} />}
      />
      <View style={styles.joined}>
        <T size={10.5} color={colors.muted}>
          Cả hai đã tham gia Blend · 10/12
        </T>
      </View>
      <View style={styles.blend}>
        <Avatar i={3} size={76} style={{ borderWidth: 4 }} />
        <Avatar i={other.av} size={76} style={{ borderWidth: 4, marginLeft: -22 }} />
      </View>
      <View style={{ alignItems: 'center' }}>
        <T size={54} display color={colors.coral} style={{ lineHeight: 58 }}>
          {BLEND.pct}%
        </T>
        <T size={12} color={colors.muted}>
          hợp gu · dựa trên {BLEND.base} quán cả hai đã chấm
        </T>
      </View>
      <Card style={{ gap: 6 }}>
        <T size={13} display>
          Giống nhau ở
        </T>
        {BLEND.bars.slice(0, 3).map((b) => (
          <View key={b.label} style={styles.bar}>
            <T size={11.5} style={{ width: 92 }}>
              {b.label}
            </T>
            <View style={styles.track}>
              <View style={[styles.fill, { width: `${b.v}%` }]} />
            </View>
            <T size={11.5} w={700} color={colors.blueDeep} style={{ width: 34, textAlign: 'right' }}>
              {b.v}%
            </T>
          </View>
        ))}
      </Card>
      <Card style={{ paddingVertical: 6 }}>
        <T size={13} display style={{ marginVertical: 4 }}>
          Nên đi cùng nhau
        </T>
        {together.map((p, i) => (
          <ListRow
            key={p.id}
            first={i === 0}
            onPress={() => openPlace(p.slug)}
            thumb={<PlaceThumb place={p} size={44} r={12} />}
            title={p.name}
            sub={i === 0 ? `${other.name} ${demoScore(p.slug)} · bạn chưa đi` : 'cả hai đã lưu'}
            right={<Pill tone="ghost" label="Rủ" onPress={() => router.push({ pathname: '/hen/moi', params: { slug: p.slug, name: p.name } })} />}
          />
        ))}
      </Card>
      <View style={styles.clash}>
        <T size={11.5} color={colors.coralInk}>
          Cãi nhau nhiều nhất:{' '}
          <T size={11.5} w={700} color={colors.coralInk}>
            {BLEND.clash}
          </T>
        </T>
      </View>
      <T size={12} color={colors.muted} style={{ textAlign: 'center' }} onPress={() => router.back()}>
        Rời Blend
      </T>
    </Screen>
  );
}

const styles = StyleSheet.create({
  joined: { alignSelf: 'center', backgroundColor: colors.card, borderRadius: 99, paddingHorizontal: 10, paddingVertical: 3 },
  blend: { flexDirection: 'row', justifyContent: 'center', marginTop: 4 },
  bar: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  track: { flex: 1, height: 8, borderRadius: 99, backgroundColor: colors.blueSoft, overflow: 'hidden' },
  fill: { height: '100%', backgroundColor: colors.blue, borderRadius: 99 },
  clash: { backgroundColor: colors.coralSoft, borderRadius: 14, padding: 10 },
});
