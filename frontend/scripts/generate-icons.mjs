import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { deflateSync } from "node:zlib";

const here = dirname(fileURLToPath(import.meta.url));
const outputDir = resolve(here, "../public/icons");
const SIZES = [16, 32, 48, 128];
const SUPERSAMPLE = 4;

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buffer) {
  let crc = 0xffffffff;
  for (const byte of buffer) {
    crc = CRC_TABLE[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const typeBuffer = Buffer.from(type, "ascii");
  const body = Buffer.concat([typeBuffer, data]);
  const out = Buffer.alloc(8 + body.length + 4);
  out.writeUInt32BE(body.length, 0);
  body.copy(out, 4);
  out.writeUInt32BE(crc32(body), 4 + body.length);
  return out;
}

function encodePng(width, height, rgba) {
  const signature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  const raw = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y += 1) {
    const rowStart = y * (width * 4 + 1);
    raw[rowStart] = 0;
    rgba.copy(raw, rowStart + 1, y * width * 4, (y + 1) * width * 4);
  }
  return Buffer.concat([
    signature,
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

function insideRoundedRect(x, y, size, radius) {
  const dx = Math.max(radius - x, 0, x - (size - radius));
  const dy = Math.max(radius - y, 0, y - (size - radius));
  return dx * dx + dy * dy <= radius * radius;
}

function renderIcon(size) {
  const big = size * SUPERSAMPLE;
  const pixels = new Float32Array(big * big * 4);
  const center = big / 2;
  const ringOuter = big * 0.3;
  const ringInner = big * 0.215;
  const dotRadius = big * 0.065;

  for (let y = 0; y < big; y += 1) {
    for (let x = 0; x < big; x += 1) {
      const px = x + 0.5;
      const py = y + 0.5;
      const index = (y * big + x) * 4;
      if (!insideRoundedRect(px, py, big, big * 0.24)) continue;

      let r = 9;
      let g = 17;
      let b = 31;
      let a = 255;

      const distance = Math.hypot(px - center, py - center);
      const inRing = distance <= ringOuter && distance >= ringInner;
      const inDot = distance <= dotRadius;
      if (inRing || inDot) {
        r = 34;
        g = 211;
        b = 238;
      }

      const barWidth = big * 0.055;
      const leftBarX = center - big * 0.14;
      const rightBarX = center + big * 0.14;
      const inBar =
        (Math.abs(px - leftBarX) <= barWidth / 2 && Math.abs(py - center) <= big * 0.1) ||
        (Math.abs(px - rightBarX) <= barWidth / 2 && Math.abs(py - center) <= big * 0.07);
      if (inBar) {
        r = 148;
        g = 233;
        b = 91;
      }

      pixels[index] = r;
      pixels[index + 1] = g;
      pixels[index + 2] = b;
      pixels[index + 3] = a;
    }
  }

  const rgba = Buffer.alloc(size * size * 4);
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      let r = 0;
      let g = 0;
      let b = 0;
      let a = 0;
      for (let sy = 0; sy < SUPERSAMPLE; sy += 1) {
        for (let sx = 0; sx < SUPERSAMPLE; sx += 1) {
          const index = ((y * SUPERSAMPLE + sy) * big + (x * SUPERSAMPLE + sx)) * 4;
          r += pixels[index];
          g += pixels[index + 1];
          b += pixels[index + 2];
          a += pixels[index + 3];
        }
      }
      const samples = SUPERSAMPLE * SUPERSAMPLE;
      const out = (y * size + x) * 4;
      rgba[out] = Math.round(r / samples);
      rgba[out + 1] = Math.round(g / samples);
      rgba[out + 2] = Math.round(b / samples);
      rgba[out + 3] = Math.round(a / samples);
    }
  }

  return encodePng(size, size, rgba);
}

mkdirSync(outputDir, { recursive: true });
for (const size of SIZES) {
  writeFileSync(resolve(outputDir, `icon${size}.png`), renderIcon(size));
  console.log(`generated icons/icon${size}.png`);
}
