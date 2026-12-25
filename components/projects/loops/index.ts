import type { LoopKey } from "@/lib/cms/loop-keys";
import type { Scene } from "./shared";

/** The loops built so far, each fetched when it is first wanted. */
export const LOOPS: Partial<Record<LoopKey, () => Promise<{ default: Scene }>>> = {
  "market-mayhem": () => import("./market-mayhem"),
  "simulation-engine": () => import("./simulation-engine"),
  vestra: () => import("./vestra"),
};
