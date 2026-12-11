import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, layout } from '@/theme';

/**
 * Khung một màn: nền xanh rất nhạt, lề 12 như mockup, cột giữa tối đa 520 trên máy tính.
 * scroll=false khi màn tự lo cuộn (danh sách, bản đồ).
 */
export function Screen({
  children,
  scroll = true,
  footer,
  style,
  contentStyle,
  bg = colors.bg,
  edges = ['top'],
}: {
  children: ReactNode;
  scroll?: boolean;
  footer?: ReactNode;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  bg?: string;
  edges?: ('top' | 'bottom')[];
}) {
  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: bg }, style]} edges={edges}>
      <View style={styles.column}>
        {scroll ? (
          <ScrollView
            contentContainerStyle={[styles.content, contentStyle]}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled">
            {children}
          </ScrollView>
        ) : (
          <View style={[styles.fill, contentStyle]}>{children}</View>
        )}
        {footer && <View style={styles.footer}>{footer}</View>}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  column: { flex: 1, width: '100%', maxWidth: layout.maxContentWidth, alignSelf: 'center' },
  content: { paddingHorizontal: 12, paddingTop: 6, paddingBottom: 28, gap: 12 },
  fill: { flex: 1 },
  footer: { paddingHorizontal: 12, paddingTop: 8, paddingBottom: 14 },
});
