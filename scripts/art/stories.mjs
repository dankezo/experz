// Run with node scripts/art/stories.mjs. Pixels and terrain are shared with lessons.
import { mkdirSync } from "node:fs";
import {
  render,
  bg,
  random,
  dot,
  box,
  round,
  oval,
  line,
  poly,
  sparkle,
  flecks,
  panel,
  group,
  orb,
  bead,
  star,
  pages,
  check,
  cog,
  digit,
  cube,
  photo,
  book,
  arrowLoop,
  coin,
  wheel,
  d,
  m,
  l,
  g,
  b,
  ink,
  cream,
  white,
  gold,
  peach,
  plum,
  violet,
  lilac,
  red,
  ruby,
  orange,
  lemon,
  brown,
  cyan,
  ice,
  blue,
  sea,
  mint,
  jade,
  steel,
  silver,
  night,
  sky,
  pink,
} from "./lessons.mjs";
const out = new URL("../../public/stories/", import.meta.url);
mkdirSync(out, { recursive: true });
function story(id, title, theme, place, paint) {
  render(
    id,
    title,
    () => {
      bg(theme, place);
      paint();
    },
    out,
  );
}
const float = (fn) => group("float", fn),
  glow = (fn) => group("glow", fn);
function flash(...pts) {
  glow(() => {
    for (let j = 0; j < pts.length; j += 2)
      sparkle(pts[j], pts[j + 1], white, 3);
  });
}
function stroke(x, y, u, v, t, c) {
  line(x - t, y - t, u - t, v - t, ink, t * 2 + 1);
  line(x - t + 2, y - t + 2, u - t + 2, v - t + 2, c, t * 2 - 3);
}
function face(x, y, w, h, c, s) {
  panel(x, y, w, h, c, s);
  round(x + 5, y + 5, w - 11, h - 13, 4, night);
  box(x + w - 13, y + h - 6, 5, 2, cream);
}
function xmark(x, y, r = 6, c = red) {
  line(x - r - 2, y - r - 2, x + r - 2, y + r - 2, ink, 6);
  line(x + r - 2, y - r - 2, x - r - 2, y + r - 2, ink, 6);
  line(x - r, y - r, x + r, y + r, c, 3);
  line(x + r, y - r, x - r, y + r, c, 3);
}
function warning(x, y) {
  poly(ink, x, y - 18, x + 20, y + 15, x - 20, y + 15);
  poly(gold, x, y - 13, x + 16, y + 13, x - 16, y + 13);
  box(x - 2, y - 5, 4, 10, ink);
  box(x - 2, y + 7, 4, 3, ink);
}
function ribbon(x, y, c = red) {
  poly(ink, x - 11, y, x + 11, y, x + 11, y + 26, x, y + 20, x - 11, y + 26);
  poly(c, x - 9, y, x + 9, y, x + 9, y + 23, x, y + 17, x - 9, y + 23);
  bead(x, y, 15, gold, orange);
  star(x, y, lemon);
}
function balloon(x, y, w, c, s) {
  panel(x, y, w, 23, c, s);
  poly(ink, x + 8, y + 21, x + 20, y + 21, x + 8, y + 31);
  poly(s, x + 10, y + 19, x + 19, y + 19, x + 10, y + 27);
  for (let j = -1; j <= 1; j++)
    orb(x + Math.floor(w / 2) + j * 8, y + 10, 2, ink);
}
function bars(x, y, c, n = 4) {
  for (let i = 0; i < n; i++) {
    box(x + i * 8, y - 6 * (i + 1), 6, 6 * (i + 1), c);
    box(x + i * 8, y - 6 * (i + 1), 6, 2, cream);
  }
}
function pins(x, y, c) {
  for (let i = 0; i < 5; i++) {
    let f = i * 7 - 14;
    box(x + f - 1, y - 26, 4, 52, c);
    box(x - 26, y + f - 1, 52, 4, c);
  }
  panel(x - 21, y - 21, 43, 43, steel, night);
  panel(x - 15, y - 15, 31, 31, d, night);
}
function marker(x, y, c, s) {
  poly(ink, x - 12, y + 5, x, y + 24, x + 12, y + 5);
  poly(s, x - 10, y + 5, x, y + 20, x + 10, y + 5);
  bead(x, y, 14, c, s);
  orb(x, y, 6, ink);
  orb(x, y, 3, white);
}
function coinStack(x, y, n) {
  for (let i = 0; i < n; i++) {
    let v = y - 6 * i;
    panel(x, v, 27, 11, gold, brown);
    box(x + 5, v + 2, 4, 5, lemon);
    box(x + 16, v + 3, 2, 4, orange);
  }
}
function flag(x, y, c) {
  box(x - 2, y, 5, 44, ink);
  box(x, y, 2, 44, cream);
  orb(x, y, 4, ink);
  orb(x, y, 2, gold);
  poly(ink, x + 2, y, x + 34, y + 10, x + 2, y + 24);
  poly(c, x + 2, y + 3, x + 28, y + 10, x + 2, y + 21);
}
// Video discovery, evaluation, training and language internals.
story("karpathy-hackertube", "The recommendation signal", 6, "town", () => {
  face(32, 18, 80, 61, red, ruby);
  poly(cream, 63, 32, 88, 45, 63, 59);
  box(42, 63, 59, 2, steel);
  box(42, 63, 24, 2, red);
  orb(67, 64, 3, white);
  float(() => {
    balloon(16, 12, 40, cyan, blue);
    balloon(93, 39, 34, gold, orange);
  });
});
story("karpathy-sequoia-ascent", "A test before the climb", 3, "ridge", () => {
  poly(ink, 19, 82, 72, 23, 129, 82);
  poly(steel, 25, 79, 72, 28, 123, 79);
  poly(night, 72, 28, 123, 79, 81, 79);
  poly(ice, 47, 55, 72, 28, 98, 54, 80, 47, 72, 57, 62, 46);
  flag(71, 7, red);
  for (let i = 0; i < 5; i++) box(49 + i * 4, 74 - i * 4, 4, 2, gold);
  float(() => {
    bead(98, 61, 18, mint, sea);
    orb(98, 61, 14, night);
    check(83, 60);
  });
});
story("karpathy-llm-wiki", "Orphan pages", 1, "shelf", () => {
  stroke(46, 30, 97, 29, 4, gold);
  stroke(48, 30, 74, 64, 4, gold);
  pages(28, 10, 34, 39);
  pages(84, 9, 34, 39);
  pages(56, 42, 34, 39);
  line(93, 49, 89, 58, ink, 4);
  xmark(97, 55, 7);
  flash(32, 14, 61, 67);
});
story("karpathy-autoresearch", "Five-minute trials", 2, "shelf", () => {
  panel(23, 59, 97, 21, steel, night);
  box(27, 63, 87, 2, silver);
  for (const [x, c] of [
    [43, pink],
    [71, mint],
    [99, gold],
  ]) {
    round(x - 10, 20, 20, 50, 10, ink);
    round(x - 8, 22, 16, 45, 8, ice);
    round(x - 6, 31 + random(8), 12, 24, 6, c);
    orb(x, 59, 6, c);
    panel(x - 13, 16, 26, 10, blue, "303770");
    box(x - 5, 27, 2, 22, white);
  }
  float(() => {
    for (let x of [43, 71, 99]) {
      orb(x, 46, 2, ice);
      orb(x + 2, 36, 1, white);
      orb(x - 3, 11, 3, cyan);
    }
  });
});
story("karpathy-microgpt", "Character register", 0, "arcade", () => {
  pins(72, 46, gold);
  for (let j = 0; j < 5; j++) {
    let x = 23 + j * 21;
    panel(x, 62, 19, 19, cream, steel);
    digit(j, x + 6, 66, night);
  }
  float(() => {
    for (const [j, row] of [
      "01110",
      "11011",
      "11011",
      "11111",
      "11011",
      "11011",
    ].entries())
      [...row].forEach((v, i) => {
        if (v === "1") box(63 + i * 4, 34 + j * 4, 4, 4, mint);
      });
  });
});
story("karpathy-dwarkesh-reliability", "A trail of failures", 5, "town", () => {
  // Amber warning lamp and three repeated fault indicators.
  round(48, 12, 48, 60, 19, ink);
  round(51, 15, 42, 56, 18, ruby);
  round(54, 16, 33, 48, 16, red);
  box(58, 27, 4, 21, lemon);
  panel(38, 55, 68, 25, steel, night);
  for (let x of [52, 72, 92]) {
    orb(x, 66, 8, ink);
    xmark(x - 1, 65, 3);
  }
  glow(() => {
    warning(74, 36);
    for (let x of [25, 110])
      for (let j = 0; j < 3; j++)
        line(x, 20 + 12 * j, x + 10, 20 + 12 * j, lemon, 3);
  });
});
story("karpathy-nanochat", "Time to target", 3, "town", () => {
  flag(87, 12, gold);
  panel(23, 64, 98, 17, night, steel);
  for (let j = 0; j < 3; j++)
    box(29 + j * 30, 69, 22, 4, [mint, peach, cyan][j]);
  for (let x = 17; x < 93; x += 12) box(x, 49, 7, 2, ice);
  float(() => {
    balloon(42, 22, 40, mint, jade);
    for (let i = 0; i < 3; i++) box(25 - i * 5, 28 + i * 5, 15, 2, cyan);
    star(108, 25, cream);
  });
});
story("karpathy-pretraining-corpus", "Sampling the web", 4, "orbit", () => {
  orb(68, 46, 33, ink);
  orb(68, 46, 30, blue);
  oval(50, 16, 37, 61, cyan);
  oval(52, 16, 33, 61, blue);
  for (let y of [31, 46, 60]) box(43, y, 51, 2, ice);
  box(67, 18, 2, 57, ice);
  poly(mint, 42, 33, 49, 24, 61, 27, 67, 33, 55, 41, 57, 45, 45, 43);
  poly(mint, 56, 49, 74, 55, 64, 70, 59, 59);
  poly(mint, 74, 22, 88, 29, 95, 40, 90, 56, 78, 46, 81, 38);
  float(() => {
    pages(83, 37, 35, 44);
    box(88, 45, 24, 9, sea);
    box(90, 48, 11, 2, mint);
  });
});
story("karpathy-tokenizer-view", "The space key", 1, "arcade", () => {
  for (let j = 0; j < 2; j++)
    for (let i = 0; i < 6; i++) {
      let x = 22 + i * 17 + 4 * j,
        y = 16 + 17 * j;
      panel(x, y, 17, 17, [sky, lilac, cream][(i + j) % 3], steel);
      digit((i + j) % 5, x + 5, y + 2, night);
    }
  panel(29, 55, 87, 23, pink, ruby);
  box(48, 65, 49, 3, cream);
  box(48, 61, 3, 5, cream);
  box(94, 61, 3, 5, cream);
  float(() => {
    poly(ink, 83, 38, 108, 55, 99, 57, 104, 70, 95, 74, 90, 61, 83, 69);
    poly(cream, 85, 42, 103, 54, 96, 56, 101, 69, 96, 71, 91, 57, 85, 64);
  });
});
story("karpathy-gpt-bigram", "Letter pairs", 0, "shelf", () => {
  cube(51, 48, orange, brown, lemon);
  cube(94, 48, blue, "234890", ice);
  for (let [x, n] of [
    [37, 1],
    [80, 2],
  ])
    digit(n, x, 49, white);
  stroke(50, 29, 94, 29, 4, cream);
  float(() => {
    poly(ink, 60, 12, 83, 12, 90, 23, 83, 34, 60, 34, 53, 23);
    poly(gold, 62, 15, 81, 15, 87, 23, 81, 31, 62, 31, 56, 23);
    orb(72, 23, 5, brown);
  });
});
story("karpathy-lex-data", "Radar of past failures", 4, "mill", () => {
  bead(71, 46, 35, steel, night);
  for (const r of [29, 21, 12]) {
    orb(71, 46, r, sea);
    orb(71, 46, r - 2, d);
  }
  box(43, 46, 57, 1, jade);
  box(71, 18, 1, 57, jade);
  poly(jade, 71, 46, 86, 23, 99, 40);
  line(71, 46, 86, 23, mint, 2);
  for (let [x, y] of [
    [52, 54],
    [75, 32],
    [83, 57],
    [91, 50],
  ])
    orb(x, y, 3, gold);
  glow(() => {
    xmark(64, 42, 4);
    xmark(76, 55, 4);
    sparkle(88, 32, mint, 3);
  });
});
// Hardware, launches, manufacturing, and engineering tradeoffs.
story("musk-two-catches", "Two landings", 0, "sea", () => {
  for (const x of [32, 90]) {
    panel(x, 34, 12, 47, steel, night);
    panel(x - 8, 76, 51, 8, cream, steel);
    box(x, 30, 38, 5, ink);
    box(x, 31, 38, 2, gold);
    for (let j = 0; j < 4; j++)
      line(x + 2, 40 + j * 8, x + 8, 46 + j * 8, silver);
  }
  float(() => {
    for (let x of [57, 115]) {
      panel(x - 8, 20, 17, 41, cream, steel);
      if (x === 115) {
        poly(ink, x - 8, 25, x, 7, x + 9, 25);
        poly(silver, x - 6, 24, x, 11, x + 7, 24);
      }
      box(x - 5, 30, 10, 6, night);
      box(x - 5, 49, 10, 3, red);
      poly(gold, x - 5, 61, x, 73, x + 5, 61);
      box(x - 1, 61, 3, 7, white);
    }
  });
});
story("musk-tomorrowx-training", "Waiting for data", 2, "town", () => {
  for (const x of [24, 84]) {
    panel(x, 20, 38, 55, steel, night);
    box(x + 4, 24, 29, 4, cyan);
    for (let y of [38, 59]) {
      bead(x + 18, y, 10, blue, night);
      for (let i = -1; i <= 1; i++)
        line(x + 18, y, x + 18 + i * 6, y + (i === 0 ? -6 : 5), ink, 2);
    }
  }
  for (let y of [35, 46, 57]) stroke(60, y, 86, y, 3, mint);
  float(() => {
    warning(72, 45);
  });
});
story("musk-economist-forecast", "Forecast checkpoint", 1, "ridge", () => {
  panel(34, 16, 69, 59, cream, steel);
  box(36, 18, 64, 12, red);
  for (let i = 0; i < 4; i++) panel(41 + i * 16, 10, 8, 14, silver, steel);
  for (let i = 0; i < 5; i++)
    for (let j = 0; j < 3; j++)
      box(41 + i * 11, 35 + j * 11, 8, 7, j === 2 && i === 1 ? red : sky);
  float(() => {
    marker(92, 41, gold, orange);
    sparkle(87, 35, white, 2);
  });
});
story(
  "musk-dwarkesh-shared-components",
  "One chip, two systems",
  5,
  "arcade",
  () => {
    for (const x of [28, 117]) {
      box(x - 3, 31, 6, 32, orange);
      box(Math.min(x, 72), 43, 45, 6, gold);
    }
    pins(72, 46, gold);
    star(72, 46, mint);
    wheel(24, 32);
    wheel(24, 62);
    for (let y of [30, 62]) bead(118, y, 12, steel, night);
    flash(56, 33, 118, 58, 22, 29);
  },
);
story("musk-orbital-data-centers", "Orbital fleet", 3, "orbit", () => {
  // Solar arrays and downlink dish above the arc of a planet.
  oval(-8, 62, 170, 89, ice);
  oval(-8, 65, 170, 89, blue);
  poly(sea, 36, 71, 70, 66, 99, 71, 78, 74, 69, 92, 55, 87, 36, 88);
  float(() => {
    stroke(25, 41, 118, 41, 4, gold);
    for (let x of [14, 88]) {
      panel(x, 26, 43, 31, blue, night);
      for (let j = 0; j < 4; j++) box(x + 4 + j * 9, 29, 1, 22, ice);
      box(x + 2, 40, 38, 1, ice);
    }
    panel(58, 23, 28, 38, gold, orange);
    box(60, 30, 23, 14, silver);
    orb(72, 37, 5, night);
    oval(55, 16, 34, 12, cream);
    box(71, 9, 2, 12, silver);
    orb(72, 10, 3, red);
  });
});
story("musk-moonshots-chips", "Silicon supply", 2, "mill", () => {
  for (let x of [22, 78])
    for (let y of [31, 48, 65]) {
      panel(x, y, 43, 16, brown, night);
      box(x + 3, y + 2, 36, 3, gold);
      for (let j = 0; j < 6; j++) box(x + 6 + 5 * j, y + 8, 2, 5, lemon);
    }
  float(() => {
    pins(72, 36, lemon);
    box(63, 27, 19, 18, blue);
    for (let i = 0; i < 3; i++) box(65 + i * 6, 27, 2, 17, cyan);
  });
});
story("musk-lex-conflicting-goals", "Opposing forces", 6, "ridge", () => {
  for (const a of [-1, 1]) {
    const x = 72 + 48 * a,
      c = a < 0 ? blue : red;
    poly(
      ink,
      x,
      32,
      x - 18 * a,
      32,
      x - 18 * a,
      20,
      x - 44 * a,
      46,
      x - 18 * a,
      72,
      x - 18 * a,
      60,
      x,
      60,
    );
    poly(
      c,
      x - 3 * a,
      35,
      x - 21 * a,
      35,
      x - 21 * a,
      27,
      x - 40 * a,
      46,
      x - 21 * a,
      65,
      x - 21 * a,
      57,
      x - 3 * a,
      57,
    );
    line(x - 6 * a, 39, x - 23 * a, 39, cream, 2);
  }
  float(() => {
    poly(gold, 79, 9, 57, 48, 72, 48, 61, 82, 88, 40, 72, 40);
    sparkle(72, 44, white, 3);
  });
});
story("musk-starfactory-tour", "Follow the part", 7, "mill", () => {
  panel(13, 56, 117, 23, steel, night);
  for (let j = 0; j < 8; j++) bead(23 + j * 14, 67, 6, silver, steel);
  cube(70, 31, orange, brown, gold);
  for (let x of [24, 102]) {
    panel(x, 19, 14, 37, orange, brown);
    box(x + 2, 29, 9, 5, night);
  }
  glow(() => {
    box(36, 30, 66, 1, red);
    box(36, 32, 66, 1, red);
    sparkle(70, 31, white, 4);
  });
});
story("musk-tesla-factory", "Throughput meter", 5, "town", () => {
  face(24, 12, 94, 68, orange, brown);
  bars(40, 63, mint, 7);
  line(40, 43, 69, 32, gold, 2);
  line(69, 32, 82, 34, gold, 2);
  float(() => {
    cog(98, 59, silver, steel);
  });
});
story("musk-tesla-first-market", "Funding the next run", 0, "sea", () => {
  coinStack(20, 68, 3);
  coinStack(59, 68, 6);
  coinStack(99, 68, 9);
  coin(56, 66);
  coin(89, 71);
  float(() => {
    line(28, 41, 83, 14, mint, 4);
    poly(mint, 68, 11, 94, 10, 80, 31);
    sparkle(25, 41, white, 3);
  });
});

// Team workflows and human decisions.
story("boris-split-ci", "Split runners", 2, "arcade", () => {
  for (let i = 0; i < 3; i++) {
    const x = [75, 94, 60][i],
      y = 16 + i * 22,
      c = [cyan, mint, lilac][i];
    panel(23, y, 97, 20, steel, night);
    box(26, y + 3, 90, 12, ink);
    box(28, y + 6, x - 28, 6, c);
    poly(c, x, y + 3, x + 12, y + 9, x, y + 15);
  }
  glow(() => {
    for (let j = 0; j < 3; j++) sparkle([78, 97, 63][j], 25 + 22 * j, white, 3);
  });
});
story("boris-reconsider", "A fresh perspective", 1, "sea", () => {
  // An antique mirror catches a new star.
  panel(63, 51, 18, 31, orange, brown);
  panel(46, 75, 52, 9, gold, orange);
  oval(43, 9, 58, 63, ink);
  oval(46, 12, 52, 57, gold);
  oval(49, 15, 46, 51, brown);
  oval(51, 17, 42, 47, blue);
  poly(sky, 52, 34, 67, 18, 81, 20, 54, 47);
  line(56, 51, 84, 23, ice, 2);
  line(62, 58, 90, 30, sky, 5);
  float(() => {
    star(73, 41);
    sparkle(88, 30, white, 2);
  });
});
story("boris-prompt-rebuild", "Prompt press", 5, "mill", () => {
  panel(29, 13, 15, 65, steel, night);
  panel(100, 13, 15, 65, steel, night);
  panel(25, 67, 94, 14, gold, orange);
  for (let i = 0; i < 3; i++) {
    panel(43 + i, 56 - i * 8, 58 - i * 2, 11, cream, steel);
    box(49 + i, 60 - i * 8, 35, 1, brown);
  }
  group("drift", () => {
    panel(61, 11, 22, 20, silver, steel);
    panel(33, 22, 78, 18, orange, brown);
    for (let j = 0; j < 7; j++) line(38 + j * 10, 33, 45 + j * 10, 24, ink, 3);
  });
});
story("boris-pragmatic", "The overlap check", 6, "orbit", () => {
  // Two intersecting lenses share just one center.
  for (let [x, c] of [
    [52, cyan],
    [91, pink],
  ]) {
    orb(x, 45, 28, ink);
    orb(x, 45, 25, c);
    orb(x, 45, 21, night);
  }
  poly(lilac, 72, 28, 79, 41, 79, 51, 72, 63, 65, 51, 65, 41);
  for (let [x, y] of [
    [40, 34],
    [47, 53],
    [54, 38],
  ])
    orb(x, y, 4, cyan);
  for (let [x, y] of [
    [94, 52],
    [103, 35],
    [90, 34],
  ])
    box(x - 3, y - 3, 7, 7, pink);
  glow(() => {
    sparkle(72, 45, cream, 5);
    sparkle(59, 22, white, 2);
  });
});
story("boris-lenny", "The shortcut", 4, "woods", () => {
  // Secret door in a stone portal.
  round(41, 13, 62, 73, 30, ink);
  box(41, 43, 62, 38, ink);
  round(44, 16, 56, 68, 27, steel);
  box(44, 41, 56, 38, steel);
  for (let j = 0; j < 4; j++) box(44, 45 + 9 * j, 56, 2, night);
  round(51, 23, 42, 59, 21, ink);
  box(51, 45, 42, 34, ink);
  round(54, 26, 36, 55, 18, sea);
  box(54, 47, 36, 32, sea);
  round(57, 29, 30, 52, 15, mint);
  box(57, 46, 30, 33, mint);
  poly(ice, 64, 54, 72, 38, 81, 54, 77, 54, 82, 78, 62, 78, 68, 54);
  for (let i = 0; i < 4; i++)
    panel(55 - i * 4, 73 + i * 4, 34 + i * 8, 6, silver, steel);
  float(() => {
    sparkle(65, 39, white, 3);
    sparkle(79, 57, white, 3);
    star(72, 18);
  });
});
story("boris-lightcone", "The session beacon", 3, "shelf", () => {
  poly(gold, 64, 19, 80, 19, 111, 67, 33, 67);
  poly(lemon, 67, 19, 77, 19, 96, 67, 48, 67);
  box(70, 0, 4, 15, ink);
  poly(ink, 52, 23, 63, 8, 81, 8, 92, 23);
  poly(red, 56, 21, 64, 10, 80, 10, 88, 21);
  box(54, 21, 36, 3, cream);
  book(72, 62, cream, brown);
  float(() => {
    sparkle(71, 31, white, 4);
    sparkle(54, 39, gold, 2);
    sparkle(90, 42, gold, 2);
  });
});
story("boris-team-worktrees", "Isolated branches", 2, "woods", () => {
  for (let [x, c, s] of [
    [43, mint, jade],
    [102, lilac, violet],
  ]) {
    round(x - 23, 14, 46, 65, 20, ink);
    round(x - 21, 16, 42, 61, 19, ice);
    round(x - 18, 19, 36, 58, 17, d);
    panel(x - 24, 62, 48, 17, c, s);
    line(x - 18, 27, x - 13, 22, white, 2);
    box(x - 2, 34, 4, 29, c);
    line(x - 1, 50, x + 10, 40, c, 3);
    line(x, 51, x - 12, 39, c, 3);
    for (let [u, y] of [
      [x - 11, 38],
      [x, 30],
      [x + 11, 38],
    ])
      bead(u, y, 6, c, s);
    box(x - 11, 67, 22, 3, ink);
  }
  flash(42, 30, 103, 31);
});
story("boris-setup", "Record and replay", 0, "shelf", () => {
  panel(25, 16, 94, 63, red, ruby);
  panel(30, 21, 84, 40, cream, silver);
  for (let j = 0; j < 3; j++)
    box(34, 25 + j * 2, 76, 2, [orange, peach, gold][j]);
  round(38, 34, 67, 21, 8, ink);
  box(59, 40, 25, 9, steel);
  box(68, 41, 7, 7, brown);
  for (let x of [50, 93]) {
    orb(x, 44, 8, white);
    orb(x, 44, 5, ink);
  }
  poly(ink, 40, 76, 46, 63, 98, 63, 104, 76);
  box(51, 67, 40, 4, steel);
  glow(() => {
    for (let x of [50, 93]) sparkle(x, 44, cyan, 4);
    orb(111, 69, 3, lemon);
  });
});
story("boris-spotify", "Office hours", 4, "town", () => {
  panel(64, 54, 16, 29, steel, night);
  panel(47, 76, 50, 9, silver, steel);
  round(47, 27, 50, 42, 16, ink);
  round(50, 29, 44, 37, 14, silver);
  round(54, 27, 36, 34, 12, d);
  box(47, 23, 52, 13, d);
  round(55, 9, 34, 48, 16, ink);
  round(58, 12, 28, 42, 13, mint);
  round(59, 13, 19, 40, 9, jade);
  for (let j = 0; j < 5; j++) {
    box(58, 21 + 5 * j, 10, 2, ink);
    box(76, 21 + 5 * j, 10, 2, ink);
  }
  coin(103, 69);
  glow(() => {
    for (let x of [21, 29, 37, 107, 115, 123]) {
      let h = 5 + random(24);
      box(x, 40 - Math.floor(h / 2), 4, h, mint);
    }
  });
});
story("boris-ramp", "The CI watchtower", 1, "ridge", () => {
  poly(ink, 46, 81, 58, 28, 86, 28, 98, 81);
  poly(cream, 50, 79, 60, 30, 84, 30, 94, 79);
  for (let j = 0; j < 3; j++) box(59 - j * 3, 38 + j * 14, 26 + j * 6, 7, red);
  panel(51, 15, 42, 21, gold, brown);
  panel(46, 29, 52, 10, steel, night);
  poly(ink, 46, 17, 72, 4, 98, 17);
  poly(red, 55, 15, 72, 7, 89, 15);
  orb(72, 23, 5, white);
  glow(() => {
    poly(lemon, 60, 22, 8, 14, 8, 33);
    poly(lemon, 84, 22, 136, 14, 136, 33);
  });
});
// Practical agents and evaluation.
story("tan-blind-controls", "Reverse the order", 1, "arcade", () => {
  for (const [x, c, s] of [
    [32, cyan, blue],
    [78, pink, ruby],
  ]) {
    panel(x, 22, 35, 49, c, s);
    panel(x + 4, 26, 27, 41, night, d);
    star(x + 17, 46, c);
  }
  float(() => {
    line(52, 12, 89, 12, cream, 3);
    poly(cream, 87, 7, 100, 14, 87, 20);
    line(52, 76, 89, 76, cream, 3);
    poly(cream, 57, 71, 44, 77, 57, 84);
  });
});
story("tan-judges", "Two scorecards", 5, "town", () => {
  for (let [x, v, c] of [
    [37, 3, lemon],
    [77, 4, cyan],
  ]) {
    panel(x + 12, 51, 11, 30, orange, brown);
    panel(x, 15, 36, 46, c, steel);
    panel(x + 4, 20, 28, 36, night, d);
    digit(v, x + 10, 23, c, 5);
    box(x + 8, 52, 20, 1, c);
  }
  glow(() => {
    for (let j = 0; j < 5; j++) orb(43 + j * 14, 73, 2, j % 2 ? red : mint);
  });
});
story("tan-reframe", "Which path?", 4, "ridge", () => {
  panel(65, 14, 14, 67, orange, brown);
  for (const [x, y, a, c] of [
    [22, 18, 1, gold],
    [122, 45, -1, cyan],
  ]) {
    poly(
      ink,
      x,
      y + 13,
      x + 15 * a,
      y,
      x + 66 * a,
      y,
      x + 66 * a,
      y + 26,
      x + 15 * a,
      y + 26,
    );
    poly(
      c,
      x + 4 * a,
      y + 13,
      x + 16 * a,
      y + 3,
      x + 63 * a,
      y + 3,
      x + 63 * a,
      y + 23,
      x + 16 * a,
      y + 23,
    );
    line(x + 21 * a, y + 11, x + 43 * a, y + 11, night, 4);
    orb(72, y + 13, 3, brown);
  }
  float(() => {
    star(105, 28);
    sparkle(38, 62, white, 3);
  });
});
story("tan-verdict", "Conflicting verdict", 6, "shelf", () => {
  pages(42, 12, 55, 68);
  check(52, 27, jade);
  panel(57, 45, 52, 23, ruby, plum);
  box(59, 47, 47, 2, peach);
  for (let j = 0; j < 3; j++) xmark(66 + j * 16, 55, 4, lemon);
  float(() => warning(101, 27));
});
story("tan-webhooks", "Wake on change", 2, "woods", () => {
  bead(72, 26, 10, gold, orange);
  bead(72, 70, 10, orange, brown);
  float(() => {
    round(47, 22, 50, 48, 22, ink);
    box(47, 46, 50, 20, ink);
    round(50, 25, 44, 45, 20, orange);
    box(50, 42, 44, 24, orange);
    round(50, 25, 36, 47, 18, gold);
    box(50, 43, 36, 21, gold);
    box(55, 38, 4, 17, lemon);
    panel(39, 58, 66, 13, gold, brown);
    orb(94, 25, 12, red);
    digit(1, 91, 20, white);
  });
  glow(() => {
    for (let [x, a] of [
      [40, -1],
      [104, 1],
    ])
      for (let j = 0; j < 3; j++)
        line(x, 34 + j * 9, x + 13 * a, 29 + j * 13, cream, 2);
  });
});
story("tan-slack-thread", "One continuous thread", 6, "town", () => {
  stroke(42, 27, 42, 68, 4, gold);
  stroke(42, 45, 86, 45, 4, gold);
  stroke(42, 67, 86, 67, 4, gold);
  for (let y of [45, 67]) bead(42, y, 6, gold, orange);
  balloon(24, 9, 47, cyan, blue);
  balloon(72, 27, 50, pink, ruby);
  float(() => {
    balloon(72, 56, 51, mint, jade);
    sparkle(116, 61, white, 2);
  });
});
story("tan-aie-constraints", "Stop at the boundary", 0, "mill", () => {
  for (let x of [25, 98]) {
    panel(x, 34, 20, 47, silver, steel);
    panel(x - 4, 69, 28, 14, orange, brown);
    box(x + 4, 39, 12, 9, red);
  }
  panel(23, 48, 97, 18, gold, brown);
  for (let i = 0; i < 6; i++) line(27 + i * 15, 58, 34 + i * 15, 50, ink, 5);
  float(() => {
    bead(72, 30, 21, red, ruby);
    box(59, 26, 27, 7, white);
  });
});
story("tan-bot-audit", "Proof attached", 3, "town", () => {
  face(23, 19, 68, 54, cyan, blue);
  box(53, 9, 5, 14, ink);
  orb(55, 10, 5, gold);
  for (let x of [39, 60]) round(x, 32, 7, 15, 3, mint);
  box(47, 53, 16, 2, white);
  pages(74, 31, 40, 48);
  check(79, 55, jade);
  float(() => {
    panel(94, 23, 12, 22, steel, night);
    box(98, 26, 4, 12, cream);
  });
});
story("tan-trust-talk", "Only the right key", 5, "shelf", () => {
  round(44, 10, 47, 54, 21, ink);
  round(47, 13, 41, 47, 18, silver);
  round(55, 21, 25, 35, 12, d);
  panel(34, 38, 68, 41, gold, brown);
  box(40, 42, 55, 4, lemon);
  orb(67, 54, 7, ink);
  box(64, 54, 7, 14, ink);
  float(() => {
    stroke(76, 61, 112, 32, 5, mint);
    bead(112, 32, 14, mint, jade);
    orb(112, 32, 6, ink);
    box(84, 55, 5, 11, jade);
    sparkle(118, 27, white, 3);
  });
});
story("tan-context-routines", "Intake funnel", 2, "ridge", () => {
  poly(ink, 27, 32, 117, 32, 82, 64, 82, 79, 62, 79, 62, 64);
  poly(sky, 34, 35, 110, 35, 79, 62, 79, 76, 65, 76, 65, 62);
  poly(blue, 72, 35, 109, 35, 79, 62, 79, 76, 72, 76);
  panel(26, 28, 92, 12, cyan, blue);
  float(() => {
    for (let j = 0; j < 4; j++)
      bead(
        41 + 20 * j,
        14 + random(8),
        8,
        [mint, pink, lemon, lilac][j],
        steel,
      );
    star(72, 56);
  });
});
story("tan-mts-demo", "A safe sandbox", 0, "sea", () => {
  panel(23, 53, 98, 28, orange, brown);
  oval(23, 42, 98, 24, ink);
  oval(26, 44, 92, 20, gold);
  flecks(36, 50, 68, 8, 50, [orange, lemon, brown]);
  for (let x of [42, 73]) {
    panel(x, 27, 26, 33, lemon, orange);
    for (let i = 0; i < 3; i++) panel(x - 1 + 9 * i, 21, 10, 13, lemon, orange);
    box(x + 9, 37, 7, 10, brown);
  }
  panel(55, 41, 31, 21, gold, brown);
  round(63, 47, 14, 14, 7, ink);
  box(63, 54, 14, 8, ink);
  float(() => {
    flag(69, 7, red);
    sparkle(74, 19, cream, 2);
  });
});
story("tan-compiler", "Compiler passes", 3, "orbit", () => {
  for (const angle of [0, Math.PI / 3, -Math.PI / 3]) {
    let last;
    for (let i = 0; i <= 72; i++) {
      const t = (i * Math.PI) / 36,
        x = 41 * Math.cos(t),
        y = 15 * Math.sin(t),
        u = 71 + Math.round(x * Math.cos(angle) - y * Math.sin(angle)),
        v = 46 + Math.round(x * Math.sin(angle) + y * Math.cos(angle));
      if (last) line(...last, u, v, cyan, 3);
      last = [u, v];
    }
  }
  bead(72, 46, 15, blue, night);
  check(59, 44, mint);
  flash(48, 20, 108, 51, 58, 79);
});
story("tan-engineering-bot", "Priority inbox", 4, "mill", () => {
  for (let j = 0; j < 3; j++) {
    const x = 36 + j * 4,
      y = 17 + j * 12;
    panel(x, y, 57, 34, cream, steel);
    line(x + 3, y + 3, x + 27, y + 17, blue, 2);
    line(x + 27, y + 17, x + 51, y + 3, blue, 2);
  }
  panel(25, 56, 94, 25, blue, night);
  box(32, 60, 79, 3, cyan);
  panel(56, 59, 32, 11, steel, night);
  float(() => {
    bead(103, 24, 17, red, ruby);
    box(101, 13, 5, 13, white);
    box(101, 29, 5, 5, white);
  });
});
// Runtime documentation, supervision and test harnesses.
story("ryan-agent-factory", "Interlinked reference manual", 2, "shelf", () => {
  book(66, 52, cream, brown);
  panel(28, 64, 32, 5, cyan, sea);
  float(() => {
    for (let i = 0; i < 2; i++) {
      let x = 77 + i * 14,
        y = 39 - i * 12;
      round(x - 1, y - 2, 23, 21, 8, ink);
      round(x + 2, y + 1, 17, 15, 6, gold);
      round(x + 6, y + 5, 9, 7, 3, night);
    }
    stroke(93, 44, 99, 37, 4, gold);
    sparkle(114, 21, white, 3);
  });
});
story("ryan-aligned", "A second opinion", 4, "ridge", () => {
  pages(25, 21, 46, 56);
  bead(91, 32, 20, cyan, blue);
  orb(91, 32, 15, night);
  box(87, 20, 10, 4, lemon);
  box(95, 24, 4, 7, lemon);
  box(89, 30, 9, 4, lemon);
  box(89, 33, 4, 4, lemon);
  box(89, 40, 4, 4, lemon);
  float(() => {
    ribbon(68, 56, mint);
    sparkle(49, 19, white, 4);
  });
});
story("ryan-platform", "Permissions dashboard", 5, "mill", () => {
  face(30, 10, 83, 75, steel, night);
  for (let i = 0; i < 3; i++) {
    const y = 22 + i * 16;
    round(48, y, 45, 12, 5, i === 1 ? ruby : jade);
    bead(i === 1 ? 55 : 85, y + 5, 6, cream, i === 1 ? red : mint);
  }
  glow(() => {
    for (let i of [0, 2]) box(54, 26 + i * 16, 9, 3, mint);
  });
});
story("ryan-just-in-time", "The decision point", 6, "orbit", () => {
  flag(38, 17, gold);
  panel(21, 56, 102, 20, lilac, plum);
  for (let x = 28; x < 105; x += 14) {
    line(x, 61, x + 5, 66, cream, 2);
    line(x + 5, 66, x, 70, cream, 2);
  }
  float(() => {
    bead(92, 36, 24, mint, sea);
    orb(92, 36, 18, night);
    line(92, 23, 92, 37, white, 3);
    line(92, 37, 103, 43, peach, 3);
    orb(93, 37, 3, gold);
  });
});
story("ryan-berkeley-panel", "The missing evidence", 0, "town", () => {
  pages(33, 15, 54, 63);
  box(42, 43, 32, 11, peach);
  float(() => {
    stroke(92, 55, 112, 73, 6, brown);
    bead(79, 42, 23, gold, orange);
    orb(79, 42, 17, blue);
    xmark(78, 41, 7, lemon);
    sparkle(64, 25, white, 3);
  });
});
story("ryan-devcon", "Approval checkpoint", 3, "mill", () => {
  panel(19, 65, 106, 12, steel, night);
  for (let x = 26; x < 118; x += 12) orb(x, 71, 3, ink);
  cube(45, 38, blue, plum, cyan);
  cube(99, 38, peach, ruby, gold);
  box(70, 20, 4, 46, cream);
  float(() => {
    bead(71, 26, 16, mint, sea);
    check(57, 25, lemon);
  });
});
story("ryan-quality-loops", "Weekly repair", 1, "arcade", () => {
  arrowLoop(72, 49, mint, jade);
  cog(72, 49, gold, orange);
  flash(60, 27, 84, 72, 113, 53);
});
story("ryan-product-growth", "Measuring the entire journey", 0, "ridge", () => {
  for (let j = 0; j < 3; j++) {
    const x = 18 + j * 34,
      y = 72 - j * 13;
    panel(x, y, 33, 13, cream, steel);
    box(x + 3, y + 2, 24, 3, lemon);
  }
  flag(93, 6, red);
  float(() => {
    marker(44, 34, mint, jade);
    sparkle(70, 40, cream, 4);
  });
});
story("ryan-aie-quality", "One reliable template", 2, "shelf", () => {
  panel(35, 24, 62, 58, sky, blue);
  panel(41, 15, 62, 59, cyan, sea);
  pages(48, 10, 62, 58);
  panel(66, 7, 24, 12, silver, steel);
  for (let i = 0; i < 3; i++) orb(59, 27 + i * 12, 3, jade);
  float(() => {
    ribbon(94, 53, red);
    sparkle(36, 48, white, 3);
  });
});
story(
  "ryan-latent-space",
  "Merge with a performance budget",
  4,
  "orbit",
  () => {
    stroke(35, 24, 35, 69, 4, cyan);
    stroke(35, 45, 61, 24, 4, mint);
    for (let [x, y] of [
      [35, 24],
      [35, 67],
      [62, 23],
    ])
      bead(x, y, 8, cream, steel);
    face(60, 29, 62, 49, gold, brown);
    bars(75, 65, cyan);
    glow(() => box(66, 44, 47, 2, red));
  },
);
story("ryan-harness", "Independent app instances", 6, "town", () => {
  for (let i = 0; i < 3; i++) {
    const x = 14 + 34 * i,
      y = 13 + 13 * i;
    face(x, y, 47, 43, [peach, cyan, mint][i], steel);
    box(x + 12, y + 11, 6, 6, cream);
    box(x + 22, y + 12, 13, 3, steel);
    box(x + 12, y + 22, 21, 3, [peach, cyan, mint][i]);
  }
  flash(74, 13, 127, 44, 17, 65);
});

story("karpathy-everyday", "Research lens", 3, "town", () => {
  pages(32, 17, 49, 59);
  stroke(91, 53, 115, 75, 6, peach);
  float(() => {
    bead(82, 42, 22, cyan, blue);
    orb(82, 42, 15, night);
    bars(70, 51, mint);
  });
  flash(31, 19, 105, 27, 117, 60);
});
story("karpathy-micrograd", "Gradient junction", 4, "mill", () => {
  for (const y of [24, 68]) {
    stroke(24, 46, 67, y, 4, ice);
    stroke(67, y, 115, 46, 4, ice);
    bead(67, y, 12, mint, jade);
  }
  bead(24, 46, 13, peach, brown);
  bead(115, 46, 15, plum, violet);
  glow(() => {
    box(106, 44, 19, 5, cream);
    box(113, 37, 5, 19, cream);
  });
});
story("karpathy-makemore", "Pair counter", 1, "shelf", () => {
  face(31, 8, 80, 79, ice, steel);
  for (let i = 0; i < 5; i++)
    for (let j = 0; j < 5; j++)
      box(
        42 + 12 * i,
        17 + 12 * j,
        10,
        10,
        [mint, jade, blue, violet, ink][(i * 3 + j * j) % 5],
      );
  glow(() => {
    box(66, 41, 10, 10, gold);
    digit(1, 68, 41, ink);
  });
});
story("karpathy-mlp", "Choosing a slope", 6, "ridge", () => {
  stroke(20, 16, 20, 74, 3, cream);
  stroke(20, 74, 122, 74, 3, cream);
  for (let i = 0; i < 92; i++) {
    let y = Math.floor(62 - (i - 48) ** 2 / 55);
    box(25 + i, y, 3, 4, mint);
  }
  float(() => {
    marker(73, 39, gold, brown);
  });
  flash(68, 64, 114, 14, 31, 47);
});
story("karpathy-batchnorm", "Saturation", 0, "arcade", () => {
  face(15, 10, 114, 76, plum, violet);
  for (let i = 0; i < 94; i++) {
    let y = Math.round(44 - 21 * Math.tanh((i - 46) / 12));
    box(i + 25, y, 2, 4, cyan);
  }
  glow(() => {
    box(28, 65, 19, 4, lemon);
    box(99, 23, 18, 4, lemon);
  });
  flash(71, 44, 112, 34);
});
story("karpathy-gradcheck", "Two gradients", 5, "town", () => {
  for (const i of [0, 1]) {
    const x = 16 + i * 61;
    face(x, 18, 50, 56, i ? cyan : peach, steel);
    for (let j = 0; j < 4; j++)
      box(x + 10, 29 + j * 8, [24, 17, 28, 12][j], 4, j === 2 ? gold : cream);
  }
  float(() => {
    bead(72, 62, 13, mint, jade);
    check(71, 61, ink);
  });
});
story("karpathy-wavenet", "Causal pyramid", 2, "orbit", () => {
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 8 >> i; j++) {
      const gap = 14 * 2 ** i,
        x = 16 + gap * (j + 0.5),
        y = 77 - 20 * i;
      stroke(x, y, x + (j % 2 ? -1 : 1) * gap * 0.5, y - 20, 2, ice);
      bead(x, y, 5 + i, [peach, cyan, plum][i], steel);
    }
  float(() => bead(72, 17, 10, gold, orange));
  flash(32, 27, 103, 24);
});
story("karpathy-reproduce", "Checkpoint copy", 3, "mill", () => {
  for (let x of [17, 82]) {
    panel(x, 23, 43, 51, x < 20 ? cyan : lilac, steel);
    box(x + 9, 23, 26, 17, ink);
    box(x + 24, 25, 6, 12, cream);
    box(x + 7, 50, 29, 18, cream);
    bars(x + 11, 65, blue);
  }
  glow(() => {
    box(62, 40, 17, 5, lemon);
    box(62, 50, 17, 5, lemon);
  });
});
story("karpathy-intro", "Learning dialogue", 4, "woods", () => {
  book(69, 64, peach, brown);
  float(() => {
    balloon(23, 15, 48, cyan, blue);
    balloon(72, 31, 46, mint, jade);
  });
  flash(23, 69, 92, 16, 111, 64);
});
story("musk-starbase-process", "Steps on the pad", 0, "ridge", () => {
  for (let j = 0; j < 5; j++) {
    const x = 13 + j * 19,
      y = 66 - j * 10;
    panel(x, y, 19, 18, cream, steel);
    digit(j + 1, x + 6, y + 3, ink);
  }
  float(() => {
    cog(45, 30, lemon, orange);
    cog(112, 64, peach, brown);
  });
  flash(80, 18, 114, 37);
});

story("tan-skeleton", "Loading the next shelf", 3, "woods", () => {
  face(22, 15, 100, 65, blue, sea);
  for (let j = 0; j < 3; j++) {
    panel(31 + j * 28, 26, 22, 22, j ? steel : mint, j ? night : jade);
    box(31 + j * 28, 53, 22, 3, steel);
    box(31 + j * 28, 59, 16, 3, steel);
  }
  glow(() => {
    box(61, 29, 18, 16, ice);
    box(90, 29, 17, 16, lilac);
  });
  flash(15, 23, 129, 56);
});
story("tan-communication", "Listen and reply", 2, "ridge", () => {
  float(() => {
    balloon(18, 16, 66, cyan, blue);
    balloon(62, 48, 58, lemon, orange);
  });
  flash(100, 22, 32, 59, 127, 39);
});
story("tan-lead", "Choose a branch", 1, "woods", () => {
  panel(67, 21, 10, 58, peach, brown);
  panel(36, 22, 57, 14, mint, jade);
  panel(51, 40, 60, 14, lemon, orange);
  float(() => {
    star(26, 29, 7, mint);
    star(121, 47, 7, lemon);
  });
  flash(35, 60, 110, 24);
});
story("tan-interviews", "Compare two approaches", 0, "ridge", () => {
  book(70, 66, peach, brown);
  float(() => {
    panel(23, 22, 28, 24, cream, steel);
    digit(1, 34, 28, ink);
    panel(89, 17, 28, 24, cyan, blue);
    digit(2, 99, 24, ink);
  });
  flash(65, 24, 117, 67);
});
story("tan-narrowing", "Only one path fits", 4, "woods", () => {
  face(31, 14, 82, 65, violet, plum);
  stroke(42, 31, 65, 51, 4, lemon);
  stroke(100, 31, 77, 51, 4, mint);
  float(() => {
    xmark(45, 29);
    check(98, 29, mint);
  });
  glow(() => box(66, 53, 11, 10, cyan));
  flash(22, 44, 123, 57);
});

// New contributors. Draw the idea, a practice exercise and a tiny companion separately.
function extra(folder, id, title, theme, place, draw) {
  render(
    id,
    title,
    () => {
      bg(theme, place);
      draw();
    },
    new URL("../../public/" + folder + "/", import.meta.url),
  );
}
const buddy = (...args) => extra("art", ...args),
  exercise = (...args) => extra("lessons", ...args);
story("gates-impact", "Two shores", 1, "sea", () => {
  for (let x of [12, 108]) panel(x, 50, 25, 32, jade, brown);
  for (let x = 28; x < 120; x += 13) panel(x, 45, 13, 8, gold, orange);
  float(() => {
    star(117, 27, lemon);
    pages(18, 21, 25, 24);
  });
  flash(76, 37, 117, 59);
});
exercise("bridge-the-gap", "First crossing", 0, "ridge", () => {
  for (let i = 0; i < 4; i++)
    panel(15 + 29 * i, 67 - 13 * i, 27, 30, gold, brown);
  float(() => check(114, 16, mint));
  flash(22, 57, 70, 39);
});
buddy("bill-gates", "Atlas", 1, "woods", () => {
  float(() => book(72, 49, peach, brown));
  flash(44, 18, 72, 28, 104, 16);
});
story("zuck-portability", "Model migration", 2, "town", () => {
  face(13, 28, 47, 49, cyan, blue);
  face(86, 28, 46, 49, violet, plum);
  float(() => cube(73, 28, mint, jade, ice));
  glow(() => {
    check(34, 48, mint);
    check(108, 48, peach);
  });
});
exercise("model-switch-drill", "Transfer", 3, "arcade", () => {
  arrowLoop(71, 46, cyan, blue);
  float(() => cube(71, 42, lilac, plum, white));
  flash(20, 46, 122, 51);
});
buddy("mark-zuckerberg", "Lens", 2, "arcade", () => {
  float(() => {
    face(35, 24, 73, 51, blue, plum);
    for (let x of [55, 87]) orb(x, 47, 11, cyan);
  });
  flash(46, 39, 86, 40);
});
story("wang-snow", "Winter drive", 2, "ridge", () => {
  poly(steel, 54, 44, 87, 44, 136, 95, 7, 95);
  panel(44, 47, 55, 24, red, ruby);
  panel(54, 34, 36, 17, ice, blue);
  for (let x of [48, 85]) {
    box(x, 69, 11, 8, ink);
    box(x, 55, 10, 6, lemon);
  }
  float(() => flecks(5, 10, 132, 64, 105, [white, ice]));
  flash(51, 53, 97, 53);
});
exercise("test-by-condition", "Day and snow", 5, "town", () => {
  photo(12, 18, 58, 55, mint, jade, gold);
  photo(75, 18, 57, 55, ice, blue, cream);
  float(() => flecks(79, 19, 50, 50, 75, [white, cream]));
  flash(18, 16, 118, 67);
});
buddy("alexandr-wang", "Surveyor", 4, "ridge", () => {
  panel(48, 59, 45, 13, plum, violet);
  float(() => {
    panel(43, 29, 56, 32, lilac, plum);
    orb(72, 44, 13, ink);
    orb(72, 44, 8, mint);
  });
  flash(66, 40, 113, 26);
});
story("matt-points", "Count once", 6, "arcade", () => {
  for (let x of [18, 47, 76, 105]) {
    panel(x, 42, 21, 30, ice, blue);
    box(x + 4, 45, 12, 5, brown);
  }
  float(() => {
    for (let x of [22, 32, 57, 115]) {
      orb(x, 32, 5, lemon);
      line(x, 36, x, 48, lemon, 2);
    }
  });
  flash(92, 21);
});
exercise("point-before-count", "Locate the object", 1, "woods", () => {
  for (let x of [36, 72, 108]) orb(x, 56, 15, peach);
  float(() => {
    for (let x of [36, 72, 108]) check(x, 26, mint);
  });
  flash(32, 51, 68, 51, 104, 51);
});
buddy("matt-deitke", "Voxel", 1, "arcade", () => {
  float(() => {
    cube(55, 49, mint, jade, ice);
    cube(88, 49, orange, ruby, peach);
    cube(71, 27, cyan, blue, white);
  });
  flash(54, 19, 101, 60);
});
story("tibo-distribution", "Second order", 4, "town", () => {
  for (let x of [16, 80]) {
    panel(x, 22, 49, 55, peach, ruby);
    box(x + 6, 35, 37, 26, night);
  }
  float(() => {
    for (let x of [25, 89]) {
      box(x, 15, 30, 10, white);
      box(x + 4, 18, 22, 2, red);
    }
    coin(40, 49);
    coin(104, 49);
  });
  flash(50, 40, 113, 60);
});
exercise("validate-paying-interest", "Repeat sales", 3, "sea", () => {
  panel(29, 30, 86, 48, orange, brown);
  float(() => {
    for (let x of [45, 72, 99]) coin(x, 39);
  });
  check(68, 61, mint);
  flash(52, 26, 106, 35);
});
buddy("tibo-louis-lucas", "Paper plane", 4, "sea", () => {
  float(() => {
    poly(cream, 31, 40, 106, 18, 75, 75, 63, 53);
    poly(steel, 63, 53, 106, 18, 59, 66);
  });
  flash(49, 59, 101, 14);
});
story("linus-list", "Rewire one link", 1, "arcade", () => {
  stroke(24, 55, 119, 55, 4, steel);
  for (let x of [24, 119]) panel(x - 13, 42, 26, 26, mint, jade);
  float(() => {
    panel(58, 15, 29, 24, peach, ruby);
    xmark(72, 27);
  });
  flash(52, 52, 93, 53);
});
exercise("remove-special-case", "Change the head link", 5, "woods", () => {
  for (let i = 0; i < 3; i++) cube(35 + 38 * i, 51, cyan, blue, ice);
  float(() => check(32, 16, mint));
  flash(60, 28, 109, 24);
});
buddy("linus-torvalds", "Polar penguin", 2, "ridge", () => {
  float(() => {
    oval(45, 15, 54, 70, ink);
    oval(52, 38, 39, 39, cream);
    for (let x of [59, 79]) box(x, 30, 6, 6, white);
    poly(gold, 62, 40, 82, 40, 72, 51);
  });
  flash(48, 21, 101, 35);
});
story("tim-cool-uris", "A durable address", 2, "sea", () => {
  panel(65, 18, 12, 64, brown, ink);
  panel(25, 27, 94, 30, ice, steel);
  for (let x of [39, 51, 63]) box(x, 40, 7, 4, blue);
  float(() => check(96, 40, jade));
  flash(26, 21, 106, 66);
});
exercise("stable-resource-ids", "Unbroken links", 6, "town", () => {
  for (let x of [31, 81]) pages(x, 25, 33, 45);
  stroke(56, 46, 92, 46, 4, lemon);
  float(() => check(74, 24, mint));
  flash(25, 33, 121, 58);
});
buddy("tim-berners-lee", "Web", 3, "arcade", () => {
  orb(72, 49, 31, blue);
  for (let x of [48, 72, 96]) stroke(72, 25, x, 59, 3, cyan);
  float(() => {
    for (let x of [48, 72, 96]) orb(x, 58, 7, ice);
    orb(72, 25, 8, mint);
  });
  flash(41, 36, 102, 28);
});

story("gates-lakeside", "Paper tape", 5, "town", () => {
  panel(36, 16, 73, 49, ice, blue);
  face(46, 22, 55, 38, mint, steel);
  float(() => {
    box(18, 52, 110, 18, cream);
    for (let i = 0; i < 24; i++) box(19 + 4 * i, 54 + random(11), 3, 3, brown);
  });
  flash(28, 38, 108, 19);
});
story("zuck-letter", "Shared desk", 2, "arcade", () => {
  panel(32, 21, 82, 55, blue, plum);
  for (let y = 34; y < 66; y += 12) box(42, y, 53, 3, ice);
  float(() => {
    poly(mint, 56, 39, 75, 49, 57, 58);
    poly(peach, 89, 39, 78, 63, 99, 48);
  });
  flash(38, 19, 89, 74);
});
story("wang-a7ce0d36f537", "Point cloud", 1, "woods", () => {
  panel(28, 14, 89, 62, ink, jade);
  for (let i = 0; i < 130; i++) dot(35 + random(75), 25 + random(45), mint);
  float(() => {
    for (let i = 0; i < 120; i++)
      box(44 + random(45), 33 + random(24), 2, 2, cyan);
  });
  flash(47, 35, 84, 51);
});
story("matt-procthor", "Rooms", 4, "town", () => {
  panel(23, 13, 98, 68, cream, brown);
  box(71, 13, 4, 55, ink);
  box(24, 40, 33, 4, ink);
  box(85, 47, 36, 4, ink);
  float(() => {
    orb(43, 63, 7, peach);
    star(96, 29, gold);
  });
  flash(34, 21, 110, 58);
});
story("tibo-a3306c2d4be7", "Video editor", 0, "arcade", () => {
  face(26, 15, 92, 65, peach, ruby);
  float(() => poly(cream, 59, 25, 59, 56, 89, 41));
  box(40, 59, 58, 3, steel);
  box(40, 59, 29, 3, mint);
  flash(51, 22, 99, 51);
});
story("linus-objects", "One blob, two paths", 1, "ridge", () => {
  stroke(46, 60, 71, 32, 3, lemon);
  stroke(97, 60, 71, 32, 3, lemon);
  pages(28, 50, 38, 28);
  pages(84, 50, 38, 28);
  float(() => orb(71, 32, 15, mint));
  flash(71, 24, 40, 57);
});
story("tim-linked", "Follow the address", 2, "sea", () => {
  stroke(33, 32, 69, 60, 3, cyan);
  stroke(69, 60, 113, 21, 3, cyan);
  float(() => {
    orb(33, 32, 13, mint);
    orb(69, 60, 16, lilac);
    orb(113, 21, 10, peach);
  });
  flash(27, 28, 68, 55, 115, 26);
});

buddy("jacky-zhao", "Quartz sprout", 3, "woods", () => {
  poly(ink, 46, 45, 67, 8, 89, 31, 98, 59, 71, 89);
  float(() => {
    poly(lilac, 48, 44, 67, 10, 70, 81);
    poly(violet, 67, 10, 88, 33, 70, 81);
    poly(pink, 88, 33, 98, 59, 70, 81);
    poly(mint, 50, 54, 27, 35, 45, 36, 60, 61);
  });
  flash(51, 30, 90, 55);
});
buddy("anthony-fu", "Lightning", 2, "arcade", () => {
  float(() => {
    poly(ink, 77, 6, 105, 6, 80, 37, 108, 36, 46, 89, 57, 55, 29, 54);
    poly(lemon, 78, 10, 97, 10, 72, 41, 96, 41, 53, 80, 63, 51, 38, 51);
    poly(gold, 61, 55, 96, 41, 53, 80);
  });
  flash(39, 24, 104, 65);
});
buddy("julia-evans", "Terminal cat", 1, "town", () => {
  float(() => {
    poly(ice, 38, 44, 38, 12, 63, 32, 83, 32, 106, 12, 106, 47);
    panel(34, 32, 76, 43, ice, blue);
    for (const x of [53, 85]) box(x, 43, 7, 14, ink);
    poly(pink, 65, 57, 78, 57, 72, 65);
    for (const y of [52, 61]) for (const x of [22, 95]) box(x, y, 28, 3, cream);
  });
  flash(23, 33, 105, 78);
});
buddy("george-hotz", "Silicon", 5, "arcade", () => {
  float(() => {
    pins(72, 48, mint);
    box(61, 37, 22, 22, jade);
    box(65, 41, 9, 9, mint);
  });
  flash(49, 23, 91, 69);
});
story("evans-debug", "Inspect the unexpected", 1, "arcade", () => {
  face(21, 15, 93, 62, blue, plum);
  for (let i = 0; i < 4; i++)
    box(32, 25 + 9 * i, 30 + random(18), 4, i === 2 ? red : mint);
  float(() => {
    stroke(90, 55, 114, 77, 5, gold);
    bead(81, 42, 20, ice, blue);
    xmark(81, 42);
  });
  flash(68, 27, 115, 50);
});
story("evans-git-objects", "Two paths to a file", 4, "woods", () => {
  for (const x of [32, 112]) {
    pages(x - 16, 17, 32, 30);
    stroke(x, 48, 72, 70, 4, cream);
  }
  float(() => cube(72, 66, gold, orange, lemon));
  flash(47, 30, 98, 49);
});
exercise("trace-first-mismatch", "Earliest difference", 5, "ridge", () => {
  for (const y of [32, 65])
    for (const x of [27, 56, 85, 114]) panel(x - 9, y - 9, 18, 18, ice, blue);
  float(() => xmark(85, 65, 12));
  check(56, 30, mint);
  flash(66, 14, 97, 54);
});
story("hotz-scheduling", "Four blocks on two GPUs", 3, "town", () => {
  for (let x of [40, 105]) {
    pins(x, 52, ice);
    for (let y of [42, 56]) box(x - 11, y, 22, 8, y === 42 ? pink : cyan);
  }
  float(() => {
    for (const x of [40, 105]) orb(x, 16, 7, lemon);
  });
  flash(62, 33, 119, 58);
});
story("hotz-dependencies", "One fewer conversion", 5, "arcade", () => {
  stroke(26, 56, 119, 56, 4, mint);
  for (const x of [26, 119]) cube(x, 56, blue, plum, ice);
  float(() => {
    panel(50, 12, 42, 28, peach, red);
    xmark(71, 25);
  });
  flash(45, 45, 92, 61);
});
exercise("compare-execution-plans", "Race the two schedules", 0, "sea", () => {
  for (const [y, w] of [
    [29, 91],
    [55, 52],
  ]) {
    panel(16, y, 110, 16, steel, ink);
    box(19, y + 3, w, 9, y === 29 ? orange : mint);
  }
  float(() => star(79, 57, lemon));
  flash(108, 29, 67, 50);
});
story("zhao-diff", "A small edit", 3, "arcade", () => {
  for (const x of [23, 79]) {
    pages(x, 15, 43, 61);
    for (let i = 0; i < 5; i++)
      box(x + 6, 22 + 9 * i, 26, 4, i === 2 ? (x === 23 ? ruby : jade) : steel);
  }
  float(() => marker(94, 27, pink, plum));
  flash(64, 25, 103, 57);
});
story("zhao-light", "Sun flecks in a clearing", 5, "woods", () => {
  orb(93, 24, 15, lemon);
  glow(() => {
    for (let x = 40; x < 97; x += 17)
      poly(cream, x + 8, 24, x + 11, 24, x - 12, 74, x - 19, 74);
  });
  for (let x of [28, 42, 61, 97, 119])
    oval(x - 19, 6, 36, 21, x === 42 ? mint : jade);
  flash(37, 61, 65, 79, 88, 49);
});
story("zhao-self-test", "Try the interface", 4, "sea", () => {
  face(22, 13, 99, 68, ice, blue);
  panel(44, 34, 54, 22, jade, mint);
  float(() => {
    poly(white, 81, 43, 106, 60, 96, 62, 102, 74, 93, 78, 87, 62, 81, 70);
    check(60, 43, cream);
  });
  flash(33, 28, 110, 53);
});
exercise("anchor-large-diffs", "Track changes", 3, "ridge", () => {
  panel(21, 25, 99, 47, cream, steel);
  for (let x of [31, 41, 51, 61, 71, 81, 91, 101])
    box(x, 40, 6, 17, x === 61 ? ruby : violet);
  float(() => marker(64, 24, gold, orange));
  flash(32, 27, 107, 63);
});
story("fu-deps", "Sort your packages", 2, "town", () => {
  for (let x of [30, 72, 114]) {
    panel(x - 17, 54, 34, 24, gold, brown);
    box(x - 6, 58, 12, 4, white);
  }
  float(() => {
    cube(31, 33, blue, plum, ice);
    cube(73, 26, mint, jade, lemon);
    cube(115, 37, pink, ruby, cream);
  });
  flash(52, 28, 109, 41);
});
story("fu-shiki", "Moving tokens", 1, "arcade", () => {
  face(18, 13, 108, 70, plum, blue);
  for (const y of [27, 41, 55]) box(30, y, 19, 6, cyan);
  float(() => {
    box(58, 27, 34, 6, pink);
    box(68, 41, 42, 6, gold);
    box(58, 55, 24, 6, mint);
  });
  flash(67, 38, 103, 57);
});
exercise("categorize-deps", "Find the right drawer", 2, "woods", () => {
  for (let y of [14, 36, 58]) {
    panel(39, y, 66, 21, y === 36 ? peach : cream, brown);
    box(62, y + 7, 18, 5, ink);
  }
  float(() => check(108, 42, mint));
  flash(38, 33, 87, 69);
});
