import * as Clipboard from 'expo-clipboard';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import type { PlaceSummary } from '@vivu/shared';

import { MapView } from '@/components/map-view';
import { PlaceThumb } from '@/components/place-tiles';
import { Screen } from '@/components/screen';
import { Act, Btn, Card, Chip, Head, Ionicons, ListRow, OpenBadge, Pill, Plat, PLAT_KEYS, platName, T } from '@/components/ui';
import { KIND_NAMES } from '@/lib/catalog';
import { DEMO_CENTER } from '@/lib/demo-data';
import { usePicks } from '@/lib/discover';
import { detectPlatform, findLink, handleFromLink, nameFromLink } from '@/lib/links';
import { demoScore, demoVotes, distanceText, NEEDS } from '@/lib/needs';
import { useSearchPlaces } from '@/lib/places';
import { savePlace, useStore } from '@/lib/store';
import { colors, fonts } from '@/theme';

function hash(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

/**
 * Lưu quán (M07 của v10, gộp màn dán link và màn tìm thấy quán). Dán link là đọc ngay,
 * kết quả hiện trên cùng màn. Link Google Maps có tên quán thì tìm thật bằng search_places;
 * link TikTok, Threads, IG, Facebook cần hàm đọc link trên server (chưa làm), bản demo gợi ý một quán thật.
 * Quán chưa có trên Vivu thì sang Thêm quán mới (M09).
 */
export default function SaveScreen() {
  const params = useLocalSearchParams<{ link?: string }>();
  const [input, setInput] = useState(params.link ?? '');
  const [link, setLink] = useState(params.link ?? '');
  const [clip, setClip] = useState<string | null>(null);
  const saved = useStore((s) => s.saved);
  const lists = useStore((s) => s.lists);
  const [list, setList] = useState(lists[0]!);
  const [vibes, setVibes] = useState<string[]>(['quiet', 'gem']);

  const plat = detectPlatform(link);
  const name = nameFromLink(link);
  const handle = handleFromLink(link);
  const search = useSearchPlaces(name ?? '', DEMO_CENTER);
  const picks = usePicks(12);
  const matched = name ? search.data[0] : undefined;
  const place: PlaceSummary | undefined = useMemo(
    () => (link ? (matched ?? (picks.list.length ? picks.list[hash(link) % picks.list.length] : undefined)) : undefined),
    [link, matched, picks.list],
  );
  const loading = !!link && ((!!name && search.loading) || (!matched && picks.loading));

  useEffect(() => {
    if (params.link) {
      setInput(params.link);
      setLink(params.link);
    }
  }, [params.link]);

  useEffect(() => {
    Clipboard.getStringAsync()
      .then((t) => {
        const l = findLink(t ?? '');
        if (l && detectPlatform(l)) setClip(l);
      })
      .catch(() => {});
  }, []);

  const read = (raw = input) => {
    const url = findLink(raw) ?? raw.trim();
    if (!url) return;
    setInput(url);
    setLink(url);
  };
  const paste = async () => {
    try {
      const t = await Clipboard.getStringAsync();
      if (t) read(t);
    } catch {
      // Trình duyệt không cho đọc bộ nhớ tạm: người dùng dán tay vào ô.
    }
  };
  const reset = () => {
    setInput('');
    setLink('');
  };
  const save = (thenInvite: boolean) => {
    if (!place) return;
    savePlace({ place, list, from: plat ?? undefined, handle: handle ?? undefined });
    reset();
    if (thenInvite) router.push({ pathname: '/hen/moi', params: { slug: place.slug, name: place.name } });
    else router.push('/da-luu');
  };
  const clipPlat = clip ? detectPlatform(clip) : null;

  return (
    <Screen
      contentStyle={{ gap: 10 }}
      footer={
        link && place ? (
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Btn label="Lưu và rủ đi" tone="ghost" style={{ flex: 1 }} onPress={() => save(true)} />
            <Btn label="Lưu" style={{ flex: 1 }} onPress={() => save(false)} />
          </View>
        ) : undefined
      }>
      <Head title="Lưu quán" back={null} right={<Act label="Đã lưu" onPress={() => router.push('/da-luu')} />} />
      <View style={styles.linkbox}>
        <Ionicons name="link-outline" size={17} color={colors.blueDeep} />
        <TextInput
          value={input}
          onChangeText={setInput}
          onSubmitEditing={() => read()}
          placeholder="Dán link TikTok, Threads, IG, Facebook, Google Maps"
          placeholderTextColor="#9AA9BC"
          autoCapitalize="none"
          autoCorrect={false}
          style={styles.input}
        />
        {link ? (
          <Pill tone="ghost" label="Dán link khác" onPress={reset} />
        ) : input ? (
          <Pill label="Đọc" onPress={() => read()} />
        ) : (
          <Pill label="Dán" onPress={paste} />
        )}
      </View>
      <View style={styles.from}>
        <T size={11} color={colors.muted}>
          Đọc được link từ
        </T>
        {PLAT_KEYS.map((p) => (
          <Plat key={p} p={p} />
        ))}
        <T size={11} color={colors.muted}>
          hoặc chia sẻ thẳng sang Vivu
        </T>
      </View>

      {!link && clip && clipPlat && (
        <Pressable style={styles.hint} onPress={() => read(clip)}>
          <Ionicons name="sparkles-outline" size={14} color={colors.blueDeep} />
          <T size={11.5} color={colors.blueDeep} style={{ flex: 1 }}>
            Vivu thấy 1 link {platName(clipPlat)} vừa sao chép.{' '}
            <T size={11.5} w={700} color={colors.blueDeep}>
              Đọc link này?
            </T>
          </T>
        </Pressable>
      )}

      {link ? (
        <>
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
                <View style={styles.between}>
                  <View style={styles.okTag}>
                    <T size={10.5} w={700} color="#0E7A39">
                      ✓ Vivu gợi ý{matched ? ' · khớp tên trong link' : ''}
                    </T>
                  </View>
                  <Pressable onPress={() => router.push('/ket-qua')}>
                    <T size={11.5} w={600} color={colors.blueDeep}>
                      Không phải quán này?
                    </T>
                  </Pressable>
                </View>
                <View style={styles.found}>
                  <PlaceThumb place={place} size={64} />
                  <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
                    <T size={14} w={700} numberOfLines={1}>
                      {place.name}
                    </T>
                    <T size={11} color={colors.muted} numberOfLines={1}>
                      {[place.address, distanceText(place.distance_m)].filter(Boolean).join(' · ')}
                    </T>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                      <OpenBadge open={place.is_open_now} />
                      <T size={11} color={colors.muted}>
                        {KIND_NAMES[place.kind]} · {demoScore(place.slug)} · {demoVotes(place.slug)} lượt chấm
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
          <View style={styles.between}>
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
        </>
      ) : null}

      <Card onPress={() => router.push({ pathname: '/them-quan', params: link ? { link } : {} })}>
        <View style={styles.manual}>
          <Ionicons name="location-outline" size={20} color={colors.blueDeep} />
          <View style={{ flex: 1 }}>
            <T size={13} w={700}>
              {link ? 'Quán chưa có trên Vivu?' : 'Thêm quán bằng tay'}
            </T>
            <T size={11} color={colors.muted}>
              {link ? 'Thêm quán mới, thông tin từ link được điền sẵn' : 'Không có link? Nhập tên, ghim bản đồ'}
            </T>
          </View>
          <Ionicons name="chevron-forward" size={16} color={colors.muted} />
        </View>
      </Card>

      {!link && (
        <>
          <T size={16} display style={{ marginTop: 4 }}>
            Lưu gần đây
          </T>
          <Card style={{ paddingVertical: 4 }}>
            {saved.length ? (
              saved.slice(0, 5).map((s, i) => (
                <ListRow
                  key={s.place.id}
                  first={i === 0}
                  onPress={s.pending ? undefined : () => router.push({ pathname: '/quan/[slug]', params: { slug: s.place.slug } })}
                  thumb={<PlaceThumb place={s.place} size={40} r={12} />}
                  title={s.place.name}
                  sub={`${s.from ? `từ ${platName(s.from)}` : s.pending ? 'Thêm tay · chờ duyệt' : 'Đã lưu'} · vào list ${s.list}`}
                  right={s.from ? <Plat p={s.from} /> : undefined}
                />
              ))
            ) : (
              <T size={12} color={colors.muted} style={{ paddingVertical: 10 }}>
                Chưa lưu quán nào. Dán thử một link TikTok hoặc Google Maps ở trên.
              </T>
            )}
          </Card>
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  linkbox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.card,
    borderWidth: 2,
    borderColor: colors.blue,
    borderRadius: 16,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  input: { flex: 1, fontFamily: fonts[400], fontSize: 12.5, color: colors.ink, paddingVertical: 4, outlineStyle: 'none' } as object,
  from: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 4, marginTop: -2 },
  hint: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.blueSoft, borderRadius: 12, paddingVertical: 8, paddingHorizontal: 10 },
  src: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 4 },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  okTag: { backgroundColor: colors.openSoft, borderRadius: 99, paddingHorizontal: 8, paddingVertical: 2 },
  found: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  demo: { backgroundColor: colors.goldSoft, borderRadius: 10, padding: 8 },
  map: { height: 110, borderRadius: 16 },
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
  manual: { flexDirection: 'row', alignItems: 'center', gap: 10 },
});
