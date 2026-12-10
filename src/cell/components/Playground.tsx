"use client";

import { useId, useState } from "react";
import { PART, PARTS, type CellPart } from "@/cell/lib/content";
import { UI, type Lang } from "@/cell/lib/i18n";
import { blip, chime } from "@/cell/lib/audio";
import { pickPart, play, showPart } from "@/cell/lib/timeline";

/**
 * Pick a part of a cell, let the class guess whether plant cells, animal cells or both have it, then light it up on
 * the two cells. The answer waits until the button is pressed, so the guessing happens first.
 */
export default function Playground({ lang }: { lang: Lang }) {
  const id = useId();
  const [part, setPart] = useState<CellPart | null>(play.part);
  const [shown, setShown] = useState(play.shown);
  const [done, setDone] = useState<CellPart[]>([]);
  const t = UI[lang].play;

  const pick = (p: CellPart) => {
    pickPart(p);
    setPart(p);
    setShown(false);
  };
  const show = () => {
    if (!part) return;
    showPart();
    setShown(true);
    setDone((d) => (d.includes(part) ? d : [...d, part]));
    // the reader's own press, so the browser lets it make a sound
    if (PART[part].animal) chime();
    else blip();
  };

  const now = part ? PART[part] : null;
  return (
    <div className="play-panel mt-5">
      <p className="font-display text-lg" id={`${id}-pick`}>
        {t.pick}
      </p>
      <div
        role="group"
        aria-labelledby={`${id}-pick`}
        className="pick-row mt-2"
      >
        {PARTS.map((k) => (
          <button
            key={k}
            type="button"
            className="pick"
            aria-pressed={part === k}
            data-tested={done.includes(k) || undefined}
            onClick={() => pick(k)}
          >
            {PART[k].name[lang]}
          </button>
        ))}
      </div>

      {now && (
        <div className="mt-4">
          <p className="text-[0.9375rem]">{t.guess}</p>
          <button
            type="button"
            className="btn btn-main mt-3"
            onClick={show}
            disabled={shown}
          >
            {t.test(now.name[lang])}
          </button>
        </div>
      )}

      <div aria-live="polite">
        {now && shown && (
          <div className="result mt-4" data-both={now.animal || undefined}>
            <p className="verdict">{now.animal ? t.both : t.plantOnly}</p>
            <p>{now.why[lang]}</p>
          </div>
        )}
        {done.length > 0 && (
          <p className="mt-3 text-sm text-muted">
            {t.score(done.length, PARTS.length)}
          </p>
        )}
      </div>
    </div>
  );
}
