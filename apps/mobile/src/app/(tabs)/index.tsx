import { Redirect, router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import type { PlaceKind } from '@vivu/shared';

import { openPlace, PlaceThumb, PlaceTile } from '@/components/place-tiles';
import { PlaylistCard } from '@/components/playlist';
import { Screen } from '@/components/screen';
import { AvatarStack, Card, Chip, Grad, Ionicons, ListRow, Pill, Plat, Score, SectionHead, T, type IconName } from '@/components/ui';
import { KIND_NAMES } from '@/lib/catalog';
import { useDiscover, usePicks } from '@/lib/discover';
import { setFilters, useFilters } from '@/lib/filters';
import { setBrowseHanoi, useCurrentLocation } from '@/lib/location';
import { demoScore, demoVotes, NEEDS, needByKey } from '@/lib/needs';
import { FOR_YOU, MEETUPS, PEOPLE, TOP_PLAYLISTS } from '@/lib/sample';
import { useStore } from '@/lib/store';
import { colors, gradients } from '@/theme';

const KIND_CHIPS: { kind: PlaceKind | null; label: string; ic: IconName }[] = [
  { kind: null, label: 'Tất cả', ic: 'sparkles-outline' },
  { kind: 'cafe', label: 'Cafe', ic: 'cafe-outline' },
  { kind: 'eatery', label: 'Quán ăn', ic: 'restaurant-outline' },
  { kind: 'restaurant', label: 'Nhà hàng', ic: 'restaurant-outline' },
  { kind: 'bar', label: 'Bar', ic: 'wine-outline' },
  { kind: 'spot', label: 'Spot', ic: 'partly-sunny-outline' },
];

/**
 * Trang chủ (M01, M02 của mockup v10): tìm kiếm + tin nhắn, 2 hàng lọc nhỏ (loại hình, vibe),
 * quán theo lọc đang chọn, 2 nút lớn (Lưu quán, Tìm bạn đi cùng), kèo của bạn, playlist từ người dùng top.
 * Cuộn xuống: playlist hợp gu của bạn, top Hà Nội tuần này.
 */
export default function HomeScreen() {
  const { coords } = useCurrentLocation();
  const f = useFilters();
  const { list, loading, error, reload, loose } = useDiscover(f, coords);
  const picks = usePicks(6);
  const onboarded = useStore((s) => s.onboarded);
  const need = needByKey(f.needs[0] ?? '');
  const meetup = MEETUPS[0]!;
  const title = [f.kind ? KIND_NAMES[f.kind] : 'Quán', need?.label.toLowerCase()].filter(Boolean).join(' ');

  if (onboarded === false) return <Redirect href="/chao" />;

  return (
    <Screen contentStyle={{ gap: 10 }}>
      <View style={styles.searchRow}>
        <Pressable style={styles.search} onPress={() => router.push('/ket-qua')}>
          <Ionicons name="search" size={14} color={colors.muted} />
          <T size={12.5} color={colors.muted} style={{ flex: 1 }} numberOfLines={1}>
            Tìm quán, món, vibe...
          </T>
          <Pressable onPress={() => router.push('/bo-loc')} style={styles.filterBtn} hitSlop={6}>
            <Ionicons name="options-outline" size={14} color={colors.blueDeep} />
            <T size={12.5} w={600} color={colors.blueDeep}>
              Lọc
            </T>
          </Pressable>
        </Pressable>
        <Pressable style={styles.ibtn} onPress={() => router.push('/tin-nhan')} accessibilityLabel="Tin nhắn">
          <Ionicons name="chatbubble-outline" size={18} color={colors.ink} />
          <View style={styles.badge}>
            <T size={9.5} w={700} color="#fff">
              3
            </T>
          </View>
        </Pressable>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
        {KIND_CHIPS.map((k) => (
          <Chip key={k.label} label={k.label} ic={k.ic} on={f.kind === k.kind} onPress={() => setFilters({ kind: k.kind })} />
        ))}
      </ScrollView>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }} style={{ marginTop: -4 }}>
        {NEEDS.map((n) => {
          const on = f.needs.includes(n.key);
          return (
            <Pressable
              key={n.key}
              style={[styles.vb, on && styles.vbOn]}
              onPress={() => setFilters({ needs: on && f.needs.length === 1 ? [] : [n.key] })}>
              <T size={10.5} w={on ? 600 : 500} color={on ? colors.blueDeep : colors.muted}>
                {n.label}
              </T>
            </Pressable>
          );
        })}
      </ScrollView>

      <SectionHead title={`${title}, gần bạn`} action="Xem bản đồ" onAction={() => router.push('/ban-do')} />
      {loading ? (
        <T size={12} color={colors.muted}>
          Đang tải quán…
        </T>
      ) : error ? (
        <Card>
          <T size={12} color={colors.closed}>
            Chưa tải được quán: {error}
          </T>
          <Pill label="Thử lại" onPress={reload} style={{ alignSelf: 'flex-start', marginTop: 6 }} />
        </Card>
      ) : list.length === 0 ? (
        <Card>
          <T size={13} w={600}>
            Quanh đây chưa có quán nào trong Vivu
          </T>
          <T size={12} color={colors.muted} style={{ marginVertical: 4 }}>
            Dữ liệu đang có ở Hà Nội. Xem thử quanh Hồ Gươm nhé.
          </T>
          <Pill label="Xem thử quanh Hồ Gươm" onPress={() => setBrowseHanoi(true)} style={{ alignSelf: 'flex-start' }} />
        </Card>
      ) : (
        <>
          {loose && (
            <T size={11} color={colors.muted}>
              Chưa có quán gần đây được gắn đúng vibe này, đang hiện quán gần nhất.
            </T>
          )}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
            {list.slice(0, 10).map((p) => (
              <PlaceTile key={p.id} place={p} />
            ))}
          </ScrollView>
        </>
      )}

      <View style={styles.duo}>
        <Pressable style={{ flex: 1 }} onPress={() => router.push('/luu')}>
          <Grad colors={gradients.t1} style={styles.abig}>
            <View style={styles.ti}>
              <Ionicons name="add" size={22} color="#fff" />
            </View>
            <View style={{ flex: 1, minWidth: 0 }}>
              <T size={14} display color="#fff">
                Lưu quán
              </T>
              <View style={styles.small}>
                <Plat p="tt" />
                <Plat p="ig" />
                <Plat p="gg" />
                <T size={10} color="#fff">
                  Link hoặc tự thêm
                </T>
              </View>
            </View>
          </Grad>
        </Pressable>
        <Pressable style={{ flex: 1 }} onPress={() => router.push('/hen/moi')}>
          <Grad colors={gradients.t3} style={styles.abig}>
            <View style={styles.ti}>
              <Ionicons name="people-outline" size={20} color="#fff" />
            </View>
            <View style={{ flex: 1, minWidth: 0 }}>
              <T size={14} display color="#fff">
                Tìm bạn đi cùng
              </T>
              <T size={10} color="#fff">
                Bạn bè, bạn mới
              </T>
            </View>
          </Grad>
        </Pressable>
      </View>

      <SectionHead title="Kèo của bạn" action="Tất cả" onAction={() => router.push('/keo')} />
      <Card>
        <Pressable style={styles.plan} onPress={() => router.push({ pathname: '/hen/[id]', params: { id: meetup.id } })}>
          <View style={styles.date}>
            <T size={9.5} w={600} color={colors.coralInk}>
              {meetup.day}
            </T>
            <T size={19} display color={colors.coralInk}>
              {meetup.date}
            </T>
          </View>
          <View style={{ flex: 1, minWidth: 0 }}>
            <T size={13} w={700} numberOfLines={1}>
              {meetup.title} · Đi Ăn T7
            </T>
            <T size={11} color={colors.muted} numberOfLines={1}>
              {meetup.place} · {meetup.time} · 3/4 người đi
            </T>
          </View>
          <AvatarStack ids={meetup.going.map((id) => PEOPLE[id]!.av)} size={24} />
        </Pressable>
        <Pressable style={styles.near} onPress={() => router.push({ pathname: '/keo', params: { tab: 'new' } })}>
          <AvatarStack ids={[5, 1]} size={22} />
          <T size={11.5} style={{ flex: 1 }}>
            <T size={11.5} w={700} color={colors.coralInk}>
              12 người
            </T>{' '}
            đang tìm bạn đi cafe tối nay gần bạn
          </T>
          <Ionicons name="chevron-forward" size={14} color={colors.muted} />
        </Pressable>
      </Card>

      <SectionHead title="Playlist từ người dùng top" action="Xem thêm" />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
        {TOP_PLAYLISTS.map((p) => (
          <PlaylistCard key={p.id} p={p} />
        ))}
      </ScrollView>

      <SectionHead title="Hợp gu của bạn" action="vì bạn thích cafe yên tĩnh" />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
        {FOR_YOU.map((p) => (
          <PlaylistCard key={p.id} p={p} />
        ))}
      </ScrollView>

      <SectionHead title="Top Hà Nội tuần này" action="Bảng xếp hạng" onAction={() => router.push('/xep-hang')} />
      <Card>
        {picks.list.slice(0, 3).map((p, i) => (
          <ListRow
            key={p.id}
            first={i === 0}
            onPress={() => openPlace(p.slug)}
            thumb={
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <T size={16} display color={colors.gold} style={{ width: 16, textAlign: 'center' }}>
                  {i + 1}
                </T>
                <PlaceThumb place={p} size={44} r={12} />
              </View>
            }
            title={p.name}
            sub={`${KIND_NAMES[p.kind]} · ${demoVotes(p.slug).toLocaleString('vi-VN')} lượt chấm`}
            right={<Score value={demoScore(p.slug)} />}
          />
        ))}
      </Card>
      <T size={10.5} color={colors.muted} style={{ textAlign: 'center' }}>
        Điểm, kèo, playlist và người ghép là dữ liệu mẫu để thử giao diện. Quán và bản đồ là dữ liệu thật.
      </T>
    </Screen>
  );
}

const styles = StyleSheet.create({
  searchRow: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  search: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 99,
    paddingVertical: 9,
    paddingHorizontal: 12,
  },
  filterBtn: { flexDirection: 'row', alignItems: 'center', gap: 3, borderLeftWidth: 1, borderLeftColor: colors.line, paddingLeft: 8 },
  ibtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    top: -3,
    right: -3,
    backgroundColor: colors.coral,
    borderRadius: 99,
    paddingHorizontal: 5,
    borderWidth: 2,
    borderColor: colors.bg,
  },
  vb: { borderWidth: 1, borderColor: colors.line, borderRadius: 99, paddingVertical: 3, paddingHorizontal: 10 },
  vbOn: { borderColor: colors.blue, backgroundColor: colors.blueSoft },
  duo: { flexDirection: 'row', gap: 8 },
  abig: { flexDirection: 'row', alignItems: 'center', gap: 8, borderRadius: 18, paddingVertical: 10, paddingHorizontal: 9 },
  ti: { width: 36, height: 36, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.22)', alignItems: 'center', justifyContent: 'center' },
  small: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 3 },
  plan: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  date: { width: 46, alignItems: 'center', backgroundColor: colors.coralSoft, borderRadius: 12, paddingVertical: 5 },
  near: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.coralSoft,
    borderRadius: 14,
    paddingVertical: 7,
    paddingHorizontal: 10,
    marginTop: 8,
  },
});
