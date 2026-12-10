import { UI, type Lang } from "@/breath/lib/i18n";
import { LABEL_IDS, type LabelId } from "@/breath/lib/keys";

/**
 * How each label looks: the airways and air wear sky blue, the organs and muscles wear rose, oxygen-rich blood and
 * where it goes wear red and blood low on oxygen wears blue, the gases wear their own colours, and the dust wears
 * a warning grey. Rosy and Ploy wear their own colours.
 */
const TONE: Record<LabelId, string> = {
  rosy: "rosy",
  ploy: "ploy",
  nose: "air",
  windpipe: "air",
  bronchi: "air",
  lungs: "organ",
  airIn: "air",
  airOut: "air",
  diaphragm: "organ",
  ribs: "plain",
  sacs: "air",
  capillary: "red",
  oxygen: "oxygen",
  co2: "co2",
  heart: "organ",
  upper: "organ",
  lower: "organ",
  thick: "organ",
  valve: "plain",
  fromBody: "blue",
  toLungs: "blue",
  fromLungs: "red",
  toBody: "red",
  artery: "red",
  vein: "blue",
  pulse: "red",
  rates: "plain",
  dust: "dust",
  mask: "plain",
  rope: "ploy",
};

export const LABELS = LABEL_IDS.map((id) => ({ id, tone: TONE[id] }));

export const labelText = (lang: Lang, id: LabelId) => UI[lang].labels[id];

/** The label elements on the page, filled in by SceneLayer and read every frame by the stage. */
export const labelEls = new Map<LabelId, HTMLElement>();
