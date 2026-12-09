import { UI, type Lang } from "@/plant/lib/i18n";
import { LABEL_IDS, type LabelId } from "@/plant/lib/keys";

/**
 * How each label looks: the plant's own parts wear leaf green, water wears blue, food and sunlight wear the sun's
 * gold, the gases wear the pale colours of air, and pollen wears its own orange. Bumble wears her stripes.
 */
const TONE: Record<LabelId, string> = {
  bumble: "bumble",
  roots: "part",
  stem: "part",
  leaves: "part",
  flower: "part",
  water: "water",
  food: "food",
  wind: "air",
  dye: "water",
  light: "sun",
  sunlight: "sun",
  air: "air",
  oxygen: "oxygen",
  sunny: "part",
  dark: "plain",
  pollen: "pollen",
  fruit: "part",
  seeds: "part",
  root: "part",
  shoot: "part",
};

export const LABELS = LABEL_IDS.map((id) => ({ id, tone: TONE[id] }));

export const labelText = (lang: Lang, id: LabelId) => UI[lang].labels[id];

/** The label elements on the page, filled in by SceneLayer and read every frame by the stage. */
export const labelEls = new Map<LabelId, HTMLElement>();
