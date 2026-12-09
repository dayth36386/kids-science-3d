import { UI, type Lang } from "@/hazards/lib/i18n";
import { LABEL_IDS, type LabelId } from "@/hazards/lib/keys";

/**
 * How each label looks: the things in the emergency bag wear a plain edge, floods wear river blue, landslides wear
 * mud brown, earthquakes wear warning red, tsunamis wear sea teal, storms wear storm indigo, and every safe place
 * wears safety green. Tao wears shell green too.
 */
const TONE: Record<LabelId, string> = {
  tao: "tao",
  flood: "water",
  landslide: "mud",
  quake: "quake",
  tsunami: "sea",
  storm: "storm",
  water: "thing",
  torch: "thing",
  whistle: "thing",
  radio: "thing",
  medkit: "thing",
  riverRise: "water",
  stilts: "safe",
  upstairs: "safe",
  floodwater: "water",
  soil: "mud",
  rock: "thing",
  bare: "mud",
  forest: "safe",
  slide: "mud",
  safeSide: "safe",
  fault: "quake",
  focus: "quake",
  seismic: "quake",
  desk: "safe",
  meet: "safe",
  plate: "sea",
  seaFocus: "sea",
  wave: "sea",
  pullback: "sea",
  tower: "thing",
  highGround: "safe",
  cloud: "storm",
  bolt: "storm",
  tallTree: "storm",
  indoors: "safe",
  wires: "storm",
  safe: "safe",
};

export const LABELS = LABEL_IDS.map((id) => ({ id, tone: TONE[id] }));

export const labelText = (lang: Lang, id: LabelId) => UI[lang].labels[id];

/** The label elements on the page, filled in by SceneLayer and read every frame by the stage. */
export const labelEls = new Map<LabelId, HTMLElement>();
