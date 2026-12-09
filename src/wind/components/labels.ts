import { UI, type Lang } from "@/wind/lib/i18n";
import { LABEL_IDS, type LabelId } from "@/wind/lib/keys";

/**
 * How each label looks: things on the beach wear a plain edge, warm air and warm places wear sunny orange, cool air
 * and cool places wear sea blue, the winds themselves wear breeze teal, and dew and fog wear misty grey. Kit wears kite
 * red.
 */
const TONE: Record<LabelId, string> = {
  kit: "kit",
  ball: "thing",
  pinwheel: "thing",
  windsock: "thing",
  hotSand: "warm",
  warmAir: "warm",
  balloon: "warm",
  rising: "warm",
  coolIn: "cool",
  wind: "wind",
  landWarm: "warm",
  seaCool: "cool",
  seaBreeze: "wind",
  kiteFly: "thing",
  flag: "thing",
  landCool: "cool",
  seaWarm: "warm",
  landBreeze: "wind",
  boatOut: "thing",
  sail: "wind",
  dew: "wet",
  fog: "wet",
  monsoonSW: "wind",
  rainCloud: "wet",
  monsoonNE: "wind",
};

export const LABELS = LABEL_IDS.map((id) => ({ id, tone: TONE[id] }));

export const labelText = (lang: Lang, id: LabelId) => UI[lang].labels[id];

/** The label elements on the page, filled in by SceneLayer and read every frame by the stage. */
export const labelEls = new Map<LabelId, HTMLElement>();
