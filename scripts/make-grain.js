// Makes public/img/grain.png, the noise tile laid over the page background
// for grain (see .app-bg in src/components/App/styles.scss): grey noise,
// each pixel's value random, from a fixed seed so the tile is the same
// every run. Sixteen levels of grey are plenty for grain, and keep the tile
// small: noise barely compresses. Run with npm run grain.

import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const SIZE = 256;
const SEED = 1;
const LEVELS = 16;

// mulberry32: a small seeded random number generator.
function random(seed) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rand = random(SEED);
const pixels = Buffer.alloc(SIZE * SIZE);
for (let i = 0; i < pixels.length; i++) {
  pixels[i] = Math.round(Math.floor(rand() * LEVELS) * 255 / (LEVELS - 1));
}

const out = path.join(path.dirname(fileURLToPath(import.meta.url)), '../public/img/grain.png');
await sharp(pixels, { raw: { width: SIZE, height: SIZE, channels: 1 } })
  .png({ palette: true, colours: LEVELS, compressionLevel: 9 })
  .toFile(out);

console.log(`wrote ${ path.relative(process.cwd(), out) }`);
