import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import { Stack, useLocalSearchParams } from 'expo-router';
import type { ComponentProps } from 'react';
import { useTranslation } from 'react-i18next';
import { Linking, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { coverSource } from '@/lib/cover';
import { usePlace } from '@/lib/places';
import { colors, radius, spacing } from '@/theme';

type IconName = ComponentProps<typeof Ionicons>['name'];

/** Mở chỉ đường bằng link Google Maps hoặc Apple Maps, không cần Google Places API. */
function openDirections(lat: number, lng: number) {
  const url =
    Platform.OS === 'ios'
      ? `https://maps.apple.com/?daddr=${lat},${lng}`
      : `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
  void Linking.openURL(url);
}

/**
 * Trang quán /quan/<slug>: ảnh lớn, tên và trạng thái, 3 label, 4 nút
 * (chỉ đường, nhắn quán, rủ bạn, check-in), tích xanh nếu chủ quán đã xác minh.
 * Spot không có chủ nên không có nút nhắn quán.
 */
export default function PlaceScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { t, i18n } = useTranslation();
  const { data: place, loading, error } = usePlace(slug);
  const isEn = i18n.language === 'en';

  if (loading) {
    return (
      <View style={styles.center}>
        <AppText muted>{t('common.loading')}</AppText>
      </View>
    );
  }
  if (error || !place) {
    return (
      <View style={styles.center}>
        <AppText>{error ?? t('common.notFound')}</AppText>
      </View>
    );
  }

  const actions: { key: string; icon: IconName; label: string; onPress: () => void; hidden?: boolean }[] = [
    { key: 'dir', icon: 'navigate', label: t('place.directions'), onPress: () => openDirections(place.lat, place.lng) },
    { key: 'msg', icon: 'chatbubble-ellipses', label: t('place.message'), onPress: () => {}, hidden: place.kind === 'spot' || !place.is_verified },
    { key: 'invite', icon: 'paper-plane', label: t('place.invite'), onPress: () => {} },
    { key: 'checkin', icon: 'checkmark-done', label: t('place.checkIn'), onPress: () => {} },
  ];

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Stack.Screen options={{ title: place.name }} />
      <Image source={coverSource(place)} style={styles.photo} contentFit="cover" transition={150} />

      <View style={styles.titleRow}>
        <AppText variant="title" style={styles.title}>
          {place.name}
        </AppText>
        {place.is_verified && <Ionicons name="checkmark-circle" size={22} color={colors.verified} />}
      </View>
      <View style={styles.metaRow}>
        {place.is_open_now !== null && (
          <AppText variant="small" style={{ color: place.is_open_now ? colors.open : colors.closed }}>
            {place.is_open_now ? t('place.open') : t('place.closed')}
          </AppText>
        )}
        <AppText variant="small" muted>
          {place.is_verified ? t('place.verified') : t('place.unverified')}
        </AppText>
      </View>
      {place.address && <AppText muted>{place.address}</AppText>}

      <View style={styles.labels}>
        {place.labels.slice(0, 3).map((l) => (
          <View key={l.key} style={styles.label}>
            <AppText variant="small" style={{ color: colors.primaryStrong }}>
              {isEn ? l.name_en : l.name_vi}
            </AppText>
          </View>
        ))}
      </View>

      <View style={styles.actions}>
        {actions
          .filter((a) => !a.hidden)
          .map((a) => (
            <Pressable key={a.key} onPress={a.onPress} style={styles.action} accessibilityRole="button">
              <Ionicons name={a.icon} size={22} color={colors.primary} />
              <AppText variant="tiny">{a.label}</AppText>
            </Pressable>
          ))}
      </View>

      {place.best_time_note && <AppText muted>{place.best_time_note}</AppText>}
      {place.description && <AppText>{place.description}</AppText>}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, gap: spacing.md, maxWidth: 720, width: '100%', alignSelf: 'center' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl },
  photo: {
    height: 240,
    width: '100%',
    borderRadius: radius.lg,
    backgroundColor: colors.primarySoft,
  },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  title: { flexShrink: 1 },
  metaRow: { flexDirection: 'row', gap: spacing.md },
  labels: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  label: {
    backgroundColor: colors.primarySoft,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: spacing.md,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: colors.border,
  },
  action: { alignItems: 'center', gap: spacing.xs, minWidth: 64 },
});
