// Shared, non-React state between the page (scroll, controls) and the render loop (useFrame).
import type { CellPart } from "./content";
import type { KeyName } from "./keys";

export const timeline = {
  scrollY: 0,
  viewport: 1,
  /** scroll positions where each key is fully reached, in order */
  anchors: [{ y: 0, key: "hero" as KeyName }],
  reducedMotion: false,
  /** set from ?k=<key> in development to freeze the stage on one key */
  pinned: null as KeyName | null,
};

/** The playground: which cell part is picked, and whether it has been shown on the cells yet. */
export const play = {
  part: null as CellPart | null,
  shown: false,
  /** bumped on every pick or show, so the stage can tell a new one from the last */
  stamp: 0,
};

/** A pick in the playground: a new part is chosen, not yet shown. */
export function pickPart(part: CellPart) {
  play.part = part;
  play.shown = false;
  play.stamp++;
}

/** The answer: the part lights up on whichever cells have it. */
export function showPart() {
  play.shown = true;
  play.stamp++;
}

type Listener = () => void;
function store<T extends string | number | boolean>(initial: T) {
  const listeners = new Set<Listener>();
  let value = initial;
  return {
    subscribe(fn: Listener) {
      listeners.add(fn);
      return () => {
        listeners.delete(fn);
      };
    },
    get: () => value,
    set(next: T) {
      if (next === value) return;
      value = next;
      listeners.forEach((f) => f());
    },
  };
}

/** Section on screen and which of its steps is showing, encoded as section * 100 + step so it stays a primitive. */
export const stepStore = store<number>(-100);
export const decode = (code: number) => ({
  section: Math.floor(code / 100),
  step: ((code % 100) + 100) % 100,
});
