import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { PlaceThumb } from '@/components/place-tiles';
import { Screen } from '@/components/screen';
import { Btn, Chip, Field, Grad, Head, T } from '@/components/ui';
import { usePicks } from '@/lib/discover';
import { usePlace } from '@/lib/places';
import { colors } from '@/theme';

const RATES = [
  { label: 'Thích', color: colors.open, base: 8.4 },
  { label: 'Ổn', color: colors.gold, base: 6.8 },
  { label: 'Không thích', color: colors.closed, base: 4.2 },
];
const VIBES = ['Sôi động', 'Đi nhóm', 'Hẹn hò', 'Yên tĩnh'];

/**
 * Chấm điểm sau check-in kiểu Beli (M17): Thích / Ổn / Không thích, rồi so với 1 đến 3 quán đã chấm
 * để ra điểm 0 đến 10. Bản demo tính điểm đơn giản trong máy.
 */
export default function RateScreen() {
  const { slug } = useLocalSearchParams<{ slug?: string }>();
  const { data: place } = usePlace(slug);
  const picks = usePicks(6);
  const [rate, setRate] = useState(0);
  const [step, setStep] = useState(0);
  const [wins, setWins] = useState(0);
  const [vibes, setVibes] = useState(['Sôi động', 'Đi nhóm']);
  const [note, setNote] = useState('');
  const others = picks.list.filter((p) => p.slug !== slug).slice(0, 3);
  const other = others[step];
  const score = Math.min(10, RATES[rate]!.base + wins * 0.5 - (step - wins) * 0.3);
  const name = place?.name ?? 'Gác Xép Bar';

  const pick = (mine: boolean) => {
    if (mine) setWins(wins + 1);
    setStep(Math.min(step + 1, 3));
  };

  return (
    <Screen contentStyle={{ gap: 10 }} footer={<Btn label={`Xong · điểm của bạn ${score.toFixed(1)}`} onPress={() => router.back()} />}>
      <Head title="Bạn thấy sao?" back="close" />
      <View style={styles.row}>
        {place ? <PlaceThumb place={place} size={56} /> : <Grad g="g4" style={styles.th} />}
        <View>
          <T size={14} w={700}>
            {name}
          </T>
          <T size={11} color={colors.muted}>
            Check-in 21:40 · đi cùng Huy, Linh
          </T>
        </View>
      </View>
      <View style={styles.rate3}>
        {RATES.map((r, i) => (
          <Pressable key={r.label} style={[styles.rate, i === rate && styles.rateOn]} onPress={() => setRate(i)}>
            <View style={[styles.dot, { backgroundColor: r.color }]} />
            <T size={12} w={600} color={i === rate ? '#0E7A39' : colors.ink}>
              {r.label}
            </T>
          </Pressable>
        ))}
      </View>
      <View style={styles.card}>
        <T size={13} w={700}>
          So với quán bạn đã chấm, quán nào hơn?
        </T>
        <T size={11} color={colors.muted}>
          Câu {Math.min(step + 1, 3)}/3 · càng so nhiều điểm càng chính xác
        </T>
        {other && step < 3 ? (
          <View style={styles.vs}>
            <Pressable style={[styles.opt, styles.optOn]} onPress={() => pick(true)}>
              {place ? <PlaceThumb place={place} size={130} r={12} /> : <Grad g="g4" style={styles.im} />}
              <T size={12.5} w={700} numberOfLines={1}>
                {name}
              </T>
              <T size={11} color={colors.muted}>
                vừa đi
              </T>
            </Pressable>
            <T size={14} display color={colors.muted}>
              hay
            </T>
            <Pressable style={styles.opt} onPress={() => pick(false)}>
              <PlaceThumb place={other} size={130} r={12} />
              <T size={12.5} w={700} numberOfLines={1}>
                {other.name}
              </T>
              <T size={11} color={colors.muted}>
                bạn chấm 8.2
              </T>
            </Pressable>
          </View>
        ) : (
          <T size={12} color={colors.open} w={600} style={{ marginTop: 8 }}>
            Xong phần so sánh. Điểm của bạn: {score.toFixed(1)}
          </T>
        )}
        {step < 3 && (
          <T size={11} color={colors.muted} style={{ textAlign: 'center', marginTop: 6 }} onPress={() => setStep(step + 1)}>
            Khó chọn · Bỏ qua
          </T>
        )}
      </View>
      <View style={styles.between}>
        <T size={12} display>
          Vibe đúng không?
        </T>
        <T size={11} color={colors.muted}>
          xác nhận label
        </T>
      </View>
      <View style={styles.chips}>
        {VIBES.map((v) => (
          <Chip
            key={v}
            tone={vibes.includes(v) ? 'ok' : 'blue'}
            label={vibes.includes(v) ? `✓ ${v}` : v}
            onPress={() => setVibes(vibes.includes(v) ? vibes.filter((x) => x !== v) : [...vibes, v])}
          />
        ))}
      </View>
      <Field label="Ghi chú (chỉ bạn bè thấy)" value={note} onChangeText={setNote} placeholder="Cocktail gừng ngon, nhạc hơi to" />
    </Screen>
  );
}


const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  th: { width: 56, height: 56, borderRadius: 14 },
  rate3: { flexDirection: 'row', gap: 8 },
  rate: { flex: 1, alignItems: 'center', gap: 6, backgroundColor: colors.card, borderWidth: 1.5, borderColor: colors.line, borderRadius: 18, paddingTop: 12, paddingBottom: 10 },
  rateOn: { borderColor: colors.open, backgroundColor: colors.openSoft },
  dot: { width: 34, height: 34, borderRadius: 17 },
  card: { backgroundColor: colors.card, borderRadius: 20, padding: 12, gap: 2 },
  vs: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 },
  opt: { flex: 1, backgroundColor: colors.card, borderRadius: 18, padding: 8, borderWidth: 2, borderColor: 'transparent', gap: 2, overflow: 'hidden' },
  optOn: { borderColor: colors.blue },
  im: { height: 92, borderRadius: 12 },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
});
