import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';

import { Screen } from '@/components/screen';
import { AvatarStack, Card, Chip, Grad, Head, Ionicons, Pill, T, Tick } from '@/components/ui';
import { CHATS, PENDING, type Chat } from '@/lib/sample';
import { colors, fonts } from '@/theme';

const FILTERS: { label: string; types: Chat['type'][] | null }[] = [
  { label: 'Tất cả', types: null },
  { label: 'Bạn bè', types: ['friend', 'group'] },
  { label: 'Người mới', types: ['match'] },
  { label: 'Quán', types: ['place'] },
  { label: 'Chờ (2)', types: [] },
  { label: 'Phòng quán', types: ['room'] },
];

const TAG = {
  ink: [colors.ink, '#fff'],
  coral: [colors.coralSoft, colors.coralInk],
  green: [colors.openSoft, colors.open],
  blue: [colors.blueSoft, colors.blueDeep],
} as const;

/** Tin nhắn (M24 của v10, mở từ góc trên trang chủ): bạn bè, nhóm kèo, người đã ghép, chủ quán, phòng chat quán, tin nhắn chờ. */
export default function MessagesScreen() {
  const [f, setF] = useState(0);
  const [q, setQ] = useState('');
  const types = FILTERS[f]!.types;
  const list = CHATS.filter((c) => (!types || types.includes(c.type)) && c.name.toLowerCase().includes(q.toLowerCase()));

  return (
    <Screen contentStyle={{ gap: 10 }}>
      <Head title="Tin nhắn" right={<Pill tone="ghost" label="+ Nhóm" onPress={() => router.push('/hen/tao')} />} />
      <View style={styles.search}>
        <Ionicons name="search" size={14} color={colors.muted} />
        <TextInput value={q} onChangeText={setQ} placeholder="Tìm người, nhóm, quán" placeholderTextColor={colors.muted} style={styles.input} />
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
        {FILTERS.map((x, i) => (
          <Chip key={x.label} label={x.label} on={i === f} onPress={() => setF(i)} />
        ))}
      </ScrollView>
      {(f === 0 || f === 3) && (
        <Pressable style={styles.pending} onPress={() => router.push({ pathname: '/nguoi/[id]', params: { id: 'trang' } })}>
          <AvatarStack ids={PENDING.avs} size={24} />
          <View style={{ flex: 1 }}>
            <T size={12.5} w={700}>
              {PENDING.count} tin nhắn chờ
            </T>
            <T size={11} color="#6B4A00">
              Từ người theo dõi bạn · tự xoá sau 24 giờ
            </T>
          </View>
          <Ionicons name="chevron-forward" size={16} color={colors.muted} />
        </Pressable>
      )}
      <Card style={{ paddingVertical: 2 }}>
        {list.map((c, i) => (
          <Pressable key={c.id} style={[styles.row, i > 0 && styles.line]} onPress={() => router.push({ pathname: '/chat/[id]', params: { id: c.id } })}>
            {c.g ? <Grad g={c.g} style={styles.th} /> : <AvatarStack ids={c.avs} size={c.avs.length > 1 ? 26 : 36} />}
            <View style={{ flex: 1, minWidth: 0 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                <T size={13} w={700} numberOfLines={1} style={{ flexShrink: 1 }}>
                  {c.name}
                </T>
                {c.verified && <Tick size={13} />}
                {c.tag && (
                  <View style={[styles.tag, { backgroundColor: TAG[c.tag.tone][0] }]}>
                    <T size={9.5} w={700} color={TAG[c.tag.tone][1]}>
                      {c.tag.text}
                    </T>
                  </View>
                )}
              </View>
              <T size={11.5} color={colors.muted} numberOfLines={1}>
                {c.last}
              </T>
            </View>
            <View style={{ alignItems: 'flex-end', gap: 4 }}>
              <T size={10.5} color={colors.muted}>
                {c.time}
              </T>
              {c.unread ? (
                <View style={styles.unread}>
                  <T size={9.5} w={700} color="#fff">
                    {c.unread}
                  </T>
                </View>
              ) : null}
            </View>
          </Pressable>
        ))}
      </Card>
      <View style={styles.note}>
        <Ionicons name="lock-closed-outline" size={14} color={colors.blueDeep} />
        <T size={11.5} color={colors.blueDeep} style={{ flex: 1 }}>
          Nhắn tự do: bạn bè, người đã ghép đôi, quán. Người theo dõi chỉ gửi 1 tin nhắn chờ.
        </T>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  search: {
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
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 9 },
  line: { borderTopWidth: 1, borderTopColor: colors.line },
  th: { width: 40, height: 40, borderRadius: 12 },
  tag: { borderRadius: 99, paddingHorizontal: 6 },
  unread: { backgroundColor: colors.coral, borderRadius: 99, paddingHorizontal: 6, minWidth: 18, alignItems: 'center' },
  pending: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.goldSoft, borderRadius: 16, paddingVertical: 10, paddingHorizontal: 12 },
  note: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.blueSoft, borderRadius: 12, padding: 9 },
});
