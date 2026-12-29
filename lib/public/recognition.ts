// The Recognition section's rules. No database import, so unit tests and the browser can use it.

const WORDS = ["Zero", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"];
const FIRST = /^\s*(1st|first)(\s+place)?\s*$/i;
const MAX_DOTS = 1000;

/** A word up to ten, then digits. */
export const numberWord = (n: number): string => WORDS[n] ?? String(n);

export interface Score {
  score?: string;
  scoreValue?: number;
  scoreMax?: number;
}

export function scoreCase({ score, scoreValue, scoreMax }: Score) {
  if (scoreValue !== undefined && scoreMax !== undefined) {
    return { kind: "dots" as const, value: scoreValue, max: scoreMax };
  }
  return score ? { kind: "text" as const, text: score } : { kind: "none" as const };
}

/** `counted`: the heading says they are all first places, so no paragraph repeats it. */
export function recognitionHeading(placements: (string | undefined)[]) {
  const count = placements.length;
  if (!count || !placements.every((placement) => FIRST.test(placement ?? ""))) {
    return { text: "Recognition", counted: false };
  }
  return { text: `${numberWord(count)} first place${count === 1 ? "" : "s"}`, counted: true };
}

/** One dot for every point. Over 1,000 points, 1,000 dots lit in proportion. */
export function dotGrid(value: number, max: number) {
  const total = Math.min(max, MAX_DOTS);
  const lit = max > MAX_DOTS ? Math.round((value / max) * MAX_DOTS) : value;
  const centred = total > 100;
  // Over 100 dots the grid is 8 to 5. Up to 100 it is always 10 by 10 cells, so few dots stay small.
  const cols = centred ? Math.ceil(Math.sqrt(total * 1.6)) : 10;
  const rows = centred ? Math.ceil(total / cols) : 10;
  return { total, lit, cols, rows, centred };
}
