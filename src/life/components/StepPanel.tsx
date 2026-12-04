"use client";

import { useSyncExternalStore } from "react";
import { LESSONS } from "@/life/lib/content";
import { UI, type Lang } from "@/life/lib/i18n";
import { decode, stepStore, timeline } from "@/life/lib/timeline";
import { CycleWheel } from "./icons";
import RealPhoto from "./RealPhoto";
import { scrollForStep } from "./ScrollDirector";

const serverCode = () => -100;

/** Sticky text for a section that plays out step by step as the reader scrolls. */
export default function StepPanel({
  index,
  lang,
}: {
  index: number;
  lang: Lang;
}) {
  const code = useSyncExternalStore(
    stepStore.subscribe,
    stepStore.get,
    serverCode,
  );
  const lesson = LESSONS[index];
  const steps = lesson.steps ?? [];
  const n = steps.length;
  const now = decode(code);
  // before the section: first step; after it: last step
  const shown =
    now.section === index
      ? now.step
      : code !== -100 && now.section > index
        ? n - 1
        : 0;
  const step = steps[shown];
  const t = UI[lang];
  const title = lesson.title[lang];
  const last = shown === n - 1;

  const go = (i: number) =>
    window.scrollTo({
      top: scrollForStep(index, i),
      behavior: timeline.reducedMotion ? "auto" : "smooth",
    });

  return (
    <div className="reading side:col-span-6 side-lg:col-span-5 col-span-full">
      <h2 data-keepout className="display-2">
        {title}
      </h2>
      {/* on a small phone the intro is read on the first step, then makes way for the stage */}
      <p
        data-keepout
        className={`lede side:mt-3 tiny:hidden mt-2 ${shown > 0 ? "cramped:hidden" : ""}`}
      >
        {lesson.intro[lang]}
      </p>

      <div
        data-keepout
        className="step-card side:mt-6 short:mt-4 tiny:mt-2 mt-4 flex items-start gap-3"
        aria-live="polite"
      >
        <div className="min-w-0 flex-1">
          <p className="text-sm text-muted">{t.stepOf(shown + 1, n)}</p>
          <h3 className="step-title mt-0.5">{step.title[lang]}</h3>
          <p className="step-body mt-1.5">{step.body[lang]}</p>
        </div>
        {/* a step about one stage shows the real thing; a step about the whole cycle shows the cycle wheel */}
        {step.wheel && typeof step.wheel.stage === "number" ? (
          <RealPhoto
            animal={step.wheel.animal}
            stage={step.wheel.stage}
            lang={lang}
            className="step-real"
          />
        ) : step.wheel ? (
          <CycleWheel
            animal={step.wheel.animal}
            stage={step.wheel.stage}
            lang={lang}
            size={104}
            named={false}
            className="step-wheel"
          />
        ) : null}
      </div>

      <nav
        data-keepout
        aria-label={t.stepsLabel(title)}
        className="short:mt-3 tiny:mt-1 mt-4"
      >
        <ol className="flex items-center gap-2">
          {steps.map((s, i) => (
            <li key={s.key}>
              <button
                type="button"
                className="step-dot"
                aria-label={`${t.goToStep(i + 1)}: ${s.title[lang]}`}
                aria-current={i === shown ? "step" : undefined}
                data-done={i < shown || undefined}
                onClick={() => go(i)}
              />
            </li>
          ))}
        </ol>
      </nav>

      {(lesson.fact || lesson.note) && (
        <div
          className={`aside short:mt-3 tiny:mt-1 mt-4 transition-opacity duration-500 ${last ? "opacity-100" : "pointer-events-none opacity-0"}`}
          aria-hidden={!last}
          data-keepout={last || undefined}
        >
          {lesson.fact && (
            <p className="fact">
              <span className="fact-tag">{t.fact}</span> {lesson.fact[lang]}
            </p>
          )}
          {lesson.note && (
            <p className="tiny:hidden cramped:hidden mt-1 text-sm text-muted">
              {lesson.note[lang]}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
