import type { LoopKey } from "@/lib/cms/loop-keys";
import type { Scene } from "./shared";

/** One loop for each key, each fetched when it is first wanted. */
export const LOOPS: Record<LoopKey, () => Promise<{ default: Scene }>> = {
  "market-mayhem": () => import("./market-mayhem"),
  "simulation-engine": () => import("./simulation-engine"),
  vestra: () => import("./vestra"),
  "llm-project-generator": () => import("./llm-project-generator"),
  nextforge: () => import("./nextforge"),
  stow: () => import("./stow"),
};
