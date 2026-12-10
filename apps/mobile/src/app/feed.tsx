import { StyleSheet, View } from 'react-native';

import { Screen } from '@/components/screen';
import { Head, Ionicons, Pill, T } from '@/components/ui';
import { colors } from '@/theme';

/** Feed cộng đồng (M26): giữ chỗ, làm sau MVP. */
export default function FeedScreen() {
  return (
    <Screen scroll={false} contentStyle={{ padding: 14, gap: 10 }}>
      <Head title="Feed cộng đồng" />
      <View style={styles.box}>
        <Ionicons name="images-outline" size={26} color={colors.muted} />
        <T size={18} display color={colors.muted}>
          Feed cộng đồng
        </T>
        <T size={13} color={colors.muted} style={{ textAlign: 'center' }}>
          Cuộn xem ảnh, video ngắn về quán. Người dùng đăng bài, gắn quán. Camera chụp nhanh của v8.
        </T>
        <Pill tone="ghost" label="Sau MVP" />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  box: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: colors.line,
    borderRadius: 28,
    padding: 24,
  },
});
