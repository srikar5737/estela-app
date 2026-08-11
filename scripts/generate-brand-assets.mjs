#!/usr/bin/env node
/**
 * Derives the app's brand assets from the founder's draft logo.
 *
 *   npm run brand:assets [-- --source path/to/new-logo.png]
 *
 * The source file is never modified. The wordmark's ink colour is preserved
 * exactly — this script only removes the background and the baked-in padding,
 * it does not recolour the mark.
 *
 * Implemented against a self-contained PNG codec (node:zlib only) so the
 * pipeline has no third-party dependency and keeps working if node_modules
 * is rebuilt from scratch.
 */
import { existsSync, copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { deflateSync, inflateSync } from 'node:zlib';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const BRANDING = join(ROOT, 'assets', 'branding');
const ORIGINAL = join(BRANDING, 'logo-original.png');
const FALLBACK_SOURCE = join(ROOT, 'logo.png');

/* ---------------------------------------------------------------- PNG codec */

const CRC_TABLE = (() => {
  const table = new Int32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c;
  }
  return table;
})();

function crc32(buf) {
  let c = -1;
  for (let i = 0; i < buf.length; i += 1) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ -1) >>> 0;
}

const CHANNELS = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 };

function paeth(a, b, c) {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  if (pa <= pb && pa <= pc) return a;
  return pb <= pc ? b : c;
}

/** Decodes an 8-bit, non-interlaced PNG into `{ width, height, data }` (RGBA). */
function decodePng(buffer) {
  const signature = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  for (let i = 0; i < 8; i += 1) {
    if (buffer[i] !== signature[i]) throw new Error('Source is not a PNG file.');
  }

  let offset = 8;
  let header = null;
  let palette = null;
  let transparency = null;
  const idat = [];

  while (offset < buffer.length) {
    const length = buffer.readUInt32BE(offset);
    const type = buffer.toString('ascii', offset + 4, offset + 8);
    const body = buffer.subarray(offset + 8, offset + 8 + length);

    if (type === 'IHDR') {
      header = {
        width: body.readUInt32BE(0),
        height: body.readUInt32BE(4),
        bitDepth: body[8],
        colorType: body[9],
        interlace: body[12],
      };
    } else if (type === 'PLTE') {
      palette = Buffer.from(body);
    } else if (type === 'tRNS') {
      transparency = Buffer.from(body);
    } else if (type === 'IDAT') {
      idat.push(Buffer.from(body));
    } else if (type === 'IEND') {
      break;
    }

    offset += 12 + length;
  }

  if (!header) throw new Error('PNG is missing its IHDR chunk.');
  if (header.bitDepth !== 8) {
    throw new Error(`Unsupported bit depth ${header.bitDepth}; re-export the logo as 8-bit PNG.`);
  }
  if (header.interlace !== 0) {
    throw new Error('Interlaced PNGs are unsupported; re-export the logo without interlacing.');
  }

  const channels = CHANNELS[header.colorType];
  if (!channels) throw new Error(`Unsupported PNG colour type ${header.colorType}.`);

  const { width, height } = header;
  const raw = inflateSync(Buffer.concat(idat));
  const stride = width * channels;
  const scanlines = Buffer.alloc(stride * height);

  // Reverse the per-scanline filters.
  for (let y = 0; y < height; y += 1) {
    const filter = raw[y * (stride + 1)];
    const src = raw.subarray(y * (stride + 1) + 1, y * (stride + 1) + 1 + stride);
    const row = scanlines.subarray(y * stride, (y + 1) * stride);
    const prev = y > 0 ? scanlines.subarray((y - 1) * stride, y * stride) : null;

    for (let x = 0; x < stride; x += 1) {
      const a = x >= channels ? row[x - channels] : 0;
      const b = prev ? prev[x] : 0;
      const c = prev && x >= channels ? prev[x - channels] : 0;
      let value = src[x];

      if (filter === 1) value += a;
      else if (filter === 2) value += b;
      else if (filter === 3) value += (a + b) >> 1;
      else if (filter === 4) value += paeth(a, b, c);
      else if (filter !== 0) throw new Error(`Unknown PNG filter type ${filter}.`);

      row[x] = value & 0xff;
    }
  }

  // Normalise every supported colour type to straight-alpha RGBA.
  const data = Buffer.alloc(width * height * 4);
  for (let i = 0; i < width * height; i += 1) {
    const s = i * channels;
    const d = i * 4;

    if (header.colorType === 0) {
      data[d] = data[d + 1] = data[d + 2] = scanlines[s];
      data[d + 3] = 255;
    } else if (header.colorType === 4) {
      data[d] = data[d + 1] = data[d + 2] = scanlines[s];
      data[d + 3] = scanlines[s + 1];
    } else if (header.colorType === 3) {
      const index = scanlines[s];
      if (!palette) throw new Error('Palettised PNG is missing its PLTE chunk.');
      data[d] = palette[index * 3];
      data[d + 1] = palette[index * 3 + 1];
      data[d + 2] = palette[index * 3 + 2];
      data[d + 3] = transparency && index < transparency.length ? transparency[index] : 255;
    } else {
      data[d] = scanlines[s];
      data[d + 1] = scanlines[s + 1];
      data[d + 2] = scanlines[s + 2];
      data[d + 3] = header.colorType === 6 ? scanlines[s + 3] : 255;
    }
  }

  return { width, height, data };
}

function chunk(type, body) {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(body.length, 0);
  const typed = Buffer.concat([Buffer.from(type, 'ascii'), body]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(typed), 0);
  return Buffer.concat([length, typed, crc]);
}

/** Encodes an RGBA image as an 8-bit truecolour-with-alpha PNG. */
function encodePng({ width, height, data }) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0; // deflate
  ihdr[11] = 0; // adaptive filtering
  ihdr[12] = 0; // no interlace

  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y += 1) {
    raw[y * (stride + 1)] = 0; // filter: none
    data.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride);
  }

  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

/* ------------------------------------------------------------ image helpers */

const luminance = (r, g, b) => 0.299 * r + 0.587 * g + 0.114 * b;
const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

function pixel(img, x, y) {
  const i = (y * img.width + x) * 4;
  return { r: img.data[i], g: img.data[i + 1], b: img.data[i + 2], a: img.data[i + 3] };
}

function blank(width, height, fill = null) {
  const data = Buffer.alloc(width * height * 4);
  if (fill) {
    for (let i = 0; i < width * height; i += 1) {
      data[i * 4] = fill.r;
      data[i * 4 + 1] = fill.g;
      data[i * 4 + 2] = fill.b;
      data[i * 4 + 3] = 255;
    }
  }
  return { width, height, data };
}

/**
 * Works out the background colour from the source's corners and the ink colour
 * from the pixels furthest from it, so a replacement logo on a dark background
 * keys out just as cleanly as one on white.
 */
function analyseSource(img) {
  const hasAlpha = (() => {
    for (let i = 3; i < img.data.length; i += 4) if (img.data[i] < 250) return true;
    return false;
  })();

  const corners = [
    pixel(img, 0, 0),
    pixel(img, img.width - 1, 0),
    pixel(img, 0, img.height - 1),
    pixel(img, img.width - 1, img.height - 1),
  ];
  const background = {
    r: Math.round(corners.reduce((s, c) => s + c.r, 0) / 4),
    g: Math.round(corners.reduce((s, c) => s + c.g, 0) / 4),
    b: Math.round(corners.reduce((s, c) => s + c.b, 0) / 4),
  };
  const backgroundLum = luminance(background.r, background.g, background.b);

  // Ink = the modal colour among the pixels furthest in luminance from the
  // background, which ignores anti-aliased edge pixels.
  let extreme = 0;
  for (let i = 0; i < img.width * img.height; i += 1) {
    const d = Math.abs(luminance(img.data[i * 4], img.data[i * 4 + 1], img.data[i * 4 + 2]) - backgroundLum);
    if (d > extreme) extreme = d;
  }
  const counts = new Map();
  for (let i = 0; i < img.width * img.height; i += 1) {
    if (hasAlpha && img.data[i * 4 + 3] < 250) continue;
    const r = img.data[i * 4];
    const g = img.data[i * 4 + 1];
    const b = img.data[i * 4 + 2];
    if (Math.abs(luminance(r, g, b) - backgroundLum) < extreme * 0.85) continue;
    const key = (r << 16) | (g << 8) | b;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  let inkKey = 0;
  let best = -1;
  for (const [key, count] of counts) {
    if (count > best) {
      best = count;
      inkKey = key;
    }
  }
  const ink = { r: (inkKey >> 16) & 0xff, g: (inkKey >> 8) & 0xff, b: inkKey & 0xff };

  return { hasAlpha, background, backgroundLum, ink, inkLum: luminance(ink.r, ink.g, ink.b) };
}

/** Turns the source into straight-alpha ink-on-transparent. */
function keyBackground(img, analysis) {
  const out = blank(img.width, img.height);
  const span = analysis.inkLum - analysis.backgroundLum || 1;

  for (let i = 0; i < img.width * img.height; i += 1) {
    const r = img.data[i * 4];
    const g = img.data[i * 4 + 1];
    const b = img.data[i * 4 + 2];
    const sourceAlpha = img.data[i * 4 + 3] / 255;

    // Unpremultiply against the detected background: a pixel is
    // ink * alpha + background * (1 - alpha), so alpha falls out of the
    // luminance ratio. This keeps glyph edges smooth.
    const alpha = analysis.hasAlpha
      ? sourceAlpha
      : clamp((luminance(r, g, b) - analysis.backgroundLum) / span, 0, 1);

    out.data[i * 4] = analysis.hasAlpha ? r : analysis.ink.r;
    out.data[i * 4 + 1] = analysis.hasAlpha ? g : analysis.ink.g;
    out.data[i * 4 + 2] = analysis.hasAlpha ? b : analysis.ink.b;
    out.data[i * 4 + 3] = Math.round(alpha * 255);
  }

  return out;
}

/** Tight bounding box of everything above `threshold` alpha. */
function inkBounds(img, threshold = 8, region = null) {
  const x0 = region?.x ?? 0;
  const y0 = region?.y ?? 0;
  const x1 = region ? region.x + region.width : img.width;
  const y1 = region ? region.y + region.height : img.height;

  let minX = x1;
  let minY = y1;
  let maxX = x0 - 1;
  let maxY = y0 - 1;

  for (let y = y0; y < y1; y += 1) {
    for (let x = x0; x < x1; x += 1) {
      if (img.data[(y * img.width + x) * 4 + 3] <= threshold) continue;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  }

  if (maxX < minX || maxY < minY) throw new Error('No ink found in the source logo.');
  return { x: minX, y: minY, width: maxX - minX + 1, height: maxY - minY + 1 };
}

function crop(img, box) {
  const out = blank(box.width, box.height);
  for (let y = 0; y < box.height; y += 1) {
    const from = ((box.y + y) * img.width + box.x) * 4;
    img.data.copy(out.data, y * box.width * 4, from, from + box.width * 4);
  }
  return out;
}

function pad(img, padX, padY) {
  const out = blank(img.width + padX * 2, img.height + padY * 2);
  for (let y = 0; y < img.height; y += 1) {
    img.data.copy(out.data, ((y + padY) * out.width + padX) * 4, y * img.width * 4, (y + 1) * img.width * 4);
  }
  return out;
}

/** Area-average resample. Used for downscaling only, where it is high quality. */
function resize(img, targetWidth, targetHeight) {
  const out = blank(targetWidth, targetHeight);
  const scaleX = img.width / targetWidth;
  const scaleY = img.height / targetHeight;

  for (let y = 0; y < targetHeight; y += 1) {
    const top = y * scaleY;
    const bottom = (y + 1) * scaleY;

    for (let x = 0; x < targetWidth; x += 1) {
      const left = x * scaleX;
      const right = (x + 1) * scaleX;
      let r = 0;
      let g = 0;
      let b = 0;
      let a = 0;
      let total = 0;

      for (let sy = Math.floor(top); sy < Math.min(Math.ceil(bottom), img.height); sy += 1) {
        const wy = Math.min(bottom, sy + 1) - Math.max(top, sy);
        for (let sx = Math.floor(left); sx < Math.min(Math.ceil(right), img.width); sx += 1) {
          const weight = (Math.min(right, sx + 1) - Math.max(left, sx)) * wy;
          const i = (sy * img.width + sx) * 4;
          const alpha = img.data[i + 3] / 255;
          // Average in premultiplied space so transparent pixels don't bleed
          // their colour into the edges.
          r += img.data[i] * alpha * weight;
          g += img.data[i + 1] * alpha * weight;
          b += img.data[i + 2] * alpha * weight;
          a += img.data[i + 3] * weight;
          total += weight;
        }
      }

      const o = (y * targetWidth + x) * 4;
      const alphaAvg = a / total;
      const straight = alphaAvg / 255;
      out.data[o] = straight > 0 ? clamp(Math.round(r / total / straight), 0, 255) : 0;
      out.data[o + 1] = straight > 0 ? clamp(Math.round(g / total / straight), 0, 255) : 0;
      out.data[o + 2] = straight > 0 ? clamp(Math.round(b / total / straight), 0, 255) : 0;
      out.data[o + 3] = Math.round(alphaAvg);
    }
  }

  return out;
}

/** Composites `src` over `dest` at the given offset (straight alpha). */
function composite(dest, src, offsetX, offsetY) {
  for (let y = 0; y < src.height; y += 1) {
    const dy = offsetY + y;
    if (dy < 0 || dy >= dest.height) continue;
    for (let x = 0; x < src.width; x += 1) {
      const dx = offsetX + x;
      if (dx < 0 || dx >= dest.width) continue;
      const s = (y * src.width + x) * 4;
      const d = (dy * dest.width + dx) * 4;
      const sa = src.data[s + 3] / 255;
      if (sa === 0) continue;
      const da = dest.data[d + 3] / 255;
      const outA = sa + da * (1 - sa);
      for (let c = 0; c < 3; c += 1) {
        dest.data[d + c] = Math.round((src.data[s + c] * sa + dest.data[d + c] * da * (1 - sa)) / outA);
      }
      dest.data[d + 3] = Math.round(outA * 255);
    }
  }
  return dest;
}

/** Centres `src` inside a canvas, scaled to occupy `ratio` of the canvas width. */
function centreOnCanvas(src, size, ratio, background) {
  const canvas = blank(size, size, background);
  const width = Math.round(size * ratio);
  const height = Math.max(1, Math.round((width / src.width) * src.height));
  const scaled = width <= src.width ? resize(src, width, height) : src;
  return composite(canvas, scaled, Math.round((size - scaled.width) / 2), Math.round((size - scaled.height) / 2));
}

/**
 * Splits the wordmark into glyph clusters by finding empty columns, so the
 * leading glyph can be lifted out for the monogram without hardcoding pixels.
 */
function firstGlyph(img) {
  const occupied = [];
  for (let x = 0; x < img.width; x += 1) {
    let hasInk = false;
    for (let y = 0; y < img.height; y += 1) {
      if (img.data[(y * img.width + x) * 4 + 3] > 12) {
        hasInk = true;
        break;
      }
    }
    occupied.push(hasInk);
  }

  const runs = [];
  let start = -1;
  for (let x = 0; x <= occupied.length; x += 1) {
    if (occupied[x]) {
      if (start === -1) start = x;
    } else if (start !== -1) {
      runs.push({ x: start, width: x - start });
      start = -1;
    }
  }

  if (!runs.length) throw new Error('Could not isolate a glyph from the wordmark.');
  const first = runs[0];
  return inkBounds(img, 8, { x: first.x, y: 0, width: first.width, height: img.height });
}

/* -------------------------------------------------------------------- build */

function hex({ r, g, b }) {
  return `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')}`.toUpperCase();
}

function write(name, img) {
  const target = join(BRANDING, name);
  writeFileSync(target, encodePng(img));
  console.log(`  ${name.padEnd(22)} ${img.width} x ${img.height}`);
}

function main() {
  const sourceFlag = process.argv.indexOf('--source');
  const explicitSource = sourceFlag !== -1 ? resolve(process.argv[sourceFlag + 1]) : null;

  mkdirSync(BRANDING, { recursive: true });

  // Establish the source of record. The founder's file is copied in, never moved
  // or edited, and stays the input for every future regeneration.
  if (explicitSource) {
    if (!existsSync(explicitSource)) throw new Error(`No such file: ${explicitSource}`);
    copyFileSync(explicitSource, ORIGINAL);
  } else if (!existsSync(ORIGINAL)) {
    if (!existsSync(FALLBACK_SOURCE)) {
      throw new Error(`Place the logo at ${ORIGINAL} (or pass --source <file>).`);
    }
    copyFileSync(FALLBACK_SOURCE, ORIGINAL);
  }

  const source = decodePng(readFileSync(ORIGINAL));
  const analysis = analyseSource(source);

  console.log(`\nSource   ${source.width} x ${source.height}`);
  console.log(`Ink      ${hex(analysis.ink)}`);
  console.log(`Backdrop ${analysis.hasAlpha ? 'transparent' : hex(analysis.background)}`);

  const keyed = keyBackground(source, analysis);
  const bounds = inkBounds(keyed);
  const trimmed = crop(keyed, bounds);

  // A little breathing room, proportional to the mark so it survives a
  // replacement logo of different proportions.
  const breathing = Math.round(trimmed.height * 0.08);
  const wordmark = pad(trimmed, breathing, breathing);

  const glyph = crop(trimmed, firstGlyph(trimmed));
  const monogramPad = Math.round(glyph.height * 0.18);
  const monogramSize = Math.max(glyph.width, glyph.height) + monogramPad * 2;
  const monogram = composite(
    blank(monogramSize, monogramSize),
    glyph,
    Math.round((monogramSize - glyph.width) / 2),
    Math.round((monogramSize - glyph.height) / 2),
  );

  const iconBackground = { r: 0xff, g: 0xff, b: 0xff };

  console.log('\nGenerated:');
  write('wordmark.png', wordmark);
  write('monogram.png', monogram);
  // Opaque, wordmark-led app icon: downscaling from the full-resolution source
  // keeps it crisp, where upscaling a single glyph would go soft.
  write('icon.png', centreOnCanvas(wordmark, 1024, 0.82, iconBackground));
  // Android trims to a circle/squircle, so the mark sits inside the safe zone.
  write('adaptive-icon.png', centreOnCanvas(wordmark, 1024, 0.6, null));
  write('splash.png', resize(wordmark, 900, Math.round((900 / wordmark.width) * wordmark.height)));
  write('favicon.png', centreOnCanvas(monogram, 64, 0.78, iconBackground));

  console.log(
    `\nWordmark aspect ratio: ${(wordmark.width / wordmark.height).toFixed(3)}` +
      '  → keep src/theme/brand.ts in sync.\n',
  );
}

main();
