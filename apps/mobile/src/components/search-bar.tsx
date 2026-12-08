import Ionicons from '@expo/vector-icons/Ionicons';
import { Link } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { colors, radius, spacing } from '@/theme';

import { AppText } from './app-text';

/** Đầu trang: ô tìm kiếm có nút Lọc, nút hồ sơ ngay bên cạnh. */
export function SearchBar({
  value,
  onChangeText,
  onPressFilter,
}: {
  value: string;
  onChangeText: (text: string) => void;
  onPressFilter: () => void;
}) {
  const { t } = useTranslation();
  return (
    <View style={styles.row}>
      <View style={styles.box}>
        <Ionicons name="search" size={18} color={colors.textMuted} />
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={t('home.searchPlaceholder')}
          placeholderTextColor={colors.textMuted}
          style={styles.input}
          returnKeyType="search"
        />
        <Pressable onPress={onPressFilter} style={styles.filter} accessibilityRole="button">
          <Ionicons name="options-outline" size={16} color={colors.primary} />
          <AppText variant="small" style={{ color: colors.primary }}>
            {t('home.filter')}
          </AppText>
        </Pressable>
      </View>
      <Link href="/ho-so" asChild>
        <Pressable style={styles.avatar} accessibilityRole="button" accessibilityLabel="Hồ sơ">
          <Ionicons name="person" size={20} color={colors.primary} />
        </Pressable>
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  box: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    height: 44,
  },
  input: { flex: 1, minWidth: 0, fontSize: 15, color: colors.text },
  filter: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
