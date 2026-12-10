import { UI, type Lang } from "@/magnet/lib/i18n";
import { LABEL_IDS, type LabelId } from "@/magnet/lib/keys";

/**
 * How each label looks: north poles wear red and south poles blue, as they are painted on school magnets; things a
 * magnet picks up wear iron grey and things it doesn't wear a soft green; the invisible field wears violet and the
 * compass's north wears red. Mag wears his own colours.
 */
const TONE: Record<LabelId, string> = {
  mag: "mag",
  rodMag: "pole",
  ring: "iron",
  stick: "iron",
  nostick: "not",
  nail: "iron",
  clip: "iron",
  cap: "iron",
  can: "not",
  eraser: "not",
  ruler: "not",
  marble: "not",
  n: "north",
  s: "south",
  attract: "pole",
  repel: "pole",
  filings: "iron",
  field: "field",
  glass: "plain",
  hanging: "pole",
  compass: "plain",
  northDir: "north",
  earth: "field",
  seal: "pole",
  note: "plain",
  crane: "pole",
  steel: "iron",
  alu: "not",
};

export const LABELS = LABEL_IDS.map((id) => ({ id, tone: TONE[id] }));

export const labelText = (lang: Lang, id: LabelId) => UI[lang].labels[id];

/** The label elements on the page, filled in by SceneLayer and read every frame by the stage. */
export const labelEls = new Map<LabelId, HTMLElement>();
