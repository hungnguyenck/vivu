import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { MapView } from '@/components/map-view';
import { openPlace, PlaceThumb } from '@/components/place-tiles';
import { Screen } from '@/components/screen';
import { Act, Btn, Card, Grad, Head, Ionicons, ListRow, Score, Segmented, T, Tick } from '@/components/ui';
import { useSession } from '@/lib/auth';
import { KIND_NAMES } from '@/lib/catalog';
import { DEMO_CENTER } from '@/lib/demo-data';
import { usePicks } from '@/lib/discover';
import { demoScore } from '@/lib/needs';
import { BLEND, ME } from '@/lib/sample';
import { update } from '@/lib/store';
import { supabase } from '@/lib/supabase';
import { colors, gradients } from '@/theme';

/**
 * Hồ sơ (M18): gu, số quán đã chấm, bạn bè, hạng ở Hà Nội; bản đồ ăn uống cá nhân, top của tôi;
 * so gu, xếp hạng thành phố. Thêm: bạn bè, đăng nhập, xem lại giới thiệu, feed (sau MVP).
 */
export default function ProfileScreen() {
  const session = useSession();
  const picks = usePicks(10);
  const [tab, setTab] = useState(0);
  const mine = picks.list.slice(0, 8);

  return (
    <Screen contentStyle={{ gap: 10 }}>
      <Head title="" right={<Act label="Cài đặt" onPress={() => router.push('/chao')} />} />
      <View style={styles.prof}>
        <Grad colors={gradients.g7} style={styles.av} />
        <View style={{ flex: 1 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
            <T size={20} display>
              {session?.user.email?.split('@')[0] ?? ME.name}
            </T>
            <Tick size={16} />
          </View>
          <T size={11.5} color={colors.muted}>
            @{ME.handle} · {ME.kind} · {ME.area}
          </T>
          <T size={11.5} w={600} color={colors.blueDeep}>
            Gu: {ME.taste}
          </T>
        </View>
      </View>
      <View style={styles.stats}>
        {[
          [String(ME.rated), 'quán đã chấm'],
          [String(ME.friends), 'bạn bè'],
          [`#${ME.rank}`, 'ở Hà Nội'],
        ].map(([v, l]) => (
          <View key={l} style={styles.stat}>
            <T size={20} display>
              {v}
            </T>
            <T size={10.5} color={colors.muted}>
              {l}
            </T>
          </View>
        ))}
      </View>
      <Segmented items={['Bản đồ', 'Xếp hạng', 'Gu']} value={tab} onChange={setTab} />

      {tab === 0 && (
        <View style={styles.map}>
          <MapView center={DEMO_CENTER} zoom={14} places={mine} savedIds={mine.slice(0, 4).map((p) => p.id)} style={StyleSheet.absoluteFill} onPressPlace={(p) => openPlace(p.slug)} />
          <View style={styles.mapTag}>
            <T size={11.5} w={600}>
              Bản đồ ăn uống của tôi · {ME.rated} quán
            </T>
          </View>
        </View>
      )}
      {tab === 2 && (
        <Card style={{ gap: 6 }}>
          <T size={13} display>
            Hồ sơ gu
          </T>
          {BLEND.bars.map((b) => (
            <View key={b.label} style={styles.bar}>
              <T size={11.5} style={{ width: 92 }}>
                {b.label}
              </T>
              <View style={styles.track}>
                <View style={[styles.fill, { width: `${b.v}%` }]} />
              </View>
              <T size={11.5} w={700} color={colors.blueDeep} style={{ width: 34, textAlign: 'right' }}>
                {b.v}%
              </T>
            </View>
          ))}
        </Card>
      )}

      <Card style={{ paddingVertical: 6 }}>
        <T size={13} display style={{ marginVertical: 4 }}>
          Top của tôi
        </T>
        {mine.slice(0, tab === 1 ? 6 : 2).map((p, i) => (
          <ListRow
            key={p.id}
            first={i === 0}
            onPress={() => openPlace(p.slug)}
            thumb={
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <T size={16} display color={i < 3 ? colors.gold : colors.muted} style={{ width: 16, textAlign: 'center' }}>
                  {i + 1}
                </T>
                <PlaceThumb place={p} size={44} r={12} />
              </View>
            }
            title={p.name}
            sub={`${KIND_NAMES[p.kind]} · ${(i % 5) + 2} lần ghé`}
            right={<Score value={Math.min(9.8, demoScore(p.slug) + 0.4)} />}
          />
        ))}
      </Card>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Btn tone="ghost" label="So gu với Linh" style={{ flex: 1 }} onPress={() => router.push('/so-gu')} />
        <Btn tone="ghost" label="Xếp hạng Hà Nội" style={{ flex: 1 }} onPress={() => router.push('/xep-hang')} />
      </View>

      <Card style={{ paddingVertical: 4 }}>
        <ListRow
          first
          onPress={() => router.push({ pathname: '/keo', params: { tab: 'new' } })}
          thumb={<Ionicons name="people-outline" size={20} color={colors.blueDeep} />}
          title="Bạn bè"
          sub={`${ME.friends} bạn · tìm, mời, mã QR`}
          right={<Ionicons name="chevron-forward" size={16} color={colors.muted} />}
        />
        <ListRow
          onPress={() => router.push('/da-luu')}
          thumb={<Ionicons name="bookmark-outline" size={20} color={colors.blueDeep} />}
          title="Đã lưu"
          sub="Các list quán của bạn"
          right={<Ionicons name="chevron-forward" size={16} color={colors.muted} />}
        />
        <ListRow
          onPress={() => router.push('/feed')}
          thumb={<Ionicons name="images-outline" size={20} color={colors.blueDeep} />}
          title="Feed cộng đồng"
          sub="Sau MVP"
          right={<Ionicons name="chevron-forward" size={16} color={colors.muted} />}
        />
        <ListRow
          onPress={() => {
            update(() => ({ onboarded: false }));
            router.push('/chao');
          }}
          thumb={<Ionicons name="refresh-outline" size={20} color={colors.blueDeep} />}
          title="Xem lại phần giới thiệu"
          sub="Chọn lại bạn là ai, bạn hay cần gì"
        />
        <ListRow
          onPress={session ? () => void supabase?.auth.signOut() : () => router.push('/dang-nhap')}
          thumb={<Ionicons name={session ? 'log-out-outline' : 'log-in-outline'} size={20} color={colors.blueDeep} />}
          title={session ? 'Đăng xuất' : 'Đăng nhập'}
          sub={session?.user.email ?? 'Đăng nhập bằng email'}
        />
      </Card>
      <T size={10.5} color={colors.muted} style={{ textAlign: 'center' }}>
        Số liệu hồ sơ, điểm và gu là dữ liệu mẫu.
      </T>
    </Screen>
  );
}

const styles = StyleSheet.create({
  prof: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  av: { width: 64, height: 64, borderRadius: 32, borderWidth: 3, borderColor: '#fff' },
  stats: { flexDirection: 'row', gap: 8 },
  stat: { flex: 1, alignItems: 'center', backgroundColor: colors.card, borderRadius: 16, paddingVertical: 9 },
  map: { height: 190, borderRadius: 20, overflow: 'hidden', backgroundColor: '#EEF4FB' },
  mapTag: { position: 'absolute', left: 10, top: 10, backgroundColor: 'rgba(255,255,255,0.96)', borderRadius: 99, paddingHorizontal: 10, paddingVertical: 4 },
  bar: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  track: { flex: 1, height: 8, borderRadius: 99, backgroundColor: colors.blueSoft, overflow: 'hidden' },
  fill: { height: '100%', backgroundColor: colors.blue, borderRadius: 99 },
});
