import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { PlaceThumb } from '@/components/place-tiles';
import { Screen } from '@/components/screen';
import { Btn, Card, Field, Head, Pill, Segmented, Switch, T } from '@/components/ui';
import { usePicks } from '@/lib/discover';
import { usePlace } from '@/lib/places';
import { colors } from '@/theme';

const DAYS = ['Tối nay', 'T7 13', 'CN 14', 'Khác'];
const TIMES = ['18:00', '19:00', '19:30', '20:30'];
const COUNTS = ['1', '2', '3', '4+'];

/**
 * Kèo tìm bạn mới (M12b của v10): quán công khai, giờ, muốn đi cùng ai, số người, độ tuổi, mô tả.
 * Chỉ người đã xác minh selfie mới thấy và ghép. Bản demo chưa gửi lên server.
 */
export default function OpenMeetup() {
  const params = useLocalSearchParams<{ slug?: string }>();
  const { data: chosen } = usePlace(params.slug);
  const picks = usePicks(4);
  const place = chosen ?? picks.list[1] ?? picks.list[0];
  const [day, setDay] = useState(0);
  const [time, setTime] = useState(2);
  const [gender, setGender] = useState(0);
  const [count, setCount] = useState(0);
  const [desc, setDesc] = useState('Mình mang sách theo, muốn ngồi đọc rồi nói chuyện nhẹ về sách. Không hút thuốc.');
  const [verifiedOnly, setVerifiedOnly] = useState(true);

  const grid = (items: string[], v: number, set: (i: number) => void) => (
    <View style={styles.grid}>
      {items.map((x, i) => (
        <Pressable key={x} style={[styles.cell, i === v && styles.on]} onPress={() => set(i)}>
          <T size={12} w={600} color={i === v ? '#fff' : colors.ink}>
            {x}
          </T>
        </Pressable>
      ))}
    </View>
  );

  return (
    <Screen
      contentStyle={{ gap: 10 }}
      footer={<Btn tone="coral" label="Đăng kèo mở" onPress={() => router.replace({ pathname: '/keo', params: { tab: 'new' } })} />}>
      <Head title="Tìm bạn mới" />
      <Card>
        <View style={styles.row}>
          {place ? <PlaceThumb place={place} size={40} r={12} /> : null}
          <View style={{ flex: 1 }}>
            <T size={13} w={700} numberOfLines={1}>
              {place?.name ?? 'Chọn quán'}
            </T>
            <T size={11} color={colors.muted}>
              quán công khai
            </T>
          </View>
          <Pill tone="ghost" label="Đổi" onPress={() => router.push('/ket-qua')} />
        </View>
      </Card>
      <T size={12} display>
        Khi nào
      </T>
      {grid(DAYS, day, setDay)}
      <T size={12} display>
        Giờ
      </T>
      {grid(TIMES, time, setTime)}
      <T size={12} display>
        Muốn đi cùng
      </T>
      <Segmented items={['Nữ', 'Nam', 'Ai cũng được']} value={gender} onChange={setGender} />
      <T size={12} display>
        Số người tìm thêm
      </T>
      {grid(COUNTS, count, setCount)}
      <View style={styles.between}>
        <T size={12} display>
          Độ tuổi
        </T>
        <T size={11} color={colors.muted}>
          22 đến 32
        </T>
      </View>
      <View style={styles.range}>
        <View style={styles.rangeOn}>
          <View style={[styles.knob, { left: -9 }]} />
          <View style={[styles.knob, { right: -9 }]} />
        </View>
      </View>
      <Field label="Mô tả, yêu cầu thêm" value={desc} onChangeText={setDesc} />
      <View style={styles.between}>
        <T size={12.5}>Chỉ người đã xác minh selfie 🔒</T>
        <Switch on={verifiedOnly} onChange={setVerifiedOnly} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  grid: { flexDirection: 'row', gap: 6 },
  cell: { flex: 1, alignItems: 'center', paddingVertical: 9, borderRadius: 12, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.line },
  on: { backgroundColor: colors.blue, borderColor: colors.blue },
  range: { height: 6, borderRadius: 99, backgroundColor: colors.line, marginHorizontal: 10, marginVertical: 8 },
  rangeOn: { position: 'absolute', left: '15%', right: '35%', top: 0, bottom: 0, backgroundColor: colors.blue, borderRadius: 99 },
  knob: { position: 'absolute', top: -6, width: 18, height: 18, borderRadius: 9, backgroundColor: '#fff', borderWidth: 3, borderColor: colors.blue },
});
