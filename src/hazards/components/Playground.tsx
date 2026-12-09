"use client";

import { useId, useState } from "react";
import { DRILL, HAZARDS, type Hazard } from "@/hazards/lib/content";
import { knock, safe, unsafe } from "@/hazards/lib/audio";
import { UI, type Lang } from "@/hazards/lib/i18n";
import { pickPlay, play } from "@/hazards/lib/timeline";

/** Pick a hazard, then pick what Tao should do, and see whether it keeps Tao safe. */
export default function Playground({ lang }: { lang: Lang }) {
  const id = useId();
  const [hazard, setHazard] = useState<Hazard>(play.hazard);
  const [choice, setChoice] = useState(play.choice);
  const t = UI[lang].play;
  const d = DRILL[hazard];
  const picked = choice >= 0 ? d.choices[choice] : null;

  return (
    <div className="play-panel mt-5">
      <p className="font-display text-lg" id={`${id}-hazard`}>
        {t.hazard}
      </p>
      <div
        role="group"
        aria-labelledby={`${id}-hazard`}
        className="pick-row mt-2"
      >
        {HAZARDS.map((h) => (
          <button
            key={h}
            type="button"
            className="pick"
            data-hazard={h}
            aria-pressed={hazard === h}
            onClick={() => {
              pickPlay(h, -1);
              setHazard(h);
              setChoice(-1);
              knock();
            }}
          >
            <span className="pick-dot" aria-hidden="true" />
            {DRILL[h].name[lang]}
          </button>
        ))}
      </div>

      <p className="what mt-4">{d.what[lang]}</p>
      <p className="mt-3 font-display text-lg" id={`${id}-choice`}>
        {t.choose}
      </p>
      <div
        role="group"
        aria-labelledby={`${id}-choice`}
        className="choice-list mt-2"
      >
        {d.choices.map((c, i) => (
          <button
            key={c.text.en}
            type="button"
            className="pick choice"
            aria-pressed={choice === i}
            data-ok={choice === i ? String(c.ok) : undefined}
            onClick={() => {
              pickPlay(hazard, i);
              setChoice(i);
              if (c.ok) safe();
              else unsafe();
            }}
          >
            {c.text[lang]}
          </button>
        ))}
      </div>

      <div
        aria-live="polite"
        className="result mt-4"
        data-ok={picked ? String(picked.ok) : undefined}
        hidden={!picked}
      >
        {picked && (
          <>
            <p className="verdict">{picked.ok ? t.safe : t.unsafe}</p>
            <p className="mt-1">{picked.why[lang]}</p>
          </>
        )}
      </div>
    </div>
  );
}
