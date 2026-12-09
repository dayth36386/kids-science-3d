"use client";

import { useId, useState } from "react";
import {
  clock,
  HOUR_NAME,
  PLAY_HOURS,
  result,
  type PlayHour,
} from "@/wind/lib/content";
import { chime, crickets, whoosh } from "@/wind/lib/audio";
import { UI, type Lang } from "@/wind/lib/i18n";
import { pickPlay, play } from "@/wind/lib/timeline";

/** Pick a time of day and see how warm the land and the sea are, and which way the wind blows. */
export default function Playground({ lang }: { lang: Lang }) {
  const id = useId();
  const [hour, setHour] = useState<PlayHour>(play.hour);
  const t = UI[lang].play;

  const go = (h: PlayHour) => {
    pickPlay(h);
    setHour(h);
    const r = result(h);
    if (r.kind === "calm") chime();
    else whoosh(Math.abs(r.wind));
    if (h >= 20 || h < 6) crickets();
  };

  const r = result(hour);
  const fmt = (c: number) =>
    `${c.toLocaleString(lang === "th" ? "th-TH" : "en-GB", { maximumFractionDigits: 1, minimumFractionDigits: 1 })} °C`;
  const dir =
    r.kind === "sea" ? t.toLand : r.kind === "land" ? t.toSea : t.calm;
  return (
    <div className="play-panel mt-5">
      <p className="font-display text-lg" id={`${id}-time`}>
        {t.time}
      </p>
      <div
        role="group"
        aria-labelledby={`${id}-time`}
        className="pick-row mt-2"
      >
        {PLAY_HOURS.map((h) => (
          <button
            key={h}
            type="button"
            className="pick"
            aria-pressed={hour === h}
            onClick={() => go(h)}
          >
            {HOUR_NAME[h][lang]}
            <span className="pick-sub">{clock(h)[lang]}</span>
          </button>
        ))}
      </div>

      <div aria-live="polite" className="result mt-5">
        <p className="verdict">{r.verdict[lang]}</p>
        <p>{r.why[lang]}</p>
        {r.extra && <p className="mt-1">{r.extra[lang]}</p>}
        <dl className="readings mt-3">
          <div className="reading-land">
            <dt>{t.land}</dt>
            <dd>{fmt(r.land)}</dd>
          </div>
          <div className="reading-sea">
            <dt>{t.sea}</dt>
            <dd>{fmt(r.sea)}</dd>
          </div>
          <div className="reading-wind">
            <dt>{t.wind}</dt>
            <dd>
              <span className="wind-arrow" aria-hidden="true" data-dir={r.kind}>
                {r.kind === "calm" ? "·" : "→"}
              </span>
              {dir}
            </dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
