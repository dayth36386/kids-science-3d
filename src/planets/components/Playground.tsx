"use client";

import { useId, useState } from "react";
import { TRIP } from "@/planets/lib/content";
import { whoosh } from "@/planets/lib/audio";
import { UI, type Lang } from "@/planets/lib/i18n";
import { aimPlay } from "@/planets/lib/keys";
import { PLANETS, type Planet } from "@/planets/lib/room";
import { pickPlay, play } from "@/planets/lib/timeline";

/** Pick a planet: Nova flies there, and the card says what it's like. */
export default function Playground({ lang }: { lang: Lang }) {
  const id = useId();
  const [planet, setPlanet] = useState<Planet | null>(play.planet);
  const t = UI[lang].play;
  const trip = planet ? TRIP[planet] : null;

  return (
    <div className="play-panel mt-5">
      <p className="font-display text-lg" id={`${id}-planet`}>
        {t.planet}
      </p>
      <div
        role="group"
        aria-labelledby={`${id}-planet`}
        className="pick-row mt-2"
      >
        {PLANETS.map((p) => (
          <button
            key={p}
            type="button"
            className="pick"
            data-planet={p}
            aria-pressed={planet === p}
            onClick={() => {
              pickPlay(p);
              aimPlay(p);
              setPlanet(p);
              whoosh();
            }}
          >
            <span className="pick-dot" aria-hidden="true" />
            {TRIP[p].name[lang]}
          </button>
        ))}
      </div>

      <div aria-live="polite" className="trip mt-4" hidden={!trip}>
        {trip && (
          <>
            <p className="trip-name">{trip.name[lang]}</p>
            <dl className="trip-facts mt-2">
              <div>
                <dt>{t.size}</dt>
                <dd>{trip.size[lang]}</dd>
              </div>
              <div>
                <dt>{t.day}</dt>
                <dd>{trip.day[lang]}</dd>
              </div>
              <div>
                <dt>{t.year}</dt>
                <dd>{trip.year[lang]}</dd>
              </div>
              <div>
                <dt>{t.temp}</dt>
                <dd>{trip.temp[lang]}</dd>
              </div>
            </dl>
            <div className="trip-weight mt-3">
              <span className="trip-kg">{t.kg(trip.weight)}</span>
              <span className="trip-kg-label">{t.weight}</span>
            </div>
            <p className="mt-3">{trip.note[lang]}</p>
          </>
        )}
      </div>
    </div>
  );
}
