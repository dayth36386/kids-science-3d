"use client";

import { useEffect, useId, useState, useSyncExternalStore } from "react";
import { ANIMAL_NAME, ANIMALS, STAGES, type Animal } from "@/life/lib/content";
import { UI, type Lang } from "@/life/lib/i18n";
import { growStore, play, setPlay } from "@/life/lib/timeline";
import { CycleWheel, StageIcon } from "./icons";
import RealPhoto from "./RealPhoto";

const serverGrow = () => 5;

/** Grow one yourself: pick an animal, then slide time along (or let it run) and watch it change in the garden. */
export default function Playground({ lang }: { lang: Lang }) {
  const id = useId();
  const [animal, setAnimal] = useState<Animal>(play.animal);
  const [auto, setAuto] = useState(false);
  const g = useSyncExternalStore(
    growStore.subscribe,
    growStore.get,
    serverGrow,
  );
  const stage = Math.min(3, Math.floor(g / 100));
  const t = UI[lang].play;
  const now = STAGES[animal][stage][lang];

  // growing by itself stops when the playground goes away
  useEffect(
    () => () => {
      setPlay({ auto: false });
    },
    [],
  );

  const pick = (a: Animal) => {
    setPlay({ animal: a });
    setAnimal(a);
  };
  const slide = (v: number) => {
    setPlay({ g: v / 100, auto: false });
    growStore.set(v);
    setAuto(false);
  };
  const toggle = () => {
    setPlay({ auto: !auto });
    setAuto(!auto);
  };

  return (
    <div className="play-card mt-6">
      <p id={`${id}-pick`} className="text-sm font-semibold">
        {t.pick}
      </p>
      <div
        role="group"
        aria-labelledby={`${id}-pick`}
        className="mt-2 flex flex-wrap gap-2"
      >
        {ANIMALS.map((a) => (
          <button
            key={a}
            type="button"
            className="pick"
            data-animal={a}
            aria-pressed={a === animal}
            onClick={() => pick(a)}
          >
            <StageIcon animal={a} stage={3} size={30} />
            {ANIMAL_NAME[a][lang]}
          </button>
        ))}
      </div>

      <div className="play-now mt-4 flex items-center gap-3 sm:gap-4">
        <CycleWheel
          animal={animal}
          stage={stage}
          lang={lang}
          size={124}
          className="play-wheel"
        />
        <p aria-live="polite" className="min-w-0 flex-1">
          <span className="block text-sm text-muted">{t.now}</span>
          <span className="grow-now" data-animal={animal}>
            {now}
          </span>
        </p>
        <RealPhoto animal={animal} stage={stage} lang={lang} />
      </div>

      <label
        htmlFor={`${id}-time`}
        className="mt-4 block text-sm font-semibold"
      >
        {t.time}
      </label>
      <input
        id={`${id}-time`}
        type="range"
        min={0}
        max={399}
        step={1}
        value={g}
        aria-valuetext={now}
        onChange={(e) => slide(Number(e.target.value))}
        className="time-slider mt-1 w-full"
        data-animal={animal}
      />
      <div className="time-ticks" aria-hidden>
        {[0, 1, 2, 3].map((i) => (
          <span key={i} data-on={i === stage || undefined}>
            <StageIcon animal={animal} stage={i} size={28} />
          </span>
        ))}
      </div>

      <button
        type="button"
        className="btn btn-line mt-4"
        aria-pressed={auto}
        onClick={toggle}
      >
        {auto ? t.pause : t.auto}
      </button>
    </div>
  );
}
