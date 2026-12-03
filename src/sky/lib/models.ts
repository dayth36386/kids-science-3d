import { existsSync } from "node:fs";
import { join } from "node:path";

/**
 * Models made with Hyper3D Rodin (hyper3d.ai). Save a GLB into public/sky/models under one of these names and rebuild:
 * the site picks it up on its own, and leaves the slot empty when the file isn't there.
 */
export const MODEL_SLOTS = {
  /** a friendly guide who floats beside Earth on the opening, quiz and closing views */
  mascot: "mascot.glb",
} as const;

export type ModelSlot = keyof typeof MODEL_SLOTS;

/** Public URL of each model that is present on disk, or null. Read at build time. */
export function availableModels() {
  const out = {} as Record<ModelSlot, string | null>;
  for (const [slot, file] of Object.entries(MODEL_SLOTS) as [
    ModelSlot,
    string,
  ][]) {
    out[slot] = existsSync(join(process.cwd(), "public", "sky", "models", file))
      ? `/sky/models/${file}`
      : null;
  }
  return out;
}
