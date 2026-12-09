// Shared, non-React state between the page (scroll, controls) and the render loop (useFrame).
import type { Hazard } from "./content";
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

/**
 * The safety drill: which hazard is happening, which choice the reader made for Tao (-1 before choosing), and a
 * count of picks, so the stage can start the hazard over each time.
 */
export const play = {
  hazard: "flood" as Hazard,
  choice: -1,
  picks: 0,
};
/** A pick in the playground. */
export function pickPlay(hazard: Hazard, choice: number) {
  if (hazard !== play.hazard) play.picks += 1;
  play.hazard = hazard;
  play.choice = choice;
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
