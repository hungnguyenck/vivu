import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, gradients } from '@/theme';

import { Grad, T } from './ui';

type IconName = ComponentProps<typeof Ionicons>['name'];

const ITEMS: Record<string, { label: string; icon: IconName; iconOn: IconName }> = {
  index: { label: 'Khám phá', icon: 'compass-outline', iconOn: 'compass' },
  'ban-do': { label: 'Bản đồ', icon: 'map-outline', iconOn: 'map' },
  luu: { label: 'Lưu', icon: 'add', iconOn: 'add' },
  keo: { label: 'Kèo', icon: 'people-outline', iconOn: 'people' },
  toi: { label: 'Tôi', icon: 'person-outline', iconOn: 'person' },
};

interface TabBarProps {
  state: { index: number; routes: { key: string; name: string }[] };
  navigation: { navigate: (name: string) => void; emit: (e: { type: 'tabPress'; target: string; canPreventDefault: true }) => { defaultPrevented: boolean } };
}

/** Thanh dưới theo mockup v10: Khám phá, Bản đồ, ＋ Lưu (tròn xanh nhô lên), Kèo, Tôi (ảnh đại diện). */
export function TabBar({ state, navigation }: TabBarProps) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, 10) }]}>
      {state.routes.map((route, i) => {
        const item = ITEMS[route.name];
        if (!item) return null;
        const on = state.index === i;
        const press = () => {
          const e = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
          if (!on && !e.defaultPrevented) navigation.navigate(route.name);
        };
        if (route.name === 'luu') {
          return (
            <Pressable key={route.key} onPress={press} style={styles.item} accessibilityLabel="Lưu quán">
              <View style={styles.shoot}>
                <Ionicons name="add" size={26} color="#fff" />
              </View>
            </Pressable>
          );
        }
        return (
          <Pressable key={route.key} onPress={press} style={styles.item} accessibilityRole="tab" accessibilityState={{ selected: on }}>
            {route.name === 'toi' ? (
              <Grad colors={gradients.g7} style={[styles.me, on && styles.meOn]} />
            ) : (
              <Ionicons name={on ? item.iconOn : item.icon} size={21} color={on ? colors.blueDeep : colors.muted} />
            )}
            <T size={10} w={on ? 600 : 500} color={on ? colors.blueDeep : colors.muted}>
              {item.label}
            </T>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-end',
    paddingTop: 8,
    paddingHorizontal: 8,
    backgroundColor: colors.card,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  item: { width: 64, alignItems: 'center', gap: 2 },
  me: { width: 22, height: 22, borderRadius: 11 },
  meOn: { borderWidth: 2, borderColor: colors.blueDeep },
  shoot: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: colors.blue,
    borderWidth: 4,
    borderColor: colors.blueSoft,
    marginTop: -20,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
