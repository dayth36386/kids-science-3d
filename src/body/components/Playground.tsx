"use client";

import { useId, useState, useSyncExternalStore } from "react";
import { FOOD_IDS, MENU, STOPS, type FoodId } from "@/body/lib/content";
import { UI, type Lang } from "@/body/lib/i18n";
import { atStore, autoStore, play } from "@/body/lib/timeline";

const FIRST = -40;
const LAST = 600;
const serverAt = () => FIRST;
const serverAuto = () => false;

const stopAt = (at: number) => {
  let i = 0;
  while (i < STOPS.length - 1 && at >= STOPS[i + 1].from) i++;
  return STOPS[i];
};

const setAt = (v: number) => {
  play.at = v / 100;
  atStore.set(v);
};
const setAuto = (on: boolean) => {
  play.auto = on;
  autoStore.set(on);
};
/** A new food starts at the lips and sets off by itself. */
const sendFood = (f: FoodId) => {
  play.food = f;
  setAt(FIRST);
  setAuto(true);
};

/** Send a food of your choice down the gut: slide it along, or let it travel on its own. */
export default function Playground({ lang }: { lang: Lang }) {
  const id = useId();
  const [food, setFood] = useState<FoodId>(play.food);
  const at = useSyncExternalStore(atStore.subscribe, atStore.get, serverAt);
  const auto = useSyncExternalStore(
    autoStore.subscribe,
    autoStore.get,
    serverAuto,
  );
  const t = UI[lang].play;
  const stop = stopAt(at / 100);

  const pick = (f: FoodId) => {
    sendFood(f);
    setFood(f);
  };

  return (
    <div className="play-panel mt-6">
      <p className="font-display text-lg" id={`${id}-food`}>
        {t.food}
      </p>
      <div
        role="group"
        aria-labelledby={`${id}-food`}
        className="mt-2 grid grid-cols-4 gap-2"
      >
        {FOOD_IDS.map((f) => (
          <button
            key={f}
            type="button"
            className="food-pick"
            aria-pressed={food === f}
            onClick={() => pick(f)}
          >
            <span className="food-emoji" aria-hidden>
              {MENU[f].emoji}
            </span>
            {MENU[f].name[lang]}
          </button>
        ))}
      </div>
      <p className="mt-2 text-sm text-ink/85">{MENU[food].gives[lang]}</p>

      <label htmlFor={id} className="mt-5 block font-display text-lg">
        {t.where}
      </label>
      <input
        id={id}
        type="range"
        min={FIRST}
        max={LAST}
        value={at}
        onChange={(e) => {
          setAuto(false);
          setAt(Number(e.target.value));
        }}
        aria-valuetext={stop.name[lang]}
        className="gut-slider mt-1 w-full"
      />

      <div className="stop-card mt-3" aria-live="polite">
        <p className="stop-name">{stop.name[lang]}</p>
        <p className="mt-0.5">{stop.what[lang]}</p>
        <p className="mt-1 text-sm text-muted">
          {t.here} {stop.time[lang]}
        </p>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
        <button
          type="button"
          className="btn btn-sun"
          aria-pressed={auto}
          onClick={() => {
            if (!auto && at >= LAST - 5) setAt(FIRST);
            setAuto(!auto);
          }}
        >
          {auto ? t.stop : t.auto}
        </button>
        <p className="text-sm text-muted">{t.total}</p>
      </div>
    </div>
  );
}
