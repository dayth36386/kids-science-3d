"use client";

import Image from "next/image";
import { useId, useRef } from "react";
import {
  ANIMAL_NAME,
  STAGES,
  realPicture,
  type Animal,
} from "@/life/lib/content";
import { UI, type Lang } from "@/life/lib/i18n";

/**
 * A picture of the real animal at this stage, beside the garden's model of it. Tapping it opens it big. Animals
 * without pictures show nothing.
 */
export default function RealPhoto({
  animal,
  stage,
  lang,
  className = "",
}: {
  animal: Animal;
  stage: number;
  lang: Lang;
  className?: string;
}) {
  const box = useRef<HTMLDialogElement>(null);
  const id = useId();
  const src = realPicture(animal, stage);
  if (!src) return null;
  const t = UI[lang].real;
  const name = STAGES[animal][stage][lang];

  return (
    <>
      <button
        type="button"
        className={`real ${className}`}
        data-animal={animal}
        aria-label={t.open(name)}
        aria-haspopup="dialog"
        onClick={() => box.current?.showModal()}
      >
        <Image
          key={src}
          className="real-pic"
          src={src}
          alt=""
          width={640}
          height={640}
          sizes="7rem"
        />
        <span className="real-tag" aria-hidden>
          {t.tag}
        </span>
      </button>

      <dialog
        ref={box}
        className="real-box"
        data-animal={animal}
        aria-labelledby={`${id}-name`}
        // a tap on the dim backdrop (outside the card) closes it
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
      >
        <figure>
          <Image
            className="real-big"
            src={src}
            alt={t.alt(name)}
            width={640}
            height={640}
            sizes="min(82vw, 26rem)"
          />
          <figcaption>
            <span id={`${id}-name`} className="real-name">
              {name}
            </span>
            <span className="real-about">
              {t.about(ANIMAL_NAME[animal][lang])}
            </span>
          </figcaption>
        </figure>
        <form method="dialog">
          <button className="btn btn-sun" autoFocus>
            {t.close}
          </button>
        </form>
      </dialog>
    </>
  );
}
