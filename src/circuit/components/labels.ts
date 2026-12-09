import { UI, type Lang } from "@/circuit/lib/i18n";
import { LABEL_IDS, type LabelId } from "@/circuit/lib/keys";

/**
 * How each label looks: the parts of a circuit wear a plain edge, electricity flowing and things that let it through
 * wear bulb amber, gaps and things that stop it wear slate, and the dangers by the wall wear warning red. Glim wears
 * firefly green.
 */
const TONE: Record<LabelId, string> = {
  glim: "glim",
  battery: "thing",
  plus: "thing",
  minus: "thing",
  wire: "thing",
  bulb: "thing",
  gap: "off",
  flow: "on",
  filament: "on",
  glass: "thing",
  switch: "thing",
  conductor: "on",
  insulator: "off",
  copper: "on",
  plastic: "off",
  oneCell: "thing",
  twoCells: "on",
  series: "off",
  parallel: "on",
  out: "thing",
  socket: "danger",
  plug: "danger",
  frayed: "danger",
  water: "danger",
};

export const LABELS = LABEL_IDS.map((id) => ({ id, tone: TONE[id] }));

export const labelText = (lang: Lang, id: LabelId) => UI[lang].labels[id];

/** The label elements on the page, filled in by SceneLayer and read every frame by the stage. */
export const labelEls = new Map<LabelId, HTMLElement>();
