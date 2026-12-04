/*
 * Search for the home page. Everything is matched after folding: lower case, no spaces or punctuation, and no Thai
 * tone marks, ็ or ์, so a child who leaves them out or puts the wrong one still finds the lesson. English words
 * match from their start ("eclip" finds "eclipse", but "sun" doesn't find "tsunami"); Thai, written without
 * spaces, matches anywhere.
 */

/** One link inside a lesson: a section, or a step of it. */
export type Part = {
  label: string;
  href: string;
  /** folded intro or step text, matched but not shown */
  find: string;
};

/** A lesson as search sees it, in one language. */
export type Doc = {
  id: string;
  live: boolean;
  /** live lessons only */
  href?: string;
  emoji: string;
  name: string;
  blurb: string;
  keywords: string[];
  /** its name and keywords in the other language, so "sun" finds the eclipse lesson on the Thai page too */
  also: string;
  parts: Part[];
  cat: { id: string; emoji: string; short: string; color: string };
  /** folded area name and topics */
  catFind: string;
};

export type Find = {
  doc: Doc;
  score: number;
  /** the folded terms that matched, for highlighting */
  terms: string[];
  /** matching sections and steps, best first */
  parts: Part[];
  /** matching keywords */
  keywords: string[];
};

/** ็ ่ ้ ๊ ๋ ์ and ๆ */
const isMark = (c: string) => {
  const n = c.charCodeAt(0);
  return (n >= 0x0e47 && n <= 0x0e4c) || n === 0x0e46;
};
/** spaces, zero-width spaces and punctuation */
const SKIP =
  /[\s\u200b-\u200d.,!?'"\u2018\u2019\u201c\u201d()[\]\-\u2013\u2014:;/&|]/;
const LATIN = /[a-z0-9]/i;
const THAI = /[\u0e00-\u0e7f]/;

type Folded = {
  text: string;
  /** where each folded letter came from in the original */
  map: number[];
  /** whether a match may begin at each folded letter: any Thai letter, or the first letter of an English word */
  start: boolean[];
};

/** Fold text for matching. */
export function fold(raw: string): Folded {
  let text = "";
  const map: number[] = [];
  const start: boolean[] = [];
  for (let i = 0; i < raw.length; i++) {
    const c = raw[i];
    const at = i;
    let letter = c.toLowerCase()[0];
    // ํา typed as two keys is the same as ำ
    if (c === "\u0e4d" && raw[i + 1] === "\u0e32") {
      letter = "\u0e33";
      i++;
    } else if (isMark(c) || SKIP.test(c)) continue;
    text += letter;
    map.push(at);
    start.push(!LATIN.test(c) || at === 0 || !LATIN.test(raw[at - 1]));
  }
  return { text, map, start };
}

export const folded = (raw: string) => fold(raw).text;

/** Every place the term begins in the folded text where a match may begin. */
function* places(f: Folded, term: string) {
  for (let i = f.text.indexOf(term); i >= 0; i = f.text.indexOf(term, i + 1))
    if (f.start[i]) yield i;
}
const seek = (f: Folded, term: string) => {
  for (const i of places(f, term)) return i;
  return -1;
};

/** Where the terms sit in the original text, as [start, end) ranges, sorted and not overlapping. */
export function marks(raw: string, terms: string[]): [number, number][] {
  const f = fold(raw);
  const out: [number, number][] = [];
  for (const term of terms) {
    if (!term) continue;
    for (const i of places(f, term)) {
      let end = f.map[i + term.length - 1] + 1;
      // keep the tone mark that sits on the last letter
      while (end < raw.length && isMark(raw[end])) end++;
      out.push([f.map[i], end]);
    }
  }
  out.sort((a, b) => a[0] - b[0]);
  return out.reduce<[number, number][]>((all, r) => {
    const last = all.at(-1);
    if (last && r[0] <= last[1]) last[1] = Math.max(last[1], r[1]);
    else all.push([...r]);
    return all;
  }, []);
}

type Ready = {
  doc: Doc;
  name: Folded;
  blurb: Folded;
  keywords: Folded[];
  also: Folded;
  parts: { part: Part; label: Folded }[];
};

/** Fold every doc once, up front. */
export const prepare = (docs: Doc[]): Ready[] =>
  docs.map((doc) => ({
    doc,
    name: fold(doc.name),
    blurb: fold(doc.blurb),
    keywords: doc.keywords.map(fold),
    also: fold(doc.also),
    parts: doc.parts.map((part) => ({ part, label: fold(part.label) })),
  }));

/**
 * A keyword fits a term if the term is in it, or if the keyword sits inside a longer query: "ผีเสื้อสีส้ม" still
 * finds ผีเสื้อ. Inside a query, an English keyword must be 4 letters or more, so "rice" doesn't find "ice".
 */
const holds = (k: Folded, t: string) =>
  seek(k, t) >= 0 ||
  (k.text.length >= (THAI.test(k.text) ? 3 : 4) && t.includes(k.text));

/** How well one term fits one doc; 0 if it isn't there at all. */
function score(r: Ready, t: string): number {
  const name = seek(r.name, t);
  if (name >= 0) return name === 0 ? 120 : 100;
  if (r.keywords.some((k) => holds(k, t))) return 60;
  if (seek(r.also, t) >= 0) return 50;
  if (r.parts.some((p) => seek(p.label, t) >= 0)) return 40;
  if (seek(r.blurb, t) >= 0) return 25;
  if (r.parts.some((p) => p.part.find.includes(t))) return 15;
  if (r.doc.catFind.includes(t)) return 8;
  return 0;
}

function run(ready: Ready[], terms: string[]): Find[] {
  const finds: (Find & { weakest: number })[] = [];
  for (const r of ready) {
    const scores = terms.map((t) => score(r, t));
    const weakest = Math.min(...scores);
    if (!weakest) continue;
    const named = (p: Ready["parts"][number]) =>
      terms.some((t) => seek(p.label, t) >= 0);
    const parts = [
      ...r.parts.filter(named),
      ...r.parts.filter(
        (p) => !named(p) && terms.some((t) => p.part.find.includes(t)),
      ),
    ]
      .map((p) => p.part)
      // steps of one section share its link: list each name once
      .filter((p, i, all) => all.findIndex((q) => q.label === p.label) === i);
    const keywords = r.doc.keywords.filter((_, i) =>
      terms.some((t) => holds(r.keywords[i], t)),
    );
    const total = scores.reduce((a, b) => a + b, 0);
    finds.push({
      doc: r.doc,
      score: total + (r.doc.live ? 5 : 0) + Math.min(parts.length, 4),
      terms,
      parts,
      keywords,
      weakest,
    });
  }
  // when some lessons are really about it, leave out those that only share an area with it
  const sure = finds.some((f) => f.weakest >= 25);
  return finds
    .filter((f) => !sure || f.weakest >= 15)
    .sort((a, b) => b.score - a.score);
}

/**
 * Lessons that match the query, best first. The whole query is tried first with its spaces taken out (Thai is
 * written without spaces, and a child might put one in the middle of a word); if that finds nothing, each word
 * must match somewhere in the lesson.
 */
export function search(ready: Ready[], query: string): Find[] {
  const whole = folded(query);
  if (!whole) return [];
  const finds = run(ready, [whole]);
  if (finds.length) return finds;
  const words = query.split(/\s+/).map(folded).filter(Boolean);
  return words.length > 1 ? run(ready, words) : [];
}
