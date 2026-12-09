"use client";

import { useId, useState } from "react";
import { MOONS, PHASES, type Phase } from "@/night-sky/lib/content";
import { arrive } from "@/night-sky/lib/audio";
import { UI, type Lang } from "@/night-sky/lib/i18n";
import { aimPlay } from "@/night-sky/lib/keys";
import { pickPlay, play } from "@/night-sky/lib/timeline";

/** Where each night sits in the month: 0 new moon, 0.5 full moon. */
const AT: Record<Phase, number> = {
  new: 0,
  crescent: 0.12,
  first: 0.25,
  gibbous: 0.36,
  full: 0.5,
  waningGibbous: 0.64,
  last: 0.75,
  waningCrescent: 0.88,
};

/** A little picture of the Moon's shape on a night of the month: the lit part drawn over the dark disc. */
function MoonShape({ at, size = 22 }: { at: number; size?: number }) {
  const r = 10;
  const e = at * Math.PI * 2;
  const rx = Math.abs(Math.cos(e)) * r;
  const waxing = at < 0.5;
  const crescent = Math.cos(e) > 0;
  let lit: string | null = null;
  if (at > 0.47 && at < 0.53) lit = "full";
  else if (at > 0.03 && at < 0.97) {
    const out = waxing ? 1 : 0;
    const back = waxing ? (crescent ? 0 : 1) : crescent ? 1 : 0;
    lit = `M12 2 A${r} ${r} 0 0 ${out} 12 22 A${rx.toFixed(2)} ${r} 0 0 ${back} 12 2 Z`;
  }
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      aria-hidden="true"
      className="moon-shape"
    >
      <circle cx="12" cy="12" r={r} className="moon-dark" />
      {lit === "full" ? (
        <circle cx="12" cy="12" r={r} className="moon-lit" />
      ) : lit ? (
        <path d={lit} className="moon-lit" />
      ) : null}
    </svg>
  );
}

/** Pick a night of the month: the sky shows the Moon's shape, and the card says when and where to look. */
export default function Playground({ lang }: { lang: Lang }) {
  const id = useId();
  const [phase, setPhase] = useState<Phase | null>(play.phase);
  const t = UI[lang].play;
  const moon = phase ? MOONS[phase] : null;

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
        {PHASES.map((p) => (
          <button
            key={p}
            type="button"
            className="pick"
            aria-pressed={phase === p}
            onClick={() => {
              pickPlay(p);
              aimPlay(p);
              setPhase(p);
              arrive();
            }}
          >
            <MoonShape at={AT[p]} size={18} />
            {MOONS[p].name[lang]}
          </button>
        ))}
      </div>

      <div aria-live="polite" className="tonight mt-4" hidden={!moon}>
        {moon && phase && (
          <>
            <div className="tonight-head">
              <MoonShape at={AT[phase]} size={44} />
              <p className="tonight-name">{moon.name[lang]}</p>
            </div>
            <dl className="tonight-facts mt-3">
              <div>
                <dt>{t.night}</dt>
                <dd>{moon.night[lang]}</dd>
              </div>
              <div>
                <dt>{t.lit}</dt>
                <dd>{t.percent(moon.lit)}</dd>
              </div>
              <div className="tonight-wide">
                <dt>{t.when}</dt>
                <dd>{moon.when[lang]}</dd>
              </div>
            </dl>
            <p className="mt-3">{moon.note[lang]}</p>
          </>
        )}
      </div>
    </div>
  );
}
