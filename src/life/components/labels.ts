import { ANIMALS, STAGES, type Animal } from "@/life/lib/content";
import { UI, type Lang } from "@/life/lib/i18n";
import { PLACE_IDS, type PlaceId } from "@/life/lib/keys";

/** One label for each stage of each animal: c0..c3 the chicken, b0..b3 the butterfly, f0..f3 the frog. */
export const LETTER: Record<Animal, "c" | "b" | "f"> = {
  chicken: "c",
  butterfly: "b",
  frog: "f",
};
type Letter = (typeof LETTER)[Animal];
type StageId = `${Letter}${0 | 1 | 2 | 3}`;
export type LabelId = PlaceId | StageId;

const STAGE_IDS = ANIMALS.flatMap((a) =>
  [0, 1, 2, 3].map((i) => `${LETTER[a]}${i}` as StageId),
);
export const LABEL_IDS: LabelId[] = [...PLACE_IDS, ...STAGE_IDS];

const ANIMAL_OF: Record<Letter, Animal> = {
  c: "chicken",
  b: "butterfly",
  f: "frog",
};
const isStage = (id: LabelId): id is StageId => id.length === 2;

/** Places are plain; each animal's stages get that animal's colour. */
export const LABELS = LABEL_IDS.map((id) => ({
  id,
  tone: isStage(id) ? ANIMAL_OF[id[0] as Letter] : "place",
}));

export const labelText = (lang: Lang, id: LabelId) =>
  isStage(id)
    ? STAGES[ANIMAL_OF[id[0] as Letter]][Number(id[1])][lang]
    : UI[lang].labels[id];

/** The label elements on the page, filled in by SceneLayer and read every frame by the stage. */
export const labelEls = new Map<LabelId, HTMLElement>();
