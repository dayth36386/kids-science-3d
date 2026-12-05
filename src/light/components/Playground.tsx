"use client";

import { useId, useState } from "react";
import {
  GLASS_ANYWHERE,
  MATERIAL,
  MATERIALS,
  SPOT,
  SPOTS,
  type MaterialId,
  type SpotId,
} from "@/light/lib/content";
import { UI, type Lang } from "@/light/lib/i18n";
import { pickPlay, play } from "@/light/lib/timeline";

/** Pick what the star is made of and where it stands, and watch its shadow change on the wall. */
export default function Playground({ lang }: { lang: Lang }) {
  const id = useId();
  const [material, setMaterial] = useState<MaterialId>(play.material);
  const [spot, setSpot] = useState<SpotId>(play.spot);
  const t = UI[lang].play;

  const pickMaterial = (m: MaterialId) => {
    pickPlay({ material: m });
    setMaterial(m);
  };
  const pickSpot = (s: SpotId) => {
    pickPlay({ spot: s });
    setSpot(s);
  };

  const m = MATERIAL[material];
  return (
    <div className="play-panel mt-5">
      <p className="font-display text-lg" id={`${id}-material`}>
        {t.material}
      </p>
      <div
        role="group"
        aria-labelledby={`${id}-material`}
        className="pick-row mt-2"
      >
        {MATERIALS.map((k) => (
          <button
            key={k}
            type="button"
            className="pick"
            data-material={k}
            aria-pressed={material === k}
            onClick={() => pickMaterial(k)}
          >
            {MATERIAL[k].name[lang]}
          </button>
        ))}
      </div>

      <p className="mt-4 font-display text-lg" id={`${id}-spot`}>
        {t.spot}
      </p>
      <div
        role="group"
        aria-labelledby={`${id}-spot`}
        className="pick-row mt-2"
      >
        {SPOTS.map((k) => (
          <button
            key={k}
            type="button"
            className="pick"
            aria-pressed={spot === k}
            onClick={() => pickSpot(k)}
          >
            {SPOT[k].name[lang]}
          </button>
        ))}
      </div>

      <div aria-live="polite" className="result mt-5">
        <p className="verdict">{m.verdict[lang]}</p>
        <p>{m.why[lang]}</p>
        <p className="mt-1">
          {material === "glass" ? GLASS_ANYWHERE[lang] : SPOT[spot].size[lang]}
        </p>
      </div>
    </div>
  );
}
