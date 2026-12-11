import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { PEOPLE, type Playlist } from '@/lib/sample';
import { colors } from '@/theme';

import { Avatar, Grad, T } from './ui';

/** Bìa playlist quán (.list): ảnh màu, nhãn góc, tên; dưới là người tạo và số quán. */
export function PlaylistCard({ p, width = 120 }: { p: Playlist; width?: number }) {
  const by = p.by ? PEOPLE[p.by] : undefined;
  return (
    <Pressable style={{ width }} onPress={() => router.push({ pathname: '/nguoi/[id]', params: { id: p.by ?? 'trang' } })}>
      <Grad g={p.g} style={styles.cover}>
        {!!p.badge && (
          <View style={styles.badge}>
            <T size={9} w={700}>
              {p.badge}
            </T>
          </View>
        )}
        <T size={14} display color="#fff">
          {p.title}
        </T>
      </Grad>
      {by && (
        <View style={styles.by}>
          <Avatar i={by.av} size={18} style={{ borderWidth: 1.5 }} />
          <T size={11} w={600}>
            {by.name}
          </T>
        </View>
      )}
      <T size={10.5} color={colors.muted}>
        {p.meta}
      </T>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  cover: { height: 112, borderRadius: 16, padding: 8, justifyContent: 'flex-end', overflow: 'hidden' },
  badge: { position: 'absolute', top: 7, left: 7, backgroundColor: 'rgba(255,255,255,0.95)', borderRadius: 99, paddingHorizontal: 7, paddingVertical: 2 },
  by: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 5 },
});
