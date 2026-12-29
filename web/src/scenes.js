/** Every section of the site is a view of the same table. A section names its scene; here is what that scene shows. */

/** What a scene asks of the model. What is left out is 0. */
export const CALM = { fill: 1 };
export const STORM = { fill: 1, dark: 1, rain: 1, lid: 1, pay: 1, lit: 1 };
const HELD = { fill: 1, letter: 1, seal: 1 };
const PAID = { ...STORM, letter: 1, seal: 1, tuck: 1 };
const BACK = { fill: 1, take: 1, lid: 1, pay: 1, lit: 1, back: 1, letter: 1, seal: 1, tuck: 1 };

/** Camera: angles, the width and height it sees, what it looks at, and where that sits on the screen. */
const cam = (az, el, wide, tall, at, x = 0.25, y = 0.05) => ({ az, el, wide, tall, at, x, y });
const VILLAGE = [-0.75, 0.5, -0.05];
const CHEST = [1.15, 0.52, 0.45];

/** `paper` is the colour of the table's backdrop, named in the stylesheet. `tall` is the shot for upright screens; without it one is made from `wide`. */
export const SCENES = {
  // First page
  hero: { state: CALM, wide: cam(-7, 11, 8.2, 4.3, [0, 0.95, 0], 0.18, 0.07), tall: cam(-9, 13, 5.1, 7, [0, 1, 0], 0, 0.25), paper: 'sky' },
  donors: { state: { fill: 1, lid: 1 }, wide: cam(-24, 15, 4.5, 2.5, CHEST, 0.2, 0.07), tall: cam(-20, 17, 2.5, 3.6, [1.18, 0.5, 0.5], 0, 0.21), paper: 'sand' },
  homes: { state: { fill: 1, pins: 1 }, wide: cam(20, 19, 5.4, 2.9, VILLAGE, 0.2, 0.05), tall: cam(18, 21, 3.5, 4.4, [-0.8, 0.5, 0], 0, 0.21), paper: 'sage' },
  alert: { state: { ...HELD, pins: 1, dark: 1, rain: 1 }, wide: cam(5, 6, 5.2, 3.1, [0.05, 1.18, 0.2], 0.2, 0.03), tall: cam(4, 7, 2.9, 4.6, [0.1, 1.15, 0.2], 0, 0.2), paper: 'night' },
  paid: { state: PAID, wide: cam(15, 11, 4.5, 2.5, [0.12, 0.52, 0.5], 0.19, 0.06), tall: cam(16, 13, 3.1, 4, [0.2, 0.5, 0.5], 0, 0.21), paper: 'blue' },
  back: { state: BACK, wide: cam(-9, 25, 5, 2.7, [0.5, 0.36, 0.6], 0.2, 0.05), tall: cam(-8, 28, 3.1, 4.2, [0.65, 0.3, 0.7], 0, 0.21), paper: 'tan' },
  who: { state: { fill: 1, lid: 1, pins: 1 }, wide: cam(12, 15, 6, 3.4, [0.15, 0.7, 0.2], 0.25, 0.05), paper: 'sage' },
  globe: { off: true, paper: 'sea' },
  first: { state: PAID, wide: cam(22, 10, 4.9, 2.8, [-0.1, 0.72, 0.5], 0.24, -0.03), paper: 'night' },
  record: { state: { ...HELD, tuck: 1, lid: 1 }, wide: cam(-20, 17, 4.6, 2.6, [0.9, 0.5, 0.5]), paper: 'sand' },
  limits: { state: STORM, wide: cam(-6, 13, 6.4, 3.4, [0, 0.9, 0.1], 0.25), paper: 'sage' },
  build: { state: { ...HELD, dark: 1 }, wide: cam(-13, 6, 3.7, 2.1, [0.2, 1.13, 0.9], 0.25, 0.02), paper: 'night' },
  close: { state: { fill: 1, lid: 1, pins: 1, lit: 1, pay: 1 }, wide: cam(10, 15, 7.4, 3.9, [0, 0.85, 0], 0.18, 0.07), tall: cam(9, 16, 4.9, 6.4, [0, 0.9, 0], 0, 0.24), paper: 'tan' },
  // Judge demo
  check: { state: HELD, wide: cam(-10, 8, 5.6, 3.2, [0.1, 1.15, 0.2]), paper: 'sky' },
  replay: { state: { ...HELD, dark: 1, rain: 1 }, wide: cam(8, 12, 5.6, 3.3, [0.15, 0.95, 0.3], 0.235, 0.02), paper: 'night' },
  made: { state: CALM, wide: cam(-10, 13, 5.6, 3.3, [0.15, 0.9, 0.3], 0.235, 0.02), paper: 'sand' },
  network: { state: PAID, wide: cam(16, 12, 4.8, 2.7, [0.12, 0.55, 0.5]), paper: 'blue' },
  // Chests
  fund: { state: { fill: 1, lid: 1 }, wide: cam(-28, 15, 4.3, 2.4, CHEST, 0.24, 0.06), paper: 'sand' },
  standing: { state: { fill: 1, pins: 1 }, wide: cam(22, 20, 5.2, 2.9, VILLAGE), paper: 'sage' },
  open: { state: { fill: 1, lid: 1 }, wide: cam(-14, 19, 4.3, 2.5, CHEST, 0.23, -0.12), paper: 'blue' },
  books: { state: CALM, wide: cam(-24, 16, 4.6, 2.6, [1.05, 0.52, 0.45]), paper: 'sand' },
  figures: { state: CALM, wide: cam(-8, 24, 4.4, 2.5, [1, 0.45, 0.5]), paper: 'tan' },
  home: { state: { fill: 1, pins: 1 }, wide: cam(22, 14, 4, 2.3, [-0.45, 0.5, 0.35], 0.23), paper: 'sage' },
  drafts: { state: { fill: 1, pins: 1 }, wide: cam(-14, 17, 4.8, 2.7, [-0.6, 0.55, 0.2]), paper: 'tan' },
  donor: { state: { fill: 1, lid: 1, take: 1, back: 1 }, wide: cam(-9, 26, 4.8, 2.6, [0.55, 0.36, 0.6]), paper: 'blue' },
  // Evidence
  really: { state: HELD, wide: cam(-12, 5, 3.7, 2.1, [0.25, 1.14, 0.9], 0.22, 0.02), paper: 'sky' },
  numbers: { state: { ...HELD, pins: 1, dark: 1, rain: 1 }, wide: cam(14, 15, 6, 3.4, [-0.1, 0.95, 0.1], 0.26), paper: 'night' },
  payments: { state: PAID, wide: cam(18, 11, 4.4, 2.5, [0.05, 0.52, 0.5]), paper: 'blue' },
  refusals: { state: { ...HELD, tuck: 1, dark: 1, rain: 1 }, wide: cam(-22, 13, 4.3, 2.5, [1, 0.6, 0.5]), paper: 'tan' },
  alerts: { state: { ...HELD, pins: 1 }, wide: cam(6, 10, 5.4, 3.1, [0, 1.1, 0.2]), paper: 'sage' },
};
for (const s of Object.values(SCENES)) if (s.wide && !s.tall) s.tall = { ...s.wide, wide: s.wide.wide * 0.6, tall: s.wide.tall * 1.55, x: 0, y: 0.21 };
