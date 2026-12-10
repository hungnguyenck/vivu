import * as Clipboard from 'expo-clipboard';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { PlaceThumb } from '@/components/place-tiles';
import { Screen } from '@/components/screen';
import { Act, Card, Head, Ionicons, ListRow, Pill, Plat, PLAT_KEYS, platName, T } from '@/components/ui';
import { detectPlatform, findLink } from '@/lib/links';
import { useStore } from '@/lib/store';
import { colors, fonts } from '@/theme';

const STEPS = ['Trong TikTok, IG... bấm Chia sẻ', 'Chọn Vivu trong danh sách', 'Vivu tìm quán, bạn chỉ cần chọn list'];

/** Lưu quán mới (M07): dán link 5 nền tảng, gợi ý link vừa sao chép, chia sẻ từ app khác, thêm tay, lưu gần đây. */
export default function SaveScreen() {
  const params = useLocalSearchParams<{ link?: string }>();
  const [link, setLink] = useState(params.link ?? '');
  const [clip, setClip] = useState<string | null>(null);
  const saved = useStore((s) => s.saved);
  const plat = detectPlatform(link);

  useEffect(() => {
    if (params.link) setLink(params.link);
  }, [params.link]);

  useEffect(() => {
    Clipboard.getStringAsync()
      .then((t) => {
        const l = findLink(t ?? '');
        if (l && detectPlatform(l)) setClip(l);
      })
      .catch(() => {});
  }, []);

  const read = (l = link) => {
    const url = findLink(l) ?? l.trim();
    if (!url) return;
    router.push({ pathname: '/tim-thay', params: { link: url } });
  };
  const paste = async () => {
    try {
      const t = await Clipboard.getStringAsync();
      if (t) setLink(t.trim());
    } catch {
      // Trình duyệt không cho đọc bộ nhớ tạm: người dùng dán tay vào ô.
    }
  };
  const clipPlat = clip ? detectPlatform(clip) : null;

  return (
    <Screen contentStyle={{ gap: 10 }}>
      <Head title="Lưu quán mới" back={null} right={<Act label="Đã lưu" onPress={() => router.push('/da-luu')} />} />
      <View style={styles.linkbox}>
        <Ionicons name="link-outline" size={17} color={colors.blueDeep} />
        <TextInput
          value={link}
          onChangeText={setLink}
          onSubmitEditing={() => read()}
          placeholder="Dán link TikTok, Threads, IG, Facebook, Google Maps"
          placeholderTextColor="#9AA9BC"
          autoCapitalize="none"
          autoCorrect={false}
          style={styles.input}
        />
        {link ? <Pill label="Đọc" onPress={() => read()} /> : <Pill label="Dán" onPress={paste} />}
      </View>
      {plat && (
        <T size={11} color={colors.muted} style={{ marginTop: -4, marginLeft: 4 }}>
          Link {platName(plat)}. Bấm Đọc để Vivu tìm quán.
        </T>
      )}
      {clip && clipPlat && !link && (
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

      <Card>
        <T size={13} display style={{ marginBottom: 8 }}>
          Lưu được từ
        </T>
        <View style={styles.plats}>
          {PLAT_KEYS.map((p) => (
            <View key={p} style={styles.platItem}>
              <Plat p={p} big />
              <T size={10} color={colors.muted} style={{ textAlign: 'center' }}>
                {platName(p)}
              </T>
            </View>
          ))}
        </View>
      </Card>

      <Card style={{ gap: 8 }}>
        <T size={13} display>
          Chia sẻ thẳng từ app khác
        </T>
        {STEPS.map((s, i) => (
          <View key={s} style={styles.step}>
            <View style={styles.num}>
              <T size={11} w={700} color={colors.blueDeep}>
                {i + 1}
              </T>
            </View>
            <T size={12}>{s}</T>
          </View>
        ))}
        <T size={10.5} color={colors.muted}>
          Nút Chia sẻ sang Vivu có khi cài bản app (dev build). Bản web: sao chép link rồi dán ở trên.
        </T>
      </Card>

      <Card onPress={() => router.push('/them-quan')}>
        <View style={styles.manual}>
          <View style={styles.mi}>
            <Ionicons name="location-outline" size={20} color={colors.blueDeep} />
          </View>
          <View style={{ flex: 1 }}>
            <T size={13} w={700}>
              Thêm quán bằng tay
            </T>
            <T size={11} color={colors.muted}>
              Không có link? Nhập tên, ghim bản đồ
            </T>
          </View>
          <Ionicons name="chevron-forward" size={16} color={colors.muted} />
        </View>
      </Card>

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
  hint: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.blueSoft, borderRadius: 12, paddingVertical: 8, paddingHorizontal: 10 },
  plats: { flexDirection: 'row', justifyContent: 'space-between' },
  platItem: { flex: 1, alignItems: 'center', gap: 4 },
  step: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  num: { width: 22, height: 22, borderRadius: 11, backgroundColor: colors.blueSoft, alignItems: 'center', justifyContent: 'center' },
  manual: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  mi: { width: 38, height: 38, borderRadius: 12, backgroundColor: colors.blueSoft, alignItems: 'center', justifyContent: 'center' },
});
