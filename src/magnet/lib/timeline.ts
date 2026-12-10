// Shared, non-React state between the page (scroll, controls) and the render loop (useFrame).
import type { Item } from "./content";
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

/** The playground: which thing on the tray is picked, and whether the magnet has been held over it yet. */
export const play = {
  item: null as Item | null,
  tested: false,
  /** bumped on every pick or test, so the stage can tell a new one from the last */
  stamp: 0,
};

/** A pick in the playground: a new thing is chosen, not yet tested. */
export function pickItem(item: Item) {
  play.item = item;
  play.tested = false;
  play.stamp++;
}

/** The test: the magnet goes over the picked thing. */
export function testItem() {
  play.tested = true;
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
