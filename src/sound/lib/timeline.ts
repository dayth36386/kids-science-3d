// Shared, non-React state between the page (scroll, controls) and the render loop (useFrame).
import type { LengthId, PluckId } from "./content";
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

/** The playground: how long the string is, how hard it was plucked, and a count of plucks so far. */
export const play = {
  length: "mid" as LengthId,
  pluck: "soft" as PluckId,
  plucks: 0,
};
/** A pick in the playground: the string is set and plucked again. */
export function pickPlay(pick: Partial<Pick<typeof play, "length" | "pluck">>) {
  Object.assign(play, pick);
  play.plucks += 1;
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
