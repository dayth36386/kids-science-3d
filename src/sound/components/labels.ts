import { UI, type Lang } from "@/sound/lib/i18n";
import { LABEL_IDS, type LabelId } from "@/sound/lib/keys";

/**
 * How each label looks: the things that make sounds wear a plain edge, the shaking that makes a sound wears drum red,
 * sound on its way wears violet, high notes and low notes wear warm gold and cool blue, and the parts of the ear wear
 * indigo. Chirp wears cricket brown.
 */
const TONE: Record<LabelId, string> = {
  chirp: "chirp",
  drum: "thing",
  rice: "shake",
  skin: "shake",
  ruler: "thing",
  shaking: "shake",
  fork: "thing",
  splash: "shake",
  air: "wave",
  wave: "wave",
  cup: "thing",
  string: "shake",
  longBar: "low",
  shortBar: "high",
  fullBottle: "low",
  emptyBottle: "high",
  soft: "low",
  hard: "high",
  near: "high",
  far: "low",
  pinna: "ear",
  eardrum: "ear",
  bones: "ear",
  cochlea: "ear",
  wall: "thing",
  echo: "wave",
  speaker: "thing",
  muffs: "ear",
};

export const LABELS = LABEL_IDS.map((id) => ({ id, tone: TONE[id] }));

export const labelText = (lang: Lang, id: LabelId) => UI[lang].labels[id];

/** The label elements on the page, filled in by SceneLayer and read every frame by the stage. */
export const labelEls = new Map<LabelId, HTMLElement>();
