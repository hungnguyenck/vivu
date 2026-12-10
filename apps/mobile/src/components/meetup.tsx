import { Pressable, StyleSheet, View } from 'react-native';

import { colors } from '@/theme';

import { T } from './ui';

/** Ô ngày của kèo (.date). */
export function DateBox({ day, date, tone = 'coral' }: { day: string; date: string; tone?: 'coral' | 'blue' }) {
  const c = tone === 'coral' ? colors.coralInk : colors.blueDeep;
  return (
    <View style={[styles.date, { backgroundColor: tone === 'coral' ? colors.coralSoft : colors.blueSoft }]}>
      <T size={9.5} w={600} color={c}>
        {day}
      </T>
      <T size={19} display color={c}>
        {date}
      </T>
    </View>
  );
}

export function Rsvp({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  return (
    <View style={{ flexDirection: 'row', gap: 6 }}>
      {['Đi', 'Có thể', 'Không'].map((l, i) => (
        <Pressable key={l} onPress={() => onChange(i)} style={[styles.rsvp, value === i && styles.rsvpOn]}>
          <T size={12} w={600} color={value === i ? '#fff' : colors.ink}>
            {l}
          </T>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  date: { width: 46, alignItems: 'center', borderRadius: 12, paddingVertical: 5 },
  rsvp: { flex: 1, alignItems: 'center', borderRadius: 12, paddingVertical: 8, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.line },
  rsvpOn: { backgroundColor: colors.open, borderColor: colors.open },
});
