import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { PlaceThumb } from '@/components/place-tiles';
import { Screen } from '@/components/screen';
import { AvatarStack, Btn, Card, Field, Head, Ionicons, Pill, T } from '@/components/ui';
import { usePicks } from '@/lib/discover';
import { demoScore } from '@/lib/needs';
import { PEOPLE } from '@/lib/sample';
import { update } from '@/lib/store';
import { colors } from '@/theme';

const DAYS = ['T7', 'CN 14', 'T2', 'Khác'];
const TIMES = ['9:00', '13:00', '15:00', '19:00'];
const INVITED = ['linh', 'huy', 'thao'];

/** Kèo với bạn bè (M12a của v10): tên, chọn 1 quán hoặc 2 đến 4 quán để bình chọn, ngày, giờ, mời bạn, mô tả. */
export default function CreateMeetup() {
  const params = useLocalSearchParams<{ slug?: string; name?: string }>();
  const picks = usePicks(6);
  const [title, setTitle] = useState(params.name ? `Đi ${params.name}` : 'Cafe làm việc chiều CN');
  const [chosen, setChosen] = useState<string[]>(params.slug ? [params.slug] : []);
  const [day, setDay] = useState(1);
  const [time, setTime] = useState(2);
  const [openToNew] = useState(false);
  const [desc, setDesc] = useState('');

  const options = [
    ...(params.slug && !picks.list.some((p) => p.slug === params.slug) ? [{ slug: params.slug, name: params.name ?? params.slug, place: null }] : []),
    ...picks.list.slice(0, 3).map((p) => ({ slug: p.slug, name: p.name, place: p })),
  ];
  useEffect(() => {
    if (!chosen.length && picks.list.length) setChosen(picks.list.slice(0, 3).map((p) => p.slug));
  }, [picks.list, chosen.length]);

  const toggle = (slug: string) => setChosen(chosen.includes(slug) ? chosen.filter((x) => x !== slug) : chosen.length < 4 ? [...chosen, slug] : chosen);

  const send = () => {
    const id = `m${Date.now()}`;
    update((s) => ({
      meetups: [
        {
          id,
          title: title.trim() || 'Kèo mới',
          day: DAYS[day]!,
          time: TIMES[time]!,
          places: options.filter((o) => chosen.includes(o.slug)).map((o) => ({ slug: o.slug, name: o.name })),
          invited: INVITED,
          openToNew,
        },
        ...s.meetups,
      ],
    }));
    router.replace({ pathname: '/hen/[id]', params: { id } });
  };

  return (
    <Screen contentStyle={{ gap: 10 }} footer={<Btn label="Gửi lời mời" ic="paper-plane-outline" onPress={send} />}>
      <Head title="Kèo với bạn bè" />
      <Field label="Tên kèo" value={title} onChangeText={setTitle} />
      <View style={styles.row}>
        <T size={12} display>
          Quán
        </T>
        <T size={11} color={colors.muted}>
          chọn 1, hoặc 2 đến 4 để cả nhóm bình chọn
        </T>
      </View>
      <Card style={{ paddingVertical: 4 }}>
        {options.map((o, i) => (
          <Pressable key={o.slug} style={[styles.opt, i > 0 && styles.line]} onPress={() => toggle(o.slug)}>
            {o.place ? <PlaceThumb place={o.place} size={40} r={12} /> : <View style={styles.ph} />}
            <View style={{ flex: 1, minWidth: 0 }}>
              <T size={13} w={700} numberOfLines={1}>
                {o.name}
              </T>
              <T size={11} color={colors.muted}>
                {i === 0 && params.slug ? 'quán bạn vừa chọn' : `Linh chấm ${demoScore(o.slug)}`}
              </T>
            </View>
            <Ionicons name={chosen.includes(o.slug) ? 'checkmark-circle' : 'ellipse-outline'} size={20} color={chosen.includes(o.slug) ? colors.blue : colors.line} />
          </Pressable>
        ))}
        <Pressable style={[styles.opt, styles.line]} onPress={() => router.push('/da-luu')}>
          <View style={styles.ph} />
          <View style={{ flex: 1 }}>
            <T size={13} w={700}>
              + Thêm quán
            </T>
            <T size={11} color={colors.muted}>
              từ list đã lưu hoặc tìm kiếm
            </T>
          </View>
        </Pressable>
      </Card>
      <T size={12} display>
        Khi nào
      </T>
      <View style={styles.grid}>
        {DAYS.map((d, i) => (
          <Pressable key={d} style={[styles.cell, i === day && styles.on]} onPress={() => setDay(i)}>
            <T size={12} w={600} color={i === day ? '#fff' : colors.ink}>
              {d}
            </T>
          </Pressable>
        ))}
      </View>
      <T size={12} display>
        Giờ
      </T>
      <View style={styles.grid}>
        {TIMES.map((t, i) => (
          <Pressable key={t} style={[styles.cell, i === time && styles.on]} onPress={() => setTime(i)}>
            <T size={12} w={600} color={i === time ? '#fff' : colors.ink}>
              {t}
            </T>
          </Pressable>
        ))}
      </View>
      <T size={12} display>
        Mời
      </T>
      <View style={styles.row}>
        <AvatarStack ids={INVITED.map((id) => PEOPLE[id]!.av)} size={30} />
        <T size={12} style={{ flex: 1, marginLeft: 8 }}>
          {INVITED.map((id) => PEOPLE[id]!.name).join(', ')}
        </T>
        <Pill tone="ghost" label="+ Thêm" />
      </View>
      <Field label="Mô tả, yêu cầu thêm" value={desc} onChangeText={setDesc} placeholder="Mang laptop nhé, ngồi tới 18h. Ai đến trước giữ bàn tầng 2." />
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  opt: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8 },
  line: { borderTopWidth: 1, borderTopColor: colors.line },
  ph: { width: 40, height: 40, borderRadius: 12, backgroundColor: colors.blueSoft },
  grid: { flexDirection: 'row', gap: 6 },
  cell: { flex: 1, alignItems: 'center', paddingVertical: 9, borderRadius: 12, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.line },
  on: { backgroundColor: colors.blue, borderColor: colors.blue },
});
