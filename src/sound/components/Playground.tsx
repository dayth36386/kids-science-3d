"use client";

import { useId, useState } from "react";
import {
  LENGTH,
  LENGTHS,
  PLUCK,
  PLUCKS,
  result,
  type LengthId,
  type PluckId,
} from "@/sound/lib/content";
import { pluck } from "@/sound/lib/audio";
import { UI, type Lang } from "@/sound/lib/i18n";
import { pickPlay, play } from "@/sound/lib/timeline";

/** Pick how long the string is and how hard to pluck it, then watch it shake, see its wave and hear the note. */
export default function Playground({ lang }: { lang: Lang }) {
  const id = useId();
  const [length, setLength] = useState<LengthId>(play.length);
  const [strength, setStrength] = useState<PluckId>(play.pluck);
  const t = UI[lang].play;

  const go = (l: LengthId, p: PluckId) => {
    pickPlay({ length: l, pluck: p });
    setLength(l);
    setStrength(p);
    pluck(LENGTH[l].hz, PLUCK[p].swing);
  };

  const r = result(length, strength);
  const meters = [
    [t.pitch, r.high, LENGTH[length].word[lang]],
    [t.loud, r.loud, PLUCK[strength].word[lang]],
  ] as const;
  return (
    <div className="play-panel mt-5">
      <p className="font-display text-lg" id={`${id}-length`}>
        {t.length}
      </p>
      <div
        role="group"
        aria-labelledby={`${id}-length`}
        className="pick-row mt-2"
      >
        {LENGTHS.map((k) => (
          <button
            key={k}
            type="button"
            className="pick"
            aria-pressed={length === k}
            onClick={() => go(k, strength)}
          >
            {LENGTH[k].name[lang]}
          </button>
        ))}
      </div>

      <p className="mt-4 font-display text-lg" id={`${id}-pluck`}>
        {t.pluck}
      </p>
      <div
        role="group"
        aria-labelledby={`${id}-pluck`}
        className="pick-row mt-2"
      >
        {PLUCKS.map((k) => (
          <button
            key={k}
            type="button"
            className="pick"
            aria-pressed={strength === k}
            onClick={() => go(length, k)}
          >
            {PLUCK[k].name[lang]}
          </button>
        ))}
        <button
          type="button"
          className="pick pick-again"
          onClick={() => go(length, strength)}
        >
          {t.again}
        </button>
      </div>

      <div aria-live="polite" className="result mt-5">
        <p className="verdict">{r.verdict[lang]}</p>
        <p>{r.why[lang]}</p>
        <dl className="meters mt-3" aria-label={t.meters}>
          {meters.map(([name, v, word]) => (
            <div key={name} className="meter">
              <dt>{name}</dt>
              <dd className="meter-bar">
                <span
                  className="meter-fill block"
                  style={{ width: `${Math.round(v * 100)}%` }}
                />
                <span className="sr-only">{word}</span>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
