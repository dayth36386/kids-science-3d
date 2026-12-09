import { UI, type Lang } from "@/rocks/lib/i18n";
import { LABEL_IDS, type LabelId } from "@/rocks/lib/keys";

/**
 * How each label looks: plain things wear a plain edge, melted rock and rocks from fire wear lava orange, sand,
 * layers and rocks made in layers wear sandstone, squeezed and changed rock wears slate purple, water wears river
 * blue, and fossils wear old-bone brown. Pip wears pebble grey.
 */
const TONE: Record<LabelId, string> = {
  pip: "pip",
  crystals: "thing",
  granite: "fire",
  igneous: "fire",
  sedimentary: "sand",
  metamorphic: "change",
  magma: "fire",
  lava: "fire",
  basalt: "fire",
  pluton: "fire",
  mountain: "fire",
  crack: "thing",
  root: "thing",
  river: "water",
  pebbles: "thing",
  delta: "water",
  newLayer: "sand",
  oldLayer: "sand",
  sandstone: "sand",
  shale: "sand",
  cliff: "sand",
  shell: "fossil",
  bones: "fossil",
  skeleton: "fossil",
  squeeze: "change",
  folds: "change",
  marble: "change",
  cycle: "thing",
  rockGranite: "fire",
  rockBasalt: "fire",
  rockSandstone: "sand",
  rockLimestone: "sand",
  rockGneiss: "change",
  rockQuartzite: "change",
  rockMarble: "change",
};

export const LABELS = LABEL_IDS.map((id) => ({ id, tone: TONE[id] }));

export const labelText = (lang: Lang, id: LabelId) => UI[lang].labels[id];

/** The label elements on the page, filled in by SceneLayer and read every frame by the stage. */
export const labelEls = new Map<LabelId, HTMLElement>();
