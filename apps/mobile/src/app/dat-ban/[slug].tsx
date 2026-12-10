import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { PlaceThumb } from '@/components/place-tiles';
import { Screen } from '@/components/screen';
import { Btn, Chip, Field, Head, Ionicons, Switch, T, Tick } from '@/components/ui';
import { usePlace } from '@/lib/places';
import { sendMessage } from '@/lib/store';
import { colors } from '@/theme';

const DAYS = ['Hôm nay', 'T7 13', 'CN 14', 'Khác'];
const TIMES = ['18:00', '18:30', '19:00', '19:30', '20:00', '20:30', '21:00', '21:30'];
const FULL = new Set(['18:30', '20:30']);
const SEATS = ['Tầng 2, yên', 'Ban công', 'Bàn dài'];

/** Đặt bàn qua chủ quán đã xác minh (M23). Chưa đặt cọc; yêu cầu thành cuộc chat với quán. */
export default function ReserveScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { data: place } = usePlace(slug);
  const [day, setDay] = useState(0);
  const [time, setTime] = useState('19:00');
  const [people, setPeople] = useState(6);
  const [seat, setSeat] = useState(0);
  const [note, setNote] = useState('');
  const [attach, setAttach] = useState(false);

  const submit = () => {
    sendMessage('quan-hem-ca-phe', `Đặt bàn ${DAYS[day]} ${time} · ${people} người · ${SEATS[seat]}${note ? ` · ${note}` : ''}`);
    router.replace({ pathname: '/chat/[id]', params: { id: 'quan-hem-ca-phe' } });
  };

  return (
    <Screen
      contentStyle={{ gap: 10 }}
      footer={
        <View style={{ gap: 6 }}>
          <Btn label="Gửi yêu cầu đặt bàn" ic="paper-plane-outline" onPress={submit} />
          <T size={11} color={colors.muted} style={{ textAlign: 'center' }}>
            Chưa cần đặt cọc. Quán xác nhận trong tin nhắn.
          </T>
        </View>
      }>
      <Head title="Đặt bàn" back="close" />
      <View style={styles.row}>
        {place ? <PlaceThumb place={place} size={60} /> : <View style={styles.ph} />}
        <View style={{ flex: 1 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
            <T size={14} w={700} numberOfLines={1} style={{ flexShrink: 1 }}>
              {place?.name ?? 'Đang tải…'}
            </T>
            {place?.is_verified && <Tick />}
          </View>
          <T size={11} color={colors.muted}>
            {place?.is_verified ? 'Chủ quán đã xác minh · thường trả lời trong 10 phút' : 'Quán chưa xác minh: yêu cầu gửi qua đội Vivu (bản demo)'}
          </T>
        </View>
      </View>
      <T size={12} display>
        Ngày
      </T>
      <View style={styles.grid}>
        {DAYS.map((d, i) => (
          <Pressable key={d} style={[styles.cell, i === day && styles.on]} onPress={() => setDay(i)}>
            <T size={12} w={600} color={i === day ? '#fff' : colors.ink}>
              {d}
            </T>
          </Pressable>
        ))}
      </View>
      <View style={styles.between}>
        <T size={12} display>
          Giờ
        </T>
        <T size={11} color={colors.muted}>
          giờ gạch là đã kín
        </T>
      </View>
      <View style={[styles.grid, { flexWrap: 'wrap' }]}>
        {TIMES.map((t) => {
          const full = FULL.has(t);
          return (
            <Pressable key={t} disabled={full} style={[styles.cell, styles.quarter, t === time && styles.on, full && { opacity: 0.5 }]} onPress={() => setTime(t)}>
              <T size={12} w={600} color={t === time ? '#fff' : full ? colors.muted : colors.ink} style={full ? { textDecorationLine: 'line-through' } : undefined}>
                {t}
              </T>
            </Pressable>
          );
        })}
      </View>
      <View style={[styles.between, styles.box]}>
        <T size={12.5}>Số người</T>
        <View style={styles.row}>
          <Pressable style={styles.step} onPress={() => setPeople(Math.max(1, people - 1))}>
            <Ionicons name="remove" size={14} color={colors.ink} />
          </Pressable>
          <T size={18} display>
            {people}
          </T>
          <Pressable style={styles.step} onPress={() => setPeople(people + 1)}>
            <Ionicons name="add" size={14} color={colors.ink} />
          </Pressable>
        </View>
      </View>
      <T size={12} display>
        Chỗ ngồi
      </T>
      <View style={{ flexDirection: 'row', gap: 6 }}>
        {SEATS.map((s, i) => (
          <Chip key={s} label={s} on={i === seat} onPress={() => setSeat(i)} />
        ))}
      </View>
      <Field label="Ghi chú cho quán" value={note} onChangeText={setNote} placeholder="Sinh nhật bạn, cho mình xin 1 ổ cắm" />
      <View style={styles.between}>
        <T size={12.5}>Gắn vào kèo "Cafe chiều CN"</T>
        <Switch on={attach} onChange={setAttach} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  ph: { width: 60, height: 60, borderRadius: 14, backgroundColor: colors.blueSoft },
  grid: { flexDirection: 'row', gap: 6 },
  cell: { flex: 1, alignItems: 'center', paddingVertical: 9, borderRadius: 12, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.line },
  quarter: { flexBasis: '23%', flexGrow: 0 },
  on: { backgroundColor: colors.blue, borderColor: colors.blue },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  box: { backgroundColor: colors.card, borderRadius: 16, paddingVertical: 10, paddingHorizontal: 12 },
  step: { width: 28, height: 28, borderRadius: 14, borderWidth: 1, borderColor: colors.line, alignItems: 'center', justifyContent: 'center' },
});
