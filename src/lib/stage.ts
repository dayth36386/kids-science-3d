/**
 * What every lesson's 3D stage does to keep its words readable: frame the subject in the part of the screen
 * the text leaves free, and keep the floating labels off the text, the header and each other.
 *
 * Each lesson's page lays out the same way (see "side" in its globals.css): on a screen wider than it is tall
 * the text sits on the left beside the subject; on an upright screen it sits at the bottom, below it. Anything
 * a label must not cover is marked `data-keepout` in the page: the header, headings, step cards and so on.
 */
import type { PerspectiveCamera } from "three";

/** A rectangle on the screen, in CSS pixels. */
type Box = { x0: number; y0: number; x1: number; y1: number };
const overlaps = (a: Box, b: Box) =>
  a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;

/** The same test as the `side` variant in each lesson's CSS: text beside the subject rather than below it. */
export const isSide = (width: number, height: number) =>
  width >= 560 && width >= height;

/* ------------------------------------------------------------------ framing */

/**
 * The part of the screen the subject is framed in, in CSS pixels from the top: from under the header down to
 * the bottom of the screen, or on an upright screen down to where the text block starts. Measured from the page
 * every frame and eased, so the subject settles smoothly as text comes and goes.
 */
const view = { top: 0, bottom: 0, height: 0 };

export function measureView(height: number, side: boolean, dt: number) {
  const brand = document.querySelector("header a");
  const top = brand ? brand.getBoundingClientRect().bottom + 8 : 0;
  let bottom = height;
  if (!side) {
    // the text block that has settled at the foot of the screen; one scrolling away up the screen doesn't count
    document.querySelectorAll("main .reading").forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.height === 0 || r.top >= height || r.bottom < 0.7 * height) return;
      bottom = Math.min(bottom, r.top - 10);
    });
    // a very tall block of text has a card of its own, and the subject carries on behind it
    bottom = Math.max(bottom, top + 0.4 * (height - top));
  }
  if (view.height !== height) {
    view.top = top;
    view.bottom = bottom;
    view.height = height;
  }
  const k = 1 - Math.exp(-dt * 3);
  view.top += (top - view.top) * k;
  view.bottom += (bottom - view.bottom) * k;
}

/**
 * How much further back than its key the camera stands, so the subject fits the room it has. Keys are framed
 * for the full height of a wide screen. `upright` scales the step back on an upright screen, where the keys'
 * margins round the subject are room a small screen can't spare.
 */
export function pullBackFor(
  width: number,
  height: number,
  side: boolean,
  upright = 0.9,
) {
  const room = view.bottom - view.top;
  const k = height / room;
  if (side) return k * (1 + Math.max(0, 1.7 - width / height) * 0.35);
  return k * upright * Math.max(1, 0.9 / (width / room));
}

/** Moves the middle of the picture to the middle of the room: under the header, and above any text. */
export function centreView(
  camera: PerspectiveCamera,
  width: number,
  height: number,
) {
  const shiftY = Math.round(height / 2 - (view.top + view.bottom) / 2);
  const v = camera.view;
  if (
    !v ||
    v.offsetY !== shiftY ||
    v.fullWidth !== width ||
    v.fullHeight !== height
  )
    camera.setViewOffset(width, height, 0, shiftY, width, height);
}

/* ------------------------------------------------------------------ labels */

/** A label to draw this frame: where its point lands on the screen, and how much the scene wants it shown. */
export type LabelSpot = {
  el: HTMLElement;
  x: number;
  y: number;
  opacity: number;
  /** the label sits just above its point, a little clear of it, rather than centred on it */
  above?: boolean;
};

/**
 * Where a label may slide to when its own spot is taken, nearest first: up or down a line, then to either side,
 * then the corners, then further up or down. In steps of the label's own height and half its width.
 */
const SLIDES: [number, number][] = [
  [0, 0],
  [0, -1],
  [0, 1],
  [-1, 0],
  [1, 0],
  [-1, -1],
  [1, -1],
  [-1, 1],
  [1, 1],
  [0, -2],
  [0, 2],
];
/** room left round text and between labels */
const CLEAR = 6;
/** room between a label set above its point and the point */
const ABOVE = 8;

/** how far a label has slid from its point, how much it shows, and where it was last drawn clear of everything */
type Slide = {
  x: number;
  y: number;
  a: number;
  shown: boolean;
  px: number;
  py: number;
};
const slides = new WeakMap<HTMLElement, Slide>();
const blocks: Box[] = [];
const placed: Box[] = [];

/**
 * Draws the labels, the first ones given getting first pick of the room. Each sits at its point, but never
 * covers text on the page or another label: it slides a little way to the nearest clear spot, and if there is
 * none it fades out until there is.
 */
export function fitLabels(
  spots: LabelSpot[],
  width: number,
  height: number,
  dt: number,
) {
  const ease = 1 - Math.exp(-dt * 12);
  const fade = 1 - Math.exp(-dt * 9);

  // read everything from the page before writing anything to it
  blocks.length = 0;
  document.querySelectorAll("[data-keepout]").forEach((el) => {
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.bottom < 0 || r.top > height) return;
    blocks.push({
      x0: r.left - CLEAR,
      y0: r.top - CLEAR,
      x1: r.right + CLEAR,
      y1: r.bottom + CLEAR,
    });
  });
  const sizes = spots.map(({ el, opacity }) =>
    opacity < 0.01 ? null : [el.offsetWidth, el.offsetHeight],
  );
  placed.length = 0;

  spots.forEach(({ el, x, y, opacity, above }, n) => {
    let slide = slides.get(el);
    if (!slide) {
      slide = { x: 0, y: 0, a: 0, shown: false, px: 0, py: 0 };
      slides.set(el, slide);
    }
    const size = sizes[n];
    if (!size) {
      el.style.visibility = "hidden";
      slide.shown = false;
      slide.a = 0;
      return;
    }
    const [w, h] = size;
    // where the label's middle goes: on its point, kept on screen from side to side
    const ax = Math.min(Math.max(x, w / 2 + 8), width - w / 2 - 8);
    const ay = above ? y - h / 2 - ABOVE : y;

    let tx = 0;
    let ty = 0;
    let clear = false;
    for (const [i, j] of SLIDES) {
      const cx = Math.min(
        Math.max(ax + i * (w / 2 + CLEAR * 2), w / 2 + 8),
        width - w / 2 - 8,
      );
      const cy = ay + j * (h + CLEAR);
      const box = {
        x0: cx - w / 2,
        y0: cy - h / 2,
        x1: cx + w / 2,
        y1: cy + h / 2,
      };
      if (box.y0 < 4 || box.y1 > height - 4) continue;
      if (blocks.some((b) => overlaps(box, b))) continue;
      if (placed.some((b) => overlaps(box, b))) continue;
      tx = cx - ax;
      ty = cy - ay;
      clear = true;
      placed.push({
        x0: box.x0 - CLEAR,
        y0: box.y0 - CLEAR,
        x1: box.x1 + CLEAR,
        y1: box.y1 + CLEAR,
      });
      break;
    }

    // a label that has just appeared starts where it belongs; one already showing glides there
    if (!slide.shown) {
      slide.x = tx;
      slide.y = ty;
      slide.shown = true;
    } else if (clear) {
      slide.x += (tx - slide.x) * ease;
      slide.y += (ty - slide.y) * ease;
    }
    // with nowhere clear to go, a label stays where it was last drawn while it fades, rather than follow its
    // point (an animal swimming, say) in under the words
    if (clear) {
      slide.px = ax + slide.x;
      slide.py = ay + slide.y;
    }
    slide.a += ((clear ? 1 : 0) - slide.a) * fade;

    const shown = opacity * slide.a;
    el.style.visibility = shown < 0.01 ? "hidden" : "visible";
    el.style.opacity = shown.toFixed(3);
    el.style.transform = `translate3d(${slide.px}px, ${slide.py}px, 0) translate(-50%, -50%)`;
  });
}
