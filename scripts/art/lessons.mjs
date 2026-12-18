// Run with node scripts/art/lessons.mjs. All coordinates are on a 144 × 96 pixel grid.
import { mkdirSync, writeFileSync } from "node:fs";

const output = new URL("../../public/lessons/", import.meta.url);
mkdirSync(output, { recursive: true });
const W = 144,
  H = 96;
const ink = "181434",
  cream = "fff6dc",
  white = "ffffff",
  gold = "ffcc58",
  peach = "ff8061";
let seed, buffer, svg;
const random = (n) => Math.floor(((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296) * n);

function clear() {
  buffer = Array.from({ length: H }, () => Array(W).fill(null));
}
function dot(x, y, c) {
  if (x >= 0 && y >= 0 && x < W && y < H) buffer[y][x] = c;
}
function box(x, y, w, h, c) {
  for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) dot(i, j, c);
}
function round(x, y, w, h, r, c) {
  for (let j = 0; j < h; j++) {
    const dy = Math.max(r - Math.min(j, h - 1 - j) - 0.5, 0);
    const dx = Math.round(r - Math.sqrt(r * r - dy * dy));
    box(x + dx, y + j, w - 2 * dx, 1, c);
  }
}
function oval(x, y, w, h, c) {
  for (let j = 0; j < h; j++) {
    const dx = Math.round((w / 2) * (1 - Math.sqrt(1 - ((2 * j + 1 - h) / h) ** 2)));
    box(x + dx, y + j, w - 2 * dx, 1, c);
  }
}
function line(x, y, u, v, c, t = 1) {
  const n = Math.max(Math.abs(x - u), Math.abs(y - v), 1);
  for (let i = 0; i <= n; i++)
    box(Math.round(x + ((u - x) * i) / n), Math.round(y + ((v - y) * i) / n), t, t, c);
}
function poly(c, ...p) {
  const ys = p.filter((_, i) => i % 2);
  for (let y = Math.min(...ys); y < Math.max(...ys); y++) {
    const crossings = [];
    for (let i = 0; i < p.length; i += 2) {
      const [a, b] = [p[i], p[i + 1]],
        [u, v] = [p[(i + 2) % p.length], p[(i + 3) % p.length]];
      if (b <= y != v <= y) crossings.push(Math.round(a + ((u - a) * (y + 0.5 - b)) / (v - b)));
    }
    crossings.sort((a, b) => a - b);
    for (let i = 0; i < crossings.length; i += 2)
      box(crossings[i], y, crossings[i + 1] - crossings[i], 1, c);
  }
}
function sparkle(x, y, c, r = 2) {
  box(x - r, y, 2 * r + 1, 1, c);
  box(x, y - r, 1, 2 * r + 1, c);
  if (r >= 3) {
    box(x - 1, y - 1, 3, 3, c);
    dot(x, y, white);
  }
}
function bands(colors, height = H) {
  for (let y = 0; y < height; y++)
    for (let x = 0; x < W; x++) {
      const k = ((y + ((x + y) % 2 ? 1 : -1)) * colors.length) / height;
      dot(x, y, colors[Math.max(0, Math.min(colors.length - 1, Math.floor(k)))]);
    }
}
function flecks(x, y, w, h, count, palette) {
  for (let i = 0; i < count; i++) dot(x + random(w), y + random(h), palette[random(palette.length)]);
}
function panel(x, y, w, h, c, d, b = ink) {
  round(x, y, w, h, 3, b);
  round(x + 2, y + 2, w - 4, h - 4, 2, d);
  round(x + 2, y + 2, w - 5, h - 6, 2, c);
}
function flush() {
  // Merge adjacent pixels into rectangles, then batch each color in one SVG path.
  const colors = new Map();
  let prev = new Map();
  buffer.forEach((row, y) => {
    const current = new Map();
    for (let x = 0; x < W;) {
      const c = row[x],
        start = x++;
      while (x < W && row[x] === c) x++;
      if (!c) continue;
      const key = [start, x, c].join("/");
      const rect = prev.get(key) ?? [start, y, x - start, 0];
      if (!rect[3]++) {
        if (!colors.has(c)) colors.set(c, []);
        colors.get(c).push(rect);
      }
      current.set(key, rect);
    }
    prev = current;
  });
  for (const [c, rs] of colors)
    svg +=
      '<path fill="#' +
      c +
      '" d="' +
      rs.map(([x, y, w, h]) => "M" + x + " " + y + "h" + w + "v" + h + "h-" + w + "z").join("") +
      '"/>\n';
  clear();
}
function group(cls, fn) {
  flush();
  svg += '<g class="' + cls + '"' + (cls === "blink" ? ' opacity="0"' : "") + ">\n";
  fn();
  flush();
  svg += "</g>\n";
}
function stars(data, c = cream) {
  for (const i of [0, 1])
    group(i ? "glow" : "shine", () => {
      data.forEach(([x, y, r], j) => {
        if (i === j % 2) sparkle(x, y, c, r);
      });
    });
}
function render(name, title, fn, target = output) {
  seed = [...name].reduce((n, ch) => (n * 19 + ch.charCodeAt(0)) >>> 0, 0);
  clear();
  svg =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 144 96" width="576" height="384" shape-rendering="crispEdges">\n<title>' +
    title +
    "</title>\n" +
    "<style>\n@media (prefers-reduced-motion:no-preference){\n" +
    ".shine,.glow{animation:pulse 1.75s steps(3) alternate infinite}.glow{animation-delay:-1.5s}\n" +
    ".float{animation:float 2s steps(3) alternate infinite}.drift{animation:float 1.4s steps(3) -1s alternate infinite}\n" +
    ".blink{animation:blink 5s steps(1) infinite}.fire{animation:pulse .22s steps(2) alternate infinite}\n" +
    "@keyframes pulse{to{opacity:.25}}@keyframes float{to{transform:translateY(-3px)}}@keyframes blink{0%,92%,96%{opacity:0}93%{opacity:1}}}\n" +
    "@media (prefers-reduced-motion:reduce){.blink{opacity:0}}\n</style>\n";
  fn();
  flush();
  writeFileSync(new URL(name + ".svg", target), svg + "</svg>\n");
}

// Distinct skylines and rooms. Themes set the ambient light, independent of the subject.
const plum = "562756",
  violet = "9557ec",
  lilac = "d5a9ff",
  red = "ea425f",
  ruby = "a42751",
  orange = "ff862c",
  lemon = "ffeb92",
  brown = "88403a",
  cyan = "5ff4ff",
  ice = "d0fcff",
  blue = "428dfa",
  sea = "179597",
  mint = "5cffa7",
  jade = "187966",
  steel = "707496",
  silver = "c1c8ee",
  night = "202143",
  sky = "72b6fb",
  pink = "ff74bf";
let d, m, l, g, b;
const palettes = [
  ["281e45", "573062", "9e4163", "ef6b60", "ffa75c"], // dusk
  ["161739", "353276", "6544a8", "ac60d6", "ff90c1"], // lilac
  ["10183d", "193a6b", "186793", "17b9ca", "67f7ef"], // lagoon
  ["152246", "25428e", "3c64c5", "518cf5", "aaf4ff"], // azure
  ["112e42", "125365", "138579", "51c77e", "cbf379"], // forest
  ["341b3c", "643042", "a94f37", "e88533", "ffd45f"], // brass
  ["2a1643", "5a2476", "9e338d", "e64d91", "ff9569"], // hot pink
  ["152242", "294364", "486b8b", "7198b1", "b6f5ed"], // slate
];
function orb(x, y, r, c) {
  oval(x - r, y - r, r * 2 + 1, r * 2 + 1, c);
}
function bead(x, y, r, c, s, h = white) {
  orb(x, y, r, ink);
  orb(x, y, r - 2, s);
  orb(x, y - 1, r - 3, c);
  if (r > 6) {
    box(x - r + 4, y - 3, 2, 4, h);
    box(x - r + 6, y - 5, 3, 2, h);
  }
}
function star(x, y, c = gold) {
  poly(
    ink,
    x,
    y - 10,
    x + 3,
    y - 4,
    x + 11,
    y - 3,
    x + 6,
    y + 2,
    x + 7,
    y + 9,
    x,
    y + 6,
    x - 7,
    y + 9,
    x - 6,
    y + 2,
    x - 11,
    y - 3,
    x - 3,
    y - 4,
  );
  poly(
    c,
    x,
    y - 7,
    x + 2,
    y - 2,
    x + 7,
    y - 2,
    x + 4,
    y + 1,
    x + 5,
    y + 6,
    x,
    y + 4,
    x - 5,
    y + 6,
    x - 4,
    y + 1,
    x - 7,
    y - 2,
    x - 2,
    y - 2,
  );
  sparkle(x - 1, y, white, 1);
}
function tree(x, y, h, c, f) {
  box(x - 2, y - h, 5, h, d);
  for (let i = 0; i < 3; i++) {
    let k = y - h - 5 + i * Math.floor(h / 4),
      r = Math.floor(h / 5) + i * 2;
    poly(c, x, k, x - r, k + Math.floor(h * 0.42), x + r, k + Math.floor(h * 0.42));
    line(x, k, x - r, k + Math.floor(h * 0.42) - 1, f);
  }
}
function bg(theme, place) {
  [d, m, l, g, b] = palettes[theme];
  bands([d, m, l, g, b], 74);
  flecks(0, 0, W, 40, 97, [b, l, white, g]);
  const sun = random(2) ? 25 : 120;
  if (["ridge", "sea", "town", "woods"].includes(place)) {
    orb(sun, 29, 16, g);
    orb(sun, 29, 13, b);
    orb(sun, 29, 10, lemon);
    for (let i = 0; i < 15; i++) {
      let x = random(W),
        y = random(28) + 18;
      box(x, y, random(18) + 4, 1, b);
      box(x + 3, y - 1, random(6), 1, g);
    }
  }
  if (["ridge", "woods", "sea"].includes(place)) {
    for (let i = 0; i < 2; i++)
      for (let x = -14; x < 174; x += 24) {
        let y = 39 + i * 13 + random(13);
        poly(i ? m : l, x - 32, 77, x, y, x + 38, 77);
        line(x - 32, 76, x, y, i ? g : b);
        poly(i ? m : g, x - 19, y + 16, x, y, x + 9, y + 12, x + 4, y + 10, x - 4, y + 15, x - 4, y + 10);
      }
  }
  if (place === "sea") {
    box(0, 56, W, 40, m);
    for (let i = 0; i < 144; i++) box(random(W), 56 + random(40), random(8) + 1, 1, [g, l, d][random(3)]);
    for (let i = 0; i < 26; i++) box(sun + random(16) - 11, 56 + random(28), random(8) + 2, 1, b);
  }
  if (place === "woods") {
    for (let i = 0; i < 21; i++) tree(i * 8, 79, 19 + random(21), m, l);
    tree(8, 80, 53, d, l);
    tree(138, 80, 55, d, g);
  }
  if (place === "town" || place === "mill") {
    for (let i = 0; i < 17; i++) {
      let x = i * 9,
        y = random(23) + 31;
      box(x, y, 9, 44, m);
      box(x, y, 9, 1, b);
      if (i % 3 === 1) {
        box(x + 4, y - 12, 1, 12, m);
        dot(x + 4, y - 12, b);
      }
      for (let j = 0; j < 12; j++)
        box(x + 1 + random(2) * 4, y + 2 + random(9) * 3, 2, 1, [b, l, g, d][random(4)]);
    }
    if (place === "mill") {
      for (let x = 0; x < 144; x += 16) {
        line(x, 0, x + 16, 12, d, 2);
        line(x, 12, x + 16, 0, d, 2);
      }
      box(0, 12, W, 3, d);
      box(0, 15, W, 1, g);
      for (const x of [7, 130]) {
        box(x, 13, 6, 65, d);
        box(x, 14, 1, 62, g);
        for (let y = 15; y < 72; y += 9) box(x + 2, y, 2, 2, l);
      }
    }
  }
  if (place === "shelf") {
    for (let j = 0; j < 3; j++) {
      let y = 20 + 23 * j;
      for (let i = 0; i < 24; i++) {
        let x = i * 6,
          h = 9 + random(11);
        box(x, y - h, 6, h, d);
        box(x + 1, y - h, 4, h, [m, l, plum][random(3)]);
        box(x + 1, y - h + 3, 4, 1, g);
        box(x + 1, y - 3, 4, 1, g);
      }
      box(0, y, W, 4, d);
      box(0, y, W, 1, b);
    }
    for (const x of [13, 40, 101, 127]) {
      box(x, 0, 4, 70, d);
      box(x, 0, 1, 70, g);
    }
  }
  if (place === "arcade" || place === "orbit") {
    for (let i = 0; i < 4; i++) orb(72, 44, 52 - 10 * i, [m, l, g, b][i]);
    if (place === "arcade") {
      for (let y = 9; y < 72; y += 10) box(0, y, W, 1, l);
      for (let x = 6; x < W; x += 11) box(x, 0, 1, 72, l);
    } else {
      for (let i = 0; i < 36; i++) {
        let x = random(W),
          y = random(58);
        line(x, y, x + random(10), y - 5, b);
      }
      orb(19, 55, 8, l);
      orb(19, 52, 6, g);
      line(8, 59, 31, 51, b, 2);
    }
  }
  if (place !== "sea") {
    box(0, 70, W, 26, d);
    box(0, 70, W, 2, g);
    if (["arcade", "town", "mill"].includes(place)) {
      for (let x = -10; x < 161; x += 13) line(x, 72, x + Math.floor((x - 72) * 0.7), 95, m);
      for (let y of [75, 80, 87]) box(0, y, W, 1, m);
    }
    for (let i = 0; i < 45; i++) box(random(W), 73 + random(22), 2 + random(8), 1, [m, m, l, g][random(4)]);
  }
  oval(28, 76, 88, 9, ink);
  stars(
    [
      [15 + random(8), 19, 2],
      [39, 10 + random(8), 1],
      [107, 15, 2],
      [122, 25 + random(6), 1],
      [13, 65, 1],
      [130, 69, 2],
      [108, 85, 1],
    ],
    ice,
  );
}
function scene(id, title, theme, place, paint) {
  if (import.meta.main)
    render(id, title, () => {
      bg(theme, place);
      paint();
    });
}
export {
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
};
function pages(x, y, w, h) {
  panel(x, y, w, h, cream, "dba579");
  box(x + 4, y + 3, w - 8, 2, white);
  for (let i = 0; i < 5; i++) box(x + 6, y + 10 + i * 6, w - 12 - random(9), 2, steel);
}
function check(x, y, c = mint) {
  for (const [t, a] of [
    [8, ink],
    [4, c],
  ]) {
    const k = (8 - t) / 2;
    line(x + k, y + k, x + 7 + k, y + 7 + k, a, t);
    line(x + 7 + k, y + 7 + k, x + 22 + k, y - 10 + k, a, t);
  }
}
function cog(x, y, c, s) {
  for (const [r, color] of [
    [5, ink],
    [3, c],
  ]) {
    orb(x, y, 10 + r, color);
    for (let i = 0; i < 8; i++) {
      const a = Math.cos((i * Math.PI) / 4),
        b = Math.sin((i * Math.PI) / 4);
      const p = [];
      for (const [u, v] of [
        [10, -r],
        [16 + r, -r],
        [16 + r, r],
        [10, r],
      ])
        p.push(x + Math.round(a * u - b * v), y + Math.round(b * u + a * v));
      poly(color, ...p);
    }
  }
  line(x - 8, y - 7, x - 3, y - 12, white, 2);
  line(x + 5, y + 11, x + 11, y + 5, s, 2);
  orb(x, y, 8, ink);
  orb(x, y, 5, s);
  orb(x, y, 3, night);
}
scene("question-requirements", "The rulebook", 0, "shelf", () => {
  panel(44, 14, 56, 66, orange, brown);
  pages(49, 20, 46, 55);
  panel(57, 10, 30, 16, gold, orange);
  orb(72, 17, 3, brown);
  box(54, 29, 34, 32, cream);
  for (const [i, row] of ["01110", "11011", "00011", "00110", "00100", "00000", "00100"].entries())
    [...row].forEach((v, j) => {
      if (v === "1") {
        box(61 + j * 4, 30 + i * 4, 5, 5, ruby);
        box(61 + j * 4, 30 + i * 4, 4, 4, red);
      }
    });
  group("float", () => {
    bead(98, 49, 14, gold, orange);
    orb(98, 49, 6, brown);
    orb(98, 49, 4, m);
    line(88, 56, 68, 76, ink, 9);
    line(90, 58, 70, 78, gold, 5);
    line(83, 69, 88, 74, ink, 6);
    line(84, 70, 89, 75, orange, 3);
    line(77, 75, 82, 80, ink, 6);
    line(78, 76, 83, 81, gold, 3);
    sparkle(103, 40, white, 3);
  });
});
scene("delete-before-optimizing", "The duplicate shredder", 6, "mill", () => {
  pages(51, 11, 43, 36);
  pages(42, 16, 43, 36);
  line(53, 24, 70, 41, red, 5);
  line(70, 24, 53, 41, red, 5);
  panel(28, 42, 88, 24, red, ruby);
  panel(35, 47, 73, 12, night, steel);
  for (let x = 38; x < 102; x += 7) {
    box(x, 49, 4, 6, silver);
    box(x + 1, 49, 2, 3, white);
  }
  for (let x of [32, 110]) dot(x, 48, cream);
  group("drift", () => {
    for (let x = 39; x < 106; x += 6) {
      let h = 7 + random(15);
      box(x, 60, 4, h, cream);
      box(x, 61, 4, 3, silver);
      box(x, 67, 4, 2, steel);
    }
    for (let i = 0; i < 18; i++)
      box(random(100) + 21, 69 + random(18), 3, 3, [peach, cream, gold][random(3)]);
  });
});
scene("shorten-cycle-time", "Sprint clock", 3, "ridge", () => {
  for (let i = 0; i < 16; i++)
    box(random(32), 24 + random(44), 12 + random(32), 1, [b, cream, lemon][random(3)]);
  panel(67, 6, 20, 14, gold, orange);
  line(92, 26, 102, 16, ink, 7);
  line(95, 26, 104, 18, red, 4);
  bead(77, 48, 32, gold, orange);
  orb(77, 48, 26, ink);
  orb(77, 48, 23, ice);
  for (let i = 0; i < 12; i++)
    box(
      76 + Math.round(Math.cos((i * Math.PI) / 6) * 20),
      47 + Math.round(Math.sin((i * Math.PI) / 6) * 20),
      3,
      3,
      steel,
    );
  line(76, 35, 76, 48, ink, 3);
  line(76, 48, 90, 38, red, 3);
  orb(77, 49, 4, ink);
  orb(77, 49, 2, red);
  group("shine", () => {
    for (const y of [36, 45, 59]) box(8 + random(17), y, 33, 2, white);
    sparkle(56, 26, white, 4);
  });
});
scene("automate-last", "Assembly checkpoint", 5, "mill", () => {
  panel(31, 52, 24, 28, orange, brown);
  panel(23, 67, 40, 14, gold, ruby);
  for (const [x, y, u, v] of [
    [37, 51, 59, 19],
    [59, 19, 93, 26],
  ]) {
    line(x, y, u, v, ink, 16);
    line(x + 2, y + 2, u + 2, v + 2, orange, 12);
    line(x + 3, y + 3, u + 3, v + 3, gold, 6);
  }
  for (const [x, y] of [
    [45, 59],
    [67, 27],
    [101, 34],
  ]) {
    bead(x, y, 11, gold, brown);
    orb(x, y, 5, ink);
    orb(x, y, 3, steel);
  }
  group("drift", () => {
    cog(98, 62, silver, steel);
    line(94, 35, 82, 45, ink, 6);
    line(82, 45, 82, 54, ink, 6);
    line(104, 36, 112, 45, ink, 6);
    line(112, 45, 112, 54, ink, 6);
    box(83, 47, 3, 7, orange);
    box(113, 47, 3, 7, orange);
  });
});
scene("decompose-and-track", "Merge junction", 4, "woods", () => {
  for (const [x, y, c] of [
    [26, 36, cyan],
    [72, 17, gold],
    [117, 38, pink],
  ]) {
    line(68, 61, x - 4, y - 4, ink, 10);
    line(70, 63, x - 2, y - 2, c, 6);
    bead(x, y, 11, c, m);
    orb(x, y, 4, ink);
    orb(x, y, 2, white);
  }
  bead(72, 64, 20, mint, sea);
  orb(72, 64, 15, night);
  check(58, 62);
  group("glow", () => {
    sparkle(46, 49, white, 3);
    sparkle(72, 35, white, 3);
    sparkle(98, 52, white, 3);
  });
});
scene("context-connectors", "Grid link", 2, "arcade", () => {
  panel(26, 14, 69, 57, sea, jade);
  panel(30, 19, 61, 45, ice, sky);
  box(33, 21, 54, 7, mint);
  for (let x = 44; x < 87; x += 14) box(x, 21, 2, 39, sea);
  for (let y = 27; y < 61; y += 8) box(32, y, 55, 2, sea);
  for (let x = 34; x < 81; x += 14) for (let y = 31; y < 56; y += 8) box(x, y, random(6) + 3, 2, steel);
  box(46, 37, 12, 6, gold);
  box(49, 39, 6, 2, brown);
  // An arcing shielded cable, with two differently shaped plugs.
  for (const [t, color] of [
    [10, ink],
    [6, blue],
    [3, cyan],
  ]) {
    const p = [
      [86, 64],
      [86, 72],
      [95, 81],
      [114, 81],
      [126, 69],
      [126, 50],
      [115, 39],
      [108, 39],
    ];
    for (let i = 1; i < p.length; i++)
      line(
        ...p[i - 1].map((v) => v - Math.floor(t / 2)),
        ...p[i].map((v) => v - Math.floor(t / 2)),
        color,
        t,
      );
  }
  panel(75, 49, 22, 19, blue, "293484");
  box(79, 43, 5, 9, silver);
  box(88, 43, 5, 9, silver);
  box(78, 54, 15, 2, cyan);
  box(81, 58, 9, 2, sky);
  panel(95, 26, 19, 25, mint, sea);
  panel(86, 30, 12, 17, silver, steel);
  box(88, 33, 6, 2, night);
  box(88, 40, 6, 2, night);
  box(100, 30, 5, 16, jade);
  box(101, 33, 3, 10, cyan);
  group("shine", () => {
    box(101, 33, 3, 10, cream);
    sparkle(55, 40, white, 3);
  });
});

scene("blind-skill-eval", "Unmarked samples", 1, "shelf", () => {
  for (const [x, c, s] of [
    [45, cyan, blue],
    [99, pink, ruby],
  ]) {
    round(x - 10, 18, 21, 35, 3, ink);
    box(x - 7, 19, 15, 31, ice);
    box(x + 2, 19, 6, 31, sky);
    bead(x, 56, 23, ice, sky);
    orb(x, 56, 18, c);
    poly(s, x - 18, 57, x - 9, 53, x + 5, 55, x + 18, 51, x + 17, 64, x + 10, 71, x - 8, 72, x - 15, 66);
    oval(x - 14, 57, 29, 14, s);
    box(x - 6, 31, 12, 14, ice);
    box(x - 4, 27, 2, 14, white);
    panel(x - 13, 19, 27, 9, ice, sky);
    panel(x - 8, 12, 17, 11, orange, brown);
    for (let j = 0; j < 13; j++) dot(x - 6 + random(12), 15 + random(5), brown);
    for (const [dx, dy] of [
      [-7, 6],
      [0, 9],
      [10, 1],
      [9, 6],
    ])
      orb(x + dx, 56 + dy, 1, c);
    round(x - 22, 44, 45, 17, 6, ink);
    round(x - 19, 46, 39, 12, 4, plum);
    line(x - 6, 48, x + 4, 56, ink, 2);
    line(x + 3, 48, x + 13, 56, ink, 2);
    box(x - 16, 48, 9, 2, lilac);
    box(x - 18, 50, 3, 3, cream);
    box(x + 14, 55, 2, 1, c);
  }
  group("float", () => {
    for (let i = 0; i < 9; i++) {
      let x = 35 + random(75),
        y = 8 + random(30);
      if (x > 58 && x < 86) {
        orb(x, y, 2, lilac);
        dot(x, y, white);
      }
    }
  });
});
scene("cross-model-judge", "Independent scales", 5, "ridge", () => {
  panel(50, 71, 45, 10, gold, brown);
  panel(57, 64, 31, 11, lemon, orange);
  panel(66, 23, 13, 45, orange, brown);
  box(68, 29, 4, 32, lemon);
  line(30, 24, 111, 32, ink, 6);
  line(31, 25, 112, 33, gold, 3);
  bead(72, 30, 10, gold, orange);
  orb(72, 30, 5, plum);
  star(72, 15);
  for (const [x, y, c, s] of [
    [34, 27, cyan, blue],
    [113, 35, pink, ruby],
  ]) {
    line(x, y, x - 19, y + 27, ink, 2);
    line(x, y, x + 19, y + 27, ink, 2);
    line(x, y, x - 18, y + 27, lemon);
    line(x, y, x + 18, y + 27, lemon);
    bead(x, y, 6, lemon, orange);
    poly(ink, x - 22, y + 24, x + 22, y + 24, x + 16, y + 35, x - 16, y + 35);
    poly(orange, x - 19, y + 26, x + 19, y + 26, x + 14, y + 33, x - 14, y + 33);
    box(x - 18, y + 26, 36, 3, lemon);
    poly(ink, x, y + 7, x + 10, y + 16, x + 6, y + 26, x - 6, y + 26, x - 10, y + 16);
    poly(c, x, y + 10, x + 7, y + 16, x + 4, y + 24, x - 4, y + 24, x - 7, y + 16);
    poly(s, x, y + 12, x + 7, y + 16, x + 4, y + 24, x, y + 24);
  }
  group("shine", () => {
    sparkle(31, 42, white, 3);
    sparkle(110, 50, white, 3);
    sparkle(72, 30, cream, 2);
  });
});
function photo(x, y, w, h, c, s, sun = gold) {
  panel(x, y, w, h, cream, silver);
  box(x + 5, y + 5, w - 11, h - 14, c);
  orb(x + w - 16, y + 13, 5, sun);
  poly(
    s,
    x + 5,
    y + h - 9,
    x + 5,
    y + h - 16,
    x + Math.floor(w * 0.38),
    y + 13,
    x + Math.floor(w * 0.65),
    y + h - 17,
    x + w - 13,
    y + 18,
    x + w - 6,
    y + h - 14,
    x + w - 6,
    y + h - 9,
  );
  box(x + 8, y + h - 7, 12, 2, steel);
}
function magnify(x, y) {
  line(x + 8, y + 8, x + 25, y + 25, ink, 12);
  line(x + 10, y + 10, x + 27, y + 27, orange, 8);
  line(x + 13, y + 10, x + 30, y + 27, gold, 4);
  bead(x, y, 23, cyan, blue);
  orb(x, y, 18, ink);
  orb(x, y, 16, "254472");
  line(x - 14, y - 5, x - 6, y - 13, sky, 2);
}
scene("inspect-training-data", "Label detective", 3, "town", () => {
  photo(21, 17, 48, 47, sky, blue);
  photo(72, 13, 47, 47, gold, brown);
  photo(35, 34, 49, 48, mint, jade);
  group("float", () => {
    magnify(82, 45);
    oval(72, 38, 13, 16, ruby);
    oval(80, 38, 13, 16, ruby);
    oval(72, 37, 13, 15, red);
    oval(79, 37, 14, 14, red);
    box(82, 33, 2, 7, orange);
    line(83, 34, 88, 30, mint, 3);
    box(75, 40, 3, 3, cream);
    box(89, 40, 2, 5, peach);
    sparkle(67, 31, white, 2);
  });
});
const digits = {
  0: ["111", "101", "101", "101", "111"],
  1: ["010", "110", "010", "010", "111"],
  2: ["111", "001", "111", "100", "111"],
  3: ["111", "001", "111", "001", "111"],
  4: ["101", "101", "111", "001", "001"],
  5: ["111", "100", "111", "001", "111"],
};
function digit(n, x, y, c, size = 2) {
  for (const [i, row] of digits[n].entries())
    [...row].forEach((v, j) => {
      if (v === "1") box(x + j * size, y + i * size, size, size, c);
    });
}
scene("check-initial-loss", "Baseline calculator", 2, "orbit", () => {
  panel(42, 9, 60, 74, silver, steel);
  box(46, 12, 50, 2, white);
  panel(47, 16, 50, 22, "153442", sea);
  box(51, 19, 42, 1, jade);
  digit(2, 55, 22, mint);
  box(63, 30, 2, 2, mint);
  digit(3, 68, 22, mint);
  digit(0, 76, 22, mint);
  digit(3, 84, 22, mint);
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 3; j++) {
      let x = 47 + 12 * i,
        y = 40 + j * 12,
        c = i === 3 ? (j === 2 ? gold : orange) : i === 0 ? blue : cream;
      panel(x, y, 12, 12, c, i === 3 ? brown : steel);
      box(x + 4, y + 4, 4, 1, i === 3 ? cream : night);
      if (j === 2 && i === 3) box(x + 4, y + 6, 4, 1, cream);
    }
  for (let i = 0; i < 5; i++) {
    let x = i % 2 === 0 ? 22 : 118,
      y = 12 + i * 14;
    digit(i, x, y, b);
    box(x - 2, y + 12, 9, 1, blue);
  }
  group("glow", () => {
    box(51, 32, 2, 1, mint);
    sparkle(88, 68, white, 3);
    sparkle(94, 16, white, 2);
  });
});
function cube(x, y, c, s, h) {
  poly(ink, x, y - 15, x + 19, y - 5, x + 19, y + 14, x, y + 24, x - 19, y + 14, x - 19, y - 5);
  poly(c, x, y - 12, x + 16, y - 4, x + 16, y + 12, x, y + 21, x - 16, y + 12, x - 16, y - 4);
  poly(s, x, y + 4, x + 16, y - 4, x + 16, y + 12, x, y + 21);
  poly(h, x, y - 12, x + 16, y - 4, x, y + 4, x - 16, y - 4);
  line(x - 15, y - 4, x - 1, y + 3, white);
  line(x - 16, y - 4, x - 16, y + 11, h, 2);
  line(x - 12, y + 5, x - 4, y + 9, s, 2);
  box(x + 6, y + 7, 4, 4, ink);
}
scene("overfit-one-batch", "Tiny tensor", 6, "arcade", () => {
  // A miniature training set inside a targeting reticle.
  for (let x of [24, 119])
    for (let y of [17, 77]) {
      const sx = x < 60 ? 1 : -1,
        sy = y < 50 ? 1 : -1;
      line(x, y, x + sx * 12, y, ice, 2);
      line(x, y, x, y + sy * 12, ice, 2);
    }
  cube(71, 34, violet, plum, lilac);
  cube(51, 46, blue, "3b4183", cyan);
  cube(91, 46, sea, jade, mint);
  cube(71, 57, orange, ruby, lemon);
  group("float", () => {
    cube(71, 27, pink, ruby, "ffcadd");
    sparkle(72, 20, white, 3);
  });
  group("shine", () => {
    box(17, 47, 14, 1, cream);
    box(112, 47, 14, 1, cream);
  });
});
function reel(x, y) {
  bead(x, y, 21, silver, steel);
  for (let i = 0; i < 6; i++)
    orb(
      x + Math.round(Math.cos((i * Math.PI) / 3) * 12),
      y + Math.round(Math.sin((i * Math.PI) / 3) * 12),
      5,
      ink,
    );
  orb(x, y, 6, ink);
  orb(x, y, 3, cream);
}
scene("visualize-predictions", "Frame by frame", 1, "town", () => {
  reel(49, 31);
  reel(95, 31);
  for (const x of [23, 73]) {
    panel(x, 39, 51, 42, ink, night);
    photo(x + 3, 43, 45, 37, x === 23 ? sky : peach, x === 23 ? blue : ruby);
    for (let j = 0; j < 8; j++) {
      box(x + 5 + j * 5, 41, 3, 2, cream);
      box(x + 5 + j * 5, 77, 3, 2, cream);
    }
  }
  group("glow", () => {
    sparkle(49, 30, white, 3);
    sparkle(95, 30, white, 3);
  });
  group("drift", () => {
    bead(73, 59, 12, gold, orange);
    poly(ink, 69, 52, 80, 59, 69, 66);
  });
});
scene("repo-map", "Repository atlas", 4, "sea", () => {
  poly(ink, 23, 20, 55, 10, 84, 20, 116, 11, 116, 71, 84, 81, 55, 71, 23, 81);
  poly(cream, 26, 22, 55, 13, 84, 23, 113, 14, 113, 69, 84, 78, 55, 68, 26, 77);
  poly("efbe82", 55, 13, 84, 23, 84, 78, 55, 68);
  poly(
    "8bca91",
    28,
    40,
    41,
    36,
    51,
    37,
    67,
    27,
    82,
    29,
    98,
    18,
    109,
    17,
    108,
    48,
    86,
    51,
    78,
    66,
    57,
    56,
    37,
    68,
    28,
    64,
  );
  poly("72ade1", 29, 59, 55, 43, 71, 48, 98, 24, 93, 33, 74, 55, 56, 50, 29, 66);
  for (let [x, y] of [
    [36, 34],
    [42, 32],
    [62, 39],
    [86, 39],
    [92, 39],
  ])
    poly(jade, x, y - 8, x - 4, y, x + 4, y);
  for (let [x, y] of [
    [34, 55],
    [36, 49],
    [41, 46],
    [48, 44],
    [55, 44],
    [59, 49],
    [65, 55],
    [73, 55],
    [78, 50],
    [79, 43],
  ])
    orb(x, y, 1, ruby);
  line(73, 30, 83, 40, red, 3);
  line(73, 40, 83, 30, red, 3);
  bead(102, 63, 18, gold, orange);
  orb(102, 63, 13, ink);
  group("float", () => {
    poly(red, 109, 51, 106, 65, 96, 61);
    poly(cream, 96, 61, 106, 65, 95, 75);
    orb(102, 63, 2, gold);
    sparkle(32, 54, white, 3);
  });
});
scene("browser-feedback", "Capture the bug", 0, "arcade", () => {
  panel(29, 13, 86, 61, sky, steel);
  round(33, 17, 77, 51, 2, night);
  for (let i = 0; i < 3; i++) orb(39 + i * 6, 22, 2, [red, gold, mint][i]);
  box(57, 20, 45, 5, steel);
  for (let i = 0; i < 6; i++) box(39, 32 + i * 6, 12 + random(22), 2, [blue, cyan, lilac][i % 3]);
  for (let y of [35, 45, 55]) {
    line(55, y, 94, y, ink, 4);
    line(55, y, 94, y, red, 2);
  }
  line(70, 33, 63, 25, ink, 3);
  line(80, 33, 87, 25, ink, 3);
  orb(75, 34, 8, ink);
  bead(75, 47, 16, red, ruby);
  box(74, 34, 3, 27, ink);
  for (let x of [68, 82]) for (let y of [43, 51]) orb(x, y, 2, ink);
  group("drift", () => {
    poly(ink, 90, 47, 115, 69, 104, 69, 110, 82, 101, 86, 96, 72, 89, 81);
    poly(white, 92, 52, 109, 67, 101, 67, 107, 80, 102, 82, 97, 68, 92, 75);
    sparkle(90, 47, gold, 3);
  });
});
scene("architecture-lints", "The layer gate", 3, "ridge", () => {
  for (let x = 0; x < 144; x += 14) {
    box(x, 54, 13, 23, m);
    box(x, 54, 13, 1, g);
  }
  for (const x of [25, 95]) {
    panel(x, 25, 25, 56, steel, night);
    for (let i = 0; i < 6; i++) {
      let y = 32 + i * 7;
      box(x + 2, y, 21, 1, night);
      box(x + 4 + (i % 2) * 7, y - 6, 1, 6, night);
      box(x + 2, y - 6, 3, 1, silver);
    }
    panel(x - 3, 19, 31, 14, silver, steel);
    for (let j = 0; j < 3; j++) panel(x - 3 + j * 11, 12, 10, 13, silver, steel);
    round(x + 8, 37, 8, 15, 4, ink);
    box(x + 11, 41, 2, 8, gold);
  }
  round(44, 22, 57, 57, 17, ink);
  round(46, 25, 53, 59, 15, steel);
  round(50, 30, 45, 53, 16, night);
  for (let x = 53; x < 95; x += 7) box(x, 39, 3, 40, steel);
  box(49, 51, 47, 4, silver);
  box(49, 67, 47, 4, silver);
  group("float", () => {
    poly(ink, 56, 42, 72, 33, 88, 42, 88, 59, 72, 68, 56, 59);
    poly(red, 58, 43, 72, 36, 86, 43, 86, 58, 72, 65, 58, 58);
    box(62, 47, 20, 6, cream);
  });
});
function book(x, y, c, s) {
  poly(
    ink,
    x - 39,
    y - 22,
    x - 17,
    y - 25,
    x,
    y - 19,
    x + 17,
    y - 25,
    x + 39,
    y - 22,
    x + 39,
    y + 16,
    x + 16,
    y + 14,
    x,
    y + 23,
    x - 16,
    y + 14,
    x - 39,
    y + 16,
  );
  for (const a of [-1, 1]) {
    poly(
      s,
      x,
      y - 16,
      x + 17 * a,
      y - 22,
      x + 37 * a,
      y - 20,
      x + 37 * a,
      y + 14,
      x + 18 * a,
      y + 11,
      x,
      y + 20,
    );
    poly(
      c,
      x,
      y - 17,
      x + 17 * a,
      y - 23,
      x + 35 * a,
      y - 21,
      x + 35 * a,
      y + 10,
      x + 16 * a,
      y + 8,
      x,
      y + 16,
    );
    for (let i = 0; i < 4; i++) {
      line(x + 5 * a, y - 10 + i * 6, x + 17 * a, y - 14 + i * 6, steel);
      line(x + 17 * a, y - 14 + i * 6, x + 29 * a, y - 13 + i * 6, steel);
    }
  }
  box(x - 1, y - 17, 3, 34, s);
}
function leaf(x, y, a, c, s) {
  poly(ink, x, y, x + a * 6, y - 11, x + a * 24, y - 14, x + a * 21, y - 4, x + a * 10, y + 3);
  poly(c, x + a * 3, y, x + a * 8, y - 9, x + a * 21, y - 12, x + a * 19, y - 5, x + a * 10, y + 1);
  line(x + a * 3, y, x + a * 16, y - 7, s, 2);
  line(x + a * 10, y - 10, x + a * 18, y - 12, lemon);
}
scene("doc-gardening", "The documentation garden", 4, "woods", () => {
  book(72, 61, cream, "d49a74");
  box(69, 24, 6, 39, ink);
  box(71, 24, 2, 37, mint);
  leaf(72, 47, -1, mint, jade);
  leaf(72, 40, 1, "beef58", jade);
  group("drift", () => {
    for (let [x, y] of [
      [72, 14],
      [80, 21],
      [77, 30],
      [67, 30],
      [64, 21],
    ])
      bead(x, y, 7, peach, red);
    orb(72, 23, 7, brown);
    orb(72, 22, 6, gold);
    box(69, 20, 4, 2, white);
  });
  for (const x of [17, 121]) {
    box(x, 68, 2, 14, jade);
    orb(x, 65, 4, peach);
    orb(x, 65, 2, lemon);
  }
});

scene("plan-first", "Drafting room", 3, "shelf", () => {
  // Blueprint rolls, a wiring diagram and a sharpened drafting pencil.
  panel(30, 18, 81, 59, blue, "344898");
  box(34, 22, 72, 49, "315ac2");
  for (let y = 24; y < 69; y += 7) box(34, y, 72, 1, blue);
  for (let x = 36; x < 105; x += 7) box(x, 22, 1, 49, blue);
  for (const x of [27, 101]) {
    panel(x, 13, 15, 67, sky, blue);
    box(x + 3, 18, 3, 54, ice);
    oval(x, 11, 15, 10, ink);
    oval(x + 2, 13, 11, 6, ice);
    oval(x + 5, 14, 6, 4, "29409e");
  }
  box(52, 44, 35, 2, cyan);
  box(68, 33, 2, 12, cyan);
  for (let i = 0; i < 3; i++) {
    let x = 53 + 16 * i;
    box(x, 44, 2, 14, ice);
    panel(x - 6, 51, 14, 12, sky, blue, ice);
    box(x - 2, 55, 5, 2, ice);
  }
  panel(58, 26, 23, 13, sky, blue, ice);
  box(62, 30, 13, 2, ice);
  group("drift", () => {
    poly(ink, 65, 78, 68, 62, 110, 20, 123, 33, 81, 75);
    poly(lemon, 68, 75, 70, 64, 111, 23, 120, 32, 80, 73);
    poly(orange, 73, 62, 112, 23, 120, 31, 81, 70);
    line(74, 63, 111, 26, lemon, 3);
    line(80, 69, 118, 31, brown, 2);
    poly(ink, 68, 77, 69, 69, 75, 75);
    line(103, 30, 111, 38, ink, 4);
    line(107, 27, 115, 35, silver, 3);
    line(110, 24, 117, 31, red, 3);
    sparkle(104, 28, white, 2);
  });
});
function island(x, y, c, s) {
  poly(ink, x - 27, y, x - 22, y - 6, x + 21, y - 6, x + 27, y, x + 15, y + 17, x - 16, y + 17);
  poly(brown, x - 25, y, x + 25, y, x + 14, y + 15, x - 15, y + 15);
  box(x - 18, y + 6, 36, 3, ruby);
  box(x - 12, y + 10, 18, 3, plum);
  round(x - 25, y - 4, 50, 9, 4, c);
  box(x - 22, y + 2, 44, 3, s);
  for (let j = 0; j < 10; j++) box(x - 20 + random(38), y + 1, 2, random(6) + 2, s);
}
function orchard(x, y, c, s, h) {
  line(x - 3, y, x - 3, y - 34, ink, 7);
  line(x - 1, y, x - 1, y - 29, orange, 3);
  line(x - 1, y - 13, x - 13, y - 25, brown, 3);
  line(x + 1, y - 10, x + 11, y - 20, brown, 3);
  for (const [u, v, r] of [
    [-10, -28, 13],
    [9, -27, 14],
    [0, -40, 14],
  ]) {
    bead(x + u, y + v, r, c, s, h);
    box(x + u - 1, y + v + 4, 6, 2, s);
    orb(x + u + 3, y + v - 3, 2, h);
  }
  for (const k of [-14, 0, 13]) {
    box(x + k - 1, y - 5, 3, 6, jade);
    orb(x + k, y - 6, 2, h);
  }
}
scene("parallel-worktrees", "Twin orchards", 1, "sea", () => {
  // Independent floating islands with a single branch junction.
  for (const [x, y, c] of [
    [40, 21, cyan],
    [103, 21, gold],
  ]) {
    line(70, 10, x, y, ink, 6);
    line(72, 12, x + 2, y + 2, c, 2);
  }
  bead(73, 14, 8, cream, steel);
  orb(73, 14, 3, ink);
  group("float", () => {
    island(39, 67, mint, jade);
    orchard(39, 64, mint, sea, lemon);
  });
  group("drift", () => {
    island(104, 65, peach, red);
    orchard(104, 62, pink, ruby, cream);
  });
});
function feather(x, y, c, s, h) {
  poly(ink, x, y, x + 6, y - 25, x + 24, y - 43, x + 42, y - 46, x + 39, y - 24, x + 17, y - 6);
  poly(c, x + 3, y - 3, x + 8, y - 23, x + 24, y - 40, x + 39, y - 43, x + 37, y - 25, x + 16, y - 9);
  poly(s, x + 6, y - 7, x + 37, y - 40, x + 36, y - 25, x + 16, y - 9);
  line(x + 8, y - 23, x + 25, y - 40, h, 2);
  line(x - 5, y + 4, x + 33, y - 36, h, 2);
  for (let j = 0; j < 3; j++)
    poly(ink, x + 16 + 6 * j, y - 8 - 5 * j, x + 20 + 6 * j, y - 11 - 5 * j, x + 9 + 6 * j, y - 10 - 5 * j);
}
scene("shared-claude-md", "Shared field journal", 1, "woods", () => {
  // Embossed field journal, linked by three illuminated nodes.
  panel(38, 15, 55, 67, plum, ink);
  panel(41, 67, 54, 14, cream, "d7a789");
  box(45, 72, 47, 1, "d7a789");
  panel(35, 10, 62, 61, ruby, plum);
  box(38, 13, 55, 2, peach);
  box(44, 13, 2, 54, plum);
  box(46, 14, 1, 51, red);
  for (const y of [19, 32, 45, 58]) panel(31, y, 15, 8, lemon, orange);
  box(50, 17, 41, 46, orange);
  box(51, 18, 39, 44, ruby);
  box(54, 21, 33, 38, plum);
  line(61, 48, 70, 31, gold, 2);
  line(70, 31, 80, 48, gold, 2);
  box(61, 48, 20, 2, gold);
  for (const [x, y, c] of [
    [61, 49, cyan],
    [70, 30, lemon],
    [80, 49, pink],
  ])
    bead(x, y, 7, c, brown);
  poly(ink, 61, 70, 74, 70, 74, 88, 67, 84, 61, 88);
  poly(red, 63, 70, 72, 70, 72, 85, 67, 81, 63, 85);
  panel(94, 66, 25, 16, blue, night);
  panel(97, 60, 19, 10, cyan, blue);
  group("drift", () => {
    feather(91, 63, cyan, blue, ice);
    sparkle(105, 30, white, 3);
  });
});
function arrowLoop(x, y, c, s) {
  for (const a of [-1, 1]) {
    for (const [t, col] of [
      [9, ink],
      [5, c],
    ]) {
      let last = null;
      for (let i = 0; i <= 24; i++) {
        let angle = 0.1 + (2.37 * i) / 24;
        const u = x + a * Math.round(Math.cos(angle) * 37) - Math.floor(t / 2),
          v = y + a * Math.round(Math.sin(angle) * 28) - Math.floor(t / 2);
        if (last) line(last[0], last[1], u, v, col, t);
        last = [u, v];
      }
    }
    poly(ink, x - 37 * a, y + 8 * a, x - 18 * a, y + 16 * a, x - 34 * a, y + 30 * a);
    poly(c, x - 34 * a, y + 11 * a, x - 22 * a, y + 17 * a, x - 33 * a, y + 26 * a);
    box(x - 2, y + a * 28 - 1, 9, 1, s);
  }
}
scene("verify-code", "Verification circuit", 2, "orbit", () => {
  arrowLoop(72, 45, gold, white);
  poly(ink, 50, 31, 72, 24, 94, 31, 92, 52, 87, 60, 72, 70, 57, 60, 52, 52);
  poly(mint, 53, 33, 72, 27, 91, 33, 89, 51, 85, 58, 72, 67, 59, 58, 55, 51);
  poly(jade, 72, 27, 91, 33, 89, 51, 85, 58, 72, 67);
  poly(night, 57, 36, 72, 31, 87, 36, 85, 50, 81, 56, 72, 62, 62, 56, 59, 50);
  check(58, 44, cyan);
  group("glow", () => {
    sparkle(37, 36, white, 3);
    sparkle(107, 55, white, 3);
    line(75, 43, 81, 37, white, 2);
  });
});
function wheel(x, y) {
  bead(x, y, 13, night, ink, steel);
  orb(x, y, 8, silver);
  orb(x, y, 6, steel);
  orb(x, y, 2, ink);
  for (let i = 0; i < 5; i++)
    line(x, y, x + Math.round(Math.cos(i * 1.257) * 6), y + Math.round(Math.sin(i * 1.257) * 6), silver);
  orb(x, y, 2, gold);
}
scene("premium-first", "The first roadster", 0, "town", () => {
  for (let i = 0; i < 13; i++)
    box(2 + random(30), 42 + random(35), 15 + random(20), 1, [cream, red, gold][random(3)]);
  oval(20, 68, 109, 13, ink);
  // A compact red coupé and bright rim lights.
  poly(ink, 18, 52, 30, 49, 51, 32, 79, 31, 101, 47, 120, 51, 132, 59, 132, 71, 21, 71);
  poly(red, 21, 54, 32, 51, 52, 35, 78, 34, 100, 49, 119, 53, 129, 61, 129, 68, 23, 68);
  poly(ruby, 22, 59, 98, 57, 124, 62, 128, 68, 23, 68);
  poly(ink, 38, 50, 54, 36, 77, 36, 95, 50);
  poly(blue, 44, 48, 55, 38, 61, 38, 59, 48);
  poly(sky, 63, 48, 65, 38, 76, 38, 89, 48);
  poly(ice, 66, 46, 68, 38, 73, 38, 64, 48);
  poly(night, 79, 48, 74, 38, 76, 38, 89, 48);
  line(36, 51, 100, 50, peach, 2);
  line(97, 50, 119, 54, cream, 2);
  poly(ink, 55, 59, 94, 56, 79, 65, 58, 65);
  poly(red, 61, 60, 89, 57, 78, 62, 61, 62);
  box(25, 48, 3, 7, ink);
  panel(14, 43, 24, 8, red, ruby);
  box(22, 55, 11, 4, orange);
  box(24, 55, 7, 1, cream);
  box(62, 53, 8, 2, ink);
  box(112, 57, 11, 3, lemon);
  box(116, 64, 12, 3, ink);
  box(55, 68, 37, 1, orange);
  wheel(43, 68);
  wheel(103, 68);
  group("shine", () => {
    sparkle(120, 57, white, 3);
    sparkle(79, 37, lemon, 2);
    box(2, 63, 25, 1, peach);
  });
});
scene("factory-as-product", "Versioned factory", 5, "sea", () => {
  group("float", () => {
    for (const [x, y, r] of [
      [85, 27, 7],
      [90, 20, 9],
      [100, 14, 12],
      [116, 9, 10],
      [128, 5, 8],
    ]) {
      orb(x, y, r, peach);
      orb(x, y - 2, r - 2, cream);
    }
  });
  for (const [x, h] of [
    [88, 20],
    [106, 32],
    [25, 26],
  ]) {
    panel(x, h, 15, 69 - h, ruby, brown);
    box(x + 2, h + 3, 5, 61 - h, red);
    for (let i = 0; i < 2; i++) box(x + 2, h + 6 + 13 * i, 11, 6, cream);
    panel(x - 2, h - 2, 19, 8, orange, brown);
  }
  panel(18, 48, 108, 33, orange, brown);
  for (let i = 0; i < 3; i++) {
    const x = 18 + i * 32;
    poly(ink, x, 48, x + 34, 30, x + 34, 55, x, 55);
    poly(gold, x + 2, 49, x + 32, 34, x + 32, 52, x + 2, 52);
    poly(night, x + 10, 49, x + 29, 39, x + 29, 49);
    line(x + 12, 48, x + 27, 40, cyan);
    box(x + 21, 43, 1, 6, cyan);
  }
  for (let i = 0; i < 8; i++) panel(22 + i * 12, 57, 10, 17, cyan, blue);
  panel(50, 47, 43, 35, ruby, plum);
  cog(71, 56, lemon, orange);
  box(13, 79, 118, 4, ink);
  box(16, 79, 112, 1, silver);
  group("shine", () => {
    sparkle(80, 46, white, 3);
    box(23, 60, 7, 2, cream);
    box(108, 60, 7, 2, cream);
  });
});
scene("lint-repeat-mistakes", "Pattern forge", 0, "mill", () => {
  // Hammer, rejected tiles and an anvil with a molten-hot edge.
  poly(
    ink,
    21,
    53,
    116,
    53,
    104,
    67,
    88,
    67,
    91,
    75,
    100,
    75,
    100,
    82,
    47,
    82,
    47,
    75,
    55,
    75,
    58,
    66,
    39,
    66,
  );
  poly(
    steel,
    27,
    55,
    111,
    55,
    102,
    64,
    85,
    64,
    89,
    77,
    97,
    77,
    97,
    80,
    50,
    80,
    50,
    77,
    58,
    77,
    61,
    64,
    40,
    64,
  );
  box(32, 55, 75, 3, silver);
  box(59, 64, 27, 3, night);
  for (const x of [38, 57, 76]) {
    panel(x, 37, 19, 17, red, ruby);
    line(x + 5, 41, x + 11, 48, lemon, 2);
    line(x + 11, 41, x + 5, 48, lemon, 2);
  }
  group("drift", () => {
    line(87, 23, 119, 55, ink, 10);
    line(89, 25, 121, 57, orange, 6);
    line(91, 25, 123, 57, gold, 2);
    poly(ink, 63, 29, 88, 5, 104, 21, 79, 45);
    poly(steel, 67, 29, 88, 9, 100, 21, 79, 41);
    line(69, 28, 88, 9, silver, 3);
    line(73, 25, 82, 34, ink, 4);
    line(83, 15, 92, 24, ink, 4);
    line(76, 24, 84, 16, gold, 2);
  });
  group("glow", () => {
    sparkle(79, 44, lemon, 5);
    sparkle(61, 31, gold, 3);
    for (let i = 0; i < 14; i++) {
      let x = 44 + random(62),
        y = 17 + random(25);
      line(x, y, x + 2, y - 3, lemon);
    }
  });
});
scene("inspect-tokenization", "Token cutter", 6, "orbit", () => {
  // A stream of individually numbered tickets and polished scissors.
  for (let i = 0; i < 5; i++) {
    const x = 12 + 24 * i;
    panel(x, 28, 26, 35, [violet, blue, sea, red, orange][i], plum);
    box(x + 3, 31, 19, 2, [lilac, sky, mint, peach, lemon][i]);
    for (let j = 0; j < 5; j++) box(x + 20, 36 + j * 4, 1, 2, night);
    digit(i, x + 6, 36, cream, 3);
    box(x + 5, 54, 12, 2, night);
  }
  group("float", () => {
    poly(ink, 52, 69, 88, 12, 94, 11, 92, 27, 62, 74);
    poly(silver, 55, 69, 89, 15, 92, 14, 90, 26, 61, 71);
    poly(ink, 82, 74, 51, 25, 50, 11, 56, 13, 93, 68);
    poly(ice, 83, 70, 53, 24, 52, 14, 55, 15, 89, 68);
    line(56, 18, 87, 67, sky, 2);
    bead(72, 48, 7, lemon, brown);
    orb(72, 48, 2, ink);
    for (let x of [54, 90]) {
      bead(x, 71, 14, gold, orange);
      orb(x, 71, 7, ink);
      orb(x, 71, 5, d);
    }
  });
  group("shine", () => sparkle(89, 18, white, 3));
});
function coin(x, y) {
  bead(x, y, 13, gold, orange);
  orb(x, y, 8, brown);
  orb(x, y, 7, orange);
  box(x - 2, y - 5, 4, 11, lemon);
  box(x - 1, y - 5, 2, 9, cream);
  box(x - 4, y - 3, 2, 2, lemon);
}
scene("measure-agent-cost", "Time and tokens", 2, "ridge", () => {
  for (let [x, y, n] of [
    [19, 67, 3],
    [100, 68, 6],
    [80, 71, 2],
  ]) {
    for (let i = 0; i < n; i++) {
      let j = y - i * 6;
      round(x, j, 25, 11, 4, ink);
      round(x + 2, j + 1, 21, 8, 3, orange);
      oval(x + 2, j, 21, 6, gold);
      box(x + 7, j + 4, 3, 4, lemon);
      box(x + 15, j + 4, 1, 4, brown);
    }
  }
  for (let x of [41, 86]) panel(x, 18, 10, 57, orange, brown);
  poly(ink, 48, 19, 89, 19, 89, 34, 75, 47, 89, 60, 89, 76, 48, 76, 48, 60, 62, 47, 48, 34);
  poly(cyan, 50, 21, 87, 21, 87, 33, 72, 47, 87, 61, 87, 74, 50, 74, 50, 61, 65, 47, 50, 33);
  poly(night, 53, 23, 84, 23, 84, 32, 70, 47, 84, 62, 84, 72, 53, 72, 53, 62, 67, 47, 53, 32);
  poly(gold, 54, 30, 83, 30, 69, 46);
  poly(gold, 54, 70, 68, 59, 83, 70);
  line(56, 31, 81, 31, lemon, 2);
  line(54, 69, 68, 59, lemon, 2);
  panel(36, 11, 65, 13, gold, brown);
  panel(36, 70, 65, 13, gold, brown);
  box(41, 14, 55, 2, lemon);
  box(41, 73, 55, 2, lemon);
  coin(102, 70);
  coin(37, 69);
  group("drift", () => {
    for (let y = 46; y < 62; y += 5) box(68, y, 2, 3, lemon);
  });
  group("shine", () => {
    sparkle(100, 60, white, 3);
    sparkle(35, 58, white, 3);
  });
});
function plane(x, y, c, s, h) {
  poly(ink, x, y, x + 65, y - 23, x + 47, y + 23, x + 29, y + 10, x + 20, y + 22, x + 16, y + 6);
  poly(c, x + 6, y, x + 61, y - 19, x + 46, y + 19, x + 29, y + 7, x + 21, y + 17, x + 18, y + 4);
  poly(s, x + 18, y + 4, x + 59, y - 18, x + 29, y + 7, x + 21, y + 17);
  poly(h, x + 6, y, x + 59, y - 18, x + 18, y + 4);
  line(x + 29, y + 7, x + 58, y - 16, h, 2);
}
scene("prototype-in-parallel", "Parallel flights", 3, "sea", () => {
  for (let i = 0; i < 8; i++) {
    let x = random(134) - 9,
      y = 36 + random(30);
    oval(x, y, 33, 7, sky);
    oval(x + 7, y - 3, 17, 8, ice);
    box(x + 1, y + 1, 27, 2, ice);
  }
  for (let i = 0; i < 5; i++) {
    box(6 + i * 7, 40 - i * 2, 4, 1, lemon);
    box(26 + i * 7, 81 - i * 2, 4, 1, cyan);
  }
  group("float", () => plane(29, 32, gold, orange, lemon));
  group("drift", () => {
    plane(58, 62, cyan, blue, ice);
    sparkle(104, 53, white, 2);
  });
});
