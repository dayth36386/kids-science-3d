/**
 * Where everything stands in the lab, in metres. The floor is y = 0 and the reader looks from +z towards -z, at one
 * long bench under the windows. In the order the lesson tells them, left to right: the microscope, the dish of pond
 * water, the animal cell on its stand, the plant cell, the cells shaped for their jobs, and the row from a cell to a
 * whole plant.
 */
export type V3 = [number, number, number];

/** the top of the bench */
export const BENCH_Y = 0.9;
export const BENCH_FROM = -2.2;
export const BENCH_TO = 20.5;
export const BENCH_D = 1.7;

/* the microscope, side on, its eyepiece leaning towards the reader */
export const SCOPE: V3 = [0, BENCH_Y, -0.1];
/* the glass dish of pond water and the single cells swimming in it */
export const DISH: V3 = [2.6, BENCH_Y, 0.1];
export const DISH_R = 0.55;
/* the animal cell model on a round stand; the model's open side faces up and towards the reader */
export const ANIMAL: V3 = [6.2, BENCH_Y + 0.16, 0];
export const ANIMAL_SCALE = 1.25;
/* the plant cell, built in code: a box with its front wall see-through */
export const PLANT: V3 = [10.2, BENCH_Y + 0.75, 0];
export const PLANT_W = 2.1;
export const PLANT_H = 1.3;
export const PLANT_D = 1.3;
/* red blood cell, nerve cell and muscle cell on little stands */
export const SHAPES: V3 = [13.9, BENCH_Y, 0];
/* cell, tissue, leaf, plant in a row */
export const LEVELS: V3 = [17.6, BENCH_Y, 0];
