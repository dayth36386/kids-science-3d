"use client";

import { useEffect, useId, useState } from "react";
import { PLAY } from "@/sky/lib/content";
import { UI, type Lang } from "@/sky/lib/i18n";
import { eclipseAt, NEW_MOON, SHOWN_TILT } from "@/sky/lib/space";
import { play } from "@/sky/lib/timeline";

const MONTH = 29.5;
const FULL_DAY = MONTH / 2;
const thetaFor = (days: number) => NEW_MOON + (days / MONTH) * Math.PI * 2;

/** Slider and switches that move the Moon on the 3D stage, with a running answer to "is there an eclipse?". */
export default function Playground({ lang }: { lang: Lang }) {
  const [days, setDays] = useState(4);
  const [aligned, setAligned] = useState(true);
  const t = UI[lang].play;
  const sliderId = useId();

  useEffect(() => {
    play.theta = thetaFor(days);
  }, [days]);
  useEffect(() => {
    play.aligned = aligned;
  }, [aligned]);

  const eclipse = eclipseAt(
    thetaFor(days),
    SHOWN_TILT,
    aligned ? 0 : Math.PI / 2,
  );
  const nearNew = days < 1.75 || days > MONTH - 1.75;
  const nearFull = Math.abs(days - FULL_DAY) < 1.75;
  const [kind, status] =
    eclipse === "solar"
      ? ["solar", t.solar]
      : eclipse === "lunar"
        ? ["lunar", t.lunar]
        : nearNew
          ? ["miss", PLAY.newMiss[lang]]
          : nearFull
            ? ["miss", PLAY.fullMiss[lang]]
            : ["none", t.nothing];

  return (
    <div className="play-panel mt-6">
      <div
        role="group"
        aria-label={PLAY.monthLabel[lang]}
        className="segmented"
      >
        <button
          type="button"
          aria-pressed={!aligned}
          onClick={() => setAligned(false)}
        >
          {PLAY.ordinary[lang]}
        </button>
        <button
          type="button"
          aria-pressed={aligned}
          onClick={() => setAligned(true)}
        >
          {PLAY.season[lang]}
        </button>
      </div>

      <label htmlFor={sliderId} className="mt-6 block text-sm text-muted">
        {t.slider}
      </label>
      <input
        id={sliderId}
        type="range"
        className="orbit-slider mt-2 w-full"
        min={0}
        max={MONTH}
        step={0.25}
        value={days}
        aria-valuetext={t.days(Math.round(days))}
        onChange={(e) => setDays(Number(e.target.value))}
      />
      <div className="mt-2 flex justify-between text-sm text-muted" aria-hidden>
        <span>{t.newName}</span>
        <span>{t.fullName}</span>
        <span>{t.newName}</span>
      </div>

      <div className="mt-5 flex flex-wrap gap-3">
        <button
          type="button"
          className="btn btn-line"
          onClick={() => setDays(0)}
        >
          {t.newMoon}
        </button>
        <button
          type="button"
          className="btn btn-line"
          onClick={() => setDays(FULL_DAY)}
        >
          {t.fullMoon}
        </button>
      </div>

      <p className="status mt-6" data-kind={kind} aria-live="polite">
        {status}
      </p>
      <p className="mt-1 text-sm text-muted">{t.days(Math.round(days))}</p>
    </div>
  );
}
