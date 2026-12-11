import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import type { ComponentProps, ReactNode } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextProps,
  type TextStyle,
  type ViewStyle,
} from 'react-native';

import { avatarGradients, colors, fonts, gradients, radius, type GradientKey } from '@/theme';

/** Chữ theo mockup: size, độ đậm (Be Vietnam Pro) hoặc display (Bricolage Grotesque). */
export function T({
  size = 14,
  w = 400,
  display,
  color = colors.ink,
  style,
  ...rest
}: TextProps & {
  size?: number;
  w?: 400 | 500 | 600 | 700;
  display?: boolean;
  color?: string;
}) {
  return (
    <Text
      style={[
        { fontSize: size, lineHeight: Math.round(size * (display ? 1.15 : 1.4)), color },
        { fontFamily: display ? fonts.display : fonts[w] },
        style,
      ]}
      {...rest}
    />
  );
}

/** Khối bento trắng bo 20 (.b). */
export function Card({
  children,
  style,
  onPress,
  pad = 12,
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
  pad?: number;
}) {
  const s = [styles.card, { padding: pad }, style];
  return onPress ? (
    <Pressable onPress={onPress} style={({ pressed }) => [s, pressed && styles.pressed]}>
      {children}
    </Pressable>
  ) : (
    <View style={s}>{children}</View>
  );
}

/** Nền chuyển màu (ảnh giả, bìa list). */
export function Grad({
  g,
  colors: c,
  style,
  children,
}: {
  g?: GradientKey;
  colors?: readonly [string, string];
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}) {
  return (
    <LinearGradient colors={c ?? gradients[g ?? 'g7']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={style}>
      {children}
    </LinearGradient>
  );
}

/** Nút viên thuốc (.pill, .mb). */
export function Pill({
  label,
  onPress,
  tone = 'blue',
  size = 'md',
  style,
}: {
  label: string;
  onPress?: () => void;
  tone?: 'blue' | 'ghost' | 'gold' | 'grey' | 'white' | 'deep';
  size?: 'sm' | 'md' | 'lg';
  style?: StyleProp<ViewStyle>;
}) {
  const bg = { blue: colors.blue, ghost: colors.blueSoft, gold: colors.gold, grey: colors.bg, white: '#fff', deep: colors.blueDeep }[tone];
  const fg = { blue: '#fff', ghost: colors.blueDeep, gold: colors.goldInk, grey: colors.muted, white: colors.blueDeep, deep: '#fff' }[tone];
  const pad = { sm: [3, 8], md: [6, 12], lg: [13, 16] }[size];
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        {
          backgroundColor: bg,
          borderRadius: size === 'lg' ? 16 : radius.pill,
          paddingVertical: pad[0],
          paddingHorizontal: pad[1],
          alignItems: 'center',
          borderWidth: tone === 'grey' ? 1 : 0,
          borderColor: colors.line,
        },
        pressed && styles.pressed,
        style,
      ]}>
      <T size={size === 'lg' ? 15 : size === 'sm' ? 10.5 : 12} w={600} color={fg}>
        {label}
      </T>
    </Pressable>
  );
}

/** Chip lọc (.chip). ic là tên icon Ionicons; tone ok là chip xanh lá "đã xác nhận". */
export function Chip({
  label,
  on,
  onPress,
  tone = 'blue',
  icon,
  ic,
  style,
}: {
  label: string;
  on?: boolean;
  onPress?: () => void;
  tone?: 'blue' | 'deep' | 'ink' | 'ok';
  icon?: ReactNode;
  ic?: IconName;
  style?: StyleProp<ViewStyle>;
}) {
  const onBg = tone === 'ink' ? colors.ink : tone === 'deep' ? colors.blueDeep : colors.blue;
  const ok = tone === 'ok';
  const fg = ok ? '#0E7A39' : on ? '#fff' : colors.ink;
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.chip,
        ok && { backgroundColor: colors.openSoft, borderColor: '#C3EBD1' },
        on && !ok && { backgroundColor: onBg, borderColor: onBg },
        style,
      ]}>
      {icon}
      {ic && <Ionicons name={ic} size={14} color={on || ok ? fg : colors.blueDeep} />}
      <T size={11.5} w={on ? 600 : 500} color={fg}>
        {label}
      </T>
    </Pressable>
  );
}

/** Ảnh đại diện mẫu: tròn, chuyển màu, viền trắng. */
export function Avatar({
  i = 0,
  size = 22,
  border = '#fff',
  style,
}: {
  i?: number;
  size?: number;
  border?: string;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <Grad
      colors={avatarGradients[Math.abs(i) % avatarGradients.length]}
      style={[{ width: size, height: size, borderRadius: size / 2, borderWidth: 2, borderColor: border }, style]}
    />
  );
}

export function AvatarStack({ ids, size = 26 }: { ids: number[]; size?: number }) {
  return (
    <View style={{ flexDirection: 'row' }}>
      {ids.map((id, k) => (
        <Avatar key={k} i={id} size={size} style={k ? { marginLeft: -7 } : undefined} />
      ))}
    </View>
  );
}

/** Nhãn Mở / Đóng (.st). */
export function OpenBadge({ open, label }: { open: boolean | null; label?: string }) {
  if (open === null) return null;
  return (
    <View style={[styles.badge, { backgroundColor: open ? colors.openSoft : colors.closedSoft }]}>
      <T size={10} w={600} color={open ? colors.open : colors.closed}>
        {label ?? (open ? 'Mở' : 'Đóng')}
      </T>
    </View>
  );
}

/** Nhãn nhỏ nền màu (.rep, .slot, .why span). */
export function Tag({
  label,
  tone = 'blue',
  style,
}: {
  label: string;
  tone?: 'blue' | 'green' | 'gold' | 'white' | 'red';
  style?: StyleProp<ViewStyle>;
}) {
  const [bg, fg] = {
    blue: [colors.blueSoft, colors.blueDeep],
    green: [colors.openSoft, colors.open],
    gold: [colors.goldSoft, colors.goldText],
    white: ['rgba(255,255,255,0.95)', colors.ink],
    red: [colors.closed, '#fff'],
  }[tone];
  return (
    <View style={[styles.badge, { backgroundColor: bg }, style]}>
      <T size={10} w={700} color={fg}>
        {label}
      </T>
    </View>
  );
}

/** Đầu mục: tiêu đề display + link "Xem tất cả". */
export function SectionHead({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return (
    <View style={styles.head}>
      <T size={15.5} display>
        {title}
      </T>
      {action && (
        <Pressable onPress={onAction} hitSlop={8}>
          <T size={12} w={600} color={colors.blueDeep}>
            {action}
          </T>
        </Pressable>
      )}
    </View>
  );
}

/** Tiêu đề màn lớn kèm nút bên phải (Bạn bè · Tạo nhóm). */
export function ScreenTitle({ title, right }: { title: string; right?: ReactNode }) {
  return (
    <View style={styles.head}>
      <T size={24} display>
        {title}
      </T>
      {right}
    </View>
  );
}

/** Thanh chọn 2 đến 3 phần (.seg). */
export function Segmented({
  items,
  value,
  onChange,
  dark,
}: {
  items: string[];
  value: number;
  onChange: (i: number) => void;
  /** .seg2: nút đang chọn màu mực đậm (Bạn bè / Người mới). */
  dark?: boolean;
}) {
  return (
    <View style={styles.seg}>
      {items.map((it, i) => (
        <Pressable
          key={it}
          onPress={() => onChange(i)}
          style={[styles.segItem, dark && { paddingVertical: 9 }, i === value && (dark ? { backgroundColor: colors.ink } : styles.segOn)]}>
          <T size={12.5} w={600} color={i === value ? '#fff' : colors.muted}>
            {it}
          </T>
        </Pressable>
      ))}
    </View>
  );
}

/** Công tắc (.sw). */
export function Switch({ on, onChange }: { on: boolean; onChange: (v: boolean) => void }) {
  return (
    <Pressable onPress={() => onChange(!on)} style={[styles.sw, !on && { backgroundColor: colors.line }]}>
      <View style={[styles.knob, on ? { right: 3 } : { left: 3 }]} />
    </Pressable>
  );
}

/** Hàng có viền trên (.fr, .kv). */
export function Row({ children, first, style }: { children: ReactNode; first?: boolean; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.row, !first && styles.rowLine, style]}>{children}</View>;
}

export function Muted({ children, size = 11, style }: { children: ReactNode; size?: number; style?: StyleProp<TextStyle> }) {
  return (
    <T size={size} color={colors.muted} style={style} numberOfLines={1}>
      {children}
    </T>
  );
}

export type IconName = ComponentProps<typeof Ionicons>['name'];
export { Ionicons };

/** Điểm tròn 0 đến 10 (.score). Dưới 8 viền vàng. */
export function Score({ value, big }: { value: number; big?: boolean }) {
  const mid = value < 8;
  const size = big ? 54 : 30;
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        borderWidth: big ? 3.5 : 2.5,
        borderColor: mid ? colors.gold : colors.open,
        backgroundColor: '#fff',
        alignItems: 'center',
        justifyContent: 'center',
      }}>
      <T size={big ? 19 : 11} w={700} display={big} color={mid ? '#A86E00' : colors.open}>
        {value.toFixed(1)}
      </T>
    </View>
  );
}

/** Nút lớn (.btn): xanh, nhạt, san hô, mực. */
export function Btn({
  label,
  onPress,
  tone = 'blue',
  ic,
  style,
  disabled,
}: {
  label: string;
  onPress?: () => void;
  tone?: 'blue' | 'ghost' | 'coral' | 'dark';
  ic?: IconName;
  style?: StyleProp<ViewStyle>;
  disabled?: boolean;
}) {
  const bg = { blue: colors.blue, ghost: colors.blueSoft, coral: colors.coral, dark: colors.ink }[tone];
  const fg = tone === 'ghost' ? colors.blueDeep : '#fff';
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [styles.btn, { backgroundColor: bg }, (pressed || disabled) && styles.pressed, style]}>
      {ic && <Ionicons name={ic} size={17} color={fg} />}
      <T size={14} w={600} color={fg}>
        {label}
      </T>
    </Pressable>
  );
}

/** Đầu màn (.head): nút tròn quay lại hoặc đóng, tiêu đề lớn, chữ hành động bên phải. */
export function Head({
  title,
  back = 'back',
  right,
  onBack,
}: {
  title?: string;
  back?: 'back' | 'close' | null;
  right?: ReactNode;
  onBack?: () => void;
}) {
  const go = onBack ?? (() => (router.canGoBack() ? router.back() : router.replace('/')));
  return (
    <View style={styles.headBar}>
      {back && (
        <Pressable onPress={go} hitSlop={8} style={styles.bk} accessibilityLabel={back === 'close' ? 'Đóng' : 'Quay lại'}>
          <Ionicons name={back === 'close' ? 'close' : 'chevron-back'} size={18} color={colors.ink} />
        </Pressable>
      )}
      <T size={22} display numberOfLines={1} style={{ flex: 1 }}>
        {title ?? ''}
      </T>
      {right}
    </View>
  );
}

/** Chữ hành động xanh đậm ở góc phải đầu màn. */
export function Act({ label, onPress, color = colors.blueDeep }: { label: string; onPress?: () => void; color?: string }) {
  return (
    <Pressable onPress={onPress} hitSlop={8}>
      <T size={12} w={600} color={color}>
        {label}
      </T>
    </Pressable>
  );
}

/** Ảnh nhỏ của quán: ảnh thật hoặc minh hoạ (src), không có thì nền chuyển màu. */
export function Thumb({
  src,
  g = 'g1',
  size = 54,
  h,
  r = 14,
  style,
}: {
  src?: { uri: string } | number | null;
  g?: GradientKey;
  size?: number;
  h?: number;
  r?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const box = { width: size, height: h ?? size, borderRadius: r, overflow: 'hidden' as const };
  return src ? (
    <View style={[box, style]}>
      <Image source={src} style={{ width: '100%', height: '100%' }} contentFit="cover" transition={150} />
    </View>
  ) : (
    <Grad g={g} style={[box, style]} />
  );
}

/** Dấu tích xanh "đã xác minh". */
export function Tick({ size = 14 }: { size?: number }) {
  return <Ionicons name="checkmark-circle" size={size} color={colors.blue} />;
}

const PLATS = {
  tt: { bg: '#111', fg: '#fff', ic: 'logo-tiktok', name: 'TikTok' },
  th: { bg: '#000', fg: '#fff', ic: 'at', name: 'Threads' },
  ig: { bg: '#D62976', fg: '#fff', ic: 'logo-instagram', name: 'Instagram' },
  fb: { bg: '#1877F2', fg: '#fff', ic: 'logo-facebook', name: 'Facebook' },
  gg: { bg: '#fff', fg: '#EA4335', ic: 'logo-google', name: 'Google Maps' },
} as const;
export type PlatKey = keyof typeof PLATS;
export const PLAT_KEYS = Object.keys(PLATS) as PlatKey[];
export const platName = (p: PlatKey) => PLATS[p].name;

/** Logo nền tảng (.plat): TikTok, Threads, Instagram, Facebook, Google Maps. */
export function Plat({ p, big }: { p: PlatKey; big?: boolean }) {
  const it = PLATS[p];
  const size = big ? 40 : 18;
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: big ? 12 : 6,
        backgroundColor: it.bg,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: p === 'gg' ? 1 : 0,
        borderColor: colors.line,
      }}>
      <Ionicons name={it.ic as IconName} size={big ? 20 : 11} color={it.fg} />
    </View>
  );
}

/** Ô nhập có nhãn nhỏ phía trên (.field). */
export function Field({
  label,
  value,
  onChangeText,
  placeholder,
}: {
  label: string;
  value: string;
  onChangeText: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <View style={styles.field}>
      <T size={10.5} w={600} color={colors.muted}>
        {label}
      </T>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#9AA9BC"
        style={styles.fieldInput}
      />
    </View>
  );
}

/** Hàng danh sách (.li): ảnh, tên đậm, dòng phụ, phần bên phải. */
export function ListRow({
  thumb,
  title,
  sub,
  right,
  first,
  onPress,
  titleRight,
}: {
  thumb?: ReactNode;
  title: string;
  sub?: ReactNode;
  right?: ReactNode;
  first?: boolean;
  onPress?: () => void;
  titleRight?: ReactNode;
}) {
  return (
    <Pressable onPress={onPress} disabled={!onPress} style={[styles.li, !first && styles.rowLine]}>
      {thumb}
      <View style={{ flex: 1, minWidth: 0 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
          <T size={13} w={700} numberOfLines={1} style={{ flexShrink: 1 }}>
            {title}
          </T>
          {titleRight}
        </View>
        {typeof sub === 'string' ? <Muted>{sub}</Muted> : sub}
      </View>
      {right}
    </Pressable>
  );
}

/** Nhãn nhỏ xanh nhạt trên thẻ quán (.place .lb i). */
export function MiniTags({ items }: { items: string[] }) {
  return (
    <View style={{ flexDirection: 'row', gap: 3, flexWrap: 'wrap' }}>
      {items.map((x) => (
        <View key={x} style={styles.mini}>
          <T size={9.5} w={600} color={colors.blueDeep}>
            {x}
          </T>
        </View>
      ))}
    </View>
  );
}

export const styles = StyleSheet.create({
  card: { backgroundColor: colors.card, borderRadius: radius.lg, overflow: 'hidden' },
  pressed: { opacity: 0.85 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 6,
    paddingHorizontal: 11,
    borderRadius: radius.pill,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.line,
  },
  badge: { borderRadius: radius.pill, paddingHorizontal: 7, paddingVertical: 1.5, alignSelf: 'flex-start' },
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  seg: { flexDirection: 'row', backgroundColor: colors.card, borderRadius: 14, padding: 3, borderWidth: 1, borderColor: colors.line },
  segItem: { flex: 1, alignItems: 'center', paddingVertical: 7, borderRadius: 11 },
  segOn: { backgroundColor: colors.blue },
  sw: { width: 40, height: 24, borderRadius: 99, backgroundColor: colors.blue, justifyContent: 'center' },
  knob: { position: 'absolute', width: 18, height: 18, borderRadius: 9, backgroundColor: '#fff' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 9, paddingVertical: 8 },
  rowLine: { borderTopWidth: 1, borderTopColor: colors.line },
  btn: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 6, borderRadius: 16, paddingVertical: 13, paddingHorizontal: 12 },
  headBar: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 36 },
  bk: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  field: { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.line, borderRadius: 14, paddingVertical: 8, paddingHorizontal: 12 },
  fieldInput: { fontFamily: fonts[400], fontSize: 13, color: colors.ink, paddingVertical: 2, outlineStyle: 'none' } as unknown as TextStyle,
  li: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8 },
  mini: { backgroundColor: colors.blueSoft, borderRadius: 6, paddingHorizontal: 5 },
});
