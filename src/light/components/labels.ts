import { UI, type Lang } from "@/light/lib/i18n";
import { LABEL_IDS, type LabelId } from "@/light/lib/keys";

/**
 * How each label looks: light wears the torch's yellow, shadows wear the shadow's lilac, and the three kinds of
 * material wear the colours of their section's cards. Things (the torch, the mirror, the teddy) are plain, and
 * Flick glows.
 */
const TONE: Record<LabelId, string> = {
  flick: "flick",
  torch: "plain",
  light: "light",
  holes: "light",
  clear: "clear",
  frosted: "frosted",
  solid: "solid",
  shadow: "shadow",
  big: "shadow",
  small: "shadow",
  short: "shadow",
  long: "shadow",
  mirror: "plain",
  teddy: "plain",
  bounce: "light",
};

export const LABELS = LABEL_IDS.map((id) => ({ id, tone: TONE[id] }));

export const labelText = (lang: Lang, id: LabelId) => UI[lang].labels[id];

/** The label elements on the page, filled in by SceneLayer and read every frame by the stage. */
export const labelEls = new Map<LabelId, HTMLElement>();
