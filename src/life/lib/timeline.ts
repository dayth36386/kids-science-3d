// Shared, non-React state between the page (scroll, controls) and the render loop (useFrame).
import type { Animal } from "./content";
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

/** The playground: which animal is chosen, how far it has grown (0..4), and whether it grows by itself. */
export const play = {
  animal: "chicken" as Animal,
  g: 0.05,
  auto: false,
};

/** Changes the playground's settings (a function, so components can call it from their handlers). */
export function setPlay(next: Partial<typeof play>) {
  Object.assign(play, next);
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

/** The playground's growth, in hundredths, so the slider follows it while it grows by itself. */
export const growStore = store<number>(5);
