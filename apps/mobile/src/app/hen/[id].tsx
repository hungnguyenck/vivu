import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { DateBox, Rsvp } from '@/components/meetup';
import { Screen } from '@/components/screen';
import { Act, Avatar, Card, Grad, Head, Ionicons, ListRow, Pill, T } from '@/components/ui';
import { MEETUPS, PEOPLE } from '@/lib/sample';
import { update, useStore } from '@/lib/store';
import { colors, type GradientKey } from '@/theme';

const GS: GradientKey[] = ['g1', 'g7', 'g2', 'g5'];

/** Chi tiết kèo (M13): ngày giờ, trả lời Đi/Có thể/Không, bình chọn quán, ai đi, theo dõi đường tới quán. */
export default function MeetupDetail() {
  const { id = '' } = useLocalSearchParams<{ id: string }>();
  const mine = useStore((s) => s.meetups.find((m) => m.id === id));
  const rsvp = useStore((s) => s.rsvp[id] ?? 0);
  const base = MEETUPS.find((m) => m.id === id) ?? MEETUPS[1]!;
  const title = mine?.title ?? base.title;
  const day = mine ? mine.day.split(' ')[0]! : base.day;
  const date = mine ? (mine.day.split(' ')[1] ?? '') : base.date;
  const time = mine?.time ?? base.time;
  const initial = mine
    ? mine.places.map((p, i) => ({ place: p.name, n: i === 0 ? 1 : 0, g: GS[i % GS.length]! }))
    : (base.votes ?? [{ place: base.place, n: base.going.length, g: 'g3' as GradientKey }]);
  const [votes, setVotes] = useState(initial);
  const [myVote, setMyVote] = useState<number | null>(mine ? 0 : null);
  const total = Math.max(1, votes.reduce((a, v) => a + v.n, 0));
  const people = mine ? ['me', ...mine.invited] : [...base.going, ...base.pending];

  const vote = (i: number) => {
    setVotes(votes.map((v, k) => ({ ...v, n: v.n + (k === i ? 1 : 0) - (k === myVote ? 1 : 0) })));
    setMyVote(i);
  };

  return (
    <Screen contentStyle={{ gap: 10 }}>
      <Head title={title} right={<Act label="Chat nhóm" onPress={() => router.push({ pathname: '/chat/[id]', params: { id: base.chatId ?? 'di-an-t7' } })} />} />
      <Card style={{ gap: 10 }}>
        <View style={styles.row}>
          <DateBox day={day} date={date} tone="blue" />
          <View style={{ flex: 1 }}>
            <T size={13} w={700}>
              {time} · {people.length} người
            </T>
            <T size={11} color={colors.muted}>
              {votes.length > 1 ? (base.note ?? 'Đang bình chọn quán') : votes[0]?.place}
            </T>
          </View>
        </View>
        <Rsvp value={rsvp} onChange={(v) => update((s) => ({ rsvp: { ...s.rsvp, [id]: v } }))} />
      </Card>

      {votes.length > 1 && (
        <Card style={{ gap: 2 }}>
          <T size={13} display style={{ marginBottom: 4 }}>
            Bình chọn quán
          </T>
          {votes.map((v, i) => (
            <Pressable key={v.place} style={[styles.vote, i > 0 && styles.line]} onPress={() => vote(i)}>
              <Grad g={v.g} style={styles.th} />
              <View style={{ flex: 1 }}>
                <T size={12.5} w={700}>
                  {v.place} {myVote === i ? '· bạn chọn' : ''}
                </T>
                <View style={styles.vb}>
                  <View style={[styles.vbOn, { width: `${(v.n / total) * 100}%` }]} />
                </View>
              </View>
              <T size={12} w={700} color={colors.blueDeep}>
                {v.n}
              </T>
            </Pressable>
          ))}
        </Card>
      )}

      <Card style={{ paddingVertical: 6 }}>
        <T size={13} display style={{ marginVertical: 4 }}>
          Ai đi
        </T>
        {people
          .filter((p) => p !== 'me')
          .map((pid, i) => {
            const p = PEOPLE[pid]!;
            const going = !mine && base.going.includes(pid);
            return (
              <ListRow
                key={pid}
                first={i === 0}
                thumb={<Avatar i={p.av} size={34} />}
                title={p.name}
                sub={going ? `Đi${p.match ? ` · hợp gu với bạn ${p.match}%` : ''}` : 'Chưa trả lời'}
                right={going ? <Pill label="Đi" tone="ghost" style={{ backgroundColor: colors.openSoft }} /> : <Pill label="Nhắc" tone="grey" />}
              />
            );
          })}
      </Card>

      <Pressable style={styles.track} onPress={() => router.push({ pathname: '/theo-doi', params: { title: `${title} · ${time}` } })}>
        <Ionicons name="git-network-outline" size={20} color="#fff" />
        <View style={{ flex: 1 }}>
          <T size={12.5} w={700} color="#fff">
            Theo dõi đường tới quán
          </T>
          <T size={11} color="#C9D6E8">
            Bật 60 phút quanh giờ hẹn, ai muốn thì chia sẻ
          </T>
        </View>
        <Ionicons name="chevron-forward" size={16} color="#fff" />
      </Pressable>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  vote: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 7 },
  line: { borderTopWidth: 1, borderTopColor: colors.line },
  th: { width: 40, height: 40, borderRadius: 12 },
  vb: { height: 6, borderRadius: 99, backgroundColor: colors.blueSoft, marginTop: 4, overflow: 'hidden' },
  vbOn: { height: '100%', backgroundColor: colors.blue, borderRadius: 99 },
  track: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.ink, borderRadius: 18, padding: 12 },
});
