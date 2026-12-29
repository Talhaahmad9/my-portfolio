// The drawings a project can use instead of its uploaded picture. The redesign picks one by this key.
export const LOOP_KEYS = [
  "market-mayhem",
  "simulation-engine",
  "vestra",
  "llm-project-generator",
  "nextforge",
  "stow",
] as const;

export type LoopKey = (typeof LOOP_KEYS)[number];
