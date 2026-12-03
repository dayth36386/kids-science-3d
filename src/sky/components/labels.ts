import type { Lang } from "@/sky/lib/i18n";
import { UI } from "@/sky/lib/i18n";

/** Names that float next to things on the 3D stage. Plain DOM over the canvas, moved by the render loop. */
export const LABELS = [
  { id: "sun", tone: "sun" },
  { id: "earth", tone: "plain" },
  { id: "moon", tone: "plain" },
  { id: "thai", tone: "thai" },
  { id: "umbra", tone: "shadow" },
  { id: "penumbra", tone: "shadow" },
] as const;

export type LabelId = (typeof LABELS)[number]["id"];

export const labelText = (lang: Lang, id: LabelId) =>
  id === "thai" ? UI[lang].labels.thailand : UI[lang].labels[id];

/** The label elements on the page, filled in by SceneLayer and read every frame by the stage. */
export const labelEls = new Map<LabelId, HTMLElement>();
