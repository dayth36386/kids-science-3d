import { UI, type Lang } from "@/force/lib/i18n";
import { LABEL_IDS, type LabelId } from "@/force/lib/keys";

/**
 * How each label looks: a label for a force wears that force's colour, the same as its arrow on the stage, so the
 * reader can match the word to the arrow. Things (the clay, the floors) are plain, and Rolly is Rolly.
 */
const TONE: Record<LabelId, string> = {
  rolly: "rolly",
  push: "push",
  pull: "push",
  wall: "wall",
  clay: "plain",
  gravity: "gravity",
  scale: "plain",
  friction: "friction",
  ice: "plain",
  wood: "plain",
  grass: "plain",
  sand: "plain",
  wheels: "plain",
  magnet: "magnet",
  clips: "plain",
  north: "north",
  south: "south",
  zero: "net",
  net: "net",
};

export const LABELS = LABEL_IDS.map((id) => ({ id, tone: TONE[id] }));

export const labelText = (lang: Lang, id: LabelId) => UI[lang].labels[id];

/** The label elements on the page, filled in by SceneLayer and read every frame by the stage. */
export const labelEls = new Map<LabelId, HTMLElement>();
