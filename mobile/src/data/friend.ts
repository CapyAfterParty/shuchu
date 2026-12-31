// What Shu remembers about you on this phone: how often you open Shuchu and
// on which days, the name you'd like him to use, and today's finished count.
// Only on the phone; it gives his lines a personal touch (lines.ts).

import { createStore, load, save, useStore } from './store';

export interface Friend {
  opens: number;
  /** yyyy-mm-dd of recent days you opened the app, newest last. */
  days: string[];
  lastOpen: number;
  name?: string;
  pokes: number;
  /** Finished today (resets each day). */
  done: { day: string; count: number };
  /** He's mentioned the name row in Settings. */
  hintedName?: boolean;
}

const KEY = 'shuchu.friend.v1';
const day = (t = Date.now()) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const blank: Friend = { opens: 0, days: [], lastOpen: 0, pokes: 0, done: { day: '', count: 0 } };

export const friend = createStore<Friend>(blank);
export const useFriend = <S,>(select: (f: Friend) => S) => useStore(friend, select);
const persist = () => void save(KEY, friend.get());

/** Count an open (a new one after half an hour away). */
export async function startFriend(): Promise<void> {
  const f = await load<Friend>(KEY, blank);
  const now = Date.now();
  const fresh = now - f.lastOpen > 30 * 60_000;
  friend.set({
    ...f,
    opens: f.opens + (fresh ? 1 : 0),
    days: [...f.days.filter((d) => d !== day()), day()].slice(-30),
    lastOpen: now,
    done: f.done.day === day() ? f.done : { day: day(), count: 0 },
  });
  persist();
}

export function setFriendName(name: string) {
  friend.set((f) => ({ ...f, name: name.trim().slice(0, 24) || undefined }));
  persist();
}

export function countPoke() { friend.set((f) => ({ ...f, pokes: f.pokes + 1 })); persist(); }
export function countDone(): number {
  friend.set((f) => ({ ...f, done: { day: day(), count: (f.done.day === day() ? f.done.count : 0) + 1 } }));
  persist();
  return friend.get().done.count;
}
export function hintedName() { friend.set((f) => ({ ...f, hintedName: true })); persist(); }

/** Days in a row, ending today. */
export function streak(): number {
  const days = friend.get().days;
  let n = 0;
  const d = new Date();
  while (days.includes(day(d.getTime()))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
