import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Avatar, Btn, Grad, Ionicons, OpenBadge, Pill, T } from '@/components/ui';
import { INTENTS, PEOPLE } from '@/lib/sample';
import { colors, layout } from '@/theme';

/** Ghép đôi thành công (M15): hai bên cùng muốn đi, gợi ý quán công khai, nhắc an toàn. */
export default function MatchScreen() {
  const { who = 'trang' } = useLocalSearchParams<{ who?: string }>();
  const p = PEOPLE[who] ?? PEOPLE.trang!;
  const it = INTENTS.find((i) => i.who === who) ?? INTENTS[0]!;
  const [place, ...rest] = it.where.split(' · ');

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.col}>
        <View style={{ flex: 1, justifyContent: 'center', gap: 14 }}>
          <View style={styles.blend}>
            <Avatar i={3} size={76} border="#fff" style={{ borderWidth: 4 }} />
            <Avatar i={p.av} size={76} border="#fff" style={{ borderWidth: 4, marginLeft: -22 }} />
          </View>
          <T size={30} display color="#fff" style={{ textAlign: 'center' }}>
            Hai bạn cùng muốn đi!
          </T>
          <T size={13} color="#C9D6E8" style={{ textAlign: 'center' }}>
            Bạn và {p.name} có {it.common} điểm chung. {it.both}.
          </T>
          <View style={styles.card}>
            <Grad g={it.g} style={styles.th} />
            <View style={{ flex: 1, gap: 2 }}>
              <T size={14} w={700}>
                {place}
              </T>
              <T size={11} color={colors.muted}>
                {it.want} · quán công khai
              </T>
              <OpenBadge open label="Đang mở" />
            </View>
          </View>
          <View style={[styles.card, { flexDirection: 'column', alignItems: 'flex-start', gap: 2 }]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
              <Ionicons name="shield-checkmark-outline" size={14} color={colors.blueDeep} />
              <T size={12.5} w={700}>
                Gặp an toàn
              </T>
            </View>
            <T size={11.5} color={colors.muted}>
              Gặp ở quán, không đón tại nhà. Có thể chia sẻ kèo cho người thân và báo cáo bất cứ lúc nào.
            </T>
            {rest.length > 1 && <Pill tone="ghost" size="sm" label={rest.join(' · ')} style={{ marginTop: 4 }} />}
          </View>
          <Btn tone="coral" ic="chatbubble-outline" label={`Nhắn cho ${p.name}`} onPress={() => router.replace({ pathname: '/chat/[id]', params: { id: who } })} />
          <T size={13} color="#C9D6E8" style={{ textAlign: 'center' }} onPress={() => router.back()}>
            Xem tiếp
          </T>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#0B1B2E' },
  col: { flex: 1, width: '100%', maxWidth: layout.maxContentWidth, alignSelf: 'center', padding: 14 },
  blend: { flexDirection: 'row', justifyContent: 'center' },
  card: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#fff', borderRadius: 20, padding: 12 },
  th: { width: 64, height: 64, borderRadius: 14 },
});
