import * as Clipboard from 'expo-clipboard';
import { Redirect, router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { MapView } from '@/components/map-view';
import { openPlace, PlaceThumb, PlaceTile } from '@/components/place-tiles';
import { Screen } from '@/components/screen';
import { Avatar, AvatarStack, Card, Chip, Grad, Ionicons, ListRow, Pill, Plat, PLAT_KEYS, Score, SectionHead, T, Tick } from '@/components/ui';
import { useDiscover, usePicks } from '@/lib/discover';
import { setFilters, useFilters } from '@/lib/filters';
import { setBrowseHanoi, useCurrentLocation } from '@/lib/location';
import { demoScore, demoVotes, KINDS, NEEDS, needByKey } from '@/lib/needs';
import { INTENTS, MEETUPS, PEOPLE } from '@/lib/sample';
import { useStore } from '@/lib/store';
import { colors, gradients } from '@/theme';

/**
 * Trang chủ (M01, M02). Màn đầu: tìm kiếm, "Hôm nay bạn cần gì?", 3 ô lớn (khám phá, lưu từ link,
 * tìm bạn đi cùng), thanh dán link, kèo sắp tới, quán hợp nhu cầu. Cuộn xuống: bản đồ nhỏ,
 * list đã lưu, người hợp gu đang mở kèo, top Hà Nội tuần này.
 */
export default function HomeScreen() {
  const { coords, isFallback, isBrowsingHanoi } = useCurrentLocation();
  const f = useFilters();
  const { list, loading, error, reload, loose } = useDiscover(f, coords);
  const picks = usePicks(6);
  const saved = useStore((s) => s.saved);
  const need = needByKey(f.needs[0] ?? '');
  const toggleNeed = (k: string) => setFilters({ needs: f.needs[0] === k && f.needs.length === 1 ? [] : [k] });
  const meetup = MEETUPS[0]!;
  const onboarded = useStore((s) => s.onboarded);

  const pasteLink = async () => {
    let link = '';
    try {
      link = await Clipboard.getStringAsync();
    } catch {
      // Trình duyệt không cho đọc bộ nhớ tạm: mở màn Lưu để dán tay.
    }
    router.push({ pathname: '/luu', params: link ? { link } : {} });
  };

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
        <Pressable onPress={() => router.push('/ho-so')} accessibilityLabel="Hồ sơ">
          <Grad colors={gradients.g7} style={styles.pbtn} />
        </Pressable>
      </View>

      <View style={styles.hello}>
        <T size={17} display>
          Hôm nay bạn cần gì?
        </T>
        <T size={11} color={colors.muted}>
          {isBrowsingHanoi || isFallback ? 'Hoàn Kiếm, Hà Nội' : 'Quanh bạn'}
        </T>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
        {NEEDS.map((n) => (
          <Chip key={n.key} label={n.label} ic={n.ic} on={f.needs.includes(n.key)} onPress={() => toggleNeed(n.key)} />
        ))}
      </ScrollView>

      <View style={styles.trio}>
        <Pressable style={{ flex: 1 }} onPress={() => router.push('/ban-do')}>
          <Grad colors={gradients.t1} style={styles.tile}>
            <View style={[styles.ti, { backgroundColor: 'rgba(255,255,255,0.22)' }]}>
              <Ionicons name="map-outline" size={18} color="#fff" />
            </View>
            <View style={[styles.n, { backgroundColor: 'rgba(255,255,255,0.25)' }]}>
              <T size={9.5} w={700} color="#fff">
                {list.length} gần
              </T>
            </View>
            <View>
              <T size={14} display color="#fff">
                Khám phá gần đây
              </T>
              <T size={10} color="#fff" style={{ opacity: 0.85 }}>
                Bản đồ theo vibe
              </T>
            </View>
          </Grad>
        </Pressable>
        <Pressable style={[styles.tile, styles.t2]} onPress={() => router.push('/luu')}>
          <View style={[styles.ti, { backgroundColor: colors.blueSoft }]}>
            <Ionicons name="link-outline" size={18} color={colors.blueDeep} />
          </View>
          <View style={[styles.n, { backgroundColor: colors.blueSoft }]}>
            <T size={9.5} w={700} color={colors.blueDeep}>
              {saved.length} đã lưu
            </T>
          </View>
          <View>
            <T size={14} display>
              Lưu từ link
            </T>
            <T size={10} color={colors.muted}>
              TikTok, IG, Google...
            </T>
          </View>
        </Pressable>
        <Pressable style={{ flex: 1 }} onPress={() => router.push({ pathname: '/keo', params: { tab: 'new' } })}>
          <Grad colors={gradients.t3} style={styles.tile}>
            <View style={[styles.ti, { backgroundColor: 'rgba(255,255,255,0.22)' }]}>
              <Ionicons name="people-outline" size={18} color="#fff" />
            </View>
            <View style={[styles.n, { backgroundColor: 'rgba(255,255,255,0.25)' }]}>
              <T size={9.5} w={700} color="#fff">
                12 người
              </T>
            </View>
            <View>
              <T size={14} display color="#fff">
                Tìm bạn đi cùng
              </T>
              <T size={10} color="#fff" style={{ opacity: 0.85 }}>
                Bạn bè hoặc người mới
              </T>
            </View>
          </Grad>
        </Pressable>
      </View>

      <Pressable style={styles.paste} onPress={pasteLink}>
        <Ionicons name="link-outline" size={18} color={colors.blueDeep} />
        <View style={{ flex: 1, minWidth: 0 }}>
          <T size={12.5} w={700}>
            Thấy quán hay trên mạng? Dán link vào đây
          </T>
          <View style={styles.plats}>
            {PLAT_KEYS.map((p) => (
              <Plat key={p} p={p} />
            ))}
            <T size={10.5} color={colors.muted}>
              Vivu tự tìm quán và lưu
            </T>
          </View>
        </View>
        <Pill label="Dán" onPress={pasteLink} />
      </Pressable>

      <Card onPress={() => router.push({ pathname: '/hen/[id]', params: { id: meetup.id } })}>
        <View style={styles.plan}>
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
        </View>
        <Pressable style={styles.near} onPress={() => router.push({ pathname: '/keo', params: { tab: 'new' } })}>
          <AvatarStack ids={[5, 1]} size={22} />
          <T size={11.5} style={{ flex: 1 }}>
            <T size={11.5} w={700} color={colors.coralInk}>
              12 người hợp gu
            </T>{' '}
            muốn đi cafe tối nay gần bạn
          </T>
          <Ionicons name="chevron-forward" size={14} color={colors.muted} />
        </Pressable>
      </Card>

      <SectionHead
        title={need ? `${need.label}, gần bạn` : 'Gần bạn'}
        action="Xem tất cả"
        onAction={() => router.push('/ket-qua')}
      />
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
              Chưa có quán gần đây được gắn đúng nhu cầu này, đang hiện quán gần nhất.
            </T>
          )}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
            {list.slice(0, 10).map((p) => (
              <PlaceTile key={p.id} place={p} />
            ))}
          </ScrollView>
        </>
      )}

      {/* M02: phần cuộn xuống */}
      <Pressable style={styles.map} onPress={() => router.push('/ban-do')}>
        <MapView center={coords} places={list.slice(0, 30)} style={StyleSheet.absoluteFill} interactive={false} />
        <View style={styles.over}>
          <T size={12} style={{ flex: 1 }}>
            <T size={12} w={700}>
              {list.filter((p) => p.is_open_now !== false).length} quán
            </T>{' '}
            {need ? need.label.toLowerCase() : ''} đang mở quanh bạn
          </T>
          <Pill label="Mở bản đồ" onPress={() => router.push('/ban-do')} />
        </View>
      </Pressable>

      <SectionHead title="Đã lưu của bạn" action="Tất cả" onAction={() => router.push('/da-luu')} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
        {[
          { name: 'Muốn đi', sub: `${saved.filter((s) => s.list === 'Muốn đi').length || 14} quán · 6 từ TikTok`, from: 0 },
          { name: 'Ngồi làm việc', sub: `${saved.filter((s) => s.list === 'Ngồi làm việc').length || 8} quán`, from: 2 },
        ].map((c) => (
          <Pressable key={c.name} style={{ width: 170 }} onPress={() => router.push('/da-luu')}>
            <View style={styles.cv}>
              {[0, 1, 2, 3].map((i) => {
                const p = picks.list[(c.from + i) % Math.max(picks.list.length, 1)];
                return p ? (
                  <View key={i} style={styles.cvCell}>
                    <PlaceThumb place={p} size={84} r={0} />
                  </View>
                ) : (
                  <Grad key={i} g={(['g1', 'g3', 'g4', 'g2'] as const)[i]} style={styles.cvCell} />
                );
              })}
            </View>
            <T size={12.5} w={700} style={{ marginTop: 5 }}>
              {c.name}
            </T>
            <T size={10.5} color={colors.muted}>
              {c.sub}
            </T>
          </Pressable>
        ))}
      </ScrollView>

      <SectionHead title="Người hợp gu đang mở kèo" action="Xem" onAction={() => router.push({ pathname: '/keo', params: { tab: 'new' } })} />
      <Card>
        {INTENTS.slice(0, 2).map((it, i) => {
          const p = PEOPLE[it.who]!;
          return (
            <ListRow
              key={it.who}
              first={i === 0}
              onPress={() => router.push({ pathname: '/keo', params: { tab: 'new' } })}
              thumb={<Avatar i={p.av} size={36} />}
              title={`${p.name}, ${p.age}`}
              titleRight={p.verified ? <Tick size={13} /> : undefined}
              sub={`${it.want} · ${it.where.split(' · ')[0]}`}
              right={<Pill label={`${p.match}% hợp`} style={{ backgroundColor: colors.coral }} />}
            />
          );
        })}
      </Card>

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
            sub={`${KINDS.find((k) => k.kind === p.kind)?.label ?? ''} · ${demoVotes(p.slug).toLocaleString('vi-VN')} lượt chấm`}
            right={<Score value={demoScore(p.slug)} />}
          />
        ))}
      </Card>
      <T size={10.5} color={colors.muted} style={{ textAlign: 'center' }}>
        Điểm, kèo và người ghép là dữ liệu mẫu để thử giao diện. Quán và bản đồ là dữ liệu thật.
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
  pbtn: { width: 38, height: 38, borderRadius: 19, borderWidth: 2, borderColor: colors.blue },
  hello: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginHorizontal: 2 },
  trio: { flexDirection: 'row', gap: 8 },
  tile: { flex: 1, height: 116, borderRadius: 20, paddingVertical: 11, paddingHorizontal: 10, justifyContent: 'space-between', overflow: 'hidden' },
  t2: { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.line },
  ti: { width: 34, height: 34, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  n: { position: 'absolute', right: 9, top: 9, borderRadius: 99, paddingHorizontal: 6, paddingVertical: 1 },
  paste: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.card,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#A9C7F5',
    borderRadius: 18,
    paddingVertical: 9,
    paddingHorizontal: 10,
  },
  plats: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 3 },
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
  map: { height: 170, borderRadius: 20, overflow: 'hidden', backgroundColor: '#EEF4FB' },
  over: {
    position: 'absolute',
    left: 10,
    right: 10,
    bottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(255,255,255,0.96)',
    borderRadius: 14,
    paddingVertical: 7,
    paddingHorizontal: 10,
  },
  cv: { height: 96, borderRadius: 16, overflow: 'hidden', flexDirection: 'row', flexWrap: 'wrap', gap: 2 },
  cvCell: { width: 84, height: 47, overflow: 'hidden' },
});
