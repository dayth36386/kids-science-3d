"use client";

import Image from "next/image";
import { useId, useRef } from "react";
import type { Photo } from "@/lib/photo";
import "./step-photo.css";

const T = {
  th: {
    by: "ภาพ",
    open: (caption: string) => `ดูภาพใหญ่: ${caption}`,
    publicDomain: "สาธารณสมบัติ",
    close: "ปิด",
  },
  en: {
    by: "Photo",
    open: (caption: string) => `See the photo bigger: ${caption}`,
    publicDomain: "Public domain",
    close: "Close",
  },
};

/**
 * A real photo beside a lesson step: a small print with its credit underneath. Tapping it opens it big, with what
 * it shows and the full credit, linked to the licence and the original.
 */
export default function StepPhoto({
  photo,
  lang,
  className = "",
}: {
  photo: Photo;
  lang: "th" | "en";
  className?: string;
}) {
  const box = useRef<HTMLDialogElement>(null);
  const id = useId();
  const t = T[lang];
  const caption = photo.caption[lang];
  const license = /^public domain$/i.test(photo.license)
    ? t.publicDomain
    : photo.license;

  return (
    <figure className={`photo ${className}`}>
      <button
        type="button"
        className="photo-thumb"
        aria-label={t.open(caption)}
        aria-haspopup="dialog"
        onClick={() => box.current?.showModal()}
      >
        <Image
          key={photo.src}
          className="photo-pic"
          src={photo.src}
          alt=""
          width={photo.width}
          height={photo.height}
          sizes="7rem"
        />
      </button>
      <figcaption className="photo-credit" title={`${t.by}: ${photo.by}`}>
        {t.by}: {photo.by}
      </figcaption>

      <dialog
        ref={box}
        className="photo-box"
        aria-labelledby={`${id}-caption`}
        // a tap on the dim backdrop (outside the card) closes it
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
      >
        <form method="dialog">
          <button className="photo-x" aria-label={t.close}>
            <svg viewBox="0 0 24 24" aria-hidden>
              <path d="m6.5 6.5 11 11M17.5 6.5l-11 11" />
            </svg>
          </button>
        </form>
        <Image
          className="photo-big"
          src={photo.src}
          alt={caption}
          width={photo.width}
          height={photo.height}
          sizes="min(92vw, 44rem)"
        />
        <p id={`${id}-caption`} className="photo-caption">
          {caption}
        </p>
        <p className="photo-full-credit">
          {t.by}: {photo.by},{" "}
          {photo.licenseUrl ? (
            <a href={photo.licenseUrl} target="_blank" rel="noreferrer">
              {license}
            </a>
          ) : (
            license
          )}
          ,{" "}
          <a href={photo.source} target="_blank" rel="noreferrer">
            Wikimedia Commons
          </a>
        </p>
        <form method="dialog">
          <button className="photo-close" autoFocus>
            {t.close}
          </button>
        </form>
      </dialog>
    </figure>
  );
}
