import { LESSONS as BODY } from "@/body/lib/content";
import { LESSONS as BREATH } from "@/breath/lib/content";
import { LESSONS as FOOD_CHAIN } from "@/food-chain/lib/content";
import { LESSONS as FORCE } from "@/force/lib/content";
import { LESSONS as LIFE } from "@/life/lib/content";
import { LESSONS as LIGHT } from "@/light/lib/content";
import { LESSONS as MAGNET } from "@/magnet/lib/content";
import { LESSONS as CELL } from "@/cell/lib/content";
import { LESSONS as CIRCUIT } from "@/circuit/lib/content";
import { LESSONS as WIND } from "@/wind/lib/content";
import { LESSONS as HAZARDS } from "@/hazards/lib/content";
import { LESSONS as NIGHT_SKY } from "@/night-sky/lib/content";
import { LESSONS as PLANETS } from "@/planets/lib/content";
import { LESSONS as ROCKS } from "@/rocks/lib/content";
import { LESSONS as PLANT } from "@/plant/lib/content";
import { LESSONS as SOUND } from "@/sound/lib/content";
import { LESSONS as MATTER } from "@/matter/lib/content";
import { LESSONS as SKY } from "@/sky/lib/content";
import { LESSONS as WATER } from "@/water/lib/content";
import { categoryOf, LESSONS } from "./catalog";
import type { Lang } from "./home";
import { folded, type Doc, type Part } from "./search";

type Text = Record<Lang, string>;
type Section = {
  id: string;
  title: Text;
  intro: Text;
  steps?: { title: Text; body: Text }[];
};

/** The sections inside each live lesson, so search can link straight to them. */
const SECTIONS: Record<string, Section[]> = {
  sky: SKY,
  water: WATER,
  life: LIFE,
  body: BODY,
  breath: BREATH,
  matter: MATTER,
  force: FORCE,
  magnet: MAGNET,
  cell: CELL,
  light: LIGHT,
  plant: PLANT,
  "food-chain": FOOD_CHAIN,
  sound: SOUND,
  circuit: CIRCUIT,
  wind: WIND,
  rocks: ROCKS,
  hazards: HAZARDS,
  planets: PLANETS,
  "night-sky": NIGHT_SKY,
};

/** Every lesson, ready for search in one language. Built on the server; only titles and folded text go to the page. */
export function searchDocs(lang: Lang): Doc[] {
  const other: Lang = lang === "th" ? "en" : "th";
  return LESSONS.map((lesson) => {
    const cat = categoryOf(lesson.category);
    const live = lesson.status === "live";
    const href = live ? `/${lesson.id}/${lang}` : undefined;
    const parts: Part[] = href
      ? (SECTIONS[lesson.id] ?? []).flatMap((s) => [
          {
            label: s.title[lang],
            href: `${href}#${s.id}`,
            find: folded(s.intro[lang]),
          },
          ...(s.steps ?? []).map((step) => ({
            label: step.title[lang],
            href: `${href}#${s.id}`,
            find: folded(step.body[lang]),
          })),
        ])
      : [];
    return {
      id: lesson.id,
      live,
      href,
      emoji: lesson.emoji,
      name: lesson.name[lang],
      blurb: lesson.blurb[lang],
      keywords: lesson.keywords[lang],
      // "·" keeps a match from running from one word into the next
      also: [lesson.name[other], ...lesson.keywords[other]].join(" · "),
      parts,
      cat: {
        id: cat.id,
        emoji: cat.emoji,
        short: cat.short[lang],
        color: cat.color,
      },
      catFind: folded(`${cat.name[lang]} ${cat.about[lang]}`),
    };
  });
}
