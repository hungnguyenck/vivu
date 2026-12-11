import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Screen } from '@/components/screen';
import { Btn, Chip, Ionicons, Switch, T, type IconName } from '@/components/ui';
import { setFilters } from '@/lib/filters';
import { NEEDS } from '@/lib/needs';
import { update } from '@/lib/store';
import { colors } from '@/theme';

const WHO: { ic: IconName; title: string; sub: string }[] = [
  { ic: 'home-outline', title: 'Người địa phương', sub: 'Sống, học, làm việc ở đây. Muốn tìm quán mới hợp nhu cầu.' },
  { ic: 'compass-outline', title: 'Người thích khám phá', sub: 'Săn hidden gem, chấm điểm, khoe gu.' },
  { ic: 'airplane-outline', title: 'Expat, du khách', sub: 'Mới đến, cần thông tin đáng tin và người đi cùng.' },
];
const KINDS = ['Cafe specialty', 'Cafe truyền thống', 'Phở, bún', 'Nhà hàng', 'Bar, cocktail', 'Tráng miệng'];

/** Giới thiệu lần đầu (M00, M00b): bạn là ai, bạn hay cần gì. Câu trả lời thành nhu cầu mặc định ở trang chủ. */
export default function Onboarding() {
  const [step, setStep] = useState(0);
  const [who, setWho] = useState(0);
  const [needs, setNeeds] = useState(['quiet', 'work', 'gem', 'sunset']);
  const [kinds, setKinds] = useState(['Cafe specialty', 'Phở, bún']);
  const [companion, setCompanion] = useState(true);
  const tog = (arr: string[], k: string) => (arr.includes(k) ? arr.filter((x) => x !== k) : [...arr, k]);

  const finish = () => {
    update(() => ({ onboarded: true, needs }));
    setFilters({ needs: needs.slice(0, 1) });
    router.replace('/');
  };

  return (
    <Screen
      contentStyle={{ gap: 12 }}
      footer={<Btn label={step === 0 ? 'Tiếp tục' : 'Vào Vivu'} onPress={step === 0 ? () => setStep(1) : finish} />}>
      <View style={styles.prog}>
        {[0, 1, 2].map((i) => (
          <View key={i} style={[styles.bar, i <= step && { backgroundColor: colors.blue }]} />
        ))}
      </View>
      {step === 0 ? (
        <>
          <View style={styles.between}>
            <T size={12} color={colors.muted}>
              Bước 1/3
            </T>
            <Chip ic="globe-outline" label="Tiếng Việt · EN" />
          </View>
          <T size={26} display>
            Chào bạn! Bạn đang ở Hà Nội với tư cách nào?
          </T>
          <T size={13} color={colors.muted}>
            Vivu dùng câu trả lời này để gợi ý quán và người đi cùng hợp với bạn.
          </T>
          {WHO.map((w, i) => (
            <Pressable key={w.title} style={[styles.opt, i === who && styles.optOn]} onPress={() => setWho(i)}>
              <View style={[styles.ic, i === who && { backgroundColor: colors.blue }]}>
                <Ionicons name={w.ic} size={22} color={i === who ? '#fff' : colors.blueDeep} />
              </View>
              <View style={{ flex: 1 }}>
                <T size={14} w={700}>
                  {w.title}
                </T>
                <T size={11.5} color={colors.muted}>
                  {w.sub}
                </T>
              </View>
            </Pressable>
          ))}
        </>
      ) : (
        <>
          <T size={12} color={colors.muted}>
            Bước 2/3 · chọn bao nhiêu cũng được
          </T>
          <T size={26} display>
            Bạn hay đi quán để làm gì?
          </T>
          <View style={styles.chips}>
            {NEEDS.map((n) => (
              <Chip key={n.key} label={n.label} ic={n.ic} on={needs.includes(n.key)} onPress={() => setNeeds(tog(needs, n.key))} />
            ))}
          </View>
          <T size={20} display style={{ marginTop: 6 }}>
            Bạn thích loại nào?
          </T>
          <View style={styles.chips}>
            {KINDS.map((k) => (
              <Chip key={k} label={k} on={kinds.includes(k)} onPress={() => setKinds(tog(kinds, k))} />
            ))}
          </View>
          <View style={styles.card}>
            <T size={12} w={700}>
              Muốn tìm người đi cùng?
            </T>
            <T size={12} color={colors.muted}>
              Bật để Vivu gợi ý người hợp gu đang muốn đi quán. Bạn sẽ xác minh selfie trước.
            </T>
            <View style={[styles.between, { marginTop: 8 }]}>
              <T size={12.5}>Gợi ý người đi cùng</T>
              <Switch on={companion} onChange={setCompanion} />
            </View>
          </View>
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  prog: { flexDirection: 'row', gap: 6 },
  bar: { flex: 1, height: 4, borderRadius: 99, backgroundColor: colors.line },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  opt: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.card, borderWidth: 2, borderColor: colors.line, borderRadius: 18, padding: 12 },
  optOn: { borderColor: colors.blue, backgroundColor: colors.blueSoft },
  ic: { width: 44, height: 44, borderRadius: 14, backgroundColor: colors.blueSoft, alignItems: 'center', justifyContent: 'center' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  card: { backgroundColor: colors.card, borderRadius: 18, padding: 12 },
});
