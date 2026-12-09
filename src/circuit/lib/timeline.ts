// Shared, non-React state between the page (scroll, controls) and the render loop (useFrame).
import type { Count, ItemId } from "./content";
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

/** The playground: what is in the gap, how many batteries, whether the switch is on, and a count of changes. */
export const play = {
  item: "spoon" as ItemId,
  cells: 1 as Count,
  on: true,
  changes: 0,
};
/** A pick in the playground. */
export function pickPlay(
  pick: Partial<Pick<typeof play, "item" | "cells" | "on">>,
) {
  Object.assign(play, pick);
  play.changes += 1;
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
