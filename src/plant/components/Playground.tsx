"use client";

import { useId, useState } from "react";
import {
  LIGHT,
  LIGHTS,
  outcome,
  WATER,
  WATERS,
  type LightId,
  type WaterId,
} from "@/plant/lib/content";
import { UI, type Lang } from "@/plant/lib/i18n";
import { pickPlay, play } from "@/plant/lib/timeline";

/** Pick where the bean's pot stands and how much it is watered, and watch how it grows over a week. */
export default function Playground({ lang }: { lang: Lang }) {
  const id = useId();
  const [light, setLight] = useState<LightId>(play.light);
  const [water, setWater] = useState<WaterId>(play.water);
  const t = UI[lang].play;

  const pickLight = (l: LightId) => {
    pickPlay({ light: l });
    setLight(l);
  };
  const pickWater = (w: WaterId) => {
    pickPlay({ water: w });
    setWater(w);
  };

  const result = outcome(light, water);
  return (
    <div className="play-panel mt-5">
      <p className="font-display text-lg" id={`${id}-light`}>
        {t.light}
      </p>
      <div
        role="group"
        aria-labelledby={`${id}-light`}
        className="pick-row mt-2"
      >
        {LIGHTS.map((k) => (
          <button
            key={k}
            type="button"
            className="pick"
            aria-pressed={light === k}
            onClick={() => pickLight(k)}
          >
            {LIGHT[k].name[lang]}
          </button>
        ))}
      </div>

      <p className="mt-4 font-display text-lg" id={`${id}-water`}>
        {t.water}
      </p>
      <div
        role="group"
        aria-labelledby={`${id}-water`}
        className="pick-row mt-2"
      >
        {WATERS.map((k) => (
          <button
            key={k}
            type="button"
            className="pick"
            aria-pressed={water === k}
            onClick={() => pickWater(k)}
          >
            {WATER[k].name[lang]}
          </button>
        ))}
      </div>

      <div aria-live="polite" className="result mt-5">
        <p className="verdict">{result.verdict[lang]}</p>
        <p>{result.why[lang]}</p>
      </div>
    </div>
  );
}
