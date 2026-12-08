import { StyleSheet, Text, type TextProps } from 'react-native';

import { colors, font } from '@/theme';

type Variant = keyof typeof font;

export function AppText({
  variant = 'body',
  muted,
  style,
  ...rest
}: TextProps & { variant?: Variant; muted?: boolean }) {
  return (
    <Text
      style={[styles.base, font[variant], muted && styles.muted, style]}
      {...rest}
    />
  );
}

const styles = StyleSheet.create({
  base: { color: colors.text },
  muted: { color: colors.textMuted },
});
