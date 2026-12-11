import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Screen } from '@/components/screen';
import { Btn, Card, Head, Ionicons, T, type IconName } from '@/components/ui';
import { update, useStore } from '@/lib/store';
import { colors } from '@/theme';

const ITEMS: { ic: IconName; title: string; sub: string }[] = [
  { ic: 'shield-checkmark-outline', title: 'Tích xanh sau khi xác minh', sub: 'Hiện trên thẻ ghép và trong tin nhắn' },
  { ic: 'location-outline', title: 'Chỉ hẹn ở quán công khai', sub: 'Kèo phải gắn với một quán trên Vivu' },
  { ic: 'share-social-outline', title: 'Chia sẻ kèo cho người thân', sub: 'Gửi giờ, quán, tên người gặp qua tin nhắn' },
  { ic: 'flag-outline', title: 'Chặn, báo cáo một chạm', sub: 'Đội Vivu xem trong 24 giờ' },
];

/**
 * Xác minh selfie để ghép bạn (M16). Bản demo chỉ đánh dấu đã xác minh trong máy, không chụp và không gửi ảnh.
 */
export default function VerifyScreen() {
  const verified = useStore((s) => s.verified);
  const [busy, setBusy] = useState(false);
  const start = () => {
    setBusy(true);
    setTimeout(() => {
      update(() => ({ verified: true }));
      router.back();
    }, 1200);
  };

  return (
    <Screen
      contentStyle={{ gap: 10 }}
      footer={
        <Btn
          ic="camera-outline"
          label={verified ? 'Đã xác minh' : busy ? 'Đang kiểm tra…' : 'Bắt đầu xác minh'}
          onPress={verified ? () => router.back() : start}
          disabled={busy}
        />
      }>
      <Head title="Xác minh để ghép bạn" />
      <T size={12} color={colors.muted}>
        Mọi người dùng phần Người mới đều phải xác minh. Ảnh chỉ dùng để so khớp, không hiện công khai.
      </T>
      <View style={styles.selfie}>
        <View style={[styles.oval, verified && { borderColor: colors.open, borderStyle: 'solid' }]} />
        <T size={12} color="#fff" style={styles.hint}>
          {verified ? 'Đã xác minh ✓' : 'Nhìn thẳng, rồi quay nhẹ sang trái'}
        </T>
      </View>
      <Card style={{ paddingVertical: 4 }}>
        {ITEMS.map((it, i) => (
          <View key={it.title} style={[styles.safety, i > 0 && styles.line]}>
            <View style={styles.ic}>
              <Ionicons name={it.ic} size={16} color={colors.blueDeep} />
            </View>
            <View style={{ flex: 1 }}>
              <T size={12.5} w={700}>
                {it.title}
              </T>
              <T size={11.5} color={colors.muted}>
                {it.sub}
              </T>
            </View>
          </View>
        ))}
      </Card>
      <T size={10.5} color={colors.muted} style={{ textAlign: 'center' }}>
        Bản demo: bấm nút là được đánh dấu đã xác minh, không mở camera.
      </T>
    </Screen>
  );
}

const styles = StyleSheet.create({
  selfie: { height: 240, borderRadius: 28, backgroundColor: colors.ink, alignItems: 'center', justifyContent: 'center' },
  oval: { width: 130, height: 165, marginBottom: 26, borderRadius: 80, borderWidth: 3, borderStyle: 'dashed', borderColor: '#9CC5FF' },
  hint: { position: 'absolute', bottom: 12 },
  safety: { flexDirection: 'row', gap: 9, alignItems: 'flex-start', paddingVertical: 8 },
  line: { borderTopWidth: 1, borderTopColor: colors.line },
  ic: { width: 30, height: 30, borderRadius: 10, backgroundColor: colors.blueSoft, alignItems: 'center', justifyContent: 'center' },
});
