"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

type Props = {
  id: string;
  href: string;
  name: string;
  blurb: string;
  start: string;
  /** load the still at once: only for the doors on the first screen */
  priority?: boolean;
};

/**
 * One lesson as an arched door onto its world. With a mouse the door leans towards the pointer and the world
 * inside starts moving while you're on it; on a touch screen it moves while the door is in the middle of the view.
 * The moving picture only loads the first time it's wanted. Reduced motion keeps every door still.
 */
export default function Door({
  id,
  href,
  name,
  blurb,
  start,
  priority = false,
}: Props) {
  const ref = useRef<HTMLAnchorElement>(null);
  const frame = useRef(0);
  /** the moving picture has been asked for, so it can load */
  const [wanted, setWanted] = useState(false);
  /** it has loaded */
  const [ready, setReady] = useState(false);
  /** the world should be moving now */
  const [live, setLive] = useState(false);

  const calm = () =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const wake = (on: boolean) => {
    if (on && calm()) return;
    if (on) setWanted(true);
    setLive(on);
  };

  // touch screens have no hover: the door in the middle of the view wakes
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(hover: hover)").matches) return;
    const seen = new IntersectionObserver(
      ([e]) => {
        if (calm()) return;
        if (e.isIntersecting) setWanted(true);
        setLive(e.isIntersecting);
      },
      { threshold: 0.8 },
    );
    seen.observe(el);
    return () => seen.disconnect();
  }, []);

  const lean = (e: React.PointerEvent<HTMLAnchorElement>) => {
    if (e.pointerType !== "mouse" || calm()) return;
    const el = e.currentTarget;
    const box = el.getBoundingClientRect();
    const x = (e.clientX - box.left) / box.width;
    const y = (e.clientY - box.top) / box.height;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      el.style.setProperty("--rx", `${(0.5 - y) * 9}deg`);
      el.style.setProperty("--ry", `${(x - 0.5) * 12}deg`);
      el.style.setProperty("--px", `${(0.5 - x) * 14}px`);
      el.style.setProperty("--py", `${(0.5 - y) * 10}px`);
      el.style.setProperty("--gx", `${x * 100}%`);
      el.style.setProperty("--gy", `${y * 100}%`);
    });
  };
  const rest = (el: HTMLElement) => {
    cancelAnimationFrame(frame.current);
    for (const v of ["--rx", "--ry", "--px", "--py", "--gx", "--gy"])
      el.style.removeProperty(v);
  };

  return (
    <a
      ref={ref}
      href={href}
      className={`door door-${id}`}
      data-live={live || undefined}
      onPointerEnter={(e) => e.pointerType === "mouse" && wake(true)}
      onPointerMove={lean}
      onPointerLeave={(e) => {
        rest(e.currentTarget);
        if (e.pointerType === "mouse") wake(false);
      }}
      onFocus={() => wake(true)}
      onBlur={() => wake(false)}
    >
      <span className="door-arch">
        <Image
          className="door-world"
          src={`/${id}/door.jpg`}
          alt=""
          fill
          sizes="(min-width: 46rem) 16rem, min(64vw, 16rem)"
          priority={priority}
        />
        {wanted && (
          <Image
            className="door-world door-moving"
            src={`/${id}/door.webp`}
            alt=""
            fill
            unoptimized
            data-show={(live && ready) || undefined}
            onLoad={() => setReady(true)}
          />
        )}
        <span className="door-glare" aria-hidden />
      </span>
      <span className="door-name">{name}</span>
      <span className="door-blurb">{blurb}</span>
      <span className="door-go" aria-hidden>
        {start}
      </span>
    </a>
  );
}
