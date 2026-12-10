"use client";

import { useSyncExternalStore } from "react";

type Sky = "light" | "dark";

const root = () => document.documentElement;
const read = (): Sky => (root().dataset.theme === "dark" ? "dark" : "light");
function watch(onChange: () => void) {
  const seen = new MutationObserver(onChange);
  seen.observe(root(), { attributeFilter: ["data-theme"] });
  // until someone picks a sky here, follow the device when it changes
  const mq = matchMedia("(prefers-color-scheme: dark)");
  const follow = () => {
    if (!localStorage.getItem("sky"))
      root().dataset.theme = mq.matches ? "dark" : "light";
  };
  mq.addEventListener("change", follow);
  return () => {
    seen.disconnect();
    mq.removeEventListener("change", follow);
  };
}

/** The sun-and-moon button in the header: day or night for the home page, remembered on this device. */
export default function SkyButton({
  toNight,
  toDay,
}: {
  toNight: string;
  toDay: string;
}) {
  const sky = useSyncExternalStore(watch, read, () => null);
  const flip = () => {
    const next: Sky = read() === "dark" ? "light" : "dark";
    root().dataset.theme = next;
    try {
      localStorage.setItem("sky", next);
    } catch {
      // private browsing: the choice lasts until the page closes
    }
  };
  return (
    <button
      type="button"
      className="sky-btn"
      onClick={flip}
      aria-label={sky === "dark" ? toDay : toNight}
      title={sky === "dark" ? toDay : toNight}
    >
      <svg viewBox="0 0 24 24" aria-hidden>
        <mask id="sky-cut">
          <rect x="-4" y="-4" width="32" height="32" fill="#fff" />
          <circle className="sky-bite" cx="12" cy="12" r="5" fill="#000" />
        </mask>
        <circle
          className="sky-body"
          cx="12"
          cy="12"
          r="5"
          fill="currentColor"
          mask="url(#sky-cut)"
        />
        <g className="sky-rays">
          <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" />
        </g>
      </svg>
    </button>
  );
}
