// The city is drawn on a discrete grid and rasterized once for cheap scrolling.
import sharp from "sharp";
import { writeFileSync } from "node:fs";
const width = 800,
  height = 140;
let seed = 304,
  svg = "";
const rand = (n) =>
  Math.floor(((seed = (seed * 16807) % 2147483647) / 2147483647) * n);
function box(x, y, w, h, c) {
  svg +=
    '<rect x="' +
    Math.round(x) +
    '" y="' +
    Math.round(y) +
    '" width="' +
    w +
    '" height="' +
    h +
    '" fill="' +
    c +
    '"/>';
}
function dot(x, y, c) {
  box(x, y, 1, 1, c);
}
function line(x, y, u, v, c, w = 1) {
  const n = Math.max(Math.abs(u - x), Math.abs(v - y));
  for (let i = 0; i <= n; i++)
    box(x + ((u - x) * i) / n, y + ((v - y) * i) / n, w, w, c);
}
function disc(x, y, r, c) {
  for (let i = -r; i <= r; i++) {
    let d = Math.round(Math.sqrt(r * r - i * i));
    box(x - d, y + i, 2 * d + 1, 1, c);
  }
}
svg +=
  '<defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#15162e"/><stop offset=".37" stop-color="#51488e"/><stop offset=".62" stop-color="#be729f"/><stop offset=".78" stop-color="#ffb592"/><stop offset="1" stop-color="#675390"/></linearGradient></defs>';
box(0, 0, width, height, "url(#sky)");
for (let i = 0; i < 240; i++) {
  let x = rand(width),
    y = rand(78);
  dot(x, y, ["#ffc4b2", "#8a83bb", "#7772ac", "#d6d7ff"][rand(4)]);
  if (i % 18 == 0) {
    box(x - 1, y, 3, 1, "#e7dfff");
    box(x, y - 2, 1, 5, "#dfcefa");
  }
}
disc(542, 54, 23, "#ffbe98");
disc(542, 53, 22, "#fff1c4");
for (let i = 0; i < 50; i++) {
  let x = rand(width),
    y = 36 + rand(56),
    c = y > 70 ? "#fcaa99" : y > 54 ? "#ba74a0" : "#655396";
  for (let j = 0; j < 5; j++)
    box(x + rand(50), y + rand(5), rand(34) + 3, rand(2) + 1, c);
}
for (let i = 0; i < 3; i++) {
  let x = 405 + i * 26,
    y = 17 + i * 4;
  line(x, y, x - 17, y + 8, "#a795cb");
  box(x - 1, y, 3, 1, "#ffefc5");
}
for (let layer = 0; layer < 3; layer++)
  for (let x = 0; x < width;) {
    let w = 5 + rand(12) + layer * 4,
      h =
        rand(26) +
        16 -
        layer * 9 +
        Math.round(10 * Math.sin(x * 0.05 + layer) + 5 * Math.sin(x * 0.13));
    let y = height - h - 22 + layer * 6,
      c = ["#70528c", "#453b72", "#282850"][layer],
      edge = ["#ae6fa0", "#805796", "#4d477c"][layer];
    box(x, y, w, 70, c);
    box(x, y, 2, 60, edge);
    box(x + 1, y - 3, w - 4, 3, c);
    if (rand(3) == 0) {
      box(x + 4, y - 13, 1, 12, c);
      dot(x + 4, y - 13, "#ffaf91");
    }
    for (let a = x + 3; a < x + w - 2; a += 3)
      for (let b = y + 2; b < height; b += 4)
        if (rand(3) == 0) box(a, b, 2, 1, rand(4) ? edge : "#ffbc8f");
    x += w + rand(3);
  }
function tower(x, y, w) {
  box(x, y, w, 140, "#28244b");
  box(x, y, 3, 140, "#8063a4");
  box(x + 4, y - 4, w - 9, 5, "#322d59");
  box(x + 5, y - 19, 1, 15, "#2d254e");
  box(x + 5, y - 20, 1, 2, "#ffaba7");
  for (let j = 0; j < 22; j++)
    box(x + 4, y + 2 + j * 4, w - 6, 2, rand(4) ? "#443c73" : "#9f719e");
}
tower(715, 57, 22);
tower(748, 29, 28);
tower(442, 67, 20);
tower(370, 39, 19);
for (let x = 420; x < 800; x += 25) {
  box(x, 115, 2, 23, "#211d38");
  box(x, 115, 25, 2, "#211d38");
}
box(572, 120, 190, 20, "#151727");
box(570, 117, 192, 4, "#302849");
box(570, 117, 192, 1, "#b081a5");
for (let i = 0; i < 10; i++) {
  let x = 576 + i * 19;
  box(x, 121, 16, 3, "#26233c");
  box(x, 124, 1, 12, "#27243e");
}
function sprite(x, y, rows, p, s = 2) {
  rows.forEach((r, j) =>
    [...r].forEach((v, i) => {
      if (p[v]) box(x + i * s, y + j * s, s, s, p[v]);
    }),
  );
}
const city = svg;
svg = '<g class="bot">';
sprite(
  598,
  55,
  [
    "           kkk",
    "          kyyyk",
    "          kygdk",
    "           kkk",
    "            k",
    "      kkkkkkkkkkkk",
    "    kkwwwwwwwwwwwwkk",
    "   kwwwwwwnnnnnnnnnmk",
    "  kwwwmmmmmmmmnnnnnbbk",
    "  kwmkkkkkkkkkmnnnnbbk",
    " kwnkpppppppppkmnnnbbkk",
    " kwnkpppppppppkkmnbkbbbk",
    " kwnkppggppggpkkmbkbgddbk",
    " kwnkppggppggpkkmbkbggdbk",
    " kwnkppggppggpkkmbkbdddbk",
    " kbnkpppppppppkkmbbkbbbk",
    "  kbmkkkkkkkkkmmbbbkkk",
    "   kbbmmmmmmmmmbbbbk",
    "    kkkkkkkkkkkkkkkk",
    "      kyyyyyyggggdk",
    "      kgggggggddddgkk",
    "     kmbkkkkkkkkkgggygkk",
    "     kmnmmnnnmbbkbgkgdddkk",
    "     kbmmbnnnmbbkbbkkkggdgk",
    "   kkkkbbbnnbbbbkbbk  kkkkk",
    "  kmnmmkkkkkkkkkmbbk",
    "  kmbbbkkmnnnmmkmbbk",
    "  kbbbdkkmbbbbbkbbbk",
    "  kbbbdkkbbbdddkbbbk",
    "  kkkkkkkkkkkkkkkkkk",
    "  kmmmbkkmnmbbk",
    "  kbbbkkkbbbbbk",
    "  kkkkk kkkkkk",
  ],
  {
    k: "#13152b",
    w: "#fff1cf",
    n: "#c4bee3",
    m: "#8c86b8",
    b: "#565181",
    d: "#3d3862",
    p: "#20223f",
    g: "#baf76a",
    y: "#f4ffad",
  },
);
svg +=
  '<g class="blink"><path fill="#20223f" d="M610 78h16v8h-16z"/><path fill="#baf76a" d="M612 82h4v2h-4zm8 0h4v2h-4z"/></g><rect x="619" y="56" width="8" height="6" fill="#eaff8b" class="signal"/></g><g class="cat">';
sprite(
  653,
  91,
  [
    " k       k",
    " kok   kok",
    " koookkoooK",
    " kooooooobk",
    "koyoyooobbk",
    "koooooobbbk",
    " kbbbbbbbk",
    "  kooooobk    k",
    "  kooobbbk   kok",
    "  kooobbbk  kobk",
    " koooobbbkkobk",
    " koobbbbbbbbk",
    "kkkkkkkkkkkk",
  ],
  { k: "#17182f", o: "#faad6c", y: "#151727", b: "#a95764" },
);
svg += "</g>";
const actors = svg;
svg = city;
for (let x of [399, 790]) {
  box(x, 24, 4, 130, "#191830");
  box(x - 7, 35, 19, 3, "#1c1b33");
  box(x - 5, 30, 2, 5, "#191830");
}
for (let i = 0; i < 2; i++)
  for (let x = 0; x < 401; x++)
    dot(
      x + 399,
      35 + i * 3 + (i ? 23 : 17) * Math.sin((x * Math.PI) / 391),
      "#201e3f",
    );
await sharp(
  Buffer.from(
    '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="140">' +
      svg +
      "</svg>",
  ),
)
  .png()
  .toFile("public/city.png");
svg = '<g class="ship">';
sprite(
  0,
  0,
  [
    "        pwwwwp",
    "      ppwcccccp",
    " p  ppbbccdddddpp",
    " ppppwwwwwwwwwwwppp",
    "pbbbnnnnnnnnnnnnbbbp",
    " p ggggpbbppppbbbpp",
    "       pddp    pp",
  ],
  {
    p: "#1c1a39",
    w: "#ffeece",
    c: "#9be4fd",
    d: "#47578b",
    b: "#444472",
    n: "#e791a2",
    g: "#a7ff95",
  },
  1,
);
svg += '<path class="signal" stroke="#ffcd94" d="M0 4h-12"/></g>';
for (let i = 0; i < 28; i++) {
  const x = 350 + rand(440),
    y = rand(54);
  svg +=
    '<path class="twinkle" style="animation-delay:-' +
    rand(50) / 10 +
    's" fill="#fff6d6" d="M' +
    x +
    " " +
    y +
    'h1v2h2v1h-2v2h-1v-2h-2v-1h2Z"/>';
}
for (let i = 0; i < 3; i++)
  svg +=
    '<path class="comet" style="animation-delay:-' +
    i * 2.6 +
    's" d="M' +
    (500 + i * 119) +
    ' 1l-32 12" stroke="#fdf3cd" stroke-width=".9"/>';
writeFileSync(
  "public/sky.svg",
  `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="140" viewBox="0 0 800 140" shape-rendering="crispEdges">
<style>
.blink,.comet{opacity:0}.ship{transform:translate(475px,48px)}
@media(prefers-reduced-motion:no-preference){
.bot{animation:bob 1.7s steps(3) alternate infinite}.cat{animation:bob 2.6s steps(2) -1s alternate infinite}
.blink{animation:blink 4s steps(1) infinite}.signal{animation:shine .65s steps(3) infinite alternate}
.twinkle{animation:shine 1.2s steps(3) infinite alternate}
.comet{animation:comet 7.8s linear infinite}.ship{animation:flight 15s linear infinite}
@keyframes shine{to{opacity:.05}}@keyframes bob{to{transform:translateY(-3px)}}
@keyframes blink{0%,90%,94%{opacity:0}91%{opacity:1}}
@keyframes comet{0%{transform:translate(24px,-8px);opacity:0}3%{opacity:1}12%,100%{transform:translate(-130px,48px);opacity:0}}
@keyframes flight{0%{transform:translate(250px,49px)}40%{transform:translate(478px,36px)}62%{transform:translate(600px,24px)}100%{transform:translate(825px,5px)}}
}</style>${svg}${actors}</svg>`,
);
