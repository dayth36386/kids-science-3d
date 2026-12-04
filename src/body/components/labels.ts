import { UI, type Lang } from "@/body/lib/i18n";
import { LABEL_IDS, type LabelId } from "@/body/lib/keys";

/** How each label looks: organs are plain, the digestive tube is pink, what travels in the blood is gold. */
const TONE: Record<LabelId, string> = {
  brain: "plain",
  heart: "plain",
  lungs: "plain",
  teeth: "plain",
  tongue: "plain",
  esophagus: "gut",
  stomach: "gut",
  liver: "plain",
  pancreas: "plain",
  smallIn: "gut",
  largeIn: "gut",
  nutrients: "gold",
  khao: "khao",
};

export const LABELS = LABEL_IDS.map((id) => ({ id, tone: TONE[id] }));

export const labelText = (lang: Lang, id: LabelId) => UI[lang].labels[id];

/** The label elements on the page, filled in by SceneLayer and read every frame by the stage. */
export const labelEls = new Map<LabelId, HTMLElement>();
