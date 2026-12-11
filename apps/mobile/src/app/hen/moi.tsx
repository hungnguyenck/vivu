import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { PlaceThumb } from '@/components/place-tiles';
import { Screen } from '@/components/screen';
import { Btn, Card, Head, Ionicons, T, type IconName } from '@/components/ui';
import { usePlace } from '@/lib/places';
import { useStore } from '@/lib/store';
import { colors } from '@/theme';

const OPTS: { key: 'friends' | 'new'; ic: IconName; title: string; sub: string; tint: string; fg: string }[] = [
  { key: 'friends', ic: 'people-outline', title: 'Đi với bạn bè', sub: 'Mời bạn bè, bình chọn quán, tự tạo chat nhóm.', tint: colors.blue, fg: '#fff' },
  { key: 'new', ic: 'sparkles-outline', title: 'Tìm bạn mới', sub: 'Đăng kèo mở để người đã xác minh, muốn đi cùng quán, cùng giờ ghép với bạn.', tint: colors.coralSoft, fg: colors.coral },
];

/** Lên kèo: đi với ai? (M12 của v10). Chọn bạn bè thì sang M12a, tìm bạn mới thì sang M12b. */
export default function MeetupStart() {
  const params = useLocalSearchParams<{ slug?: string; name?: string }>();
  const { data: place } = usePlace(params.slug);
  const verified = useStore((s) => s.verified);
  const [pick, setPick] = useState<'friends' | 'new'>('friends');

  const next = () => {
    const p = params.slug ? { slug: params.slug, name: params.name ?? place?.name ?? '' } : {};
    if (pick === 'friends') router.replace({ pathname: '/hen/tao', params: p });
    else if (!verified) router.push('/xac-minh');
    else router.replace({ pathname: '/hen/tim-ban', params: p });
  };

  return (
    <Screen contentStyle={{ gap: 10 }} footer={<Btn label="Tiếp tục" onPress={next} />}>
      <Head title="Lên kèo" back="close" />
      <T size={26} display>
        Bạn muốn đi với ai?
      </T>
      {OPTS.map((o) => {
        const on = pick === o.key;
        return (
          <Pressable key={o.key} style={[styles.opt, on && styles.optOn]} onPress={() => setPick(o.key)}>
            <View style={[styles.ic, { backgroundColor: o.tint }]}>
              <Ionicons name={o.ic} size={20} color={o.fg} />
            </View>
            <View style={{ flex: 1 }}>
              <T size={14} w={700}>
                {o.title}
              </T>
              <T size={11.5} color={colors.muted}>
                {o.sub}
              </T>
            </View>
          </Pressable>
        );
      })}
      {(place || params.name) && (
        <Card style={{ gap: 6 }}>
          <T size={10} w={700} color={colors.muted}>
            QUÁN ĐANG CHỌN
          </T>
          <View style={styles.row}>
            {place ? <PlaceThumb place={place} size={44} r={12} /> : null}
            <View style={{ flex: 1 }}>
              <T size={13} w={700}>
                {place?.name ?? params.name}
              </T>
              <T size={11} color={colors.muted}>
                từ trang quán · có thể đổi ở bước sau
              </T>
            </View>
          </View>
        </Card>
      )}
      <View style={styles.note}>
        <Ionicons name="shield-checkmark-outline" size={15} color={colors.blueDeep} />
        <T size={11.5} color={colors.blueDeep} style={{ flex: 1 }}>
          Tìm bạn mới cần xác minh selfie trước. {verified ? 'Bạn đã xác minh ✓' : 'Bạn chưa xác minh, Vivu sẽ hướng dẫn ở bước sau.'}
        </T>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  opt: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.card, borderWidth: 2, borderColor: colors.line, borderRadius: 18, padding: 12 },
  optOn: { borderColor: colors.blue, backgroundColor: colors.blueSoft },
  ic: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  note: { flexDirection: 'row', gap: 8, alignItems: 'center', backgroundColor: colors.blueSoft, borderRadius: 14, padding: 10 },
});
