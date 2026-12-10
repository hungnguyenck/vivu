import { useSyncExternalStore } from 'react';

import type { PlaceKind } from '@vivu/shared';

/** Bộ lọc dùng chung cho trang chủ, kết quả, bản đồ và tấm Bộ lọc (M03). */
export interface Filters {
  needs: string[];
  kind: PlaceKind | null;
  amenities: string[];
  noise: number;
  radiusM: number;
  openNow: boolean;
  friendsVisited: boolean;
  verifiedOwner: boolean;
  text: string;
}

export const DEFAULT_FILTERS: Filters = {
  needs: ['quiet'],
  kind: null,
  amenities: [],
  noise: 0,
  radiusM: 1000,
  openNow: false,
  friendsVisited: false,
  verifiedOwner: false,
  text: '',
};

let state: Filters = DEFAULT_FILTERS;
const listeners = new Set<() => void>();

export function setFilters(patch: Partial<Filters>) {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
}

export function getFilters(): Filters {
  return state;
}

export function useFilters(): Filters {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => state,
    () => state,
  );
}

/** Số điều kiện đang bật, để hiện "Lọc 4". */
export function filterCount(f: Filters): number {
  return (
    f.needs.length +
    f.amenities.length +
    (f.kind ? 1 : 0) +
    (f.openNow ? 1 : 0) +
    (f.friendsVisited ? 1 : 0) +
    (f.verifiedOwner ? 1 : 0)
  );
}
