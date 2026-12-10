"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { SEARCH_UI, type Lang } from "@/lib/home";

export type Show = {
  id: string;
  href: string;
  name: string;
  area: { emoji: string; short: string };
};

const EVERY = 6500;

/**
 * The home page's window: one big arched door that shows each lesson's world in turn, moving, with its name on the
 * plate below. It turns on its own every few seconds, stops while you point at it or use its buttons, and can be
 * paused. With reduced motion it starts paused and shows the still pictures only.
 */
export default function Showcase({
  items,
  lang,
}: {
  items: Show[];
  lang: Lang;
}) {
  const t = SEARCH_UI[lang].show;
  const n = items.length;
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [held, setHeld] = useState(false);
  const [calm, setCalm] = useState(false);
  /** the moving picture of the door being shown has loaded */
  const [moving, setMoving] = useState<string | null>(null);
  const timer = useRef<number>(0);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const set = () => {
      setCalm(mq.matches);
      if (mq.matches) setPlaying(false);
    };
    set();
    mq.addEventListener("change", set);
    return () => mq.removeEventListener("change", set);
  }, []);

  useEffect(() => {
    if (!playing || held || n < 2) return;
    const tick = () => {
      if (!document.hidden) setAt((i) => (i + 1) % n);
    };
    timer.current = window.setInterval(tick, EVERY);
    return () => window.clearInterval(timer.current);
  }, [playing, held, n, at]);

  const go = (d: number) => setAt((i) => (i + d + n) % n);
  const show = items[at];
  // the pictures near the one shown stay in the page, so turning to them fades instead of flashing
  const near = new Set([at, (at + 1) % n, (at - 1 + n) % n]);

  return (
    <section
      className="show"
      aria-roledescription="carousel"
      aria-label={t.label}
      onPointerEnter={(e) => e.pointerType === "mouse" && setHeld(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setHeld(false);
      }}
    >
      <a
        href={show.href}
        className={`show-arch door-${show.id}`}
        aria-label={`${t.go}: ${show.name}`}
      >
        {items.map((s, i) =>
          near.has(i) ? (
            <span
              key={s.id}
              className="show-layer"
              data-on={i === at || undefined}
            >
              <Image
                className="show-world"
                src={`/${s.id}/door.jpg`}
                alt=""
                fill
                sizes="(min-width: 60rem) 26rem, min(80vw, 22rem)"
                priority={i === 0}
              />
              {i === at && !calm && (
                <Image
                  className="show-world show-moving"
                  src={`/${s.id}/door.webp`}
                  alt=""
                  fill
                  unoptimized
                  data-show={moving === s.id || undefined}
                  onLoad={() => setMoving(s.id)}
                />
              )}
            </span>
          ) : null,
        )}
      </a>

      <div
        className="show-plate"
        aria-live={playing && !held ? "off" : "polite"}
      >
        <p className="show-area">
          <span aria-hidden>{show.area.emoji}</span> {show.area.short}
        </p>
        <p className="show-name">
          <a href={show.href}>{show.name}</a>
        </p>
      </div>

      <div className="show-ctrl">
        <button
          type="button"
          className="show-btn"
          aria-label={t.prev}
          onClick={() => go(-1)}
        >
          <svg viewBox="0 0 24 24" aria-hidden>
            <path d="m14.5 6-6 6 6 6" />
          </svg>
        </button>
        <span className="show-count">{t.of(at + 1, n)}</span>
        <button
          type="button"
          className="show-btn"
          aria-label={t.next}
          onClick={() => go(1)}
        >
          <svg viewBox="0 0 24 24" aria-hidden>
            <path d="m9.5 6 6 6-6 6" />
          </svg>
        </button>
        {!calm && (
          <button
            type="button"
            className="show-btn"
            aria-label={playing ? t.pause : t.play}
            aria-pressed={!playing}
            onClick={() => setPlaying((p) => !p)}
          >
            {playing ? (
              <svg viewBox="0 0 24 24" aria-hidden>
                <path d="M9 6.5v11M15 6.5v11" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" aria-hidden>
                <path d="M8.5 6.2v11.6L18 12z" className="show-fill" />
              </svg>
            )}
          </button>
        )}
      </div>
    </section>
  );
}
