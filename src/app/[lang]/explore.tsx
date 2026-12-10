"use client";

import Image from "next/image";
import { useId, useMemo, useRef, useSyncExternalStore } from "react";
import { SEARCH_UI, type Lang } from "@/lib/home";
import { marks, prepare, search, type Doc, type Find } from "@/lib/search";

type Jump = { id: string; emoji: string; short: string; color: string };

/*
 * The query lives in the address (?q=…), so a search survives going back from a lesson and can be shared.
 * Typing replaces the entry rather than adding one for every letter.
 */
const QUERY_EVENT = "hub-query";
const readQuery = () => new URLSearchParams(location.search).get("q") ?? "";
const noQuery = () => "";
const listen = (onChange: () => void) => {
  window.addEventListener(QUERY_EVENT, onChange);
  window.addEventListener("popstate", onChange);
  return () => {
    window.removeEventListener(QUERY_EVENT, onChange);
    window.removeEventListener("popstate", onChange);
  };
};
const writeQuery = (q: string) => {
  const url = new URL(location.href);
  if (q) url.searchParams.set("q", q);
  else url.searchParams.delete("q");
  history.replaceState(history.state, "", url);
  window.dispatchEvent(new Event(QUERY_EVENT));
};

/** The text with the matched letters marked. */
function Lit({ text, terms }: { text: string; terms: string[] }) {
  const ranges = marks(text, terms);
  if (!ranges.length) return text;
  const out: React.ReactNode[] = [];
  let at = 0;
  for (const [a, b] of ranges) {
    if (a > at) out.push(text.slice(at, a));
    out.push(<mark key={a}>{text.slice(a, b)}</mark>);
    at = b;
  }
  if (at < text.length) out.push(text.slice(at));
  return out;
}

function Result({ find, lang }: { find: Find; lang: Lang }) {
  const t = SEARCH_UI[lang];
  const { doc, terms } = find;
  const chips = doc.live ? find.parts.slice(0, 5) : [];
  const words = doc.live && chips.length ? [] : find.keywords.slice(0, 5);
  return (
    <li
      className="find"
      data-live={doc.live || undefined}
      style={{ "--cat": doc.cat.color } as React.CSSProperties}
    >
      <span className="find-thumb" aria-hidden>
        {doc.live ? (
          <Image src={`/${doc.id}/door.jpg`} alt="" fill sizes="5rem" />
        ) : (
          <span className="find-plan">{doc.emoji}</span>
        )}
      </span>
      <div className="find-body">
        <p className="find-cat">
          <span aria-hidden>{doc.cat.emoji}</span> {doc.cat.short}
          {!doc.live && <span className="find-soon">{t.soon}</span>}
        </p>
        <h3 className="find-name">
          {doc.href ? (
            <a href={doc.href}>
              <Lit text={doc.name} terms={terms} />
            </a>
          ) : (
            <Lit text={doc.name} terms={terms} />
          )}
        </h3>
        <p className="find-blurb">
          <Lit text={doc.blurb} terms={terms} />
        </p>
        {(chips.length > 0 || words.length > 0) && (
          <ul className="find-chips">
            {chips.map((p) => (
              <li key={p.label}>
                <a className="find-chip" href={p.href}>
                  <Lit text={p.label} terms={terms} />
                </a>
              </li>
            ))}
            {words.map((w) => (
              <li key={w}>
                <span className="find-chip">
                  <Lit text={w} terms={terms} />
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </li>
  );
}

/**
 * The search box and the row of area buttons. While there's a query, the results take the place of the shelves
 * (which stay in the page, hidden, so their doors don't reload).
 */
export default function Explore({
  lang,
  docs,
  jumps,
  intro,
  aside,
  children,
}: {
  lang: Lang;
  docs: Doc[];
  jumps: Jump[];
  /** the heading and words above the search box */
  intro: React.ReactNode;
  /** what stands beside them on a wide screen */
  aside: React.ReactNode;
  children: React.ReactNode;
}) {
  const t = SEARCH_UI[lang];
  const id = useId();
  const box = useRef<HTMLInputElement>(null);
  const query = useSyncExternalStore(listen, readQuery, noQuery);
  const ready = useMemo(() => prepare(docs), [docs]);
  const finds = useMemo(() => search(ready, query), [ready, query]);
  const searching = query.trim().length > 0;

  const ask = (q: string) => {
    writeQuery(q);
    box.current?.focus();
  };

  return (
    <>
      <div className="hub-hero">
        <div className="hub-hero-text">
          {intro}
          <form
            role="search"
            className="seek"
            onSubmit={(e) => {
              e.preventDefault();
              // on a phone, put the keyboard away so the results show
              box.current?.blur();
            }}
          >
            <label htmlFor={`${id}-q`} className="sr-only">
              {t.label}
            </label>
            <svg className="seek-icon" viewBox="0 0 24 24" aria-hidden>
              <circle cx="10.5" cy="10.5" r="6.5" />
              <path d="m15.5 15.5 5 5" />
            </svg>
            <input
              ref={box}
              id={`${id}-q`}
              className="seek-input"
              type="search"
              value={query}
              placeholder={t.placeholder}
              autoComplete="off"
              spellCheck={false}
              enterKeyHint="search"
              onChange={(e) => writeQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Escape" && writeQuery("")}
            />
            {searching && (
              <button
                type="button"
                className="seek-clear"
                aria-label={t.clear}
                onClick={() => ask("")}
              >
                <svg viewBox="0 0 24 24" aria-hidden>
                  <path d="m7 7 10 10M17 7 7 17" />
                </svg>
              </button>
            )}
          </form>
        </div>
        {aside}
      </div>

      <p className="finds-count" role="status">
        {searching && finds.length > 0 ? t.found(finds.length) : ""}
      </p>

      {searching ? (
        finds.length ? (
          <ul className="finds">
            {finds.map((f) => (
              <Result key={f.doc.id} find={f} lang={lang} />
            ))}
          </ul>
        ) : (
          <div className="finds-none">
            <p>{t.none(query.trim())}</p>
            <p className="finds-ideas">
              <span>{t.tryThese}</span>
              {t.ideas.map((idea) => (
                <button
                  key={idea}
                  type="button"
                  className="find-chip"
                  onClick={() => ask(idea)}
                >
                  {idea}
                </button>
              ))}
            </p>
          </div>
        )
      ) : (
        <nav aria-label={t.jumpLabel} className="jumps">
          <ul>
            {jumps.map((j) => (
              <li key={j.id}>
                <a
                  href={`#area-${j.id}`}
                  className="jump"
                  style={{ "--cat": j.color } as React.CSSProperties}
                >
                  <span aria-hidden>{j.emoji}</span>
                  {j.short}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}

      <div hidden={searching}>{children}</div>
    </>
  );
}
