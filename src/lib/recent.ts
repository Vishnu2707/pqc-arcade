/** Last few places a visitor opened, kept in localStorage for the search palette. */
export interface RecentItem {
  kind: 'lesson' | 'lab' | 'tool' | 'post' | 'concept';
  id: string;
  title: string;
  to: string;
  /** zero-based step, lessons only */
  step?: number;
}

const KEY = 'pqc-recent';
const MAX = 5;

export function getRecent(): RecentItem[] {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(raw) ? raw.slice(0, MAX) : [];
  } catch {
    return [];
  }
}

export function pushRecent(item: RecentItem) {
  try {
    const rest = getRecent().filter((r) => !(r.kind === item.kind && r.id === item.id));
    localStorage.setItem(KEY, JSON.stringify([item, ...rest].slice(0, MAX)));
  } catch {
    /* storage can be blocked; recent items are a convenience */
  }
}
