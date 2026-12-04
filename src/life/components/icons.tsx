import type { ReactNode } from "react";
import { ANIMAL_NAME, STAGES, type Animal } from "@/life/lib/content";
import { UI, type Lang } from "@/life/lib/i18n";

/* Little drawings of each stage, 48 units across and centred on 0,0, so they can be placed anywhere in an SVG. */
const INK = "#1b1a14";
const BEAK = "#f2a321";
const RED = "#d9262c";

const STAGE_ART: Record<Animal, ReactNode[]> = {
  chicken: [
    <g key="egg">
      <ellipse
        cx="0"
        cy="2"
        rx="12.5"
        ry="16"
        fill="#fbeed3"
        stroke="#d6b07a"
        strokeWidth="2"
      />
      <ellipse cx="-4.5" cy="-5" rx="3" ry="5" fill="#fff" opacity="0.8" />
    </g>,
    <g key="chick">
      <path
        d="M-3 17v4M5 17v4M-6 21h6M2 21h6"
        stroke={BEAK}
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle cx="2" cy="6" r="12" fill="#ffd84a" />
      <circle cx="-5" cy="-8" r="8.5" fill="#ffd84a" />
      <ellipse cx="6" cy="6" rx="6.5" ry="4.5" fill="#f2c335" />
      <path d="M-13 -9l-6 2.2 6 2.2z" fill={BEAK} />
      <circle cx="-7.5" cy="-10" r="1.7" fill={INK} />
    </g>,
    <g key="young">
      <path
        d="M0 15v7M6 15v7M-3 22h6M3 22h6"
        stroke={BEAK}
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path d="M13 0c5-6 7-9 8-13 2 6 0 11-5 15z" fill="#c98a45" />
      <ellipse cx="3" cy="5" rx="13" ry="10.5" fill="#efc27c" />
      <path d="M-11 -6c0-4 3-8 7-8s5 6 3 11z" fill="#efc27c" />
      <circle cx="-8" cy="-11" r="6.5" fill="#efc27c" />
      <path d="M-11 -17c1-2 3-2 4 0 1-2 3-2 4 0z" fill={RED} />
      <path d="M-14 -11l-5 2 5 2z" fill={BEAK} />
      <circle cx="-9.5" cy="-12" r="1.5" fill={INK} />
      <ellipse cx="6" cy="5" rx="7" ry="4.5" fill="#d9a35e" />
    </g>,
    <g key="hen">
      <path
        d="M-1 15v7M6 15v7M-4 22h6M3 22h6"
        stroke={BEAK}
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M12 -2c2-8 6-13 10-15 0 7 0 13-6 18zM12 2c4-4 8-6 12-6-2 5-5 8-10 9z"
        fill="#4a2410"
      />
      <ellipse cx="2" cy="5" rx="15" ry="11.5" fill="#b8692e" />
      <path d="M-13 -4c-1-5 2-10 7-10s6 7 3 12z" fill="#b8692e" />
      <circle cx="-9" cy="-11" r="7" fill="#b8692e" />
      <path
        d="M-14 -17.5c1-3 3-3 4-.5 1-3 3-3 4-.5 1-2.5 3-2 3 .5z"
        fill={RED}
      />
      <path d="M-14 -7c-1 3 0 5 2 5s2-3 1-5z" fill={RED} />
      <path d="M-15.5 -11l-5 2 5 2z" fill={BEAK} />
      <circle cx="-10.5" cy="-12" r="1.6" fill={INK} />
      <ellipse cx="5" cy="5" rx="8" ry="5.5" fill="#94501f" />
    </g>,
  ],
  butterfly: [
    <g key="egg">
      <path
        d="M-20 10C-10 -12 12 -16 21 -10 14 8 -6 16 -20 10z"
        fill="#6fb043"
      />
      <path
        d="M-20 10C-6 2 8 -6 21 -10"
        stroke="#4f8f34"
        strokeWidth="1.5"
        fill="none"
      />
      <circle
        cx="3"
        cy="-3"
        r="4"
        fill="#f6d64a"
        stroke="#c9a12d"
        strokeWidth="1.5"
      />
    </g>,
    <g key="caterpillar">
      {[-15, -9, -3, 3, 9].map((x, i) => (
        <circle
          key={x}
          cx={x}
          cy={5 - Math.sin(i * 0.9) * 4}
          r="5.6"
          fill="#7cc242"
          stroke="#5e9a2f"
          strokeWidth="1"
        />
      ))}
      <circle cx="15.5" cy="1" r="6" fill="#5e8a37" />
      <circle cx="9" cy="-2" r="1.6" fill={INK} />
      <circle cx="-3" cy="4.5" r="1.4" fill="#fff" />
      <circle cx="17" cy="0" r="1.4" fill={INK} />
    </g>,
    <g key="chrysalis">
      <path
        d="M-22 -16h44"
        stroke="#6b4a2c"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M0 -15c7 4 9 14 6 22-2 7-4 12-6 14-2-2-4-7-6-14-3-8-1-18 6-22z"
        fill="#8fca5a"
        stroke="#5e9a2f"
        strokeWidth="1.5"
      />
      <path
        d="M-6 -6c4 2 8 2 12 0"
        stroke="#5e9a2f"
        strokeWidth="1.5"
        fill="none"
      />
      <path d="M0 -15V0" stroke="#d9e8b0" strokeWidth="1" />
    </g>,
    <g key="butterfly">
      <path
        d="M-1 -2C-8 -18 -21 -19 -21 -9c0 7 9 9 20 7z"
        fill="#ffd23d"
        stroke={INK}
        strokeWidth="2"
      />
      <path
        d="M1 -2C8 -18 21 -19 21 -9c0 7-9 9-20 7z"
        fill="#ffd23d"
        stroke={INK}
        strokeWidth="2"
      />
      <path
        d="M-1 0c-10 1-15 7-12 14 4 5 9 1 12-8z"
        fill="#ffd23d"
        stroke={INK}
        strokeWidth="2"
      />
      <path
        d="M1 0c10 1 15 7 12 14-4 5-9 1-12-8z"
        fill="#ffd23d"
        stroke={INK}
        strokeWidth="2"
      />
      <circle cx="-9" cy="9" r="2.6" fill="#f2553c" />
      <circle cx="9" cy="9" r="2.6" fill="#f2553c" />
      <path
        d="M0 -10v20"
        stroke={INK}
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <path d="M0 -10l-4-7M0 -10l4-7" stroke={INK} strokeWidth="1.3" />
    </g>,
  ],
  frog: [
    <g key="spawn">
      {[
        [-9, -6],
        [1, -9],
        [10, -4],
        [-12, 5],
        [-2, 2],
        [8, 7],
        [-4, 12],
      ].map(([x, y]) => (
        <g key={`${x},${y}`}>
          <circle
            cx={x}
            cy={y}
            r="6"
            fill="#e4f1e2"
            stroke="#9fc5a6"
            strokeWidth="1.3"
          />
          <circle cx={x} cy={y} r="2" fill={INK} />
        </g>
      ))}
    </g>,
    <g key="tadpole">
      <path d="M2 0c6-1 10 4 20 -2-5 6-12 9-20 7z" fill="#7d7556" />
      <ellipse cx="-6" cy="1" rx="10" ry="8" fill="#4a4530" />
      <circle cx="-11" cy="-2" r="1.8" fill="#fff" />
    </g>,
    <g key="froglet">
      <path d="M8 4c4 0 10-1 14-4-3 5-8 7-14 7z" fill="#7d8a4c" />
      <path
        d="M2 6c4 3 10 9 6 12h-6M-12 6l-5 9h5"
        stroke="#5f9a3c"
        strokeWidth="3.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <ellipse cx="-2" cy="2" rx="13" ry="8.5" fill="#6aa84f" />
      <circle cx="-9" cy="-5" r="3.6" fill="#6aa84f" />
      <circle cx="-9" cy="-5.5" r="1.8" fill={INK} />
      <path
        d="M-15 3c2 1 4 1 6 0"
        stroke="#3f6e2c"
        strokeWidth="1.3"
        fill="none"
      />
    </g>,
    <g key="frog">
      <path
        d="M-12 8c-9 0-12 7-8 10h8M12 8c9 0 12 7 8 10h-8"
        stroke="#3f8a2e"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <ellipse cx="0" cy="6" rx="16" ry="12" fill="#5aa33c" />
      <ellipse cx="0" cy="10" rx="9" ry="6" fill="#d8e8a8" />
      <circle cx="-8" cy="-6" r="6" fill="#5aa33c" />
      <circle cx="8" cy="-6" r="6" fill="#5aa33c" />
      <circle cx="-8" cy="-7" r="3.4" fill="#e9c34a" />
      <circle cx="8" cy="-7" r="3.4" fill="#e9c34a" />
      <circle cx="-8" cy="-7" r="1.8" fill={INK} />
      <circle cx="8" cy="-7" r="1.8" fill={INK} />
      <path
        d="M-7 2c4 3 10 3 14 0"
        stroke="#2f6b22"
        strokeWidth="1.6"
        fill="none"
        strokeLinecap="round"
      />
    </g>,
  ],
};

/** One stage's drawing on its own, for buttons and cards. */
export function StageIcon({
  animal,
  stage,
  size = 40,
}: {
  animal: Animal;
  stage: number;
  size?: number;
}) {
  return (
    <svg
      viewBox="-24 -24 48 48"
      width={size}
      height={size}
      aria-hidden
      className="shrink-0 overflow-visible"
    >
      {STAGE_ART[animal][stage]}
    </svg>
  );
}

/** Where the four stages sit round the wheel: the egg at the top, then on round clockwise. */
const SPOT = [0, 1, 2, 3].map((i) => {
  const a = -Math.PI / 2 + (i * Math.PI) / 2;
  return { x: 100 + Math.cos(a) * 64, y: 100 + Math.sin(a) * 64, a };
});

/** An arrow along the ring from stage i to the next. */
function arc(i: number) {
  const r = 64;
  const a0 = SPOT[i].a + 0.5;
  const a1 = SPOT[i].a + Math.PI / 2 - 0.5;
  const p = (a: number) =>
    `${(100 + Math.cos(a) * r).toFixed(1)} ${(100 + Math.sin(a) * r).toFixed(1)}`;
  const tip = { x: 100 + Math.cos(a1) * r, y: 100 + Math.sin(a1) * r };
  // the head points along the ring, the way the cycle turns
  const tx = -Math.sin(a1);
  const ty = Math.cos(a1);
  const nx = Math.cos(a1);
  const ny = Math.sin(a1);
  const head = [
    [tip.x + tx * 7, tip.y + ty * 7],
    [tip.x - tx * 2 + nx * 6, tip.y - ty * 2 + ny * 6],
    [tip.x - tx * 2 - nx * 6, tip.y - ty * 2 - ny * 6],
  ]
    .map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`)
    .join(" ");
  return { d: `M${p(a0)} A${r} ${r} 0 0 1 ${p(a1)}`, head };
}
const ARCS = [0, 1, 2, 3].map(arc);

/**
 * The life cycle as a ring: four stages joined by arrows that go round and round. `stage` lights one stage
 * (or "all"); `placed` shows only the first few, with empty places waiting for the rest (the ordering game).
 */
export function CycleWheel({
  animal,
  lang,
  stage = "all",
  placed = 4,
  size = 160,
  named = true,
  className = "",
}: {
  animal: Animal;
  lang: Lang;
  stage?: number | "all";
  placed?: number;
  size?: number;
  /** the animal's name in the middle; left out where the words beside the wheel already say it */
  named?: boolean;
  className?: string;
}) {
  const name = ANIMAL_NAME[animal][lang];
  // long names get smaller so they fit inside the ring
  const nameSize = Math.min(21, 70 / (name.length * 0.56));
  const t = UI[lang];
  const label =
    placed < 4
      ? undefined
      : stage === "all"
        ? t.wheelAll(name)
        : t.wheel(name, STAGES[animal][stage][lang]);
  return (
    <svg
      viewBox="0 0 200 200"
      width={size}
      height={size}
      className={`wheel wheel-${animal} ${className}`}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {ARCS.map((a, i) => (
        <g
          key={i}
          className="wheel-arrow"
          data-on={placed > i + 1 || (placed === 4 && i === 3) || undefined}
        >
          <path d={a.d} fill="none" strokeWidth="4" strokeLinecap="round" />
          <polygon points={a.head} />
        </g>
      ))}
      {named && (
        <text
          x="100"
          y="100"
          className="wheel-name"
          fontSize={nameSize}
          textAnchor="middle"
          dominantBaseline="central"
        >
          {name}
        </text>
      )}
      {SPOT.map((s, i) => {
        const shown = i < placed;
        const on = shown && (stage === "all" || stage === i);
        return (
          <g
            key={i}
            className="wheel-stage"
            data-on={on || undefined}
            data-next={i === placed || undefined}
            transform={`translate(${s.x} ${s.y})`}
          >
            <circle r="29" />
            {shown && (
              <g transform={`scale(${on ? 1.08 : 0.92})`}>
                {STAGE_ART[animal][i]}
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
}
