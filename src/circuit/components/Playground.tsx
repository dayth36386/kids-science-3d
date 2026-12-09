"use client";

import { useId, useState } from "react";
import {
  COUNT,
  COUNTS,
  ITEM,
  ITEMS,
  result,
  type Count,
  type ItemId,
} from "@/circuit/lib/content";
import { click, glow, thud, tink } from "@/circuit/lib/audio";
import { UI, type Lang } from "@/circuit/lib/i18n";
import { pickPlay, play } from "@/circuit/lib/timeline";

/** Pick what goes in the gap and how many batteries to use, flip the switch, and see whether the bulb lights. */
export default function Playground({ lang }: { lang: Lang }) {
  const id = useId();
  const [item, setItem] = useState<ItemId>(play.item);
  const [cells, setCells] = useState<Count>(play.cells);
  const [on, setOn] = useState(play.on);
  const t = UI[lang].play;

  const go = (i: ItemId, c: Count, o: boolean, sound: "item" | "switch") => {
    pickPlay({ item: i, cells: c, on: o });
    setItem(i);
    setCells(c);
    setOn(o);
    const lit = result(i, c, o).light;
    if (sound === "switch") click(o);
    else if (ITEM[i].conducts) tink();
    else thud();
    if (lit) glow(lit);
  };

  const r = result(item, cells, on);
  return (
    <div className="play-panel mt-5">
      <p className="font-display text-lg" id={`${id}-item`}>
        {t.item}
      </p>
      <div
        role="group"
        aria-labelledby={`${id}-item`}
        className="pick-row mt-2"
      >
        {ITEMS.map((k) => (
          <button
            key={k}
            type="button"
            className="pick"
            aria-pressed={item === k}
            onClick={() => go(k, cells, on, "item")}
          >
            {ITEM[k].name[lang]}
          </button>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap items-end gap-x-8 gap-y-4">
        <div>
          <p className="font-display text-lg" id={`${id}-cells`}>
            {t.cells}
          </p>
          <div
            role="group"
            aria-labelledby={`${id}-cells`}
            className="pick-row mt-2"
          >
            {COUNTS.map((k) => (
              <button
                key={k}
                type="button"
                className="pick"
                aria-pressed={cells === k}
                onClick={() => go(item, k, on, "item")}
              >
                {COUNT[k][lang]}
              </button>
            ))}
          </div>
        </div>
        <div>
          <p className="font-display text-lg" id={`${id}-switch`}>
            {t.switch}
          </p>
          <button
            type="button"
            className="pick pick-switch mt-2"
            aria-labelledby={`${id}-switch`}
            aria-pressed={on}
            onClick={() => go(item, cells, !on, "switch")}
          >
            <span className="switch-track" aria-hidden="true">
              <span className="switch-knob" />
            </span>
            {on ? t.on : t.off}
          </button>
        </div>
      </div>

      <div aria-live="polite" className="result mt-5">
        <p className="verdict">{r.verdict[lang]}</p>
        <p>{r.why[lang]}</p>
        <div className="meter mt-3">
          <span>{t.light}</span>
          <span className="meter-bar">
            <span
              className="meter-fill block"
              style={{ width: `${Math.round(r.light * 100)}%` }}
            />
          </span>
        </div>
      </div>
    </div>
  );
}
