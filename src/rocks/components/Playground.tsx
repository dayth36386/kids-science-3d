"use client";

import { useId, useState } from "react";
import {
  PROCESS,
  PROCESSES,
  result,
  ROCK,
  START_ROCKS,
  type Process,
  type StartRock,
} from "@/rocks/lib/content";
import { knock, sparkle } from "@/rocks/lib/audio";
import { UI, type Lang } from "@/rocks/lib/i18n";
import { pickPlay, play } from "@/rocks/lib/timeline";

/** Pick a rock and something to happen to it, and see what kind of rock it becomes. */
export default function Playground({ lang }: { lang: Lang }) {
  const id = useId();
  const [rock, setRock] = useState<StartRock>(play.rock);
  const [process, setProcess] = useState<Process>(play.process);
  const t = UI[lang].play;

  const go = (r: StartRock, p: Process) => {
    pickPlay(r, p);
    setRock(r);
    setProcess(p);
  };

  const r = result(rock, process);
  return (
    <div className="play-panel mt-5">
      <p className="font-display text-lg" id={`${id}-rock`}>
        {t.rock}
      </p>
      <div
        role="group"
        aria-labelledby={`${id}-rock`}
        className="pick-row mt-2"
      >
        {START_ROCKS.map((k) => (
          <button
            key={k}
            type="button"
            className="pick"
            data-rock={k}
            aria-pressed={rock === k}
            onClick={() => {
              go(k, process);
              knock();
            }}
          >
            <span className="pick-swatch" aria-hidden="true" />
            {ROCK[k].name[lang]}
          </button>
        ))}
      </div>

      <p className="mt-4 font-display text-lg" id={`${id}-process`}>
        {t.process}
      </p>
      <div
        role="group"
        aria-labelledby={`${id}-process`}
        className="pick-row mt-2"
      >
        {PROCESSES.map((p) => (
          <button
            key={p}
            type="button"
            className="pick"
            aria-pressed={process === p}
            onClick={() => {
              go(rock, p);
              sparkle();
            }}
          >
            {PROCESS[p][lang]}
          </button>
        ))}
      </div>

      <div aria-live="polite" className="result mt-5" data-family={r.family}>
        <p className="verdict">{r.verdict[lang]}</p>
        <p className="family">{r.kind[lang]}</p>
        <p className="mt-1">{r.why[lang]}</p>
        {r.extra && <p className="mt-1">{r.extra[lang]}</p>}
      </div>
    </div>
  );
}
