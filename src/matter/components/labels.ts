import { UI, type Lang } from "@/matter/lib/i18n";
import { LABEL_IDS, type LabelId } from "@/matter/lib/keys";

/** How each label looks: materials are plain, what heat does is warm, what water does is cool, and Pinch is Pinch. */
const TONE: Record<LabelId, string> = {
  pinch: "pinch",
  wood: "plain",
  metal: "plain",
  rubber: "plain",
  glass: "plain",
  plastic: "plain",
  solid: "warm",
  liquid: "warm",
  wax: "warm",
  egg: "warm",
  solution: "cool",
  sugar: "cool",
  sand: "cool",
  oil: "cool",
  sieve: "plain",
  filter: "plain",
  sediment: "cool",
  magnet: "plain",
  salt: "cool",
};

export const LABELS = LABEL_IDS.map((id) => ({ id, tone: TONE[id] }));

export const labelText = (lang: Lang, id: LabelId) => UI[lang].labels[id];

/** The label elements on the page, filled in by SceneLayer and read every frame by the stage. */
export const labelEls = new Map<LabelId, HTMLElement>();
