"use client";

import { useId, useState } from "react";
import {
  ITEM,
  ITEMS,
  METHOD,
  METHODS,
  OUTCOME,
  type ItemId,
  type MethodId,
} from "@/matter/lib/content";
import { UI, type Lang } from "@/matter/lib/i18n";
import { play } from "@/matter/lib/timeline";

/** Mix something into water, pick a way to get it back, and see on the stage whether it works, and why. */
export default function Playground({ lang }: { lang: Lang }) {
  const id = useId();
  const [item, setItem] = useState<ItemId>(play.item);
  const [method, setMethod] = useState<MethodId>(play.method);
  // the result shows for the pair that was tried, until the next try
  const [tried, setTried] = useState<{ item: ItemId; method: MethodId } | null>(
    null,
  );
  const t = UI[lang].play;
  const outcome = tried && OUTCOME[tried.item][tried.method];

  const go = () => {
    play.item = item;
    play.method = method;
    play.run += 1;
    setTried({ item, method });
  };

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
        {ITEMS.map((i) => (
          <button
            key={i}
            type="button"
            className="pick"
            aria-pressed={item === i}
            onClick={() => setItem(i)}
          >
            {ITEM[i].name[lang]}
          </button>
        ))}
      </div>

      <p className="mt-4 font-display text-lg" id={`${id}-method`}>
        {t.method}
      </p>
      <div
        role="group"
        aria-labelledby={`${id}-method`}
        className="pick-row mt-2"
      >
        {METHODS.map((m) => (
          <button
            key={m}
            type="button"
            className="pick"
            aria-pressed={method === m}
            onClick={() => setMethod(m)}
          >
            {METHOD[m].name[lang]}
          </button>
        ))}
      </div>

      <button type="button" className="btn btn-teal mt-5" onClick={go}>
        {t.go}
      </button>

      <div aria-live="polite" className="mt-4">
        {outcome && tried ? (
          <div className="result" data-verdict={outcome.verdict}>
            <p className="verdict">{t.verdict[outcome.verdict]}</p>
            <p>
              <span className="font-semibold">
                {ITEM[tried.item].name[lang]} ·{" "}
                {METHOD[tried.method].name[lang]}
              </span>
              {": "}
              {outcome.why[lang]}
            </p>
          </div>
        ) : (
          <p className="text-sm text-muted">{t.pick}</p>
        )}
      </div>
    </div>
  );
}
