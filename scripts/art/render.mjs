// Run with node scripts/art/render.mjs. All coordinates are on a 144 × 96 pixel grid.
import { mkdirSync, writeFileSync } from "node:fs";

const output = new URL("../../public/art/", import.meta.url);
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
function render(name, title, fn) {
  seed = 232;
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
  writeFileSync(new URL(name + ".svg", output), svg + "</svg>\n");
}

// A small landing party, two suns away from home.
render("elon-musk", "Cinder · Launch Ridge", () => {
  const scarlet = "ef5046",
    shadow = "946185",
    light = "ffdbb5",
    navy = "31204c",
    glow = "ffdf80";
  bands(["6b3569", "9e3c68", "c54363", "eb5360", "ff6e58", "ff925a", "ffb95b", "ffd974"], 68);
  flecks(0, 0, 144, 28, 76, ["ffbbc2", "f37682", "fff7c4"]);
  oval(83, 10, 49, 49, "ff9862");
  oval(86, 13, 43, 43, "ffc86b");
  oval(89, 16, 37, 37, "ffe6a3");
  for (let i = 0; i < 17; i++) {
    const x = random(147) - 8,
      y = 19 + random(32);
    box(x, y, 5 + random(22), 1, "ffae70");
    box(x + 6, y - 1, 3 + random(7), 1, "ff9464");
  }
  poly(
    "d85955",
    0,
    49,
    10,
    44,
    24,
    50,
    49,
    36,
    62,
    52,
    78,
    53,
    101,
    41,
    118,
    51,
    139,
    40,
    144,
    42,
    144,
    71,
    0,
    71,
  );
  poly("ff9960", 8, 58, 49, 36, 39, 48, 33, 49, 28, 56);
  poly("ff9960", 74, 55, 101, 41, 95, 48, 92, 48, 84, 57);
  poly(
    "994162",
    0,
    38,
    7,
    43,
    10,
    43,
    23,
    54,
    46,
    57,
    67,
    49,
    91,
    64,
    119,
    48,
    127,
    50,
    144,
    40,
    144,
    76,
    0,
    76,
  );
  poly("612d59", 0, 55, 15, 61, 38, 55, 55, 64, 83, 73, 112, 56, 122, 58, 144, 49, 144, 79, 0, 79);
  poly("ff7252", 105, 61, 112, 56, 122, 58, 144, 49, 131, 58, 122, 60, 112, 59);
  // Launch gantry
  box(10, 34, 10, 37, navy);
  box(12, 36, 5, 28, "ae415a");
  box(10, 34, 1, 22, peach);
  for (let y = 34; y < 66; y += 6) {
    line(11, y, 18, y + 6, navy, 2);
    box(10, y, 13, 1, navy);
  }
  box(12, 28, 1, 9, navy);
  box(17, 25, 1, 10, navy);
  box(11, 30, 8, 1, navy);
  box(17, 25, 1, 2, gold);
  group("drift", () => {
    poly(gold, 24, 44, 36, 44, 33, 59, 30, 65, 26, 56);
    poly(cream, 26, 43, 34, 43, 32, 54, 30, 57, 28, 54);
    poly(
      ink,
      21,
      48,
      21,
      39,
      25,
      34,
      25,
      23,
      27,
      18,
      30,
      13,
      33,
      18,
      35,
      23,
      35,
      34,
      39,
      39,
      39,
      48,
      33,
      45,
      27,
      45,
    );
    poly(scarlet, 22, 46, 22, 40, 27, 33, 33, 33, 38, 40, 38, 46, 33, 43, 27, 43);
    poly(shadow, 26, 42, 26, 23, 30, 16, 34, 23, 34, 42);
    poly(cream, 27, 42, 27, 22, 30, 16, 32, 23, 32, 42);
    poly(scarlet, 26, 23, 30, 16, 34, 23);
    box(27, 36, 6, 2, scarlet);
    round(27, 25, 6, 6, 2, ink);
    box(29, 26, 3, 3, "79eedc");
  });
  group("fire", () => {
    box(30, 55, 1, 8, cream);
    box(26, 52, 1, 5, cream);
    box(34, 56, 1, 4, gold);
  });
  for (const [x, y, w, h] of [
    [0, 62, 23, 18],
    [13, 57, 17, 19],
    [23, 54, 16, 19],
    [33, 61, 16, 16],
    [43, 66, 23, 11],
  ]) {
    oval(x, y, w, h, "ff8455");
    oval(x, y, w - 3, h - 5, "ffce78");
    oval(x, y, w - 3, h - 9, cream);
  }
  poly(navy, 0, 71, 13, 68, 30, 72, 41, 68, 94, 67, 114, 72, 127, 67, 144, 66, 144, 96, 0, 96);
  poly("b44855", 0, 74, 14, 71, 32, 75, 40, 71, 95, 69, 113, 74, 144, 69, 144, 78, 102, 82, 29, 80);
  for (let i = 0; i < 70; i++)
    box(random(144), 72 + random(23), 1 + random(8), 1, [shadow, ink, "e77156", "692c59"][random(4)]);
  for (const [x, y, w] of [
    [-5, 79, 24],
    [16, 84, 14],
    [123, 75, 24],
    [113, 86, 16],
    [33, 90, 8],
  ]) {
    poly(ink, x, y + w, x + 2, y + 4, x + w / 2, y, x + w - 2, y + 2, x + w, y + w);
    line(x + 2, y + 4, x + w / 2, y, scarlet);
    box(x + w / 2, y, w / 2 - 2, 1, peach);
  }
  stars([
    [8, 14, 1],
    [46, 19, 2],
    [58, 7, 1],
    [98, 7, 1],
    [131, 32, 2],
    [116, 48, 1],
    [14, 53, 1],
  ]);
  // Short boots, orange pressure suit, flight pack and flag
  oval(43, 76, 59, 8, ink);
  panel(48, 43, 27, 27, shadow, navy);
  box(50, 47, 3, 16, light);
  for (const x of [56, 75]) {
    panel(x, 63, 13, 15, scarlet, "b2394f");
    panel(x - 1, 71, 16, 10, cream, shadow);
    box(x + 1, 76, 11, 2, scarlet);
  }
  panel(55, 48, 32, 24, "ff763f", "c83546");
  box(57, 64, 27, 4, navy);
  box(68, 64, 7, 4, light);
  panel(64, 54, 16, 11, cream, shadow);
  box(68, 57, 8, 5, navy);
  box(69, 58, 2, 2, "78ffe6");
  box(73, 58, 2, 2, gold);
  panel(49, 51, 11, 16, peach, scarlet);
  panel(46, 59, 12, 11, light, shadow);
  panel(84, 50, 16, 13, "ff763f", scarlet);
  box(99, 31, 3, 46, ink);
  box(100, 31, 1, 44, cream);
  round(98, 30, 5, 5, 2, ink);
  box(99, 31, 3, 3, gold);
  poly(ink, 101, 34, 110, 34, 119, 37, 125, 36, 125, 49, 117, 50, 110, 48, 101, 48);
  poly(scarlet, 101, 35, 110, 35, 119, 38, 124, 37, 124, 48, 117, 49, 110, 47, 101, 47);
  sparkle(111, 41, cream, 4);
  panel(94, 52, 12, 11, cream, shadow);
  // Oversized helmet with a copper visor
  panel(45, 30, 54, 16, cream, shadow);
  box(48, 19, 2, 16, ink);
  round(46, 15, 6, 6, 2, ink);
  round(47, 16, 4, 4, 2, scarlet);
  dot(48, 16, cream);
  round(48, 14, 47, 42, 17, ink);
  round(50, 16, 43, 38, 15, shadow);
  round(50, 16, 43, 34, 14, light);
  round(51, 16, 42, 30, 14, cream);
  round(54, 22, 37, 29, 11, ink);
  round(56, 24, 33, 25, 10, "773553");
  round(57, 25, 31, 24, 10, navy);
  round(59, 28, 27, 20, 8, ink);
  box(63, 24, 18, 2, "db6157");
  line(58, 30, 62, 26, peach, 2);
  box(61, 28, 3, 2, cream);
  box(64, 26, 4, 2, cream);
  line(80, 46, 86, 40, scarlet, 2);
  for (const x of [65, 78]) round(x, 33, 4, 8, 2, "82fff2");
  box(71, 41, 5, 1, cream);
  dot(70, 40, cream);
  dot(76, 40, cream);
  group("blink", () => {
    for (const x of [65, 78]) {
      box(x, 33, 4, 8, ink);
      box(x, 38, 4, 1, "82fff2");
    }
  });
  group("shine", () => sparkle(87, 25, white, 2));
});

function plant(x, y, dark, mid, light, pot) {
  for (const [a, b] of [
    [-9, -9],
    [6, -15],
    [10, -6],
    [-3, -16],
  ]) {
    line(x, y, x + a, y + b, dark, 2);
    oval(x + a - 3, y + b - 5, 7, 9, dark);
    oval(x + a - 2, y + b - 5, 5, 7, mid);
    line(x + a - 1, y + b - 4, x + a, y + b - 2, light);
  }
  panel(x - 8, y - 2, 17, 13, pot, dark);
  box(x - 6, y + 2, 12, 1, dark);
}
function terminal(x, y, w, h, edge, base, screen, accent) {
  box(x + Math.floor(w / 2) - 3, y + h - 2, 7, 7, ink);
  box(x + 6, y + h + 4, w - 12, 2, ink);
  panel(x, y, w, h, edge, base);
  round(x + 4, y + 4, w - 9, h - 10, 2, ink);
  round(x + 5, y + 5, w - 11, h - 12, 2, screen);
  box(x + w - 10, y + h - 5, 3, 1, accent);
}
function flask(x, y, c, accent) {
  poly(
    ink,
    x - 8,
    y,
    x - 8,
    y - 5,
    x - 4,
    y - 12,
    x - 4,
    y - 18,
    x + 4,
    y - 18,
    x + 4,
    y - 12,
    x + 8,
    y - 5,
    x + 8,
    y,
  );
  poly(
    c,
    x - 6,
    y - 2,
    x - 6,
    y - 5,
    x - 2,
    y - 12,
    x - 2,
    y - 16,
    x + 2,
    y - 16,
    x + 2,
    y - 12,
    x + 6,
    y - 5,
    x + 6,
    y - 2,
  );
  box(x - 4, y - 18, 8, 1, cream);
  box(x - 3, y - 8, 6, 6, accent);
  box(x - 5, y - 6, 10, 4, accent);
  box(x - 1, y - 14, 1, 5, white);
  box(x - 4, y - 5, 2, 2, white);
  dot(x + 2, y - 7, white);
}
function heart(x, y, c) {
  box(x + 1, y, 2, 1, c);
  box(x + 4, y, 2, 1, c);
  box(x, y + 1, 7, 2, c);
  box(x + 1, y + 3, 5, 1, c);
  box(x + 2, y + 4, 3, 1, c);
  dot(x + 3, y + 5, c);
}
render("lauren-tan", "Pip · The Greenhouse Lab", () => {
  const d = "12455b",
    m = "128c8e",
    l = "23d9bb",
    sea = "87ffcf",
    lime = "d7ff85",
    sh = "64b7c4",
    face = "113048";
  bands(["0f3c54", "116372", "138786", "1eaca0", "25ceae", "7cf6c1"], 70);
  // Backlit greenhouse windows and a coil of copper wire
  for (const x of [5, 37, 69, 101, 133]) {
    round(x, 6, 28, 55, 6, d);
    round(x + 2, 8, 24, 50, 5, l);
    round(x + 3, 10, 22, 46, 4, m);
    round(x + 4, 15, 20, 39, 4, "2db29e");
    line(x + 2, 32, x + 23, 11, "44c8a8", 2);
    box(x + 1, 38, 26, 2, d);
  }
  for (let x = -1; x < 145; x += 6) {
    const y = 52 - random(15);
    box(x, y, 3, 13, d);
    oval(x - 1, y - 2, 5, 7, m);
  }
  box(0, 52, 144, 18, d);
  box(0, 56, 144, 1, l);
  box(0, 6, 144, 3, d);
  box(0, 9, 144, 1, sea);
  for (const x of [2, 104]) {
    box(x, 0, 2, 16, d);
    round(x - 8, 14, 19, 5, 2, d);
    box(x - 6, 17, 15, 2, sea);
    box(x - 4, 17, 11, 1, white);
  }
  box(0, 63, 144, 12, face);
  box(0, 63, 144, 3, l);
  box(0, 66, 144, 1, sea);
  terminal(-6, 25, 44, 32, m, d, face, lime);
  for (let i = 0; i < 30; i++) box(i + 1, 39 + Math.round(4 * Math.sin(i * 0.52)), 1, 2, l);
  box(2, 32, 5, 1, cream);
  box(8, 32, 3, 1, peach);
  box(3, 47, 16, 1, m);
  box(20, 47, 3, 1, lime);
  plant(129, 52, d, l, lime, "eea45c");
  flask(108, 64, sh, peach);
  for (let i = 0; i < 3; i++) panel(2 + i * 9, 52 - i * 2, 10, 12 + i * 2, ["fa9f6e", sea, sh][i], m);
  for (let i = 0; i < 5; i++) box(0, 68 + i * 6, 144, 6, [m, "13787f", "136570", d, face][i]);
  for (let i = 0; i < 37; i++) box(random(144), 68 + random(24), 1 + random(8), 1, [m, l, face][random(3)]);
  for (const x of [-5, 111]) {
    panel(x, 74, 36, 19, m, d);
    box(x + 3, 78, 29, 2, l);
    for (let j = 0; j < 4; j++) box(x + j * 5 + 5, 83, 3, 4, face);
  }
  oval(45, 77, 53, 7, face);
  oval(56, 78, 31, 4, l);
  stars(
    [
      [23, 15, 2],
      [44, 32, 1],
      [95, 12, 1],
      [121, 26, 2],
      [109, 37, 1],
      [34, 72, 2],
      [97, 81, 1],
    ],
    lime,
  );
  group("drift", () => {
    heart(100, 28, peach);
    box(101, 29, 2, 1, cream);
    oval(106, 39, 3, 3, sea);
    dot(109, 35, white);
  });
  group("float", () => {
    // Floating wide-eyed medical bot with two antenna leaves
    oval(55, 46, 34, 31, ink);
    oval(57, 48, 30, 27, sh);
    oval(58, 49, 28, 22, cream);
    oval(62, 56, 20, 14, ink);
    oval(64, 58, 16, 10, d);
    heart(69, 60, "ff7083");
    box(70, 61, 2, 1, cream);
    for (const [x, y] of [
      [42, 54],
      [89, 49],
    ]) {
      oval(x, y, 14, 17, ink);
      oval(x + 2, y + 2, 10, 13, sh);
      oval(x + 2, y + 2, 10, 9, cream);
      box(x + 4, y + 6, 6, 2, l);
    }
    box(70, 12, 4, 14, ink);
    box(71, 12, 1, 9, sea);
    poly(ink, 72, 18, 72, 11, 80, 6, 88, 6, 88, 12, 81, 18);
    poly(lime, 74, 16, 74, 12, 80, 8, 86, 8, 86, 11, 80, 16);
    line(73, 16, 81, 11, l);
    poly(ink, 71, 18, 63, 18, 56, 13, 56, 8, 65, 8, 71, 12);
    poly(l, 69, 16, 64, 16, 58, 12, 58, 10, 64, 10, 69, 13);
    box(60, 10, 5, 1, lime);
    panel(39, 31, 66, 18, l, m);
    box(41, 36, 62, 5, sea);
    round(43, 19, 58, 38, 17, ink);
    round(45, 21, 54, 34, 15, sh);
    round(45, 21, 54, 30, 15, cream);
    round(46, 23, 52, 26, 13, white);
    round(49, 26, 46, 26, 12, ink);
    round(51, 28, 42, 22, 10, face);
    box(60, 28, 24, 1, d);
    line(54, 33, 58, 29, m);
    box(55, 32, 3, 1, sea);
    for (const x of [61, 78]) {
      round(x, 33, 5, 10, 2, l);
      round(x + 1, 33, 3, 8, 1, sea);
      box(x + 1, 34, 2, 2, white);
    }
    for (const x of [56, 83]) {
      box(x, 43, 5, 2, "ff8d91");
      dot(x + 1, 43, cream);
    }
    box(70, 44, 4, 1, cream);
    box(69, 42, 1, 2, cream);
    box(74, 42, 1, 2, cream);
    group("blink", () => {
      for (const x of [61, 78]) {
        box(x, 33, 5, 10, face);
        box(x, 39, 5, 2, sea);
      }
    });
  });
  group("shine", () => {
    box(65, 78, 14, 2, white);
    box(71, 75, 2, 8, sea);
  });
});

render("andrej-karpathy", "Tess · Constellation Studio", () => {
  const dark = "392568",
    base = "6750ae",
    lilac = "ad89ff",
    lavender = "dac4ff",
    pink = "ff80bd",
    blue = "6de6ff",
    sh = "8e86ce";
  bands(["26194b", "3b206e", "5c3191", "8144ae", "ad61d0", "e888db", "ffc4e9"], 78);
  // A glowing network seen through a skylight.
  flecks(0, 0, 144, 53, 160, [lavender, lilac, "ffbbe0", base]);
  for (const x of [3, 43, 99, 139]) {
    box(x, 0, 2, 68, dark);
    box(x + 2, 0, 1, 68, base);
  }
  const nodes = [
    [7, 23],
    [25, 12],
    [38, 27],
    [17, 38],
    [54, 7],
    [88, 11],
    [102, 25],
    [121, 14],
    [135, 32],
    [115, 37],
  ];
  for (const [a, b] of [
    [0, 1],
    [1, 2],
    [2, 3],
    [0, 3],
    [1, 3],
    [1, 4],
    [2, 4],
    [5, 6],
    [5, 7],
    [6, 7],
    [6, 9],
    [7, 8],
    [7, 9],
    [8, 9],
  ])
    line(...nodes[a], ...nodes[b], lilac);
  for (const [x, y] of nodes) {
    oval(x - 3, y - 3, 7, 7, base);
    oval(x - 2, y - 2, 5, 5, lilac);
    oval(x - 1, y - 1, 3, 3, cream);
  }
  for (let i = 0; i < 23; i++) {
    const x = i * 7,
      y = 44 + random(17);
    box(x, y, 7, 30, dark);
    box(x, y, 7, 1, lavender);
    for (let j = 0; j < 5; j++) box(x + 1 + random(3) * 2, y + 2 + random(6) * 3, 1, 2, pink);
  }
  box(0, 65, 144, 8, ink);
  box(0, 65, 144, 2, lavender);
  box(0, 69, 144, 1, base);
  terminal(-6, 35, 37, 24, base, dark, "422065", pink);
  for (let i = 0; i < 7; i++) box(i * 4, 53 - i * 2, 2, i * 2, [lilac, pink, blue][i % 3]);
  for (let j = 0; j < 3; j++) {
    const x = 111 + random(6),
      y = 58 - j * 7;
    panel(x, y, 29, 9, [pink, blue, lilac][j], base);
    box(x + 4, y + 3, 19, 2, cream);
  }
  flask(34, 68, lavender, blue);
  box(0, 73, 144, 23, dark);
  for (let i = 0; i < 5; i++) box(0, 73 + i * 5, 144, 1, base);
  for (let x = -40; x < 180; x += 16) line(x, 73, x + Math.round((x - 72) * 0.5), 95, base);
  for (const x of [-8, 119]) {
    panel(x, 74, 34, 17, base, dark);
    box(x + 8, 79, 15, 3, lavender);
    box(x + 9, 81, 13, 2, dark);
  }
  oval(41, 78, 66, 9, ink);
  stars([
    [12, 7, 1],
    [32, 22, 2],
    [46, 41, 1],
    [73, 12, 2],
    [107, 7, 1],
    [127, 26, 2],
    [138, 40, 1],
    [17, 70, 1],
    [110, 73, 2],
  ]);
  group("drift", () => {
    oval(30, 40, 4, 4, blue);
    dot(31, 41, white);
    oval(35, 35, 3, 3, lavender);
    dot(29, 31, white);
  });
  // Curved cat tail, white coat, pocket and bright striped tie
  round(85, 59, 24, 19, 7, ink);
  round(87, 61, 20, 15, 5, lilac);
  round(91, 57, 11, 14, 4, ink);
  round(93, 51, 8, 18, 3, "a75dc9");
  round(99, 51, 10, 15, 4, ink);
  round(101, 53, 6, 13, 3, lavender);
  box(101, 59, 6, 2, base);
  box(95, 71, 3, 5, base);
  for (const x of [55, 76]) {
    panel(x, 69, 14, 14, lilac, base);
    box(x + 2, 77, 10, 3, cream);
    box(x + 6, 78, 1, 3, sh);
  }
  panel(51, 54, 42, 23, cream, sh);
  box(55, 60, 3, 12, lavender);
  box(85, 59, 3, 12, lavender);
  poly(base, 61, 56, 82, 56, 72, 74);
  poly(pink, 69, 56, 75, 56, 74, 61, 76, 68, 72, 72, 68, 68, 70, 61);
  line(69, 68, 74, 63, cream);
  box(78, 65, 6, 5, lavender);
  box(79, 62, 1, 4, blue);
  box(82, 61, 1, 5, pink);
  // Cat ears and fur
  poly(ink, 47, 39, 47, 14, 52, 14, 66, 28, 66, 39);
  poly(lavender, 49, 36, 49, 17, 52, 17, 65, 30, 64, 37);
  poly(ink, 76, 32, 92, 14, 97, 14, 97, 39, 76, 39);
  poly(lavender, 77, 34, 92, 17, 95, 17, 95, 37);
  round(44, 23, 56, 37, 15, ink);
  round(46, 25, 52, 33, 14, sh);
  round(46, 25, 52, 29, 14, lavender);
  // Open top edges of ears
  poly(lavender, 49, 34, 49, 17, 52, 17, 66, 30);
  poly(lavender, 78, 30, 92, 17, 95, 17, 95, 34);
  poly(pink, 51, 32, 51, 21, 60, 30);
  poly(pink, 84, 30, 93, 21, 93, 32);
  for (const x of [65, 71, 77]) box(x, 25, 3, x === 71 ? 7 : 4, base);
  oval(56, 40, 32, 17, cream);
  for (const x of [51, 74]) {
    round(x, 33, 19, 18, 7, ink);
    round(x + 2, 35, 15, 14, 6, blue);
    round(x + 3, 36, 13, 12, 5, dark);
    round(x + 8, 38, 4, 8, 2, ink);
    box(x + 8, 38, 3, 3, white);
    line(x + 3, 40, x + 6, 37, white);
    dot(x + 7, 37, white);
  }
  box(68, 38, 8, 3, ink);
  box(46, 38, 6, 2, ink);
  box(92, 38, 6, 2, ink);
  for (const x of [48, 90]) box(x, 48, 6, 2, pink);
  box(70, 48, 4, 2, ink);
  box(71, 50, 2, 2, ink);
  box(68, 52, 3, 1, ink);
  box(73, 52, 3, 1, ink);
  line(51, 49, 41, 47, ink);
  line(51, 51, 42, 53, ink);
  line(92, 49, 102, 47, ink);
  line(92, 51, 101, 53, ink);
  panel(46, 60, 13, 12, lavender, sh);
  panel(86, 58, 13, 12, lavender, sh);
  group("blink", () => {
    for (const x of [51, 74]) {
      box(x + 8, 38, 4, 8, dark);
      box(x + 7, 42, 6, 1, white);
    }
  });
  group("float", () => {
    oval(110, 34, 12, 12, ink);
    oval(112, 36, 8, 8, pink);
    sparkle(116, 39, cream, 3);
  });
  group("shine", () => {
    sparkle(55, 37, white, 2);
    sparkle(89, 46, white, 1);
    for (const [x, y] of nodes) sparkle(x, y, white, 2);
  });
});

render("ryan-lopopolo", "Forge · The Build Line", () => {
  const dk = "40243a",
    iron = "653b3c",
    rust = "ad5033",
    orange = "f78923",
    sun = "ffde58",
    lit = "fff49b",
    steel = "907583";
  bands(["914335", "b35131", "d76a29", "ee9224", "ffb929", "ffdc60", "fff4a8"], 66);
  for (const x of [-4, 21, 42, 75, 90, 126]) {
    const y = 16 + random(24);
    box(x, y, 11, 55, rust);
    box(x + 7, y, 3, 55, orange);
    box(x - 1, y, 13, 3, iron);
    for (let k = 0; k < 4; k++) box(x, y + 6 + k * 7, 11, 1, iron);
    for (let k = 0; k < 9; k++) box(x + 13 + random(5), y + 4 + random(28), 1, 2, cream);
  }
  for (let x = 0; x < W; x += 12) {
    line(x, 0, x + 11, 9, dk, 2);
    line(x, 9, x + 11, 0, dk, 2);
  }
  box(0, 0, W, 2, ink);
  box(0, 9, W, 3, dk);
  box(0, 11, W, 1, sun);
  for (const x of [3, 112]) {
    box(x, 12, 2, 15, dk);
    box(x + 16, 12, 2, 15, dk);
    panel(x - 5, 24, 29, 21, iron, dk);
    round(x - 2, 27, 23, 14, 2, ink);
    // Stencilled angle brackets
    line(x + 4, 30, x, 34, gold, 2);
    line(x, 34, x + 4, 38, gold, 2);
    line(x + 14, 30, x + 18, 34, gold, 2);
    line(x + 18, 34, x + 14, 38, gold, 2);
    line(x + 8, 38, x + 11, 30, peach, 2);
  }
  for (let x = -2; x < 146; x += 10) {
    const y = 42 + random(16);
    box(x, y, 10, 34, iron);
    box(x, y, 1, 34, orange);
    for (let j = 0; j < 5; j++) box(x + 3, y + 3 + j * 4, 4, 2, dk);
  }
  for (const x of [-7, 22, 119]) {
    panel(x, 54, 24, 19, orange, rust);
    line(x + 3, 57, x + 19, 68, iron, 2);
    line(x + 19, 57, x + 3, 68, iron, 2);
    box(x + 3, 56, 18, 1, sun);
  }
  box(0, 72, 144, 24, dk);
  box(0, 72, 144, 2, lit);
  for (let x = -12; x < 154; x += 11) {
    line(x, 74, x - 3, 81, iron, 8);
    box(x, 75, 6, 1, rust);
    line(x, 87, x - 5, 92, orange, 5);
  }
  box(0, 84, 144, 3, ink);
  box(0, 94, 144, 2, ink);
  oval(40, 76, 65, 8, ink);
  stars(
    [
      [12, 17, 1],
      [30, 29, 2],
      [97, 16, 2],
      [105, 44, 1],
      [136, 51, 2],
      [26, 70, 1],
      [117, 78, 1],
    ],
    lit,
  );
  group("drift", () => {
    for (const x of [8, 32, 94, 115, 133]) {
      box(x, 41 + random(10), 1, 3, lit);
      box(x + 2, 49 + random(3), 1, 2, orange);
    }
  });
  // Riveted legs, hydraulic hands and spanner
  for (const x of [51, 74]) {
    panel(x, 62, 17, 17, steel, iron);
    box(x + 2, 68, 13, 2, dk);
    panel(x - 2, 71, 21, 11, orange, rust);
    box(x + 1, 73, 14, 2, sun);
  }
  panel(49, 44, 44, 26, orange, rust);
  panel(56, 49, 30, 19, iron, dk);
  box(60, 55, 22, 8, ink);
  line(61, 56, 64, 59, sun);
  line(64, 59, 61, 62, sun);
  box(67, 61, 6, 1, cream);
  for (const x of [39, 85]) {
    panel(x, 46, 18, 15, sun, rust);
    box(x + 3, 48, 12, 2, lit);
    panel(x + 2, 57, 13, 9, steel, dk);
  }
  panel(36, 59, 17, 13, orange, rust);
  box(40, 64, 8, 1, iron);
  box(40, 67, 8, 1, iron);
  line(95, 68, 109, 43, ink, 7);
  line(97, 68, 111, 43, steel, 3);
  poly(ink, 104, 44, 104, 37, 111, 32, 111, 40, 117, 40, 121, 34, 123, 44, 118, 50, 109, 51);
  poly(steel, 106, 44, 106, 38, 109, 36, 109, 42, 118, 42, 120, 39, 121, 44, 117, 48, 110, 49);
  box(109, 42, 9, 1, cream);
  panel(91, 56, 16, 13, orange, rust);
  box(97, 59, 1, 6, iron);
  box(101, 59, 1, 6, iron);
  // Wide square visor under a ribbed safety helmet
  panel(39, 30, 64, 18, rust, dk);
  panel(44, 23, 54, 32, steel, iron);
  round(48, 29, 46, 22, 7, ink);
  round(49, 31, 44, 17, 5, "2a2136");
  for (const x of [56, 79]) {
    round(x, 35, 7, 10, 2, orange);
    round(x + 1, 35, 5, 9, 2, sun);
    box(x + 2, 36, 3, 6, lit);
  }
  box(68, 44, 6, 2, sun);
  dot(67, 43, sun);
  dot(74, 43, sun);
  line(51, 43, 53, 41, peach);
  line(88, 43, 90, 41, peach);
  round(44, 13, 54, 20, 10, ink);
  round(46, 15, 50, 19, 9, orange);
  round(47, 15, 46, 15, 7, sun);
  box(52, 20, 3, 8, orange);
  box(88, 20, 3, 8, orange);
  box(55, 17, 30, 2, lit);
  panel(63, 11, 16, 20, sun, orange);
  box(66, 13, 3, 11, lit);
  panel(39, 24, 64, 10, sun, rust);
  box(43, 26, 56, 2, lit);
  box(42, 30, 58, 1, orange);
  group("blink", () => {
    for (const x of [56, 79]) {
      box(x, 35, 7, 10, "2a2136");
      box(x, 41, 7, 2, sun);
    }
  });
  group("shine", () => {
    sparkle(106, 40, white, 2);
    box(75, 61, 3, 1, sun);
  });
});

render("boris-cherny", "Rune · Midnight Shell", () => {
  const navy = "131b46",
    dusk = "263c88",
    sky = "3c69cc",
    blue = "44b9fc",
    mint = "73fff3",
    ice = "d4fcff",
    fur = "ff955c",
    red = "c4535a",
    violet = "6152c9";
  bands(["111645", "171e58", "212c83", "314daa", "427ddd", "5bbdff"], 70);
  flecks(1, 0, 142, 55, 122, [ice, blue, sky, violet]);
  oval(15, 7, 22, 22, blue);
  oval(16, 8, 20, 20, ice);
  oval(22, 6, 18, 18, "171e58");
  for (let x = -2; x < 146; x += 5) {
    const y = 35 + random(17);
    box(x, y, 6, 30, navy);
    box(x, y, 5, 1, blue);
    for (let i = 0; i < 4; i++)
      box(x + 1 + random(3), y + 1 + random(19), 1, 2, [gold, sky, dusk][random(3)]);
  }
  for (const x of [2, 42, 98, 138]) {
    box(x, 0, 3, 67, navy);
    box(x + 3, 0, 1, 67, sky);
  }
  box(0, 60, W, 35, navy);
  box(0, 60, W, 2, sky);
  box(0, 71, W, 25, dusk);
  box(0, 71, W, 2, blue);
  for (let i = 0; i < 60; i++) box(random(144), 74 + random(22), 1 + random(8), 1, [navy, sky][random(2)]);
  terminal(-7, 30, 49, 34, sky, dusk, navy, mint);
  terminal(106, 34, 44, 30, violet, dusk, navy, mint);
  line(3, 39, 7, 43, mint, 2);
  line(7, 43, 3, 47, mint, 2);
  box(10, 47, 7, 2, mint);
  for (let j = 0; j < 5; j++) {
    const x = 113 + (j % 3) * 3;
    box(x, 41 + j * 3, random(8) + 4, 1, j % 2 ? mint : blue);
    box(x + 12, 41 + j * 3, random(8) + 4, 1, j % 2 ? gold : "ff85c5");
  }
  group("glow", () => {
    box(19, 41, 5, 8, mint);
    box(3, 51, 26, 1, sky);
    box(3, 54, 14, 1, sky);
  });
  stars(
    [
      [10, 17, 1],
      [36, 7, 2],
      [51, 21, 1],
      [88, 9, 1],
      [105, 16, 2],
      [134, 24, 1],
      [127, 29, 1],
      [22, 65, 1],
    ],
    ice,
  );
  // Mouse and tea
  panel(119, 73, 14, 12, ice, sky);
  box(125, 75, 2, 3, navy);
  round(17, 68, 12, 11, 4, ink);
  round(19, 70, 8, 7, 3, blue);
  box(20, 72, 5, 3, navy);
  panel(6, 67, 17, 16, blue, sky);
  box(9, 69, 11, 2, ink);
  sparkle(14, 76, ice, 2);
  group("drift", () => {
    line(12, 64, 15, 61, ice);
    line(15, 61, 12, 58, ice);
    box(18, 60, 1, 4, blue);
  });
  oval(36, 79, 75, 9, ink);
  // Curled fox brush
  poly(ink, 47, 82, 35, 76, 32, 66, 39, 53, 49, 61, 60, 67, 66, 81);
  poly(fur, 48, 80, 37, 74, 34, 66, 39, 56, 47, 63, 58, 69, 60, 80);
  poly(cream, 35, 67, 39, 56, 47, 63, 44, 69, 41, 65, 39, 69);
  for (const x of [54, 76]) {
    panel(x, 68, 15, 15, red, navy);
    box(x + 3, 76, 9, 3, fur);
  }
  poly(ink, 41, 77, 55, 49, 89, 49, 104, 77);
  poly(violet, 45, 75, 56, 51, 88, 51, 100, 75);
  poly(dusk, 49, 75, 60, 54, 83, 54, 97, 75);
  line(45, 74, 99, 74, gold, 2);
  line(71, 58, 63, 73, blue, 2);
  oval(67, 54, 10, 10, ink);
  oval(69, 56, 6, 6, gold);
  sparkle(72, 59, cream, 2);
  // Cream-cheeked fox framed by its ears
  poly(
    ink,
    45,
    44,
    42,
    24,
    49,
    24,
    62,
    33,
    82,
    33,
    96,
    24,
    102,
    24,
    98,
    44,
    101,
    48,
    90,
    56,
    73,
    61,
    55,
    56,
    43,
    48,
  );
  poly(
    fur,
    47,
    44,
    44,
    26,
    49,
    26,
    62,
    35,
    82,
    35,
    96,
    26,
    100,
    26,
    96,
    44,
    99,
    48,
    89,
    54,
    73,
    59,
    56,
    54,
    45,
    48,
  );
  poly(red, 48, 40, 47, 29, 57, 36);
  poly(red, 87, 36, 97, 29, 95, 40);
  poly(
    cream,
    46,
    46,
    60,
    46,
    68,
    49,
    72,
    46,
    76,
    49,
    84,
    46,
    98,
    46,
    99,
    48,
    89,
    54,
    73,
    59,
    56,
    54,
    45,
    48,
  );
  for (const x of [59, 80]) {
    round(x, 40, 5, 9, 2, ink);
    box(x + 1, 41, 2, 2, white);
    box(x - 2, 49, 7, 2, "ff9987");
  }
  box(69, 49, 6, 2, ink);
  box(71, 51, 2, 2, ink);
  box(68, 53, 3, 1, ink);
  box(73, 53, 3, 1, ink);
  // Crooked star-spangled hat
  poly(ink, 48, 34, 56, 25, 63, 12, 78, 5, 90, 8, 96, 19, 84, 16, 85, 21, 96, 34);
  poly(violet, 51, 34, 58, 26, 65, 13, 78, 7, 89, 10, 93, 16, 82, 13, 83, 22, 93, 34);
  poly(dusk, 61, 31, 68, 17, 78, 9, 89, 11, 92, 15, 82, 13, 83, 22, 93, 34);
  poly(gold, 55, 30, 59, 24, 85, 24, 89, 30);
  round(40, 29, 64, 10, 5, ink);
  round(42, 30, 60, 7, 3, violet);
  box(46, 31, 51, 2, blue);
  box(46, 35, 52, 2, dusk);
  sparkle(74, 17, cream, 3);
  sparkle(62, 22, ice, 1);
  sparkle(82, 21, mint, 1);
  panel(52, 63, 11, 11, fur, red);
  panel(84, 61, 11, 11, fur, red);
  line(91, 70, 103, 41, ink, 4);
  line(92, 70, 104, 41, gold, 2);
  group("float", () => {
    sparkle(105, 41, blue, 7);
    sparkle(105, 41, mint, 5);
    sparkle(105, 41, white, 3);
    sparkle(99, 47, ice, 1);
  });
  group("blink", () => {
    for (const x of [59, 80]) {
      box(x, 40, 5, 6, fur);
      box(x, 46, 5, 3, cream);
      box(x, 45, 5, 1, ink);
    }
  });
  panel(38, 76, 70, 14, sky, navy);
  for (let i = 0; i < 10; i++)
    for (let j = 0; j < 2; j++) box(42 + i * 6 + j * 2, 79 + j * 4, 4, 2, (i + j) % 4 ? blue : mint);
  box(62, 86, 22, 1, ice);
});
