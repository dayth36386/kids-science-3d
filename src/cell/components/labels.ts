import { UI, type Lang } from "@/cell/lib/i18n";
import { LABEL_IDS, type LabelId } from "@/cell/lib/keys";

/**
 * How each label looks: parts of the animal cell wear rose and parts of the plant cell wear leaf green, so in the
 * playground a reader can see at a glance which cell a name belongs to. The microscope's parts are plain, the pond
 * creatures and the shaped cells wear teal, and the levels from cell to plant wear amber. Meeba wears her own colours.
 */
const TONE: Record<LabelId, string> = {
  meeba: "meeba",
  eyepiece: "plain",
  objective: "plain",
  slide: "plain",
  amoeba: "life",
  paramecium: "life",
  aCell: "animal",
  aMembrane: "animal",
  aCyto: "animal",
  aNucleus: "animal",
  aMito: "animal",
  aVacuole: "animal",
  pCell: "plant",
  pWall: "plant",
  pMembrane: "plant",
  pCyto: "plant",
  pNucleus: "plant",
  pMito: "plant",
  pVacuole: "plant",
  pChloro: "plant",
  rbc: "life",
  nerve: "life",
  muscle: "life",
  lvCell: "level",
  lvTissue: "level",
  lvOrgan: "level",
  lvPlant: "level",
};

export const LABELS = LABEL_IDS.map((id) => ({ id, tone: TONE[id] }));

export const labelText = (lang: Lang, id: LabelId) => UI[lang].labels[id];

/** The label elements on the page, filled in by SceneLayer and read every frame by the stage. */
export const labelEls = new Map<LabelId, HTMLElement>();
