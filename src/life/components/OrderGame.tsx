"use client";

import { useEffect, useRef, useState } from "react";
import { ANIMAL_NAME, ANIMALS, STAGES } from "@/life/lib/content";
import { UI, type Lang } from "@/life/lib/i18n";
import { CycleWheel, StageIcon } from "./icons";

/** How the four stage cards are laid out for each round: fixed, so the page looks the same before and after loading. */
const SHUFFLES = [
  [2, 0, 3, 1],
  [3, 1, 0, 2],
  [1, 3, 2, 0],
];

/** Put them in order: tap each animal's stages in turn and watch its cycle fill in round the ring. */
export default function OrderGame({ lang }: { lang: Lang }) {
  const [round, setRound] = useState(0);
  const [games, setGames] = useState(0);
  const [placed, setPlaced] = useState(0);
  const [miss, setMiss] = useState<{ stage: number; n: number } | null>(null);
  const [said, setSaid] = useState("");
  const cards = useRef<HTMLUListElement>(null);
  const moved = useRef(false);
  const t = UI[lang].order;

  // after "next animal" or "play again", keyboard focus goes to the new cards
  useEffect(() => {
    if (!moved.current) return;
    cards.current?.querySelector("button")?.focus();
  }, [round, games]);

  if (round >= ANIMALS.length)
    return (
      <div className="order-card mt-6">
        <div className="flex flex-wrap gap-2">
          {ANIMALS.map((a) => (
            <CycleWheel key={a} animal={a} lang={lang} size={110} />
          ))}
        </div>
        <p className="text-deep mt-3 font-display text-xl" aria-live="polite">
          {t.allDone}
        </p>
        <button
          type="button"
          className="btn btn-sun mt-4"
          onClick={() => {
            moved.current = true;
            setGames(games + 1);
            setRound(0);
            setPlaced(0);
            setSaid("");
          }}
        >
          {t.again}
        </button>
      </div>
    );

  const animal = ANIMALS[round];
  const name = ANIMAL_NAME[animal][lang];
  const order = SHUFFLES[(round + games) % SHUFFLES.length];
  const done = placed === 4;

  const tap = (s: number) => {
    if (s < placed || done) return;
    if (s === placed) {
      setPlaced(placed + 1);
      setMiss(null);
      setSaid(placed + 1 === 4 ? t.done : t.next(STAGES[animal][s][lang]));
    } else {
      setMiss({ stage: s, n: (miss?.n ?? 0) + 1 });
      setSaid(t.wrong);
    }
  };

  return (
    <div className="order-card mt-6">
      <p className="font-display text-xl">{t.prompt(name)}</p>
      <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-3">
        <CycleWheel animal={animal} lang={lang} placed={placed} size={168} />
        <ul ref={cards} aria-label={t.cards} className="grid grid-cols-2 gap-2">
          {order.map((s) => (
            <li key={s}>
              <button
                type="button"
                className="stage-card"
                data-animal={animal}
                data-placed={s < placed || undefined}
                data-miss={miss?.stage === s ? miss.n % 2 : undefined}
                aria-disabled={s < placed || done}
                onClick={() => tap(s)}
              >
                <StageIcon animal={animal} stage={s} size={42} />
                <span>{STAGES[animal][s][lang]}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <p
        className="mt-2 min-h-[1.8em] text-sm font-semibold"
        data-tone={miss && !done ? "wrong" : "right"}
        aria-live="polite"
      >
        {said}
      </p>
      {done && (
        <button
          type="button"
          className="btn btn-sun mt-2"
          onClick={() => {
            moved.current = true;
            setRound(round + 1);
            setPlaced(0);
            setMiss(null);
            setSaid("");
          }}
        >
          {round < ANIMALS.length - 1 ? t.nextAnimal : t.finish}
        </button>
      )}
    </div>
  );
}
