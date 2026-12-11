import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { Linking, Platform, Pressable, ScrollView, Share, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { formatDistance } from '@vivu/shared';

import { Avatar, Card, Chip, Grad, Ionicons, ListRow, OpenBadge, Score, Segmented, T, Tick, type IconName } from '@/components/ui';
import { KIND_NAMES, LABEL_NAMES } from '@/lib/catalog';
import { coverSource } from '@/lib/cover';
import { useCurrentLocation } from '@/lib/location';
import { demoConfirms, demoScore, demoVotes } from '@/lib/needs';
import { usePlace } from '@/lib/places';
import { FRIEND_TAKES, PEOPLE, ROOM_PREVIEW } from '@/lib/sample';
import { toggleSaved, useStore } from '@/lib/store';
import { colors, layout } from '@/theme';

const PRICE: Record<string, string> = { under_50k: 'Dưới 50k', '50k_150k': '50–150k', '150k_400k': '150–400k', over_400k: 'Trên 400k' };

/** Mở chỉ đường bằng link Google Maps hoặc Apple Maps, không cần Google Places API. */
function openDirections(lat: number, lng: number) {
  const url =
    Platform.OS === 'ios'
      ? `https://maps.apple.com/?daddr=${lat},${lng}`
      : `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
  void Linking.openURL(url);
}

function meters(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const r = (x: number) => (x * Math.PI) / 180;
  const h = Math.sin(r(b.lat - a.lat) / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(r(b.lng - a.lng) / 2) ** 2;
  return 2 * 6371000 * Math.asin(Math.sqrt(h));
}

function back() {
  if (router.canGoBack()) router.back();
  else router.replace('/');
}

/**
 * Trang quán (M06 của v10): ảnh lớn, tên + tích + điểm, label kèm số người xác nhận, 4 nút
 * (chỉ đường, rủ đi, check-in, đặt bàn), nút phòng chat 24h nổi bật, review Bạn bè / Cộng đồng.
 */
export default function PlaceScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { data: place, loading, error } = usePlace(slug);
  const { coords } = useCurrentLocation();
  const saved = useStore((s) => (place ? s.saved.some((x) => x.place.id === place.id) : false));

  if (loading || error || !place) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={[styles.col, { padding: 14, gap: 10 }]}>
          <Pressable style={styles.hbtnLine} onPress={back}>
            <Ionicons name="chevron-back" size={18} color={colors.ink} />
          </Pressable>
          <T size={13} color={error ? colors.closed : colors.muted}>
            {loading ? 'Đang tải…' : (error ?? 'Không tìm thấy quán này')}
          </T>
        </View>
      </SafeAreaView>
    );
  }

  const dist = formatDistance(place.distance_m ?? meters(coords, place), 'vi');
  const meta = [KIND_NAMES[place.kind], place.price_band ? PRICE[place.price_band] : null, dist].filter(Boolean).join(' · ');
  const labels = place.labels.length ? place.labels.map((l) => ({ key: l.key, name: l.name_vi })) : place.label_keys.map((k) => ({ key: k, name: LABEL_NAMES[k] ?? k }));
  const score = demoScore(place.slug);

  const acts: { icon: IconName; label: string; main?: boolean; onPress: () => void }[] = [
    { icon: 'navigate-outline', label: 'Chỉ đường', onPress: () => openDirections(place.lat, place.lng) },
    { icon: 'people-outline', label: 'Rủ đi', onPress: () => router.push({ pathname: '/hen/moi', params: { slug: place.slug, name: place.name } }) },
    { icon: 'location-outline', label: 'Check-in', onPress: () => router.push({ pathname: '/cham-diem', params: { slug: place.slug } }) },
    {
      icon: 'calendar-outline',
      label: 'Đặt bàn',
      onPress: () => router.push({ pathname: '/dat-ban/[slug]', params: { slug: place.slug } }),
    },
  ];

  return (
    <View style={styles.safe}>
      <View style={styles.col}>
        <ScrollView showsVerticalScrollIndicator={false}>
          <View style={styles.hero}>
            <Image source={coverSource(place)} style={StyleSheet.absoluteFill} contentFit="cover" />
            <SafeAreaView edges={['top']} style={styles.hb}>
              <Pressable style={styles.hbtn} onPress={back} accessibilityLabel="Quay lại">
                <Ionicons name="chevron-back" size={18} color={colors.ink} />
              </Pressable>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <Pressable
                  style={styles.hbtn}
                  onPress={() => void Share.share({ message: `${place.name} trên Vivu` })}
                  accessibilityLabel="Chia sẻ">
                  <Ionicons name="share-social-outline" size={17} color={colors.ink} />
                </Pressable>
                <Pressable style={styles.hbtn} onPress={() => toggleSaved(place)} accessibilityLabel="Lưu">
                  <Ionicons name={saved ? 'bookmark' : 'bookmark-outline'} size={17} color={saved ? colors.blueDeep : colors.ink} />
                </Pressable>
              </View>
            </SafeAreaView>
            <View style={styles.dots}>
              {[0, 1, 2, 3].map((i) => (
                <View key={i} style={[styles.dot, i === 0 && { backgroundColor: '#fff' }]} />
              ))}
            </View>
          </View>

          <View style={styles.body}>
            <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 10 }}>
              <View style={{ flex: 1, gap: 4 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <T size={24} display style={{ flexShrink: 1 }}>
                    {place.name}
                  </T>
                  {place.is_verified && <Tick size={18} />}
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                  <OpenBadge open={place.is_open_now} label={place.is_open_now ? 'Đang mở' : 'Đã đóng'} />
                  <T size={11.5} color={colors.muted}>
                    {meta}
                  </T>
                </View>
              </View>
              <View style={{ alignItems: 'center', gap: 2 }}>
                <Score value={score} big />
                <T size={9.5} color={colors.muted}>
                  #1 Hà Nội
                </T>
              </View>
            </View>

            <View style={styles.chips}>
              {labels.slice(0, 4).map((l) => (
                <Chip key={l.key} tone="ok" label={`✓ ${l.name} · ${demoConfirms(place.slug, l.key)}`} />
              ))}
              <Chip label="+ Gắn label" />
            </View>

            <View style={styles.acts}>
              {acts.map((a) => (
                <Pressable key={a.label} style={[styles.act, a.main && { backgroundColor: colors.blue }]} onPress={a.onPress}>
                  <Ionicons name={a.icon} size={18} color={a.main ? '#fff' : colors.blueDeep} />
                  <T size={10.5} w={600} color={a.main ? '#fff' : colors.blueDeep}>
                    {a.label}
                  </T>
                </Pressable>
              ))}
            </View>

            <Pressable onPress={() => router.push({ pathname: '/chat/[id]', params: { id: `phong-${place.slug}`, name: place.name } })}>
              <Grad colors={['#0F2742', '#1C5FD4']} style={styles.roombtn}>
                <View style={styles.ri}>
                  <Ionicons name="chatbubbles-outline" size={18} color="#fff" />
                  <View style={styles.riDot} />
                </View>
                <View style={{ flex: 1, minWidth: 0 }}>
                  <T size={14} display color="#fff">
                    Phòng chat 24h của quán
                  </T>
                  <T size={11} color="#fff" numberOfLines={1} style={{ opacity: 0.8 }}>
                    {ROOM_PREVIEW.here} người đang ở quán · {ROOM_PREVIEW.last}
                  </T>
                </View>
                <View style={styles.vao}>
                  <T size={12} w={700} color={colors.blueDeep}>
                    Vào
                  </T>
                </View>
              </Grad>
            </Pressable>

            <Card style={{ gap: 4 }}>
              <Segmented dark items={['Bạn bè (2)', `Cộng đồng (${demoVotes(place.slug).toLocaleString('vi-VN')})`]} value={0} onChange={(i) => i === 1 && router.push({ pathname: '/review/[slug]', params: { slug: place.slug } })} />
              {FRIEND_TAKES.map((t, i) => (
                <ListRow
                  key={t.who}
                  first={i === 0}
                  thumb={<Avatar i={PEOPLE[t.who]!.av} size={30} />}
                  title={`${PEOPLE[t.who]!.name} chấm ${t.score}`}
                  sub={`"${t.text}"`}
                  onPress={() => router.push({ pathname: '/nguoi/[id]', params: { id: t.who } })}
                />
              ))}
            </Card>

            {(place.address || place.description || place.best_time_note) && (
              <Card style={{ gap: 4 }}>
                {place.address && (
                  <T size={12}>
                    <T size={12} w={600}>
                      Địa chỉ:{' '}
                    </T>
                    {place.address}
                  </T>
                )}
                {place.best_time_note && (
                  <T size={12}>
                    <T size={12} w={600}>
                      Giờ đẹp:{' '}
                    </T>
                    {place.best_time_note}
                  </T>
                )}
                {place.description && (
                  <T size={12} color={colors.muted}>
                    {place.description}
                  </T>
                )}
              </Card>
            )}
            <T size={10.5} color={colors.muted} style={{ textAlign: 'center' }}>
              Điểm, số xác nhận và bình luận bạn bè là dữ liệu mẫu.
            </T>
          </View>
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  col: { flex: 1, width: '100%', maxWidth: layout.maxContentWidth, alignSelf: 'center' },
  hero: { height: 250, backgroundColor: colors.blueSoft },
  hb: { position: 'absolute', left: 14, right: 14, top: 8, flexDirection: 'row', justifyContent: 'space-between' },
  hbtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.93)', alignItems: 'center', justifyContent: 'center' },
  hbtnLine: { width: 34, height: 34, borderRadius: 17, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.line, alignItems: 'center', justifyContent: 'center' },
  dots: { position: 'absolute', bottom: 10, left: 0, right: 0, flexDirection: 'row', justifyContent: 'center', gap: 4 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.55)' },
  body: { padding: 14, gap: 10 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  acts: { flexDirection: 'row', gap: 6 },
  act: { flex: 1, backgroundColor: colors.card, borderRadius: 14, paddingTop: 9, paddingBottom: 7, alignItems: 'center', gap: 4 },
  roombtn: { flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 18, paddingVertical: 11, paddingHorizontal: 12 },
  ri: { width: 38, height: 38, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.16)', alignItems: 'center', justifyContent: 'center' },
  riDot: { position: 'absolute', top: -2, right: -2, width: 10, height: 10, borderRadius: 5, backgroundColor: '#3BDB7A', borderWidth: 2, borderColor: '#12407F' },
  vao: { backgroundColor: '#fff', borderRadius: 99, paddingHorizontal: 12, paddingVertical: 5 },
});
