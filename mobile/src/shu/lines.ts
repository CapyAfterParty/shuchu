// What Shu says. Short, warm, a little dry; never needy, never a notification.
// Shu only speaks when you do something to him or for him.

import { friend, streak } from '../data/friend';

export type Moment =
  | 'poke' // a long press on Shu
  | 'pokeAgain' // poked several times in a row
  | 'empty' // tried to catch nothing
  | 'caught' // a thought was caught (said now and then, not every time)
  | 'milestone' // the nth thought today
  | 'long' // a very long thought
  | 'nap' // woken from a nap (empty inbox)
  | 'hello' // tapped somewhere calm (settings)
  | 'late'; // anything, after 11 pm

const LINES: Record<Moment, string[]> = {
  poke: ['Hi.', 'That tickles.', 'Yes?', 'Still here.', 'Boop.', 'I’m listening.', 'Mm?'],
  pokeAgain: ['Okay, okay.', 'I’m awake, promise.', 'You’re very pokey today.', 'Careful, I’m glass.'],
  empty: ['Tell me something first.', 'Nothing yet?', 'Take your time.', 'I’ll wait.'],
  caught: ['Got it.', 'Safe with me.', 'Out of your head.', 'Held.', 'One less thing.', 'I’ll keep that.'],
  milestone: [],
  long: ['That’s a big one.', 'Keep going, I’ve got room.'],
  nap: ['Zzz… oh. Hi.', 'Nothing to do. Bliss.', 'All clear. I was resting.', 'Five more minutes.'],
  hello: ['That’s me.', 'Hi!', 'Everything’s tidy here.', 'Make yourself at home.'],
  late: ['Shh. Late one.', 'Let it go for tonight.', 'Put it down, then sleep.'],
};

const last = new Map<Moment, string>();

/** A line for the moment, never the same one twice in a row. */
export function line(moment: Moment, count?: number): string {
  if (moment === 'milestone') {
    if (count === 3) return 'Three today.';
    if (count === 5) return 'Five today. Busy mind.';
    if (count === 10) return 'Ten! You’re emptying out.';
    return `${count} today.`;
  }
  const hour = new Date().getHours();
  const pool = (hour >= 23 || hour < 5) && (moment === 'poke' || moment === 'caught') ? LINES.late : LINES[moment];
  const choices = pool.filter((l) => l !== last.get(moment));
  const pick = choices[Math.floor(Math.random() * choices.length)] ?? pool[0];
  last.set(moment, pick);
  return pick;
}

/** Thought counts worth remarking on. */
export const MILESTONES = new Set([3, 5, 10, 20]);

// ---------- a friend, not a mascot ----------
// Lines that know you a little (data/friend.ts): your name, your streak, what
// you catch, a run of finished things.


const pickOne = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];
const name = () => friend.get().name;
const withName = (pre = ', ') => (name() ? `${pre}${name()}` : '');

/** The greeting on the hello screen: "Good morning, Sam." */
export function greet(hour: number): string {
  const base = hour >= 5 && hour < 12 ? 'Good morning' : hour >= 12 && hour < 17 ? 'Good afternoon' : hour >= 17 && hour < 22 ? 'Good evening' : 'Still up';
  return `${base}${withName()}${base === 'Still up' ? '?' : '.'}`;
}

/** A quiet line under the greeting, or null. */
export function helloWhisper(waiting: number): string | null {
  const s = streak(), opens = friend.get().opens;
  if (s >= 3) return `${s} days in a row${waiting ? ` · ${waiting} waiting` : ''}`;
  if (opens === 10) return 'Tenth time here. Hi, old friend.';
  return waiting ? `${waiting} waiting` : null;
}

// he notices what you're catching (now and then)
const NOTICE: [RegExp, string[]][] = [
  [/\bdentist\b/i, ['Brave. I don’t even have teeth.', 'Dentist. You’ve got this.']],
  [/\b(mum|mom|mother)\b/i, ['Say hi from me.', 'Aww. Tell her Shu says hi.']],
  [/\b(dad|father)\b/i, ['Tell him Shu says hi.']],
  [/\b(gym|run|workout|yoga|swim)\b/i, ['Proud of you already.', 'Look at you, being healthy.']],
  [/\bbirthday\b/i, ['Ooh. Is there cake?', 'A birthday! Don’t forget a card.']],
  [/\be-?mails?\b/i, ['Inbox zero is a myth. But let’s try.']],
  [/\btax(es)?\b/i, ['Oof. I’ll hold your hand.']],
  [/\b(milk|eggs|bread|groceries|shop|buy)\b/i, ['An errand! I’ll keep it for when you’re out.']],
  [/\b(sleep|bed|nap)\b/i, ['Sleep is a task too. A good one.']],
  [/\b(doctor|appointment)\b/i, ['Good. Look after yourself.']],
  [/\bclean/i, ['Future you says thank you.']],
  [/\b(bill|pay|rent)\b/i, ['Done is better than late.']],
  [/\bshu\b/i, ['That’s me!', 'You wrote my name!']],
];
export function notice(words: string): string | null {
  for (const [re, lines] of NOTICE) if (re.test(words)) return Math.random() < 0.7 ? pickOne(lines) : null;
  return null;
}

/** Poking him: more personality the better he knows you. */
export function pokeLine(times: number): string {
  const opens = friend.get().opens;
  if (times >= 6) return pickOne(['Okay! I surrender!', 'You’re very pokey today.', 'I bruise easily. I’m glass.']);
  if (times >= 3) return line('pokeAgain');
  if (opens >= 5) return pickOne([`Hi${withName()}!`, 'Best part of my day.', 'I like it here with you.', 'Boop to you too.']);
  return line('poke');
}

/** A run of finished things today. */
export function doneLine(count: number): string | null {
  if (count === 3) return 'Three today! You’re on fire.';
  if (count === 5) return `Five done${withName()}! Take a breath.`;
  if (count === 10) return 'Ten! I’m running out of ways to say wow.';
  return Math.random() < 0.35 ? pickOne(['Nice.', 'One less thing.', 'Gone. Lighter?', 'Look at you.']) : null;
}
