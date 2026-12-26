// Static portraits have separate, motion-aware object companions.
// Run with node scripts/art/fields.mjs. Reuse the site's pixel renderer.
import {
  render,
  bg,
  box,
  line,
  poly,
  panel,
  orb,
  bead,
  check,
  coin,
  cube,
  pages,
  cog,
  sparkle,
  group,
  oval,
  round,
  ink,
  cream,
  white,
  gold,
  orange,
  lemon,
  blue,
  violet,
  lilac,
  ruby,
  cyan,
  sea,
  mint,
  jade,
  night,
  pink,
  red,
  steel,
} from "./lessons.mjs";
function shield(x, y) {
  for (const [r, c] of [
    [28, ink],
    [24, cyan],
    [20, sea],
  ]) {
    poly(
      c,
      x - r,
      y - r + 6,
      x,
      y - r,
      x + r,
      y - r + 6,
      x + r,
      y + 5,
      x + 14,
      y + r - 3,
      x,
      y + r + 6,
      x - 14,
      y + r - 3,
      x - r,
      y + 5,
    );
  }
  check(x - 14, y, white);
}
function atom(x, y) {
  for (const sign of [1, -1]) {
    for (let i = 0; i < 200; i++) {
      const a = (Math.PI * i) / 100,
        u = Math.round(28 * Math.sin(a) + 10 * Math.cos(a)),
        v = Math.round(26 * Math.sin(a) - 10 * Math.cos(a)) * sign;
      box(x + u, y + v, 3, 3, lilac);
    }
  }
  bead(x, y, 13, violet, night);
  bead(x + 23, y + 15, 6, cyan, blue);
  bead(x - 25, y + 17, 6, pink, ruby);
}
function lock(x, y) {
  for (const [r, c] of [
    [20, ink],
    [17, lemon],
    [12, orange],
    [9, ink],
  ])
    orb(x, y - 12, r, c);
  panel(x - 25, y - 9, 50, 37, gold, orange);
  orb(x, y + 4, 6, ink);
  box(x - 3, y, 7, 18, ink);
}
function candy(x, y) {
  for (const s of [1, -1]) {
    poly(ink, x, y, x + s * 32, y - 20, x + s * 32, y + 20);
    poly(red, x, y, x + s * 29, y - 14, x + s * 29, y + 14);
  }
  bead(x, y, 22, cream, orange);
  orb(x, y, 14, ruby);
  orb(x - 2, y - 2, 10, pink);
  orb(x - 5, y - 5, 5, white);
}
function chart(x, y) {
  panel(x - 32, y - 29, 64, 57, night, steel);
  for (let i = 0; i < 5; i++) {
    let h = [13, 21, 15, 31, 38][i];
    box(x - 25 + i * 11, y + 17 - h, 8, h, [cyan, mint, orange, gold, pink][i]);
    box(x - 25 + i * 11, y + 17 - h, 8, 3, cream);
  }
}
function door(x, y) {
  panel(x - 25, y - 31, 50, 64, sea, cyan);
  poly(ink, x - 16, y - 24, x + 16, y - 24, x + 16, y + 30, x - 16, y + 30);
  poly(gold, x - 16, y - 24, x + 6, y - 19, x + 6, y + 37, x - 16, y + 29);
  box(x - 3, y, 6, 6, ink);
}
function horn(x, y) {
  panel(x - 15, y + 3, 15, 30, gold, orange);
  poly(ink, x - 24, y - 13, x + 24, y - 30, x + 24, y + 25, x - 24, y + 10);
  poly(pink, x - 22, y - 9, x + 20, y - 24, x + 20, y + 19, x - 22, y + 7);
  panel(x - 30, y - 12, 17, 24, cream, orange);
  for (let a of [-1, 0, 1])
    line(x + 29, y - 2 + a * 10, x + 36, y - 2 + a * 17, lemon, 3);
}
function target(x, y) {
  for (let r = 30; r > 0; r -= 6)
    orb(x, y, r, [red, cream, ruby, white, ink][r / 6 - 1]);
  line(x, y, x + 31, y - 31, ink, 6);
  line(x + 1, y, x + 31, y - 30, gold, 3);
  poly(
    mint,
    x + 20,
    y - 19,
    x + 22,
    y - 31,
    x + 33,
    y - 39,
    x + 32,
    y - 30,
    x + 41,
    y - 31,
    x + 33,
    y - 20,
  );
}
function seed(x, y) {
  line(x - 2, y - 12, x - 2, y + 19, mint, 5);
  oval(x - 29, y - 19, 29, 18, jade);
  oval(x, y - 30, 28, 23, mint);
  line(x - 21, y - 14, x - 3, y - 7, mint, 3);
  line(x + 3, y - 10, x + 22, y - 26, jade, 3);
  panel(x - 19, y + 9, 38, 24, orange, ruby);
  panel(x - 24, y + 4, 48, 11, gold, orange);
}
function bubbles(x, y) {
  box(x - 32, y - 28, 2, 55, cream);
  box(x - 32, y + 26, 65, 2, cream);
  for (const [dx, dy, r, c] of [
    [-20, 15, 6, gold],
    [0, 6, 12, mint],
    [4, -20, 6, pink],
    [22, -11, 14, blue],
    [21, 18, 7, orange],
    [-17, -10, 8, violet],
  ])
    bead(x + dx, y + dy, r, c, night);
}
function list(x, y) {
  pages(x - 23, y - 30, 46, 63);
  panel(x - 12, y - 34, 24, 12, cyan, sea);
  check(x - 6, y + 13);
}
function pulse(x, y) {
  const dots = [
    [-32, 0],
    [-18, 0],
    [-12, -8],
    [-6, 7],
    [0, -28],
    [7, 24],
    [13, 0],
    [29, 0],
  ];
  panel(x - 36, y - 33, 72, 66, night, steel);
  dots
    .slice(1)
    .forEach(([u, v], i) =>
      line(x + dots[i][0], y + dots[i][1], x + u, y + v, mint, 3),
    );
}
function candle(x, y) {
  panel(x - 32, y - 27, 64, 55, night, steel);
  for (let i = 0; i < 5; i++) {
    const dx = x - 24 + i * 12,
      dy = y + [10, -2, 5, -8, -12][i],
      col = i % 2 ? pink : mint;
    line(dx, dy - 11, dx, dy + 11, col, 2);
    box(dx - 4, dy - 6, 9, 13, col);
    box(dx - 4, dy - 6, 9, 2, white);
  }
}
function pointer(x, y) {
  for (const [t, col] of [
    [1, ink],
    [0.84, cream],
  ]) {
    const shape = [
      [-20, -30],
      [-20, 21],
      [-5, 11],
      [6, 33],
      [19, 27],
      [8, 6],
      [27, 6],
    ];
    poly(
      col,
      ...shape.flatMap(([u, v]) => [
        x + Math.round(t * u),
        y + Math.round(t * v),
      ]),
    );
  }
  for (const [dx, dy] of [
    [-12, 0],
    [0, -10],
    [10, -9],
  ])
    line(
      x - 20 + dx,
      y - 28 + dy,
      x - 20 + dx * 1.6,
      y - 28 + dy * 1.6,
      lemon,
      3,
    );
}
function interference(x, y) {
  panel(x - 33, y - 25, 66, 50, night, steel);
  for (let i = -28; i < 28; i++) {
    box(x + i, y + Math.round(16 * Math.sin(i * 0.17)), 2, 3, cyan);
    box(x + i, y + Math.round(8 * Math.cos(i * 0.29)), 2, 3, pink);
  }
}
const rows = [
  [
    "esther-duflo",
    "test-a-timing-barrier",
    "duflo-fertilizer",
    "The timing of a choice",
    6,
    seed,
    list,
  ],
  [
    "robert-shiller",
    "compare-market-survey-groups",
    "shiller-crash",
    "Survey responses",
    2,
    candle,
    list,
  ],
  [
    "jim-simons",
    "check-independent-data",
    "simons-data",
    "Independent observations",
    5,
    bubbles,
    candle,
  ],
  [
    "jay-gambetta",
    "extrapolate-noise",
    "gambetta-extrapolation",
    "Noise in measurements",
    7,
    interference,
    atom,
  ],
  [
    "philip-kotler",
    "audit-segment-margin",
    "kotler-marketing-audit",
    "Segment margins",
    1,
    target,
    chart,
  ],
  [
    "don-norman",
    "test-interface-signifiers",
    "norman-signifiers",
    "Finding a control",
    4,
    pointer,
    door,
  ],
  [
    "bruce-schneier",
    "measure-security-outcomes",
    "schneier-perception",
    "A shield under review",
    2,
    shield,
    chart,
  ],
  [
    "john-preskill",
    "compare-quantum-workloads",
    "preskill-depth",
    "Circuit depth",
    1,
    atom,
    (x, y) => cog(x, y, lilac, violet),
  ],
  [
    "dustin-moody",
    "separate-migration-evidence",
    "moody-transition",
    "Signed delivery",
    5,
    lock,
    (x, y) => cube(x, y, orange, ruby, gold),
  ],
  [
    "warren-buffett",
    "separate-reinvestment",
    "buffett-sees",
    "Candy shop earnings",
    0,
    candy,
    coin,
  ],
  [
    "aswath-damodaran",
    "match-cash-flows",
    "damodaran-hurdle",
    "Cash flows",
    4,
    chart,
    coin,
  ],
  [
    "jeff-bezos",
    "test-reversibility",
    "bezos-speed",
    "The reversible door",
    3,
    door,
    (x, y) => cube(x, y, gold, orange, cream),
  ],
  [
    "seth-godin",
    "choose-a-viable-audience",
    "godin-viable-audience",
    "Finding an audience",
    6,
    horn,
    seed,
  ],
  [
    "april-dunford",
    "identify-real-alternatives",
    "dunford-alternatives",
    "The real alternative",
    1,
    target,
    door,
  ],
  [
    "paul-graham",
    "onboard-users-manually",
    "graham-manual",
    "First customers",
    5,
    seed,
    (x, y) => cog(x, y, gold, orange),
  ],
  [
    "hans-rosling",
    "compare-income-distributions",
    "rosling-income",
    "Income distribution",
    3,
    bubbles,
    chart,
  ],
  [
    "atul-gawande",
    "check-before-after-evidence",
    "gawande-checklists",
    "A team checklist",
    2,
    list,
    pulse,
  ],
  [
    "eric-topol",
    "distinguish-detection-outcomes",
    "topol-detection",
    "Follow the outcome",
    7,
    pulse,
    bubbles,
  ],
];
for (const [id, lesson, article, title, theme, symbol, second] of rows) {
  for (const [i, [dir, key]] of [
    ["art", id],
    ["lessons", lesson],
    ["stories", article],
  ].entries()) {
    render(
      key,
      title,
      () => {
        bg((theme + (i === 2 ? 3 : 0)) % 8, ["ridge", "town", "shelf"][i]);
        group("float", () => symbol(i === 0 ? 72 : i === 1 ? 40 : 103, 46));
        if (i) group("drift", () => second(i === 1 ? 107 : 38, 46));
        group("glow", () => {
          sparkle(16, 15, lemon, 3);
          sparkle(124, 79, white, 3);
          sparkle(82, 9, cream, 2);
        });
      },
      new URL("../../public/" + dir + "/", import.meta.url),
    );
  }
}
