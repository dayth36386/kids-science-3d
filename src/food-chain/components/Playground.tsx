"use client";

import { useId, useState } from "react";
import { GONE, PICKS, type GoneId } from "@/food-chain/lib/content";
import { UI, type Lang } from "@/food-chain/lib/i18n";
import { pickPlay, play } from "@/food-chain/lib/timeline";

/** Pick an animal to take out of the rice paddy, and watch the others and the rice settle into a new balance. */
export default function Playground({ lang }: { lang: Lang }) {
  const id = useId();
  const [gone, setGone] = useState<GoneId>(play.gone);
  const t = UI[lang].play;
  const labels = UI[lang].labels;

  const pick = (g: GoneId) => {
    pickPlay({ gone: g });
    setGone(g);
  };

  const result = PICKS[gone];
  const c = result.counts;
  const tally = [
    [labels.hopper, c.hoppers],
    [labels.frog, c.frogs],
    [labels.snake, c.snakes],
  ] as const;
  return (
    <div className="play-panel mt-5">
      <p className="font-display text-lg" id={`${id}-gone`}>
        {t.gone}
      </p>
      <div
        role="group"
        aria-labelledby={`${id}-gone`}
        className="pick-row mt-2"
      >
        {GONE.map((k) => (
          <button
            key={k}
            type="button"
            className="pick"
            aria-pressed={gone === k}
            onClick={() => pick(k)}
          >
            {PICKS[k].name[lang]}
          </button>
        ))}
      </div>

      <div aria-live="polite" className="result mt-5">
        <p className="verdict">{result.verdict[lang]}</p>
        <p>{result.why[lang]}</p>
        <dl className="tally mt-3" aria-label={t.count}>
          {tally.map(([name, n]) => (
            <div key={name} className="tally-item">
              <dt>{name}</dt>
              <dd>{n}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
