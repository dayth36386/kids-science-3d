import { UI, type Lang } from "@/planets/lib/i18n";
import { LABEL_IDS, type LabelId } from "@/planets/lib/keys";

/**
 * How each label looks: the Sun and its heat wear sunlight orange, the rocky planets wear the warm red of Mars, Earth
 * wears sea blue, the gas giants wear cloud cream, and the cold far reaches wear ice blue. Nova wears its own paint.
 */
const TONE: Record<LabelId, string> = {
  nova: "nova",
  sun: "sun",
  mercury: "rock",
  venus: "rock",
  earth: "earth",
  moon: "thing",
  mars: "rock",
  jupiter: "gas",
  saturn: "gas",
  uranus: "ice",
  neptune: "ice",
  pluto: "ice",
  comet: "ice",
  orbit: "thing",
  star: "sun",
  light: "sun",
  hotSide: "sun",
  coldSide: "ice",
  craters: "rock",
  clouds: "rock",
  ocean: "earth",
  air: "earth",
  day: "sun",
  night: "thing",
  thailand: "earth",
  axis: "thing",
  rust: "rock",
  volcano: "rock",
  iceCap: "ice",
  asteroids: "rock",
  redSpot: "gas",
  stripes: "gas",
  rings: "gas",
  sideways: "ice",
  wind: "ice",
  heart: "ice",
  tail: "ice",
  here: "nova",
};

export const LABELS = LABEL_IDS.map((id) => ({ id, tone: TONE[id] }));

export const labelText = (lang: Lang, id: LabelId) => UI[lang].labels[id];

/** The label elements on the page, filled in by SceneLayer and read every frame by the stage. */
export const labelEls = new Map<LabelId, HTMLElement>();
