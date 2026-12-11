import { router } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Btn, Chip, Segmented, Switch, T } from '@/components/ui';
import { useDiscover } from '@/lib/discover';
import { DEFAULT_FILTERS, setFilters, useFilters, type Filters } from '@/lib/filters';
import { useCurrentLocation } from '@/lib/location';
import { AMENITIES, KINDS, NEEDS, RADII } from '@/lib/needs';
import { colors, layout } from '@/theme';

function Group({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <View style={{ gap: 6 }}>
      <View style={styles.gh}>
        <T size={12} display>
          {title}
        </T>
        {hint && (
          <T size={11} color={colors.muted}>
            {hint}
          </T>
        )}
      </View>
      {children}
    </View>
  );
}

/** Bộ lọc (M03): loại hình, mục đích, tiện ích, độ ồn, giá, khoảng cách, 3 công tắc. Nút đáy đếm số quán. */
export default function FilterSheet() {
  const f = useFilters();
  const insets = useSafeAreaInsets();
  const { coords } = useCurrentLocation();
  const [d, setD] = useState<Filters>(f);
  const set = (patch: Partial<Filters>) => setD({ ...d, ...patch });
  const toggleIn = (arr: string[], k: string) => (arr.includes(k) ? arr.filter((x) => x !== k) : [...arr, k]);
  const preview = useDiscover(d, coords);
  const count = preview.loose ? 0 : preview.list.length;

  const apply = () => {
    setFilters(d);
    router.back();
  };

  return (
    <View style={styles.dim}>
      <Pressable style={StyleSheet.absoluteFill} onPress={() => router.back()} />
      <View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, 16) + 8 }]}>
        <View style={styles.grab} />
        <View style={styles.gh}>
          <T size={20} display>
            Bộ lọc
          </T>
          <Pressable onPress={() => setD({ ...DEFAULT_FILTERS, needs: [] })} hitSlop={8}>
            <T size={12} color={colors.muted}>
              Đặt lại
            </T>
          </Pressable>
        </View>
        <ScrollView style={{ flexShrink: 1 }} contentContainerStyle={{ gap: 12, paddingBottom: 6 }} showsVerticalScrollIndicator={false}>
          <Group title="Loại hình">
            <View style={styles.chips}>
              {KINDS.map((k) => (
                <Chip key={k.kind} label={k.label} on={d.kind === k.kind} onPress={() => set({ kind: d.kind === k.kind ? null : k.kind })} />
              ))}
            </View>
          </Group>
          <Group title="Mục đích" hint="chọn nhiều">
            <View style={styles.chips}>
              {NEEDS.map((n) => (
                <Chip key={n.key} label={n.label} on={d.needs.includes(n.key)} onPress={() => set({ needs: toggleIn(d.needs, n.key) })} />
              ))}
            </View>
          </Group>
          <Group title="Tiện ích">
            <View style={styles.chips}>
              {AMENITIES.map((a) => (
                <Chip key={a.key} label={a.label} on={d.amenities.includes(a.key)} onPress={() => set({ amenities: toggleIn(d.amenities, a.key) })} />
              ))}
            </View>
          </Group>
          <Group title="Độ ồn">
            <Segmented items={['Rất yên', 'Vừa', 'Sôi động']} value={d.noise} onChange={(noise) => set({ noise })} />
          </Group>
          <Group title="Giá mỗi người" hint="30k đến 120k">
            <View style={styles.range}>
              <View style={styles.rangeOn}>
                <View style={[styles.knob, { left: -9 }]} />
                <View style={[styles.knob, { right: -9 }]} />
              </View>
            </View>
          </Group>
          <Group title="Khoảng cách">
            <Segmented
              items={RADII.map((r) => r.label)}
              value={Math.max(0, RADII.findIndex((r) => r.m === d.radiusM))}
              onChange={(i) => set({ radiusM: RADII[i]!.m })}
            />
          </Group>
          {(
            [
              ['openNow', 'Đang mở cửa'],
              ['friendsVisited', 'Bạn bè đã ghé hoặc chấm cao'],
              ['verifiedOwner', 'Chủ quán đã xác minh (đặt bàn được)'],
            ] as const
          ).map(([k, label]) => (
            <View key={k} style={styles.toggle}>
              <T size={12.5}>{label}</T>
              <Switch on={d[k]} onChange={(v) => set({ [k]: v })} />
            </View>
          ))}
        </ScrollView>
        <Btn label={preview.loading ? 'Đang đếm…' : count ? `Xem ${count} quán` : 'Xem quán gần nhất'} onPress={apply} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  dim: { flex: 1, backgroundColor: 'rgba(15,39,66,0.4)', justifyContent: 'flex-end' },
  sheet: {
    width: '100%',
    maxWidth: layout.maxContentWidth,
    alignSelf: 'center',
    maxHeight: '92%',
    backgroundColor: colors.bg,
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    paddingTop: 10,
    paddingHorizontal: 16,
    gap: 10,
  },
  grab: { width: 40, height: 5, borderRadius: 99, backgroundColor: colors.line, alignSelf: 'center' },
  gh: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  range: { height: 6, borderRadius: 99, backgroundColor: colors.line, marginHorizontal: 10, marginVertical: 8 },
  rangeOn: { position: 'absolute', left: '10%', right: '45%', top: 0, bottom: 0, backgroundColor: colors.blue, borderRadius: 99 },
  knob: { position: 'absolute', top: -6, width: 18, height: 18, borderRadius: 9, backgroundColor: '#fff', borderWidth: 3, borderColor: colors.blue },
  toggle: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
});
