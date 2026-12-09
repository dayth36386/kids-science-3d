import { UI, type Lang } from "@/food-chain/lib/i18n";
import { LABEL_IDS, type LabelId } from "@/food-chain/lib/keys";

/**
 * How each label looks: plants wear rice green, animals wear buffalo brown, the jobs things do in the field (producer,
 * plant eater, decomposer) wear a warm gold, sunlight its own gold, the decomposers' work mushroom plum, and the pond's
 * dwellers water blue. Zip wears turquoise.
 */
const TONE: Record<LabelId, string> = {
  zip: "zip",
  sun: "sun",
  grass: "plant",
  producer: "role",
  hopper: "animal",
  frog: "animal",
  snake: "animal",
  hawk: "animal",
  buffalo: "animal",
  plantEater: "role",
  fly: "animal",
  meatEater: "role",
  hen: "animal",
  worm: "animal",
  bothEater: "role",
  mushroom: "rot",
  decomposer: "role",
  nutrients: "rot",
  sapling: "plant",
  rice: "plant",
  mouse: "animal",
  fish: "water",
  gills: "water",
  duck: "water",
  feet: "water",
  moth: "animal",
};

export const LABELS = LABEL_IDS.map((id) => ({ id, tone: TONE[id] }));

export const labelText = (lang: Lang, id: LabelId) => UI[lang].labels[id];

/** The label elements on the page, filled in by SceneLayer and read every frame by the stage. */
export const labelEls = new Map<LabelId, HTMLElement>();
