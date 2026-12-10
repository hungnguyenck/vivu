import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { MapView } from '@/components/map-view';
import { Avatar, Ionicons, Pill, T } from '@/components/ui';
import { DEMO_CENTER } from '@/lib/demo-data';
import { ETA, PEOPLE } from '@/lib/sample';
import { colors, layout } from '@/theme';

/** Vị trí giả của bạn bè trên bản đồ (phần trăm khung), chạy dần về quán ở giữa. */
const START: Record<string, [number, number]> = { linh: [24, 18], huy: [86, 22] };

/**
 * Theo dõi đường tới điểm hẹn (M21, MVP-lite). Bản demo mô phỏng: chỉ bật 60 phút quanh giờ kèo,
 * mỗi người tự bật chia sẻ, không chạy nền.
 */
export default function TrackScreen() {
  const { title = 'Cafe chiều CN · 15:00' } = useLocalSearchParams<{ title?: string }>();
  const [t, setT] = useState(0);
  useEffect(() => {
    const h = setInterval(() => setT((x) => Math.min(x + 0.04, 1)), 800);
    return () => clearInterval(h);
  }, []);
  const left = Math.max(0, Math.round(12 * (1 - t)));

  return (
    <View style={{ flex: 1, backgroundColor: '#EEF4FB' }}>
      <MapView center={DEMO_CENTER} zoom={15} places={[]} showUser={false} interactive={false} style={StyleSheet.absoluteFill} />
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <View style={[styles.dest, { left: '50%', top: '42%' }]}>
          <Ionicons name="checkmark" size={18} color="#fff" />
        </View>
        {ETA.filter((e) => START[e.who]).map((e) => {
          const [x, y] = START[e.who]!;
          const pg = Math.min(1, (e.pg ?? 0) + t * 0.5);
          return (
            <View key={e.who} style={[styles.pin, { left: `${x + (50 - x) * pg}%`, top: `${y + (42 - y) * pg}%` }]}>
              <Avatar i={PEOPLE[e.who]!.av} size={38} border="#fff" />
            </View>
          );
        })}
      </View>
      <SafeAreaView edges={['top']} style={styles.top} pointerEvents="box-none">
        <View style={styles.col}>
          <Pressable style={styles.bk} onPress={() => (router.canGoBack() ? router.back() : router.replace('/keo'))}>
            <Ionicons name="chevron-back" size={18} color={colors.ink} />
          </Pressable>
          <View style={styles.chip}>
            <T size={11.5} w={600}>
              {title}
            </T>
          </View>
          <View style={{ flex: 1 }} />
          <View style={[styles.chip, { backgroundColor: colors.ink, flexDirection: 'row', gap: 4 }]}>
            <Ionicons name="time-outline" size={12} color="#fff" />
            <T size={11} w={600} color="#fff">
              còn {left} phút
            </T>
          </View>
        </View>
      </SafeAreaView>
      <View style={styles.sheet}>
        <View style={styles.inner}>
          <T size={13} display style={{ marginBottom: 4 }}>
            Ai đến đâu rồi
          </T>
          {ETA.map((e, i) => {
            const pg = e.pg != null ? Math.min(1, e.pg + t * 0.5) : null;
            const min = e.min != null ? Math.max(0, Math.round(e.min * (1 - t))) : null;
            return (
              <View key={e.who} style={[styles.eta, i > 0 && styles.line]}>
                <Avatar i={PEOPLE[e.who]!.av} size={30} />
                <View style={{ flex: 1 }}>
                  <T size={12.5} w={700}>
                    {e.name}
                  </T>
                  <T size={11} color={colors.muted}>
                    {min === 0 ? 'Đã đến' : e.status}
                  </T>
                  {pg != null && (
                    <View style={styles.pg}>
                      <View style={[styles.pgOn, { width: `${pg * 100}%` }]} />
                    </View>
                  )}
                </View>
                {e.done || min === 0 ? (
                  <Pill label="Đã đến" tone="ghost" style={{ backgroundColor: colors.openSoft }} />
                ) : min != null ? (
                  <T size={12} w={700} color={colors.blueDeep}>
                    {min} phút
                  </T>
                ) : (
                  <Pill label="Hỏi thăm" tone="grey" />
                )}
              </View>
            );
          })}
          <T size={10.5} color={colors.muted} style={{ marginTop: 4 }}>
            Mô phỏng cho bản demo. Bản thật chỉ chia sẻ khi từng người tự bật, trong 60 phút quanh giờ hẹn.
          </T>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  top: { position: 'absolute', left: 0, right: 0, top: 0 },
  col: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, paddingTop: 6, width: '100%', maxWidth: layout.maxContentWidth, alignSelf: 'center' },
  bk: { width: 34, height: 34, borderRadius: 17, backgroundColor: colors.card, alignItems: 'center', justifyContent: 'center' },
  chip: { backgroundColor: colors.card, borderRadius: 99, paddingVertical: 6, paddingHorizontal: 11, alignItems: 'center' },
  dest: {
    position: 'absolute',
    width: 34,
    height: 34,
    marginLeft: -17,
    marginTop: -17,
    borderRadius: 17,
    backgroundColor: colors.blueDeep,
    borderWidth: 3,
    borderColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.blue,
    shadowOpacity: 0.4,
    shadowRadius: 18,
  },
  pin: { position: 'absolute', marginLeft: -19, marginTop: -19 },
  sheet: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  inner: {
    width: '100%',
    maxWidth: layout.maxContentWidth,
    alignSelf: 'center',
    backgroundColor: colors.card,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    padding: 12,
    paddingBottom: 24,
  },
  eta: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 7 },
  line: { borderTopWidth: 1, borderTopColor: colors.line },
  pg: { height: 5, borderRadius: 99, backgroundColor: colors.blueSoft, marginTop: 4, overflow: 'hidden' },
  pgOn: { height: '100%', backgroundColor: colors.blue },
});
