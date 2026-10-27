import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { deflateSync } from "node:zlib";

const here = dirname(fileURLToPath(import.meta.url));
const sourcePath = resolve(here, "../public/icons/cryptoscope-logo.png");
const outputDir = resolve(here, "../public/icons");
const SIZES = [16, 32, 48, 128];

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
  out.writeUInt32BE(crc32(body), 8 + body.length);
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

function decodePng(buffer) {
  const signature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  if (!buffer.subarray(0, 8).equals(signature)) {
    throw new Error("Cryptoscope logo is not a valid PNG file.");
  }
  let offset = 8;
  let width = 0;
  let height = 0;
  let colorType = 0;
  const idatChunks = [];
  while (offset < buffer.length) {
    const length = buffer.readUInt32BE(offset);
    const type = buffer.toString("ascii", offset + 4, offset + 8);
    const data = buffer.subarray(offset + 8, offset + 8 + length);
    if (type === "IHDR") {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      colorType = data[9];
    } else if (type === "IDAT") {
      idatChunks.push(data);
    } else if (type === "IEND") {
      break;
    }
    offset += 12 + length;
  }
  if (width === 0 || height === 0) {
    throw new Error("Cryptoscope logo has an invalid IHDR dimension.");
  }
  const bpp = colorType === 6 ? 4 : colorType === 2 ? 3 : 1;
  const raw = deflateSync(Buffer.concat(idatChunks));
  const stride = width * bpp;
  const pixels = Buffer.alloc(height * stride);
  let previous = Buffer.alloc(stride);
  let position = 0;
  for (let y = 0; y < height; y += 1) {
    const filterType = raw[position];
    const rowStart = position + 1;
    const current = Buffer.alloc(stride);
    for (let x = 0; x < stride; x += 1) {
      const left = x >= bpp ? current[x - bpp] : 0;
      const up = previous[x];
      const upLeft = x >= bpp ? previous[x - bpp] : 0;
      let value = raw[rowStart + x];
      if (filterType === 1) {
        value = (value + left) & 0xff;
      } else if (filterType === 2) {
        value = (value + up) & 0xff;
      } else if (filterType === 3) {
        value = (value + Math.floor((left + up) / 2)) & 0xff;
      } else if (filterType === 4) {
        const p = left + up - upLeft;
        const pa = Math.abs(p - left);
        const pb = Math.abs(p - up);
        const pc = Math.abs(p - upLeft);
        const predictor = pa <= pb && pa <= pc ? left : pb <= pc ? up : upLeft;
        value = (value + predictor) & 0xff;
      }
      current[x] = value;
    }
    current.copy(pixels, y * stride);
    previous = current;
    position = rowStart + stride;
  }
  return { width, height, colorType, data: pixels, bpp };
}

function samplePixel(source, x, y) {
  const px = Math.max(0, Math.min(source.width - 1, Math.floor(x)));
  const py = Math.max(0, Math.min(source.height - 1, Math.floor(y)));
  const index = (py * source.width + px) * source.bpp;
  const red = source.data[index];
  const green = source.data[index + 1];
  const blue = source.data[index + 2];
  const alpha = source.bpp === 4 ? source.data[index + 3] : 255;
  return { red, green, blue, alpha };
}

function resizeImage(source, targetSize) {
  const scaleX = targetSize / source.width;
  const scaleY = targetSize / source.height;
  const width = source.width;
  const height = source.height;
  const out = Buffer.alloc(targetSize * targetSize * 3);
  for (let y = 0; y < targetSize; y += 1) {
    for (let x = 0; x < targetSize; x += 1) {
      const sx = (x + 0.5) * scaleX - 0.5;
      const sy = (y + 0.5) * scaleY - 0.5;
      const x0 = Math.max(0, Math.min(width - 2, Math.floor(sx)));
      const y0 = Math.max(0, Math.min(height - 2, Math.floor(sy)));
      const fx = sx - x0;
      const fy = sy - y0;
      const p00 = samplePixel(source, x0, y0);
      const p10 = samplePixel(source, x0 + 1, y0);
      const p01 = samplePixel(source, x0, y0 + 1);
      const p11 = samplePixel(source, x0 + 1, y0 + 1);
      const alpha = source.bpp === 4 ? (p00.alpha + p10.alpha + p01.alpha + p11.alpha) / 4 : 255;
      const w00 = (1 - fx) * (1 - fy) * alpha;
      const w10 = fx * (1 - fy) * alpha;
      const w01 = (1 - fx) * fy * alpha;
      const w11 = fx * fy * alpha;
      const red = (w00 * p00.red + w10 * p10.red + w01 * p01.red + w11 * p11.red) / (alpha || 1);
      const green = (w00 * p00.green + w10 * p10.green + w01 * p01.green + w11 * p11.green) / (alpha || 1);
      const blue = (w00 * p00.blue + w10 * p10.blue + w01 * p01.blue + w11 * p11.blue) / (alpha || 1);
      const outIndex = (y * targetSize + x) * 3;
      out[outIndex] = Math.max(0, Math.min(255, Math.round(red)));
      out[outIndex + 1] = Math.max(0, Math.min(255, Math.round(green)));
      out[outIndex + 2] = Math.max(0, Math.min(255, Math.round(blue)));
    }
  }
  return { width: targetSize, height: targetSize, data: out, bpp: 3 };
}

function renderIcon(size) {
  const source = decodePng(readFileSync(sourcePath));
  const resized = resizeImage(source, size);
  const channels = resized.bpp;
  const rgba = Buffer.alloc(size * size * 4);
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const pixelIndex = y * size + x;
      const sourceBase = pixelIndex * channels;
      const targetIndex = pixelIndex * 4;
      rgba[targetIndex] = resized.data[sourceBase];
      rgba[targetIndex + 1] = resized.data[sourceBase + 1];
      rgba[targetIndex + 2] = resized.data[sourceBase + 2];
      rgba[targetIndex + 3] = channels === 4 ? resized.data[sourceBase + 3] : 255;
    }
  }
  return encodePng(size, size, rgba);
}

mkdirSync(outputDir, { recursive: true });
for (const size of SIZES) {
  writeFileSync(resolve(outputDir, `icon${size}.png`), renderIcon(size));
  console.log(`generated icons/icon${size}.png`);
}
