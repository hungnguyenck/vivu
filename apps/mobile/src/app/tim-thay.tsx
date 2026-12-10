import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import type { PlaceSummary } from '@vivu/shared';

import { MapView } from '@/components/map-view';
import { PlaceThumb } from '@/components/place-tiles';
import { Screen } from '@/components/screen';
import { Btn, Card, Chip, Field, Head, OpenBadge, Plat, platName, T } from '@/components/ui';
import { KIND_NAMES } from '@/lib/catalog';
import { usePicks } from '@/lib/discover';
import { DEMO_CENTER } from '@/lib/demo-data';
import { detectPlatform, handleFromLink, nameFromLink } from '@/lib/links';
import { NEEDS } from '@/lib/needs';
import { useSearchPlaces } from '@/lib/places';
import { savePlace, useStore } from '@/lib/store';
import { colors } from '@/theme';

function hash(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

/**
 * Tìm thấy quán (M08). Link Google Maps có tên quán thì tìm thật bằng search_places.
 * Link TikTok, Threads, IG, Facebook cần hàm đọc link trên server (chưa làm): bản demo gợi ý một quán thật
 * để thử luồng lưu, và ghi rõ là gợi ý.
 */
export default function FoundScreen() {
  const { link = '' } = useLocalSearchParams<{ link?: string }>();
  const plat = detectPlatform(link);
  const name = nameFromLink(link);
  const handle = handleFromLink(link);
  const search = useSearchPlaces(name ?? '', DEMO_CENTER);
  const picks = usePicks(12);
  const lists = useStore((s) => s.lists);
  const saved = useStore((s) => s.saved);
  const [list, setList] = useState(lists[0]!);
  const [vibes, setVibes] = useState<string[]>(['quiet', 'gem']);
  const [note, setNote] = useState('');

  const matched = name ? search.data[0] : undefined;
  const place: PlaceSummary | undefined = useMemo(
    () => matched ?? (picks.list.length ? picks.list[hash(link) % picks.list.length] : undefined),
    [matched, picks.list, link],
  );
  const loading = (name && search.loading) || (!matched && picks.loading);

  const save = (thenInvite: boolean) => {
    if (!place) return;
    savePlace({ place, list, from: plat ?? undefined, handle: handle ?? undefined, note: note || undefined });
    if (thenInvite) router.replace({ pathname: '/hen/tao', params: { slug: place.slug, name: place.name } });
    else router.replace('/da-luu');
  };

  return (
    <Screen
      contentStyle={{ gap: 10 }}
      footer={
        <View style={styles.btns}>
          <Btn label="Lưu và rủ bạn" tone="ghost" style={{ flex: 1 }} onPress={() => save(true)} />
          <Btn label="Lưu" style={{ flex: 1 }} onPress={() => save(false)} />
        </View>
      }>
      <Head title="Tìm thấy quán" />
      <View style={styles.src}>
        {plat && <Plat p={plat} />}
        <T size={11.5} color={colors.muted} numberOfLines={1} style={{ flex: 1 }}>
          {handle ? `${handle} · ` : plat ? `${platName(plat)} · ` : ''}
          {link}
        </T>
      </View>

      <Card style={{ gap: 10 }}>
        {loading || !place ? (
          <T size={12} color={colors.muted}>
            {loading ? 'Đang đọc link…' : 'Chưa tìm được quán từ link này.'}
          </T>
        ) : (
          <>
            <View style={styles.found}>
              <PlaceThumb place={place} size={64} />
              <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
                <T size={14} w={700} numberOfLines={1}>
                  {place.name}
                </T>
                <T size={11} color={colors.muted} numberOfLines={1}>
                  {place.address ?? ''}
                </T>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                  <OpenBadge open={place.is_open_now} />
                  <T size={11} color={colors.muted}>
                    {KIND_NAMES[place.kind]} · đã có trên Vivu
                    {matched ? (
                      <T size={11} w={700} color={colors.open}>
                        {' '}
                        · khớp tên trong link
                      </T>
                    ) : null}
                  </T>
                </View>
              </View>
            </View>
            {!matched && (
              <T size={10.5} color={colors.goldText} style={styles.demo}>
                Bản demo chưa đọc được nội dung link {plat ? platName(plat) : ''}, đang gợi ý một quán có thật để thử luồng lưu.
              </T>
            )}
            <MapView center={place} zoom={15} places={[place]} interactive={false} showUser={false} style={styles.map} />
            <View style={styles.row}>
              <T size={11.5} color={colors.muted}>
                Không đúng quán?
              </T>
              <Pressable onPress={() => router.push('/ket-qua')}>
                <T size={11.5} w={600} color={colors.blueDeep}>
                  Chọn quán khác
                </T>
              </Pressable>
            </View>
          </>
        )}
      </Card>

      <T size={12} display>
        Lưu vào list
      </T>
      <View style={styles.lists}>
        {lists.slice(0, 3).map((l) => (
          <Pressable key={l} style={[styles.list, l === list && styles.listOn]} onPress={() => setList(l)}>
            <T size={12} w={600} color={l === list ? colors.blueDeep : colors.ink}>
              {l}
            </T>
            <T size={10.5} color={colors.muted}>
              {saved.filter((s) => s.list === l).length}
            </T>
          </Pressable>
        ))}
        <Pressable style={styles.list}>
          <T size={12} w={600}>
            + List mới
          </T>
        </Pressable>
      </View>

      <View style={styles.row}>
        <T size={12} display>
          Gắn nhanh vibe
        </T>
        <T size={11} color={colors.muted}>
          giúp người khác lọc chính xác
        </T>
      </View>
      <View style={styles.chips}>
        {NEEDS.slice(0, 5).map((n) => (
          <Chip
            key={n.key}
            label={n.label}
            on={vibes.includes(n.key)}
            onPress={() => setVibes(vibes.includes(n.key) ? vibes.filter((x) => x !== n.key) : [...vibes, n.key])}
          />
        ))}
      </View>
      <Field label="Ghi chú riêng" value={note} onChangeText={setNote} placeholder="Thử bạc xỉu muối, ngồi gác lửng" />
    </Screen>
  );
}

const styles = StyleSheet.create({
  src: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colors.card, borderRadius: 12, paddingVertical: 8, paddingHorizontal: 10 },
  found: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  demo: { backgroundColor: colors.goldSoft, borderRadius: 10, padding: 8 },
  map: { height: 120, borderRadius: 16 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  lists: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  list: {
    width: '48.5%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderWidth: 1.5,
    borderColor: colors.line,
    borderRadius: 14,
    paddingVertical: 9,
    paddingHorizontal: 10,
  },
  listOn: { borderColor: colors.blue, backgroundColor: colors.blueSoft },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  btns: { flexDirection: 'row', gap: 8 },
});
