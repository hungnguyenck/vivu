import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Avatar, AvatarStack, Grad, Ionicons, T, Tick } from '@/components/ui';
import { CHATS, FRIEND_MESSAGES, GROUP_MESSAGES, MATCH_MESSAGES, PEOPLE, PLACE_MESSAGES, ROOM_MESSAGES, type Msg } from '@/lib/sample';
import { sendMessage, useStore } from '@/lib/store';
import { colors, fonts, layout } from '@/theme';

const AV: Record<string, number> = { Quân: 1, Sarah: 5, 'Hẹm Cà Phê': 4, Huy: 2, Linh: 0, Trang: 5 };

/**
 * Một cuộc trò chuyện: phòng chat công khai của quán (M22, xoá sau 24 giờ), tin nhắn với người đã ghép (M25),
 * nhóm kèo, chủ quán, bạn bè. Nội dung mẫu, tin bạn gửi chỉ lưu trong máy.
 */
export default function ChatScreen() {
  const { id = '', name } = useLocalSearchParams<{ id: string; name?: string }>();
  const sentRaw = useStore((s) => s.sent[id]);
  const sent = sentRaw ?? [];
  const [text, setText] = useState('');
  const chat = CHATS.find((c) => c.id === id);
  const isRoom = id.startsWith('phong-');
  const person = PEOPLE[id];
  const type = isRoom ? 'room' : (chat?.type ?? (person ? (person.age ? 'match' : 'friend') : 'place'));
  const title = isRoom ? (name ?? 'Hẹm Cà Phê') : (chat?.name ?? person?.name ?? 'Hẹm Cà Phê');

  const base: Msg[] =
    type === 'room' ? ROOM_MESSAGES : type === 'match' ? MATCH_MESSAGES : type === 'group' ? GROUP_MESSAGES : type === 'place' ? PLACE_MESSAGES : FRIEND_MESSAGES;
  const msgs: Msg[] = [
    ...base.map((m) => (type === 'match' && m.from === 'Trang' && person ? { ...m, from: person.name } : m)),
    ...sent.map((t) => ({ me: true, text: t, time: 'Vừa xong' })),
  ];
  const quick = type === 'room' ? ['Còn bàn không?', 'Đông không?', 'Đặt bàn'] : [];

  const send = (t = text) => {
    if (!t.trim()) return;
    if (t === 'Đặt bàn') return router.push({ pathname: '/dat-ban/[slug]', params: { slug: id.replace(/^phong-/, '') } });
    sendMessage(id, t.trim());
    setText('');
  };

  const sub =
    type === 'room'
      ? '4 người đang ở quán · 31 người trong phòng'
      : type === 'match'
        ? `Hợp gu ${person?.match ?? 91}% · ghép hôm nay`
        : type === 'group'
          ? 'Nhóm tự tạo từ kèo · 4 người'
          : type === 'place'
            ? 'Chủ quán đã xác minh · thường trả lời trong 10 phút'
            : 'Bạn bè';

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <View style={styles.col}>
        <View style={styles.head}>
          <Pressable style={styles.bk} onPress={() => (router.canGoBack() ? router.back() : router.replace('/messages'))}>
            <Ionicons name="chevron-back" size={18} color={colors.ink} />
          </Pressable>
          {type === 'room' || type === 'place' ? (
            <Grad g="g1" style={styles.th} />
          ) : type === 'group' ? (
            <AvatarStack ids={[0, 2]} size={26} />
          ) : (
            <Avatar i={person?.av ?? 0} size={36} />
          )}
          <View style={{ flex: 1, minWidth: 0 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
              <T size={15.5} display numberOfLines={1} style={{ flexShrink: 1 }}>
                {title}
              </T>
              {(type !== 'group' && type !== 'friend') && <Tick size={14} />}
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              {type === 'room' && <View style={styles.live} />}
              <T size={11} color={colors.muted} numberOfLines={1}>
                {sub}
              </T>
            </View>
          </View>
          {type === 'match' && <Ionicons name="shield-checkmark-outline" size={20} color={colors.ink} />}
        </View>

        {type === 'room' && (
          <View style={{ flexDirection: 'row', gap: 6 }}>
            <View style={[styles.pillDark]}>
              <Ionicons name="time-outline" size={12} color="#fff" />
              <T size={11} w={600} color="#fff">
                Tự xoá sau 24 giờ · còn 6:12
              </T>
            </View>
            <View style={styles.pillLight}>
              <T size={11} w={600}>
                Nội quy
              </T>
            </View>
          </View>
        )}
        {type === 'match' && (
          <View style={styles.banner}>
            <Ionicons name="shield-checkmark-outline" size={15} color="#6B4A00" />
            <T size={11.5} color="#6B4A00" style={{ flex: 1 }}>
              <T size={11.5} w={700} color="#3A2600">
                Gặp lần đầu?
              </T>{' '}
              Hẹn ở quán, kể cho người thân.{' '}
              <T size={11.5} color="#3A2600" style={{ textDecorationLine: 'underline' }}>
                Chia sẻ kèo
              </T>
            </T>
          </View>
        )}

        <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.msgs}>
          {msgs.map((m, i) =>
            m.sys ? (
              <View key={i} style={styles.sys}>
                <T size={10.5} color={colors.muted}>
                  {m.sys}
                </T>
              </View>
            ) : m.share ? (
              <View key={i} style={styles.share}>
                <Grad g={m.share.g} style={{ height: 70 }} />
                <View style={{ padding: 9 }}>
                  <T size={12} w={700}>
                    {m.share.title}
                  </T>
                  <T size={11} color={colors.muted}>
                    {m.share.sub}
                  </T>
                </View>
              </View>
            ) : m.me ? (
              <View key={i} style={[styles.bubble, styles.out]}>
                <T size={12.5} color="#fff">
                  {m.text}
                </T>
                <T size={9} color="#fff" style={{ opacity: 0.7 }}>
                  {m.time}
                </T>
              </View>
            ) : (
              <View key={i} style={styles.mrow}>
                <Avatar i={AV[m.from ?? ''] ?? 3} size={24} />
                <View style={[styles.bubble, styles.in]}>
                  {type !== 'match' && type !== 'friend' && (
                    <View style={styles.who}>
                      <T size={10.5} w={700} color={colors.blueDeep}>
                        {m.from}
                      </T>
                      {m.badge && (
                        <View
                          style={[
                            styles.badge,
                            m.badge.tone === 'own' && { backgroundColor: colors.ink },
                            m.badge.tone === 'here' && { backgroundColor: colors.openSoft },
                          ]}>
                          <T size={9.5} w={600} color={m.badge.tone === 'own' ? '#fff' : m.badge.tone === 'here' ? '#0E7A39' : colors.blueDeep}>
                            {m.badge.text}
                          </T>
                        </View>
                      )}
                    </View>
                  )}
                  <T size={12.5}>{m.text}</T>
                  <T size={9} color={colors.muted}>
                    {m.time}
                  </T>
                </View>
              </View>
            ),
          )}
        </ScrollView>

        {type === 'match' && (
          <Pressable style={styles.trackCard} onPress={() => router.push('/theo-doi')}>
            <Ionicons name="git-network-outline" size={18} color={colors.blueDeep} />
            <View>
              <T size={12.5} w={700}>
                Chia sẻ đường đi tới quán?
              </T>
              <T size={11} color={colors.muted}>
                Chỉ trong 60 phút quanh giờ hẹn
              </T>
            </View>
          </Pressable>
        )}
        {quick.length > 0 && (
          <View style={{ flexDirection: 'row', gap: 6 }}>
            {quick.map((q) => (
              <Pressable key={q} style={styles.quick} onPress={() => send(q)}>
                <T size={11.5} w={600}>
                  {q}
                </T>
              </Pressable>
            ))}
          </View>
        )}
        <View style={styles.input}>
          <TextInput
            value={text}
            onChangeText={setText}
            onSubmitEditing={() => send()}
            placeholder={type === 'room' ? 'Nhắn vào phòng của quán...' : 'Nhắn tin...'}
            placeholderTextColor={colors.muted}
            style={styles.field}
          />
          <Pressable onPress={() => send()} hitSlop={8}>
            <Ionicons name="paper-plane-outline" size={18} color={colors.blueDeep} />
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  col: { flex: 1, width: '100%', maxWidth: layout.maxContentWidth, alignSelf: 'center', paddingHorizontal: 14, paddingTop: 6, paddingBottom: 8, gap: 10 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  bk: { width: 34, height: 34, borderRadius: 17, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.line, alignItems: 'center', justifyContent: 'center' },
  th: { width: 36, height: 36, borderRadius: 10 },
  live: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.open },
  pillDark: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: colors.ink, borderRadius: 99, paddingVertical: 5, paddingHorizontal: 10 },
  pillLight: { backgroundColor: colors.card, borderRadius: 99, paddingVertical: 5, paddingHorizontal: 10, borderWidth: 1, borderColor: colors.line },
  banner: { flexDirection: 'row', gap: 8, alignItems: 'center', backgroundColor: colors.goldSoft, borderRadius: 14, paddingVertical: 8, paddingHorizontal: 10 },
  msgs: { flexGrow: 1, justifyContent: 'flex-end', gap: 8 },
  sys: { alignSelf: 'center', backgroundColor: colors.card, borderRadius: 99, paddingVertical: 4, paddingHorizontal: 10 },
  share: { width: '72%', backgroundColor: colors.card, borderRadius: 16, overflow: 'hidden' },
  mrow: { flexDirection: 'row', gap: 7, alignItems: 'flex-end' },
  bubble: { maxWidth: '80%', paddingVertical: 8, paddingHorizontal: 11, borderRadius: 16 },
  in: { backgroundColor: colors.card, borderBottomLeftRadius: 5 },
  out: { backgroundColor: colors.blue, alignSelf: 'flex-end', borderBottomRightRadius: 5 },
  who: { flexDirection: 'row', alignItems: 'center', gap: 5, marginBottom: 2 },
  badge: { backgroundColor: colors.blueSoft, borderRadius: 99, paddingHorizontal: 6 },
  trackCard: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.card, borderRadius: 16, padding: 10 },
  quick: { backgroundColor: colors.card, borderRadius: 99, borderWidth: 1, borderColor: colors.line, paddingVertical: 6, paddingHorizontal: 11 },
  input: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.card,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: colors.line,
    paddingVertical: 6,
    paddingHorizontal: 14,
  },
  field: { flex: 1, fontFamily: fonts[400], fontSize: 12.5, color: colors.ink, paddingVertical: 4, outlineStyle: 'none' } as object,
});
