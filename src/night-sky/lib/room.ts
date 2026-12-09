// The hilltop the lesson happens on, and the sky over it. Units are metres on the ground; the sky is a ball so
// far away that it moves with the camera. North is -z, east is +x, south is +z and west is -x.

export type V3 = [number, number, number];

const rad = (d: number) => (d * Math.PI) / 180;

/** Where in Thailand the sky is seen from: about the latitude of Bangkok and Ayutthaya. */
export const LATITUDE = 14;

/** Where the reader stands to look at the sky: the top of the hill, at eye height. */
export const EYE: V3 = [0, 1.45, 0];

/* ------------------------------------------------------------------ the ground */

/** The river down on the plain to the east, flowing south, where the krathong float on the night of the full moon. */
export const RIVER = { x: 36, wiggle: 6, width: 8, y: -9.9 };
export const riverX = (z: number) =>
  RIVER.x + RIVER.wiggle * Math.sin(z * 0.045 + 0.6);

/** The hill: a broad, rounded top, falling away to the rice fields on every side, and the river's channel. */
export function groundY(x: number, z: number) {
  const r = Math.hypot(x, z * 0.85);
  const hill = 9 * Math.exp(-(r * r) / 380);
  const ripple =
    0.35 * Math.sin(x * 0.21 + 1.3) * Math.cos(z * 0.17 - 0.4) +
    0.2 * Math.sin(x * 0.07 - z * 0.05);
  const across = (x - riverX(z)) / (RIVER.width * 0.75);
  const channel = 1.7 * Math.exp(-across * across);
  return hill - 9 + ripple * Math.min(1, r / 14) - channel;
}

/** The big old tree down the slope to the north-west, whose low branch the owl likes to sit on. */
export const TREE: V3 = [-8.6, groundY(-8.6, -6.4), -6.4];
export const BRANCH: V3 = [-7.5, TREE[1] + 2.35, -5.55];

/** The low table by the mat, with the lamp-and-ball model of the Sun, Earth and Moon on it. */
export const TABLE: V3 = [1.7, groundY(1.7, 1.3), 1.3];
export const TABLE_H = 0.72;
/** The model on the table: the lamp is the Sun, the blue ball Earth, and the small grey one the Moon on its arm. */
export const MODEL = {
  lamp: [TABLE[0] - 0.62, TABLE[1] + TABLE_H + 0.16, TABLE[2]] as V3,
  earth: [TABLE[0] + 0.2, TABLE[1] + TABLE_H + 0.16, TABLE[2]] as V3,
  earthR: 0.085,
  moonR: 0.04,
  arm: 0.34,
};

/** The telescope on its low tripod by the mat, pointing up to the south-east (kept below eye level, out of the sky). */
export const SCOPE: V3 = [-1.9, groundY(-1.9, 2.1), 2.1];

/** Where the Moon sits on the model's arm at a moment of the month (0 new moon, 0.5 full moon). */
export function modelMoon(phase: number): V3 {
  // new moon is between Earth and the lamp, full moon on the far side; the Moon goes round anticlockwise seen from
  // above, the way the real one does seen from above the North Pole
  const a = Math.PI + phase * Math.PI * 2;
  return [
    MODEL.earth[0] + Math.cos(a) * MODEL.arm,
    MODEL.earth[1],
    MODEL.earth[2] - Math.sin(a) * MODEL.arm,
  ];
}

/* ------------------------------------------------------------------ the sky */

/** How far away the sky is drawn: everything on it moves with the camera, so it looks endlessly far. */
export const SKY_R = 700;
/** The Moon is drawn nearer than the stars, and about four times as big as it really looks, so its shape shows. */
export const MOON_SKY = { dist: 320, r: 6.4 };

/** A direction on the sky from a compass bearing (degrees from north, round through east) and height above the horizon. */
export function skyDir(az: number, alt: number): V3 {
  return [
    Math.cos(rad(alt)) * Math.sin(rad(az)),
    Math.sin(rad(alt)),
    -Math.cos(rad(alt)) * Math.cos(rad(az)),
  ];
}

/**
 * A star's place on the celestial sphere, in the sky's own frame: x towards right ascension 0h, y towards 6h and z
 * towards the north celestial pole. `skyMatrix` turns that frame into the sky over the hill.
 */
export function celestial(raHours: number, dec: number): V3 {
  const a = (raHours / 12) * Math.PI;
  const d = rad(dec);
  return [Math.cos(d) * Math.cos(a), Math.cos(d) * Math.sin(a), Math.sin(d)];
}

/**
 * The 3×3 turn (row by row) from the sky's own frame to the sky over the hill at local sidereal time `lst` hours:
 * a star's hour angle is lst minus its right ascension, and it is seen from the latitude above.
 */
export function skyMatrix(lst: number): number[] {
  const L = (lst / 12) * Math.PI;
  const f = rad(LATITUDE);
  const cL = Math.cos(L);
  const sL = Math.sin(L);
  // to the hour-angle frame: x towards the meridian, y towards the west, z the pole
  const A = [cL, sL, 0, sL, -cL, 0, 0, 0, 1];
  // from the hour-angle frame to the ground: east is +x, up is +y, north is -z
  const B = [
    0,
    -1,
    0,
    Math.cos(f),
    0,
    Math.sin(f),
    Math.sin(f),
    0,
    -Math.cos(f),
  ];
  const M: number[] = [];
  for (let r = 0; r < 3; r++)
    for (let c = 0; c < 3; c++)
      M.push(
        B[r * 3] * A[c] + B[r * 3 + 1] * A[3 + c] + B[r * 3 + 2] * A[6 + c],
      );
  return M;
}

/* ------------------------------------------------------------------ the stars */

/** The bright stars the lesson names or joins up: right ascension (hours), declination (degrees) and magnitude. */
export const STARS = {
  betelgeuse: [5.919, 7.41, 0.5],
  rigel: [5.242, -8.2, 0.13],
  bellatrix: [5.419, 6.35, 1.64],
  saiph: [5.796, -9.67, 2.06],
  alnitak: [5.679, -1.94, 1.77],
  alnilam: [5.604, -1.2, 1.69],
  mintaka: [5.533, -0.3, 2.23],
  meissa: [5.585, 9.93, 3.39],
  sirius: [6.752, -16.72, -1.46],
  aldebaran: [4.599, 16.51, 0.86],
  alcyone: [3.791, 24.11, 2.87],
  atlas: [3.819, 24.05, 3.62],
  electra: [3.748, 24.11, 3.7],
  maia: [3.763, 24.37, 3.87],
  merope: [3.772, 23.95, 4.18],
  taygeta: [3.754, 24.47, 4.3],
  dubhe: [11.062, 61.75, 1.79],
  merak: [11.031, 56.38, 2.37],
  phecda: [11.897, 53.69, 2.44],
  megrez: [12.257, 57.03, 3.31],
  alioth: [12.9, 55.96, 1.77],
  mizar: [13.399, 54.93, 2.27],
  alkaid: [13.792, 49.31, 1.86],
  polaris: [2.53, 89.26, 1.98],
  antares: [16.49, -26.43, 1.06],
  graffias: [16.091, -19.81, 2.62],
  dschubba: [16.006, -22.62, 2.29],
  piSco: [15.981, -26.11, 2.89],
  sigmaSco: [16.353, -25.59, 2.89],
  tauSco: [16.598, -28.22, 2.82],
  epsSco: [16.836, -34.29, 2.29],
  muSco: [16.864, -38.05, 3.0],
  zetaSco: [16.91, -42.36, 3.62],
  etaSco: [17.203, -43.24, 3.33],
  sargas: [17.622, -43.0, 1.86],
  iotaSco: [17.793, -40.13, 3.0],
  kappaSco: [17.708, -39.03, 2.39],
  shaula: [17.56, -37.1, 1.62],
  lesath: [17.513, -37.3, 2.7],
  acrux: [12.443, -63.1, 0.77],
  mimosa: [12.795, -59.69, 1.25],
  gacrux: [12.519, -57.11, 1.64],
  deltaCru: [12.252, -58.75, 2.79],
  rigilKent: [14.66, -60.83, -0.27],
  hadar: [14.064, -60.37, 0.61],
  altair: [19.846, 8.87, 0.76],
  vega: [18.616, 38.78, 0.03],
} satisfies Record<string, [number, number, number]>;
export type StarId = keyof typeof STARS;

/** Other bright stars, so the sky has its real landmarks even where the lesson doesn't stop. */
export const BRIGHT: [number, number, number][] = [
  [14.261, 19.18, -0.05],
  [5.278, 46.0, 0.08],
  [7.655, 5.22, 0.34],
  [13.42, -11.16, 0.97],
  [20.69, 45.28, 1.25],
  [6.399, -52.7, -0.74],
  [22.961, -29.62, 1.16],
  [10.139, 11.97, 1.4],
  [7.755, 28.03, 1.14],
  [7.577, 31.89, 1.58],
  [1.629, -57.24, 0.46],
  [0.675, 56.54, 2.24],
  [0.153, 59.15, 2.28],
  [0.945, 60.72, 2.47],
  [1.43, 60.24, 2.68],
  [1.907, 63.67, 3.37],
  [19.921, -26.3, 2.05],
  [18.403, -34.38, 1.85],
  [18.921, -26.3, 2.02],
  [5.438, 28.61, 1.65],
  [9.22, -69.72, 1.68],
  [8.159, -47.34, 1.83],
  [3.405, 49.86, 1.79],
  [2.12, 42.33, 2.1],
  [0.14, 29.09, 2.07],
];

/** The stars each constellation's lines join, pair by pair. */
export const FIGURES = {
  orion: [
    ["meissa", "betelgeuse"],
    ["meissa", "bellatrix"],
    ["betelgeuse", "alnitak"],
    ["bellatrix", "mintaka"],
    ["alnitak", "saiph"],
    ["mintaka", "rigel"],
  ],
  belt: [
    ["alnitak", "alnilam"],
    ["alnilam", "mintaka"],
  ],
  pleiades: [
    ["alcyone", "atlas"],
    ["alcyone", "electra"],
    ["alcyone", "maia"],
    ["alcyone", "merope"],
    ["maia", "taygeta"],
  ],
  dipper: [
    ["alkaid", "mizar"],
    ["mizar", "alioth"],
    ["alioth", "megrez"],
    ["megrez", "dubhe"],
    ["dubhe", "merak"],
    ["merak", "phecda"],
    ["phecda", "megrez"],
  ],
  // follow the two stars at the end of the dipper and they point to the Pole Star
  pointers: [["dubhe", "polaris"]],
  scorpius: [
    ["graffias", "dschubba"],
    ["dschubba", "piSco"],
    ["dschubba", "sigmaSco"],
    ["sigmaSco", "antares"],
    ["antares", "tauSco"],
    ["tauSco", "epsSco"],
    ["epsSco", "muSco"],
    ["muSco", "zetaSco"],
    ["zetaSco", "etaSco"],
    ["etaSco", "sargas"],
    ["sargas", "iotaSco"],
    ["iotaSco", "kappaSco"],
    ["kappaSco", "shaula"],
    ["shaula", "lesath"],
  ],
  crux: [
    ["gacrux", "acrux"],
    ["mimosa", "deltaCru"],
  ],
} satisfies Record<string, [StarId, StarId][]>;
export type Figure = keyof typeof FIGURES;

/** The middle of the Milky Way (towards Sagittarius), and the pole of its band. */
export const GALAXY_CENTRE = celestial(17.761, -28.94);
export const GALAXY_POLE = celestial(12.857, 27.13);
