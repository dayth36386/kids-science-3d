"use client";

import { useEffect, useId, useState } from "react";
import {
  FLOOR,
  FLOORS,
  PUSH,
  PUSH_MORE,
  PUSHES,
  slideFor,
  slideTime,
  type FloorId,
  type PushId,
} from "@/force/lib/content";
import { UI, type Lang } from "@/force/lib/i18n";
import { pickPlay, play, timeline } from "@/force/lib/timeline";

type Try = { floor: FloorId; push: PushId; n: number };

/** Metres for reading aloud: two places under a metre (0.25), one above (1.6). */
const metres = (m: number) => String(Number(m.toFixed(m < 1 ? 2 : 1)));

/** Pick a floor and how hard to push, then watch on the stage how far the crate slides with Rolly on top. */
export default function Playground({ lang }: { lang: Lang }) {
  const id = useId();
  const [floor, setFloor] = useState<FloorId>(play.floor);
  const [push, setPush] = useState<PushId>(play.push);
  const [tried, setTried] = useState<Try | null>(null);
  // the run whose result is on show: it shows once the crate has stopped
  const [shown, setShown] = useState(-1);
  // every floor and push tried so far, to notice when a floor has had more than one kind of push
  const [history, setHistory] = useState<string[]>([]);
  const t = UI[lang].play;

  // a pick moves the crate on the stage straight away, back to the start of its lane
  const pickFloor = (f: FloorId) => {
    pickPlay({ floor: f });
    setFloor(f);
    setTried(null);
  };
  const pickPush = (p: PushId) => {
    pickPlay({ push: p });
    setPush(p);
    setTried(null);
  };
  const go = () => {
    play.run += 1;
    setTried({ floor, push, n: play.run });
    setHistory((h) => [...h, `${floor}|${push}`]);
  };

  useEffect(() => {
    if (!tried) return;
    const wait = timeline.reducedMotion
      ? 0
      : (0.9 + slideTime(tried.floor, tried.push)) * 1000;
    const timer = setTimeout(() => setShown(tried.n), wait);
    return () => clearTimeout(timer);
  }, [tried]);

  const done = tried !== null && shown === tried.n;
  const slide = tried && slideFor(tried.floor, tried.push);
  const pushes = tried
    ? new Set(
        history
          .filter((h) => h.startsWith(`${tried.floor}|`))
          .map((h) => h.split("|")[1]),
      ).size
    : 0;

  return (
    <div className="play-panel mt-5">
      <p className="font-display text-lg" id={`${id}-floor`}>
        {t.floor}
      </p>
      <div
        role="group"
        aria-labelledby={`${id}-floor`}
        className="pick-row mt-2"
      >
        {FLOORS.map((f) => (
          <button
            key={f}
            type="button"
            className="pick"
            data-floor={f}
            aria-pressed={floor === f}
            onClick={() => pickFloor(f)}
          >
            {FLOOR[f].name[lang]}
          </button>
        ))}
      </div>

      <p className="mt-4 font-display text-lg" id={`${id}-push`}>
        {t.push}
      </p>
      <div
        role="group"
        aria-labelledby={`${id}-push`}
        className="pick-row mt-2"
      >
        {PUSHES.map((p) => (
          <button
            key={p}
            type="button"
            className="pick"
            aria-pressed={push === p}
            onClick={() => pickPush(p)}
          >
            {PUSH[p].name[lang]}
          </button>
        ))}
      </div>

      <button type="button" className="btn btn-main mt-5" onClick={go}>
        {t.go}
      </button>

      <div aria-live="polite" className="mt-4">
        {done && slide ? (
          <div className="result">
            <p className="verdict">
              {slide.end ? t.end : t.metres(metres(slide.m))}
            </p>
            <p>
              <span className="font-semibold">
                {FLOOR[tried.floor].name[lang]}, {PUSH[tried.push].name[lang]}
              </span>
              {": "}
              {FLOOR[tried.floor].why[lang]}
            </p>
            {pushes > 1 && <p className="mt-1">{PUSH_MORE[lang]}</p>}
          </div>
        ) : (
          <p className="text-sm text-muted">{tried ? t.sliding : t.pick}</p>
        )}
      </div>
    </div>
  );
}
