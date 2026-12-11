import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { DateBox, Rsvp } from '@/components/meetup';
import { Screen } from '@/components/screen';
import { Avatar, AvatarStack, Card, Chip, Grad, Head, Ionicons, Pill, T, Tick } from '@/components/ui';
import { DONE, INTENTS, INVITE, MEETUPS, PEOPLE, type Meetup } from '@/lib/sample';
import { update, useStore } from '@/lib/store';
import { colors } from '@/theme';

function MeetupCard({ m }: { m: Meetup }) {
  const open = () => router.push({ pathname: '/hen/[id]', params: { id: m.id } });
  return (
    <Card onPress={open}>
      <View style={styles.plan}>
        <DateBox day={m.day} date={m.date} tone={m.status === 'voting' ? 'blue' : 'coral'} />
        <View style={{ flex: 1, minWidth: 0 }}>
          <T size={13} w={700} numberOfLines={1}>
            {m.title}
          </T>
          <T size={11} color={colors.muted} numberOfLines={1}>
            {m.status === 'voting' ? `Đang bình chọn ${m.votes?.length} quán · ${m.time}` : `${m.place} · ${m.time} · ${m.group}`}
          </T>
        </View>
        {m.status === 'voting' ? <Pill tone="ghost" label="Bình chọn" onPress={open} /> : <Pill label="Đi" style={{ backgroundColor: colors.open }} />}
      </View>
      {m.status === 'going' && (
        <View style={[styles.plan, { marginTop: 8 }]}>
          <AvatarStack ids={[...m.going, ...m.pending].map((id) => PEOPLE[id]!.av)} size={22} />
          <T size={11} color={colors.muted}>
            {m.going.length} đi · {m.pending.map((id) => PEOPLE[id]!.name).join(', ')} chưa trả lời
          </T>
        </View>
      )}
    </Card>
  );
}

/** Tab Bạn bè: kèo sắp tới, lời mời, đã đi (M11). */
function Friends() {
  const rsvp = useStore((s) => s.rsvp[INVITE.id] ?? -1);
  const mine = useStore((s) => s.meetups);
  return (
    <>
      <T size={15.5} display>
        Sắp tới
      </T>
      {mine.map((m) => (
        <Card key={m.id} onPress={() => router.push({ pathname: '/hen/[id]', params: { id: m.id } })}>
          <View style={styles.plan}>
            <DateBox day={m.day} date="" tone="blue" />
            <View style={{ flex: 1, minWidth: 0 }}>
              <T size={13} w={700} numberOfLines={1}>
                {m.title}
              </T>
              <T size={11} color={colors.muted} numberOfLines={1}>
                {m.places.length > 1 ? `Đang bình chọn ${m.places.length} quán` : m.places[0]?.name} · {m.time} · vừa tạo
              </T>
            </View>
            <Pill tone="ghost" label="Mở" />
          </View>
        </Card>
      ))}
      {MEETUPS.map((m) => (
        <MeetupCard key={m.id} m={m} />
      ))}
      <T size={15.5} display>
        Lời mời
      </T>
      <Card style={{ gap: 8 }}>
        <View style={styles.plan}>
          <Avatar i={1} size={30} />
          <View style={{ flex: 1 }}>
            <T size={13} w={700}>
              {INVITE.from}: {INVITE.title}
            </T>
            <T size={11} color={colors.muted}>
              {INVITE.place} · {INVITE.time} · {INVITE.people} người
            </T>
          </View>
        </View>
        <Rsvp value={rsvp} onChange={(v) => update((s) => ({ rsvp: { ...s.rsvp, [INVITE.id]: v } }))} />
      </Card>
      <View style={styles.sec}>
        <T size={15.5} display>
          Đã đi
        </T>
        <Pressable onPress={() => router.push('/cham-diem')}>
          <T size={11.5} w={600} color={colors.blueDeep}>
            Chấm điểm
          </T>
        </Pressable>
      </View>
      <Card onPress={() => router.push('/cham-diem')}>
        <View style={styles.plan}>
          <Grad g="g4" style={styles.th} />
          <View style={{ flex: 1 }}>
            <T size={13} w={700}>
              {DONE.title}
            </T>
            <T size={11} color={colors.muted}>
              {DONE.note}
            </T>
          </View>
          <Pill tone="gold" label="Chấm" onPress={() => router.push('/cham-diem')} />
        </View>
      </Card>
    </>
  );
}

const NEW_FILTERS = ['Tối nay', 'Cafe', 'Trong 2 km', 'Chỉ cùng giới', 'Tiếng Anh'];

/** Tab Người mới: lướt thẻ kèo mở, hai bên cùng đồng ý mới nhắn được (M14). */
function Strangers() {
  const verified = useStore((s) => s.verified);
  const [i, setI] = useState(0);
  const [filter, setFilter] = useState(0);
  const it = INTENTS[i % INTENTS.length]!;
  const p = PEOPLE[it.who]!;
  const yes = () => {
    if (!verified) return router.push('/xac-minh');
    router.push({ pathname: '/ghep', params: { who: it.who } });
    setI(i + 1);
  };
  return (
    <>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
        {NEW_FILTERS.map((f, k) => (
          <Chip key={f} label={f} on={k === filter} onPress={() => setFilter(k)} />
        ))}
      </ScrollView>
      <Grad g={it.g} style={styles.cardP}>
        <View style={styles.verif}>
          <Ionicons name="shield-checkmark-outline" size={12} color={colors.blueDeep} />
          <T size={10.5} w={700} color={colors.blueDeep}>
            Đã xác minh
          </T>
        </View>
        <View style={styles.match}>
          <T size={20} display color={colors.coral}>
            {it.common}
          </T>
          <T size={9.5} w={600} color={colors.muted}>
            điểm chung
          </T>
        </View>
        <View style={styles.shade}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <T size={26} display color="#fff">
              {p.name}, {p.age}
            </T>
            {p.verified && <Tick size={18} />}
          </View>
          <T size={12} color="#fff" style={{ opacity: 0.9 }}>
            {p.bio}
          </T>
          <View style={styles.tagrow}>
            {[...it.tags, it.both].map((t) => (
              <View key={t} style={styles.tg}>
                <T size={10.5} color="#fff">
                  {t}
                </T>
              </View>
            ))}
          </View>
          <View style={styles.want}>
            <T size={10} w={700} color={colors.muted}>
              MUỐN ĐI
            </T>
            <T size={13.5} w={700}>
              {it.want}
            </T>
            <T size={12}>{it.where}</T>
          </View>
        </View>
      </Grad>
      <View style={styles.swipe}>
        <Pressable style={styles.sw} onPress={() => setI(i + 1)} accessibilityLabel="Bỏ qua">
          <Ionicons name="close" size={24} color={colors.ink} />
        </Pressable>
        <Pressable style={[styles.sw, styles.yes]} onPress={yes} accessibilityLabel="Muốn đi cùng">
          <Ionicons name="checkmark" size={30} color="#fff" />
        </Pressable>
        <Pressable style={[styles.sw, styles.sm]} onPress={() => router.push('/xac-minh')} accessibilityLabel="An toàn">
          <Ionicons name="shield-checkmark-outline" size={18} color={colors.ink} />
        </Pressable>
      </View>
      {!verified && (
        <T size={11} color={colors.muted} style={{ textAlign: 'center' }}>
          Bạn cần xác minh selfie trước khi ghép với người mới.
        </T>
      )}
    </>
  );
}

/** Tab Kèo (M11, M14): Bạn bè hoặc Người mới. */
export default function MeetupsScreen() {
  const params = useLocalSearchParams<{ tab?: string }>();
  const [tab, setTab] = useState(params.tab === 'new' ? 1 : 0);
  useEffect(() => {
    if (params.tab) setTab(params.tab === 'new' ? 1 : 0);
  }, [params.tab]);
  const verified = useStore((s) => s.verified);

  return (
    <Screen contentStyle={{ gap: 10 }}>
      <Head
        title="Kèo"
        back={null}
        right={
          tab === 0 ? (
            <Pill label="+ Tạo kèo" onPress={() => router.push('/hen/moi')} />
          ) : (
            <Pill label="+ Mở kèo" style={{ backgroundColor: colors.coral }} onPress={() => router.push(verified ? '/hen/tim-ban' : '/xac-minh')} />
          )
        }
      />
      <View style={styles.seg2}>
        {['Bạn bè', 'Người mới'].map((l, i) => (
          <Pressable key={l} style={[styles.segI, tab === i && { backgroundColor: colors.ink }]} onPress={() => setTab(i)}>
            <T size={12.5} w={600} color={tab === i ? '#fff' : colors.muted}>
              {l}
            </T>
          </Pressable>
        ))}
      </View>
      {tab === 0 ? <Friends /> : <Strangers />}
    </Screen>
  );
}

const styles = StyleSheet.create({
  seg2: { flexDirection: 'row', backgroundColor: colors.card, borderRadius: 14, padding: 3, borderWidth: 1, borderColor: colors.line },
  segI: { flex: 1, alignItems: 'center', paddingVertical: 8, borderRadius: 11 },
  plan: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  sec: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  th: { width: 44, height: 44, borderRadius: 12 },
  cardP: { height: 440, borderRadius: 28, overflow: 'hidden', justifyContent: 'flex-end' },
  verif: {
    position: 'absolute',
    top: 14,
    left: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderRadius: 99,
    paddingVertical: 4,
    paddingHorizontal: 9,
  },
  match: { position: 'absolute', top: 14, right: 14, backgroundColor: '#fff', borderRadius: 16, paddingVertical: 6, paddingHorizontal: 10, alignItems: 'center' },
  shade: { backgroundColor: 'rgba(8,20,36,0.72)', padding: 16, paddingTop: 20 },
  tagrow: { flexDirection: 'row', flexWrap: 'wrap', gap: 5, marginTop: 8 },
  tg: { backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 99, paddingHorizontal: 8, paddingVertical: 2 },
  want: { backgroundColor: 'rgba(255,255,255,0.96)', borderRadius: 16, paddingVertical: 10, paddingHorizontal: 12, marginTop: 10 },
  swipe: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 22 },
  sw: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#0F2742',
    shadowOpacity: 0.12,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
  },
  yes: { width: 70, height: 70, borderRadius: 35, backgroundColor: colors.coral },
  sm: { width: 46, height: 46, borderRadius: 23 },
});
