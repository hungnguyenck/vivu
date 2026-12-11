import * as Clipboard from 'expo-clipboard';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, Share, StyleSheet, View } from 'react-native';

import { Screen } from '@/components/screen';
import { Avatar, Card, Head, Ionicons, ListRow, Pill, T, type IconName } from '@/components/ui';
import { BLEND_INVITES, PEOPLE } from '@/lib/sample';
import { colors } from '@/theme';

const LINK = 'vivu.app/blend/mc-7Hq2';
const APPS: { label: string; ic: IconName; bg: string }[] = [
  { label: 'Zalo', ic: 'chatbubble-ellipses', bg: '#0068FF' },
  { label: 'Messenger', ic: 'chatbubbles', bg: '#7B4DFF' },
  { label: 'Instagram', ic: 'logo-instagram', bg: '#D62976' },
  { label: 'Vivu', ic: 'paper-plane', bg: colors.blue },
  { label: 'Khác', ic: 'share-social', bg: colors.muted },
];

/**
 * Tạo Blend và mời (M19, mới ở v10): tạo link rồi gửi. Chỉ khi người kia đồng ý tham gia,
 * Vivu mới so điểm của hai người. Bản demo: link mẫu, Linh đã tham gia, Tom đang chờ.
 */
export default function BlendInvite() {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await Clipboard.setStringAsync(`https://${LINK}`);
      setCopied(true);
    } catch {
      // Trình duyệt chặn bộ nhớ tạm thì thôi.
    }
  };

  return (
    <Screen contentStyle={{ gap: 12 }}>
      <Head title="Blend gu" />
      <View style={styles.blend}>
        <Avatar i={3} size={76} style={{ borderWidth: 4 }} />
        <View style={styles.q}>
          <T size={24} display color={colors.blueDeep}>
            ?
          </T>
        </View>
      </View>
      <T size={22} display style={{ textAlign: 'center' }}>
        So gu với một người
      </T>
      <T size={12} color={colors.muted} style={{ textAlign: 'center' }}>
        Tạo link mời rồi gửi cho bạn. Chỉ khi người đó đồng ý tham gia, Vivu mới so điểm của hai người. Không ai bị so gu khi chưa đồng ý.
      </T>
      <View style={styles.link}>
        <Ionicons name="link-outline" size={16} color={colors.blueDeep} />
        <T size={12.5} style={{ flex: 1 }}>
          {LINK}
        </T>
        <Pill label={copied ? 'Đã chép' : 'Sao chép'} onPress={copy} />
      </View>
      <View style={styles.apps}>
        {APPS.map((a) => (
          <Pressable key={a.label} style={styles.app} onPress={() => void Share.share({ message: `So gu với mình trên Vivu: https://${LINK}` })}>
            <View style={[styles.appIc, { backgroundColor: a.bg }]}>
              <Ionicons name={a.ic} size={18} color="#fff" />
            </View>
            <T size={10} color={colors.muted}>
              {a.label}
            </T>
          </Pressable>
        ))}
      </View>
      <Card style={{ paddingVertical: 4 }}>
        {BLEND_INVITES.map((b, i) => (
          <ListRow
            key={b.who}
            first={i === 0}
            thumb={<Avatar i={PEOPLE[b.who]!.av} size={32} />}
            title={PEOPLE[b.who]!.name}
            sub={b.status}
            right={b.joined ? <Pill label="Xem Blend" onPress={() => router.push('/so-gu')} /> : <Pill tone="grey" label="Chờ" />}
          />
        ))}
      </Card>
      <View style={styles.note}>
        <Ionicons name="lock-closed-outline" size={14} color={colors.blueDeep} />
        <T size={11.5} color={colors.blueDeep}>
          Ai rời Blend thì kết quả biến mất với cả hai.
        </T>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  blend: { flexDirection: 'row', justifyContent: 'center', marginTop: 4 },
  q: {
    width: 76,
    height: 76,
    borderRadius: 38,
    marginLeft: -18,
    borderWidth: 2.5,
    borderStyle: 'dashed',
    borderColor: colors.blue,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  link: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colors.card, borderRadius: 16, borderWidth: 1, borderColor: colors.line, paddingVertical: 8, paddingHorizontal: 12 },
  apps: { flexDirection: 'row', justifyContent: 'space-between' },
  app: { flex: 1, alignItems: 'center', gap: 4 },
  appIc: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  note: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.blueSoft, borderRadius: 12, padding: 9 },
});
