import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';

import type { PlaceSummary } from '@vivu/shared';

import type { PlatKey } from '@/components/ui';

/**
 * Trạng thái trong máy cho bản demo: list đã lưu, kèo vừa tạo, đã xác minh selfie, đã qua giới thiệu.
 * Lưu bằng AsyncStorage (localStorage trên web). Chưa đồng bộ lên server.
 */
export interface SavedItem {
  place: PlaceSummary;
  list: string;
  from?: PlatKey;
  handle?: string;
  note?: string;
  pending?: boolean;
  at: number;
}

export interface NewMeetup {
  id: string;
  title: string;
  day: string;
  time: string;
  places: { name: string; slug: string }[];
  invited: string[];
  openToNew: boolean;
}

interface State {
  saved: SavedItem[];
  lists: string[];
  meetups: NewMeetup[];
  verified: boolean;
  onboarded: boolean | null;
  needs: string[];
  sent: Record<string, string[]>;
  rsvp: Record<string, number>;
}

const KEY = 'vivu.demo.v1';
let state: State = {
  saved: [],
  lists: ['Muốn đi', 'Ngồi làm việc', 'Hẹn hò', 'Hidden gem'],
  meetups: [],
  verified: false,
  onboarded: null,
  needs: [],
  sent: {},
  rsvp: {},
};
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((l) => l());
  const { onboarded, ...rest } = state;
  void AsyncStorage.setItem(KEY, JSON.stringify({ ...rest, onboarded: !!onboarded })).catch(() => {});
}

export function update(fn: (s: State) => Partial<State>) {
  state = { ...state, ...fn(state) };
  emit();
}

void AsyncStorage.getItem(KEY)
  .then((raw) => {
    const saved = raw ? (JSON.parse(raw) as Partial<State>) : {};
    state = { ...state, ...saved, onboarded: !!saved.onboarded };
    listeners.forEach((l) => l());
  })
  .catch(() => {
    state = { ...state, onboarded: true };
    listeners.forEach((l) => l());
  });

export function useStore<T>(pick: (s: State) => T): T {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => pick(state),
    () => pick(state),
  );
}

export function savePlace(item: Omit<SavedItem, 'at'>) {
  update((s) => ({ saved: [{ ...item, at: Date.now() }, ...s.saved.filter((x) => x.place.id !== item.place.id)] }));
}

export function toggleSaved(place: PlaceSummary) {
  update((s) =>
    s.saved.some((x) => x.place.id === place.id)
      ? { saved: s.saved.filter((x) => x.place.id !== place.id) }
      : { saved: [{ place, list: 'Muốn đi', at: Date.now() }, ...s.saved] },
  );
}

export function sendMessage(chatId: string, text: string) {
  update((s) => ({ sent: { ...s.sent, [chatId]: [...(s.sent[chatId] ?? []), text] } }));
}
