import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, StyleSheet } from 'react-native';

import type { PlaceKind } from '@vivu/shared';

import { colors, radius, spacing } from '@/theme';

import { AppText } from './app-text';

const CATEGORIES: (PlaceKind | 'all')[] = [
  'all',
  'cafe',
  'eatery',
  'bar',
  'restaurant',
  'dessert',
  'spot',
  'attraction',
];

/** Tầng 1: hàng hạng mục nhỏ lướt ngang. */
export function CategoryRow({
  value,
  onChange,
}: {
  value: PlaceKind | null;
  onChange: (kind: PlaceKind | null) => void;
}) {
  const { t } = useTranslation();
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
      {CATEGORIES.map((key) => {
        const selected = key === 'all' ? value === null : value === key;
        return (
          <Pressable
            key={key}
            onPress={() => onChange(key === 'all' ? null : key)}
            style={[styles.chip, selected && styles.chipSelected]}
            accessibilityRole="button"
            accessibilityState={{ selected }}>
            <AppText variant="small" style={selected ? styles.textSelected : undefined}>
              {t(`categories.${key}`)}
            </AppText>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: { gap: spacing.sm, paddingVertical: spacing.xs },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipSelected: { backgroundColor: colors.primary, borderColor: colors.primary },
  textSelected: { color: '#FFFFFF' },
});
