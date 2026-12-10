"use client";

import { useId, useState } from "react";
import { ITEM, ITEMS, type Item } from "@/magnet/lib/content";
import { UI, type Lang } from "@/magnet/lib/i18n";
import { clink, knock } from "@/magnet/lib/audio";
import { pickItem, play, testItem } from "@/magnet/lib/timeline";

/**
 * Pick a thing from the tray, let the class guess, then hold the magnet over it. The answer waits until the test,
 * so the guessing happens first.
 */
export default function Playground({ lang }: { lang: Lang }) {
  const id = useId();
  const [item, setItem] = useState<Item | null>(play.item);
  const [tested, setTested] = useState(play.tested);
  const [done, setDone] = useState<Item[]>([]);
  const t = UI[lang].play;

  const pick = (it: Item) => {
    pickItem(it);
    setItem(it);
    setTested(false);
  };
  const test = () => {
    if (!item) return;
    testItem();
    setTested(true);
    setDone((d) => (d.includes(item) ? d : [...d, item]));
    // the reader's own press, so the browser lets the stall make its sound
    window.setTimeout(() => (ITEM[item].sticks ? clink() : knock()), 650);
  };

  const now = item ? ITEM[item] : null;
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
        {ITEMS.map((k) => (
          <button
            key={k}
            type="button"
            className="pick"
            aria-pressed={item === k}
            data-tested={done.includes(k) || undefined}
            onClick={() => pick(k)}
          >
            {ITEM[k].name[lang]}
          </button>
        ))}
      </div>

      {now && item && (
        <div className="mt-4">
          <p className="text-[0.9375rem]">{t.guess}</p>
          <button
            type="button"
            className="btn btn-main mt-3"
            onClick={test}
            disabled={tested}
          >
            {t.test(now.name[lang])}
          </button>
        </div>
      )}

      <div aria-live="polite">
        {now && tested && (
          <div className="result mt-4" data-sticks={now.sticks || undefined}>
            <p className="verdict">{now.sticks ? t.sticks : t.nope}</p>
            <p>{now.why[lang]}</p>
          </div>
        )}
        {done.length > 0 && (
          <p className="mt-3 text-sm text-muted">
            {t.score(done.length, ITEMS.length)}
          </p>
        )}
      </div>
    </div>
  );
}
