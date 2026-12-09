import { UI, type Lang } from "@/night-sky/lib/i18n";
import { LABEL_IDS, type LabelId } from "@/night-sky/lib/keys";

/**
 * How each label looks: Huk wears owl brown, the Moon and its shapes wear moonlight silver, the lamp and the warm
 * things wear lamplight amber, Earth wears sea blue, the stars wear starlight blue, and the compass points stay quiet.
 */
const TONE: Record<LabelId, string> = {
  huk: "huk",
  moon: "moon",
  lamp: "warm",
  globe: "earth",
  ball: "moon",
  sunlight: "warm",
  lit: "moon",
  newMoon: "moon",
  firstQ: "moon",
  fullMoon: "moon",
  lastQ: "moon",
  waxing: "moon",
  waning: "moon",
  west: "thing",
  east: "thing",
  north: "thing",
  south: "thing",
  afterglow: "warm",
  firstStar: "star",
  sirius: "star",
  turtle: "star",
  belt: "star",
  chicks: "star",
  dipper: "star",
  polaris: "star",
  scorpion: "star",
  milky: "star",
  meteor: "star",
  krathong: "warm",
  here: "moon",
};

export const LABELS = LABEL_IDS.map((id) => ({ id, tone: TONE[id] }));

export const labelText = (lang: Lang, id: LabelId) => UI[lang].labels[id];

/** The label elements on the page, filled in by SceneLayer and read every frame by the stage. */
export const labelEls = new Map<LabelId, HTMLElement>();
