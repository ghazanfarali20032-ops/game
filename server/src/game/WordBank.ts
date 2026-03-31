import words from '../words/words.json';

type Difficulty = 'easy' | 'medium' | 'hard';

const wordPool: Record<Difficulty, string[]> = words as Record<Difficulty, string[]>;

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const usedWordsPerRoom = new Map<string, Set<string>>();

export function getWordOptions(roomCode: string, count = 4): string[] {
  if (!usedWordsPerRoom.has(roomCode)) {
    usedWordsPerRoom.set(roomCode, new Set());
  }
  const used = usedWordsPerRoom.get(roomCode)!;

  const difficulties: Difficulty[] = ['easy', 'medium', 'hard'];
  const selected: string[] = [];

  const distribution = distributeCount(count);

  for (let d = 0; d < difficulties.length; d++) {
    const diff = difficulties[d];
    const needed = distribution[d];
    const available = wordPool[diff].filter((w) => !used.has(w.toLowerCase()));

    if (available.length === 0) {
      used.clear();
      const fresh = wordPool[diff];
      const picked = shuffle(fresh).slice(0, needed);
      selected.push(...picked);
    } else {
      const picked = shuffle(available).slice(0, needed);
      selected.push(...picked);
    }
  }

  selected.forEach((w) => used.add(w.toLowerCase()));
  return shuffle(selected);
}

function distributeCount(count: number): [number, number, number] {
  if (count === 4) return [1, 2, 1];
  if (count === 3) return [1, 1, 1];
  return [1, Math.max(1, count - 2), 1];
}

export function generateHint(word: string, revealPercent: number): string {
  const chars = word.split('');
  const letterIndices = chars
    .map((ch, i) => (ch !== ' ' ? i : -1))
    .filter((i) => i !== -1);

  const numToReveal = Math.floor(letterIndices.length * revealPercent);
  const toReveal = new Set(shuffle(letterIndices).slice(0, numToReveal));

  return chars.map((ch, i) => {
    if (ch === ' ') return '  ';
    return toReveal.has(i) ? ch : '_';
  }).join(' ');
}

export function getInitialHint(word: string): string {
  const w = word.toLowerCase().trim();
  const chars = w.split('');

  const nonSpaceIndices = chars
    .map((ch, i) => (ch === ' ' ? -1 : i))
    .filter((i) => i !== -1);

  const reveal = new Set<number>();

  // Two-word phrase rule (exactly one space, both words non-empty)
  const firstSpace = chars.indexOf(' ');
  const lastSpace = chars.lastIndexOf(' ');
  const isTwoWords = firstSpace !== -1 && firstSpace === lastSpace && firstSpace > 0 && firstSpace < chars.length - 1;

  if (isTwoWords) {
    reveal.add(0); // first letter of first word
    reveal.add(firstSpace + 1); // first letter of second word

    // last letter of second word (last non-space char)
    for (let i = chars.length - 1; i >= 0; i--) {
      if (chars[i] !== ' ') {
        reveal.add(i);
        break;
      }
    }
  } else {
    // Single word (or any non "two words" case): show first+last,
    // and if length > 5 letters (ignoring spaces), also show middle.
    if (nonSpaceIndices.length > 0) {
      reveal.add(nonSpaceIndices[0]);
      reveal.add(nonSpaceIndices[nonSpaceIndices.length - 1]);

      if (nonSpaceIndices.length > 5) {
        reveal.add(nonSpaceIndices[Math.floor(nonSpaceIndices.length / 2)]);
      }
    }
  }

  return chars
    .map((ch, i) => {
      if (ch === ' ') return '  ';
      return reveal.has(i) ? ch : '_';
    })
    .join(' ');
}

export function clearRoomWords(roomCode: string): void {
  usedWordsPerRoom.delete(roomCode);
}
