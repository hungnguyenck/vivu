import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import type { PlaceKind, PlaceSummary } from '@vivu/shared';

import { MapView } from '@/components/map-view';
import { Screen } from '@/components/screen';
import { Btn, Chip, Field, Grad, Head, Ionicons, Plat, platName, T } from '@/components/ui';
import { detectPlatform, nameFromLink } from '@/lib/links';
import { setBrowseHanoi, useCurrentLocation } from '@/lib/location';
import { savePlace, useStore } from '@/lib/store';
import { colors } from '@/theme';

const KINDS: { kind: PlaceKind; label: string }[] = [
  { kind: 'cafe', label: 'Cafe' },
  { kind: 'eatery', label: 'Quán ăn' },
  { kind: 'restaurant', label: 'Nhà hàng' },
  { kind: 'bar', label: 'Bar' },
  { kind: 'spot', label: 'Spot' },
];

/** Thêm quán mới (M09 của v10): mở tay hoặc từ màn Lưu quán khi link chưa khớp quán nào: tên, địa chỉ, ghim bản đồ, loại hình, ảnh, list. Quán mới chờ đội Vivu duyệt. */
export default function AddPlaceScreen() {
  const { link } = useLocalSearchParams<{ link?: string }>();
  const plat = link ? detectPlatform(link) : null;
  const { coords, isBrowsingHanoi } = useCurrentLocation();
  const lists = useStore((s) => s.lists);
  const [name, setName] = useState((link && nameFromLink(link)) || '');
  const [address, setAddress] = useState('');
  const [kind, setKind] = useState<PlaceKind>('cafe');
  const [list, setList] = useState(lists[0]!);

  const save = () => {
    if (!name.trim()) return;
    const id = `local-${Date.now()}`;
    const place: PlaceSummary = {
      id,
      slug: id,
      name: name.trim(),
      kind,
      address: address.trim() || null,
      lat: coords.lat,
      lng: coords.lng,
      distance_m: 0,
      is_verified: false,
      is_open_now: null,
      cover_photo_path: null,
      label_keys: [],
    };
    savePlace({ place, list, pending: true, from: plat ?? undefined });
    router.replace('/da-luu');
  };

  return (
    <Screen contentStyle={{ gap: 10 }} footer={<Btn label="Lưu quán" onPress={save} disabled={!name.trim()} />}>
      <Head title="Thêm quán mới" />
      {plat && (
        <View style={styles.from}>
          <Plat p={plat} />
          <T size={11.5} color={colors.blueDeep} style={{ flex: 1 }}>
            Quán chưa có trên Vivu. Đã điền sẵn những gì đọc được từ link {platName(plat)}, bạn kiểm tra lại nhé.
          </T>
        </View>
      )}
      <Field label="Tên quán" value={name} onChangeText={setName} placeholder="Cà phê Gác Mái" />
      <Field label="Địa chỉ" value={address} onChangeText={setAddress} placeholder="Ngõ 45 Hàng Bè, Hoàn Kiếm" />
      <View style={styles.map}>
        <MapView center={coords} zoom={16} places={[]} style={StyleSheet.absoluteFill} />
        <View style={styles.over}>
          <T size={12} style={{ flex: 1 }}>
            Kéo bản đồ để ghim đúng cửa quán
          </T>
          <Pressable style={styles.me} onPress={() => setBrowseHanoi(!isBrowsingHanoi)}>
            <T size={11.5} w={600} color={colors.blueDeep}>
              {isBrowsingHanoi ? 'Vị trí tôi' : 'Hồ Gươm'}
            </T>
          </Pressable>
        </View>
      </View>
      <T size={12} display>
        Loại hình
      </T>
      <View style={styles.chips}>
        {KINDS.map((k) => (
          <Chip key={k.kind} label={k.label} on={kind === k.kind} onPress={() => setKind(k.kind)} />
        ))}
      </View>
      <T size={12} display>
        Ảnh (không bắt buộc)
      </T>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Grad g="g2" style={styles.photo} />
        <View style={[styles.photo, styles.add]}>
          <Ionicons name="camera-outline" size={20} color={colors.muted} />
        </View>
      </View>
      <T size={12} display>
        Lưu vào list
      </T>
      <View style={styles.chips}>
        {lists.slice(0, 2).map((l) => (
          <Pressable key={l} style={[styles.list, l === list && styles.listOn]} onPress={() => setList(l)}>
            <T size={12} w={600} color={l === list ? colors.blueDeep : colors.ink}>
              {l}
            </T>
          </Pressable>
        ))}
      </View>
      <View style={styles.banner}>
        <Ionicons name="shield-checkmark-outline" size={16} color="#6B4A00" />
        <T size={11.5} color="#6B4A00" style={{ flex: 1 }}>
          Quán mới hiện ngay trong list của bạn, hiện công khai sau khi đội Vivu kiểm tra.
        </T>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  from: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colors.blueSoft, borderRadius: 12, padding: 9 },
  map: { height: 160, borderRadius: 20, overflow: 'hidden', backgroundColor: '#EEF4FB' },
  over: {
    position: 'absolute',
    left: 10,
    right: 10,
    bottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.96)',
    borderRadius: 14,
    paddingVertical: 7,
    paddingHorizontal: 10,
  },
  me: { backgroundColor: colors.blueSoft, borderRadius: 99, paddingHorizontal: 10, paddingVertical: 4 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  photo: { width: 62, height: 62, borderRadius: 14 },
  add: { borderWidth: 1.5, borderStyle: 'dashed', borderColor: colors.line, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.card },
  list: {
    flex: 1,
    backgroundColor: colors.card,
    borderWidth: 1.5,
    borderColor: colors.line,
    borderRadius: 14,
    paddingVertical: 9,
    paddingHorizontal: 10,
  },
  listOn: { borderColor: colors.blue, backgroundColor: colors.blueSoft },
  banner: { flexDirection: 'row', gap: 8, alignItems: 'center', backgroundColor: colors.goldSoft, borderRadius: 14, paddingVertical: 8, paddingHorizontal: 10 },
});
