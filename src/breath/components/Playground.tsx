"use client";

import { useEffect, useId, useRef, useState } from "react";
import { PACE, PACES, type Pace } from "@/breath/lib/content";
import { UI, type Lang } from "@/breath/lib/i18n";
import { aimPlay } from "@/breath/lib/keys";
import { pickPace, play } from "@/breath/lib/timeline";

const SECONDS = 15;

/** Pick what Ploy does and watch her pulse and breathing change; then time 15 seconds to count your own pulse. */
export default function Playground({ lang }: { lang: Lang }) {
  const id = useId();
  const [pace, setPace] = useState<Pace>(play.pace);
  const [left, setLeft] = useState<number | null>(null);
  const timer = useRef<number | null>(null);
  const t = UI[lang].play;

  const pick = (p: Pace) => {
    pickPace(p);
    aimPlay(p);
    setPace(p);
  };

  const start = () => {
    if (timer.current) clearInterval(timer.current);
    const end = Date.now() + SECONDS * 1000;
    setLeft(SECONDS);
    timer.current = window.setInterval(() => {
      const s = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      setLeft(s);
      if (s === 0 && timer.current) {
        clearInterval(timer.current);
        timer.current = null;
      }
    }, 200);
  };
  useEffect(
    () => () => {
      if (timer.current) clearInterval(timer.current);
    },
    [],
  );

  const now = PACE[pace];
  const running = left !== null && left > 0;
  return (
    <div className="play-panel mt-5">
      <p className="font-display text-lg" id={`${id}-pace`}>
        {t.pace}
      </p>
      <div
        role="group"
        aria-labelledby={`${id}-pace`}
        className="pick-row mt-2"
      >
        {PACES.map((k) => (
          <button
            key={k}
            type="button"
            className="pick"
            aria-pressed={pace === k}
            onClick={() => pick(k)}
          >
            {PACE[k].name[lang]}
          </button>
        ))}
      </div>

      <div aria-live="polite" className="result mt-5">
        <p className="verdict">{now.verdict[lang]}</p>
        <dl className="rates">
          <div>
            <dt>{t.bpm}</dt>
            <dd>
              <span className="rate-num">{now.bpm}</span> {t.bpmUnit}
            </dd>
          </div>
          <div>
            <dt>{t.breaths}</dt>
            <dd>
              <span className="rate-num">{now.breaths}</span> {t.breathsUnit}
            </dd>
          </div>
        </dl>
        <p>{now.why[lang]}</p>
      </div>

      <div className="pulse-timer mt-5">
        <p className="font-display text-lg">{t.timer}</p>
        <p className="mt-1 text-sm text-muted">{t.timerHint}</p>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <button
            type="button"
            className="btn btn-main"
            onClick={start}
            disabled={running}
          >
            {left === 0 ? t.again : t.start}
          </button>
          <p aria-live="polite" className="timer-read">
            {running ? t.counting(left) : left === 0 ? t.done : ""}
          </p>
        </div>
        {running && (
          <div className="timer-bar" aria-hidden>
            <span style={{ width: `${(left / SECONDS) * 100}%` }} />
          </div>
        )}
      </div>
    </div>
  );
}
