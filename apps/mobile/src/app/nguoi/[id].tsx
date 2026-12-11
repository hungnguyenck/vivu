import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, TextInput, View } from 'react-native';

import { PlaylistCard } from '@/components/playlist';
import { Screen } from '@/components/screen';
import { Avatar, Btn, Card, Head, Ionicons, SectionHead, T, Tick } from '@/components/ui';
import { PEOPLE, TRANG_PLAYLISTS } from '@/lib/sample';
import { sendMessage } from '@/lib/store';
import { colors, fonts } from '@/theme';

/**
 * Hồ sơ người khác (M18b, mới ở v10): Kết bạn hoặc Theo dõi. Bạn bè nhắn tin, rủ kèo, xem điểm riêng
 * (cần người kia đồng ý). Theo dõi chỉ xem playlist, review công khai và gửi được 1 tin nhắn chờ.
 */
export default function PersonScreen() {
  const { id = 'trang' } = useLocalSearchParams<{ id: string }>();
  const base = PEOPLE[id] ?? PEOPLE.trang!;
  const p = { ...PEOPLE.trang!, ...base, handle: base.handle ?? base.id, kind: base.kind ?? 'Local', followers: base.followers ?? '320', taste: base.taste ?? 'Cafe yên tĩnh, phở gia truyền', rated: base.rated ?? 48, rank: base.rank ?? 210 };
  const [friend, setFriend] = useState<'none' | 'sent'>('none');
  const [follow, setFollow] = useState(false);
  const [msg, setMsg] = useState('');
  const [sent, setSent] = useState(false);

  return (
    <Screen contentStyle={{ gap: 10 }}>
      <Head title="" right={<Ionicons name="ellipsis-horizontal" size={18} color={colors.muted} />} />
      <View style={styles.prof}>
        <Avatar i={p.av} size={64} style={{ borderWidth: 3 }} />
        <View style={{ flex: 1 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
            <T size={20} display>
              {p.name}
            </T>
            {p.verified && <Tick size={16} />}
          </View>
          <T size={11.5} color={colors.muted}>
            @{p.handle} · {p.kind} · {p.followers} người theo dõi
          </T>
          <T size={11.5} w={600} color={colors.blueDeep}>
            Gu: {p.taste}
          </T>
        </View>
      </View>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Btn ic="people-outline" label={friend === 'sent' ? 'Đã gửi lời mời' : 'Kết bạn'} style={{ flex: 1 }} onPress={() => setFriend('sent')} />
        <Btn tone="ghost" ic={follow ? 'checkmark' : 'add'} label={follow ? 'Đang theo dõi' : 'Theo dõi'} style={{ flex: 1 }} onPress={() => setFollow(!follow)} />
      </View>
      <Card style={{ gap: 8 }}>
        <View style={styles.row}>
          <View style={[styles.ic, { backgroundColor: colors.blueSoft }]}>
            <Ionicons name="people-outline" size={16} color={colors.blueDeep} />
          </View>
          <View style={{ flex: 1 }}>
            <T size={12.5} w={700}>
              Bạn bè
            </T>
            <T size={11.5} color={colors.muted}>
              Nhắn tin, rủ vào kèo, xem điểm chấm riêng. Cần {p.name} đồng ý.
            </T>
          </View>
        </View>
        <View style={[styles.row, styles.line]}>
          <View style={[styles.ic, { backgroundColor: colors.goldSoft }]}>
            <Ionicons name="notifications-outline" size={16} color={colors.goldText} />
          </View>
          <View style={{ flex: 1 }}>
            <T size={12.5} w={700}>
              Theo dõi
            </T>
            <T size={11.5} color={colors.muted}>
              Xem playlist, review công khai. Gửi được 1 tin nhắn chờ, tự xoá sau 24 giờ nếu chưa được trả lời.
            </T>
          </View>
        </View>
      </Card>
      <View style={styles.pending}>
        <TextInput
          value={msg}
          onChangeText={setMsg}
          editable={!sent}
          placeholder={sent ? `Đã gửi tin nhắn chờ cho ${p.name}` : `Gửi 1 tin nhắn chờ cho ${p.name}...`}
          placeholderTextColor={colors.muted}
          onSubmitEditing={() => {
            if (!msg.trim()) return;
            sendMessage(p.id, msg.trim());
            setMsg('');
            setSent(true);
          }}
          style={styles.input}
        />
        <T size={11.5} w={700} color={colors.blueDeep}>
          24h
        </T>
      </View>
      <View style={styles.stats}>
        {[
          [String(p.rated), 'quán đã chấm'],
          ['6', 'playlist'],
          [`#${p.rank}`, 'Hà Nội'],
        ].map(([v, l]) => (
          <View key={l} style={styles.stat}>
            <T size={20} display>
              {v}
            </T>
            <T size={10.5} color={colors.muted}>
              {l}
            </T>
          </View>
        ))}
      </View>
      <SectionHead title={`Playlist của ${p.name}`} action="Xem tất cả" />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
        {TRANG_PLAYLISTS.map((pl) => (
          <PlaylistCard key={pl.id} p={pl} />
        ))}
      </ScrollView>
      <T size={10.5} color={colors.muted} style={{ textAlign: 'center' }}>
        Hồ sơ mẫu. Kết bạn, theo dõi và tin nhắn chờ chưa gửi lên server.
      </T>
    </Screen>
  );
}

const styles = StyleSheet.create({
  prof: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  row: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  line: { borderTopWidth: 1, borderTopColor: colors.line, paddingTop: 8 },
  ic: { width: 30, height: 30, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  pending: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 99,
    paddingVertical: 6,
    paddingHorizontal: 14,
  },
  input: { flex: 1, fontFamily: fonts[400], fontSize: 12.5, color: colors.ink, paddingVertical: 4, outlineStyle: 'none' } as object,
  stats: { flexDirection: 'row', gap: 8 },
  stat: { flex: 1, alignItems: 'center', backgroundColor: colors.card, borderRadius: 16, paddingVertical: 9 },
});
