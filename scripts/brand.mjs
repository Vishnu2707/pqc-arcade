// Builds the PQC Arcade wordmark and every icon from one pixel font.
// Every asset is a list of integer rectangles, written out as an SVG (sharp at
// any size, no web font needed) and as PNG through a tiny encoder below, so the
// raster icons match the vector ones exactly. The .ico bundles the PNGs with
// ImageMagick when it is installed.
//
//   node scripts/brand.mjs

import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { deflateSync } from 'node:zlib';

const OUT = 'public/brand';
mkdirSync(OUT, { recursive: true });

// 5x7 glyphs for the wordmark
const BIG = {
  P: ['11110', '10001', '10001', '11110', '10000', '10000', '10000'],
  Q: ['01110', '10001', '10001', '10001', '10101', '10010', '01101'],
  C: ['01110', '10001', '10000', '10000', '10000', '10001', '01110'],
  A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
  R: ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
  D: ['11110', '10001', '10001', '10001', '10001', '10001', '11110'],
  E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
};
// 4x5 glyphs so "PQC" still reads at 16 px
const SMALL = {
  P: ['1110', '1001', '1110', '1000', '1000'],
  Q: ['0110', '1001', '1001', '1010', '0101'],
  C: ['0111', '1000', '1000', '1000', '0111'],
};

const THEMES = {
  light: { pqc: '#3cc277', shadow: '#1d1b16', arcade: '#6a4bd1', paper: '#f5efe2' },
  dark: { pqc: '#8ff0b4', shadow: '#000000', arcade: '#c8baff', paper: '#13131b' },
};

/** rects for a word at (x, y), pixel size s, one blank column between letters */
function word(text, font, x, y, s, fill) {
  const out = [];
  let cx = x;
  for (const ch of text) {
    const g = font[ch];
    g.forEach((row, r) => [...row].forEach((bit, c) => bit === '1' && out.push({ x: cx + c * s, y: y + r * s, w: s, h: s, fill })));
    cx += (g[0].length + 1) * s;
  }
  return out;
}
const wordWidth = (text, font, s) => [...text].reduce((w, ch) => w + (font[ch][0].length + 1) * s, 0) - s;

/** "PQC" at 2u with a 1u hard shadow, "ARCADE" at 1u centred below. 36u x 24u. */
function stack(theme, ox, oy, u) {
  const t = THEMES[theme];
  const pqcW = wordWidth('PQC', BIG, 2 * u);
  const arcW = wordWidth('ARCADE', BIG, u);
  const inner = Math.max(pqcW, arcW);
  const px = ox + Math.floor((inner - pqcW) / 2 / u) * u;
  const ax = ox + Math.floor((inner - arcW) / 2 / u) * u;
  return [...word('PQC', BIG, px + u, oy + u, 2 * u, t.shadow), ...word('PQC', BIG, px, oy, 2 * u, t.pqc), ...word('ARCADE', BIG, ax, oy + 16 * u, u, t.arcade)];
}
const STACK_W = 36;
const STACK_H = 24;

/** square tile with its corners cut by one step, for a pixel-art rounded corner */
function tile(size, step, fill) {
  return [
    { x: step, y: 0, w: size - 2 * step, h: size, fill },
    { x: 0, y: step, w: step, h: size - 2 * step, fill },
    { x: size - step, y: step, w: step, h: size - 2 * step, fill },
  ];
}

function toSvg(w, h, rects) {
  const body = rects.map((r) => `<rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" fill="${r.fill}"/>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" shape-rendering="crispEdges">${body}</svg>\n`;
}

/* ---- minimal RGBA PNG encoder ---- */
const CRC = new Int32Array(256).map((_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c;
});
function crc32(buf) {
  let c = -1;
  for (const b of buf) c = CRC[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ -1) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}
function toPng(w, h, rects, scale = 1) {
  const W = w * scale;
  const H = h * scale;
  const px = Buffer.alloc(W * H * 4);
  for (const r of rects) {
    const [R, G, B] = [1, 3, 5].map((i) => parseInt(r.fill.slice(i, i + 2), 16));
    for (let y = r.y * scale; y < (r.y + r.h) * scale; y++)
      for (let x = r.x * scale; x < (r.x + r.w) * scale; x++) {
        const o = (y * W + x) * 4;
        px[o] = R;
        px[o + 1] = G;
        px[o + 2] = B;
        px[o + 3] = 255;
      }
  }
  const raw = Buffer.alloc(H * (W * 4 + 1));
  for (let y = 0; y < H; y++) px.copy(raw, y * (W * 4 + 1) + 1, y * W * 4, (y + 1) * W * 4);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0);
  ihdr.writeUInt32BE(H, 4);
  ihdr.set([8, 6, 0, 0, 0], 8);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}

/* ---- assets ---- */

// header wordmarks, transparent
for (const theme of ['light', 'dark']) writeFileSync(join(OUT, `wordmark-${theme}.svg`), toSvg(STACK_W, STACK_H, stack(theme, 0, 0, 1)));

// favicon: "PQC" only, small font, bright mint on an ink tile. At 16 px a one-pixel
// shadow would swallow the one-pixel strokes, so the tile gives the contrast instead.
const t = THEMES.light;
const fav = [...tile(16, 1, THEMES.light.shadow), ...word('PQC', SMALL, 1, 5, 1, THEMES.dark.pqc)];
writeFileSync(join(OUT, 'favicon.svg'), toSvg(16, 16, fav));
writeFileSync('public/favicon.svg', toSvg(16, 16, fav));
writeFileSync(join(OUT, 'favicon-16.png'), toPng(16, 16, fav, 1));
writeFileSync(join(OUT, 'favicon-32.png'), toPng(16, 16, fav, 2));
const fav48 = join(OUT, '.favicon-48.png');
writeFileSync(fav48, toPng(16, 16, fav, 3));
try {
  execFileSync('magick', [join(OUT, 'favicon-16.png'), join(OUT, 'favicon-32.png'), fav48, join(OUT, 'favicon.ico')]);
} catch {
  console.warn('magick not found, favicon.ico left unchanged');
}
rmSync(fav48);

// app icons: the full stack centred on a paper tile
function appIcon(size, fullBleed) {
  const u = Math.floor((size * 0.72) / STACK_W);
  const ox = Math.floor((size - STACK_W * u) / 2);
  const oy = Math.floor((size - STACK_H * u) / 2);
  const bg = fullBleed ? [{ x: 0, y: 0, w: size, h: size, fill: t.paper }] : tile(size, Math.max(1, Math.round(size / 24)), t.paper);
  return [...bg, ...stack('light', ox, oy, u)];
}
// iOS masks the touch icon itself, so that one fills the whole square
writeFileSync(join(OUT, 'apple-touch-icon.png'), toPng(180, 180, appIcon(180, true)));
writeFileSync(join(OUT, 'icon-192.png'), toPng(192, 192, appIcon(192)));
writeFileSync(join(OUT, 'icon-512.png'), toPng(512, 512, appIcon(512)));

// social card 1200x630: paper, ink frame, wordmark in the middle
const u = 12;
const og = [
  { x: 0, y: 0, w: 1200, h: 630, fill: t.paper },
  { x: 24, y: 24, w: 1152, h: 6, fill: t.shadow },
  { x: 24, y: 600, w: 1152, h: 6, fill: t.shadow },
  { x: 24, y: 24, w: 6, h: 582, fill: t.shadow },
  { x: 1170, y: 24, w: 6, h: 582, fill: t.shadow },
  ...stack('light', Math.floor((1200 - STACK_W * u) / 2), Math.floor((630 - STACK_H * u) / 2), u),
];
writeFileSync(join(OUT, 'og.svg'), toSvg(1200, 630, og));
writeFileSync(join(OUT, 'og-1200x630.png'), toPng(1200, 630, og));
console.log('brand assets written to', OUT);
