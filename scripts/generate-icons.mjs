// Pure-Node 2x supersampled PNG icon generator for "Sihirli Meyve Ağacı"
// Draws the smiling Magical Fruit Tree with 4 colorful cartoon fruits (cherries, strawberry,
// orange, grapes), sunny sky, smiling sun rays, golden music note, and sparkles!
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function encodePNG(width, height, rgba) {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  const raw = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y++) {
    const rowOff = y * (width * 4 + 1);
    raw[rowOff] = 0;
    rgba.copy(raw, rowOff + 1, y * width * 4, (y + 1) * width * 4);
  }
  const idat = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    sig,
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', idat),
    pngChunk('IEND', Buffer.alloc(0))
  ]);
}

function clamp01(v) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function mix(a, b, t) {
  return a + (b - a) * t;
}

function blend(dst, r, g, b, a) {
  const sa = clamp01(a);
  if (sa <= 0) return;
  const da = dst[3] / 255;
  const outA = sa + da * (1 - sa);
  if (outA <= 0) return;
  dst[0] = Math.round((r * sa + dst[0] * da * (1 - sa)) / outA);
  dst[1] = Math.round((g * sa + dst[1] * da * (1 - sa)) / outA);
  dst[2] = Math.round((b * sa + dst[2] * da * (1 - sa)) / outA);
  dst[3] = Math.round(outA * 255);
}

function sdRoundBox(px, py, bx, by, r) {
  const qx = Math.abs(px) - bx + r;
  const qy = Math.abs(py) - by + r;
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
}

function sdSegment(px, py, ax, ay, bx, by) {
  const pax = px - ax,
    pay = py - ay;
  const bax = bx - ax,
    bay = by - ay;
  const h = clamp01((pax * bax + pay * bay) / (bax * bax + bay * bay));
  return Math.hypot(pax - bax * h, pay - bay * h);
}

function sdQuad(px, py, ax, ay, cx, cy, bx, by) {
  let d = Infinity;
  let lx = ax,
    ly = ay;
  for (let i = 1; i <= 14; i++) {
    const t = i / 14;
    const it = 1 - t;
    const nx = it * it * ax + 2 * it * t * cx + t * t * bx;
    const ny = it * it * ay + 2 * it * t * cy + t * t * by;
    const sd = sdSegment(px, py, lx, ly, nx, ny);
    if (sd < d) d = sd;
    lx = nx;
    ly = ny;
  }
  return d;
}

function sdSparkle(px, py, size) {
  const ax = Math.abs(px) / size;
  const ay = Math.abs(py) / size;
  return (Math.pow(ax, 0.52) + Math.pow(ay, 0.52) - 1.0) * size * 0.6;
}

function drawCircle(px, fx, fy, cx, cy, r, fill, outline, outW, aa) {
  const d = Math.hypot(fx - cx, fy - cy) - r;
  if (outline && outW > 0) {
    blend(px, outline[0], outline[1], outline[2], clamp01(0.5 - (d - outW) / aa));
  }
  blend(px, fill[0], fill[1], fill[2], clamp01(0.5 - d / aa));
}

function drawGlossCircle(px, fx, fy, cx, cy, r, lightRgb, darkRgb, outlineRgb, outW, aa) {
  const d = Math.hypot(fx - cx, fy - cy) - r;
  if (d > outW + aa * 2) return;
  blend(px, outlineRgb[0], outlineRgb[1], outlineRgb[2], clamp01(0.5 - (d - outW) / aa));
  const bodyA = clamp01(0.5 - d / aa);
  if (bodyA > 0) {
    const g = clamp01(Math.hypot(fx - (cx - r * 0.34), fy - (cy - r * 0.36)) / (r * 1.48));
    blend(px, mix(lightRgb[0], darkRgb[0], g), mix(lightRgb[1], darkRgb[1], g), mix(lightRgb[2], darkRgb[2], g), bodyA);
  }
  const hd = Math.hypot((fx - (cx - r * 0.36)) / 1.15, (fy - (cy - r * 0.36)) / 0.85) - r * 0.24;
  blend(px, 255, 252, 250, clamp01(0.5 - hd / aa) * 0.88);
}

function drawSample(u, v, mode, aa) {
  const px = [0, 0, 0, 0];

  let maskAlpha = 1;
  if (mode === 'round') {
    maskAlpha = clamp01(0.5 - (Math.hypot(u, v) - 0.485) / aa);
  } else if (mode === 'square') {
    maskAlpha = clamp01(0.5 - sdRoundBox(u, v, 0.475, 0.475, 0.14) / aa);
  }

  if (mode !== 'foreground' && maskAlpha > 0) {
    // Vibrant sunny sky gradient
    const tSky = clamp01(v + 0.5);
    let r = mix(64, 214, tSky);
    let g = mix(194, 246, tSky);
    let b = mix(252, 255, tSky);

    // Subtle cheerful rainbow arc in background sky
    const drb = Math.hypot(u, v - 0.28);
    const rbBands = [
      [0.44, [255, 162, 188]],
      [0.415, [255, 214, 120]],
      [0.39, [255, 248, 150]],
      [0.365, [156, 240, 178]],
      [0.34, [156, 216, 255]]
    ];
    for (const [rad, col] of rbBands) {
      if (v < 0.22) {
        const bandA = clamp01(1 - Math.abs(drb - rad) / 0.016) * 0.28;
        r = mix(r, col[0], bandA);
        g = mix(g, col[1], bandA);
        b = mix(b, col[2], bandA);
      }
    }

    // Glowing warm sun top-right
    const sx = 0.29,
      sy = -0.29;
    const dSun = Math.hypot(u - sx, v - sy);
    const halo = clamp01(1 - dSun / 0.28);
    r = mix(r, 255, halo * 0.42);
    g = mix(g, 242, halo * 0.42);
    b = mix(b, 145, halo * 0.24);
    const ang = Math.atan2(v - sy, u - sx);
    const rayWave = 0.098 + 0.024 * Math.max(0, Math.cos(ang * 10));
    const rayA = clamp01(0.5 - (dSun - rayWave) / aa);
    if (rayA > 0) {
      r = mix(r, 255, rayA * 0.92);
      g = mix(g, 218, rayA * 0.92);
      b = mix(b, 56, rayA * 0.92);
    }
    const sunCoreA = clamp01(0.5 - (dSun - 0.082) / aa);
    if (sunCoreA > 0) {
      r = mix(r, 255, sunCoreA);
      g = mix(g, 234, sunCoreA);
      b = mix(b, 84, sunCoreA);
    }

    // Fluffy white cloud left
    const dCloud = Math.min(
      Math.hypot(u + 0.3, v + 0.24) - 0.085,
      Math.hypot(u + 0.21, v + 0.26) - 0.072,
      Math.hypot(u + 0.37, v + 0.2) - 0.06
    );
    const cloudA = clamp01(0.5 - dCloud / aa);
    if (cloudA > 0) {
      r = mix(r, 255, cloudA * 0.92);
      g = mix(g, 255, cloudA * 0.92);
      b = mix(b, 255, cloudA * 0.92);
    }

    // Layered rolling meadow hills at bottom
    const backHillY = 0.25 + 0.055 * Math.sin((u + 0.35) * 4.5);
    const bhA = clamp01(0.5 - (backHillY - v) / aa);
    if (bhA > 0) {
      r = mix(r, 128, bhA);
      g = mix(g, 224, bhA);
      b = mix(b, 92, bhA);
    }
    const frontHillY = 0.31 + 0.045 * Math.cos((u - 0.1) * 4.8);
    const fhA = clamp01(0.5 - (frontHillY - v) / aa);
    if (fhA > 0) {
      const gt = clamp01((v - 0.28) * 4.2);
      r = mix(r, mix(86, 46, gt), fhA);
      g = mix(g, mix(206, 166, gt), fhA);
      b = mix(b, mix(78, 56, gt), fhA);
    }

    px[0] = Math.round(r);
    px[1] = Math.round(g);
    px[2] = Math.round(b);
    px[3] = Math.round(maskAlpha * 255);
  }

  // Tree emblem scale (centered cleanly inside adaptive safe zone)
  const s = mode === 'foreground' ? 0.68 : 0.96;
  const fx = u / s;
  const fy = (v - (mode === 'foreground' ? 0.01 : 0.02)) / s;

  // Ground shadow
  if (mode !== 'foreground') {
    const shD = Math.hypot(fx / 1.5, (fy - 0.34) / 0.34) - 0.16;
    if (shD < 0.04) blend(px, 24, 96, 36, clamp01(0.5 - shD / 0.06) * 0.3);
  }

  // Cozy curved tree trunk (with flat rounded bottom sitting cleanly on the meadow)
  const halfTrunkW = 0.074 + Math.pow(clamp01((fy - 0.08) / 0.28), 1.8) * 0.082;
  if (fy > -0.02 && fy < 0.345) {
    const td = Math.abs(fx) - halfTrunkW;
    blend(px, 74, 46, 27, clamp01(0.5 - (td - 0.018) / aa));
    const ta = clamp01(0.5 - td / aa);
    if (ta > 0) {
      const tx = clamp01((fx + halfTrunkW) / (halfTrunkW * 2));
      blend(px, mix(194, 118, tx), mix(132, 72, tx), mix(76, 36, tx), ta);
    }
  }
  // Cute crisp brown bottom edge across trunk base
  if (fy >= 0.338 && fy <= 0.358 && Math.abs(fx) <= halfTrunkW + 0.012) {
    blend(px, 74, 46, 27, 0.92);
  }
  // Cute smiling trunk face!
  const eyeL = Math.hypot(fx + 0.032, fy - 0.155) - 0.015;
  const eyeR = Math.hypot(fx - 0.032, fy - 0.155) - 0.015;
  blend(px, 56, 34, 20, clamp01(0.5 - Math.min(eyeL, eyeR) / aa));
  const glL = Math.hypot(fx + 0.036, fy - 0.149) - 0.0055;
  const glR = Math.hypot(fx - 0.028, fy - 0.149) - 0.0055;
  blend(px, 255, 255, 255, clamp01(0.5 - Math.min(glL, glR) / aa));
  // Rosy trunk cheeks
  blend(px, 255, 142, 168, clamp01(0.5 - (Math.hypot(fx + 0.056, fy - 0.185) - 0.02) / 0.025) * 0.72);
  blend(px, 255, 142, 168, clamp01(0.5 - (Math.hypot(fx - 0.056, fy - 0.185) - 0.02) / 0.025) * 0.72);
  // Cute smile
  const smD = sdQuad(fx, fy, -0.026, 0.195, 0, 0.222, 0.026, 0.195) - 0.0065;
  blend(px, 56, 34, 20, clamp01(0.5 - smD / aa));

  // Lush multi-puff scalloped cartoon tree canopy
  const puffs = [
    [-0.19, -0.02, 0.13],
    [0.19, -0.02, 0.13],
    [-0.16, -0.17, 0.135],
    [0.16, -0.17, 0.135],
    [0, -0.22, 0.155],
    [0, -0.04, 0.175]
  ];
  // Outer dark green border
  let canopyD = Infinity;
  for (const [cx, cy, r] of puffs) {
    canopyD = Math.min(canopyD, Math.hypot(fx - cx, fy - cy) - r);
  }
  blend(px, 32, 102, 34, clamp01(0.5 - (canopyD - 0.02) / aa));
  const cBodyA = clamp01(0.5 - canopyD / aa);
  if (cBodyA > 0) {
    const cg = clamp01((fy + 0.34) / 0.46 + (fx + 0.08) * 0.35);
    blend(px, mix(118, 42, cg), mix(232, 168, cg), mix(92, 62, cg), cBodyA);
  }
  // Soft sunny top highlights inside canopy
  const hlD = Math.min(
    Math.hypot(fx + 0.1, fy + 0.21) - 0.085,
    Math.hypot(fx - 0.03, fy + 0.25) - 0.095
  );
  blend(px, 184, 250, 128, clamp01(0.5 - hlD / 0.05) * 0.42 * cBodyA);

  // Cute tiny white/pink tree blossoms
  const blossoms = [
    [-0.08, -0.29],
    [0.24, -0.11],
    [-0.26, -0.08]
  ];
  for (const [bx, by] of blossoms) {
    drawCircle(px, fx, fy, bx, by, 0.024, [255, 212, 232], [186, 98, 134], 0.004, aa);
    drawCircle(px, fx, fy, bx, by, 0.009, [255, 228, 86], null, 0, aa);
  }

  // --- 4 Distinct Colorful Cartoon Fruits Nestled in the Tree Canopy! ---

  // 1) Twin glossy red CHERRIES (left-bottom canopy)
  const chStem1 = sdQuad(fx, fy, -0.175, 0.02, -0.165, -0.06, -0.125, -0.085) - 0.008;
  const chStem2 = sdQuad(fx, fy, -0.095, 0.03, -0.105, -0.05, -0.125, -0.085) - 0.008;
  blend(px, 44, 96, 30, clamp01(0.5 - Math.min(chStem1, chStem2) / aa));
  drawGlossCircle(px, fx, fy, -0.175, 0.035, 0.056, [255, 102, 128], [202, 20, 58], [88, 20, 34], 0.011, aa);
  drawGlossCircle(px, fx, fy, -0.092, 0.042, 0.056, [255, 102, 128], [202, 20, 58], [88, 20, 34], 0.011, aa);

  // 2) Vibrant sunny ORANGE (right-top canopy)
  drawGlossCircle(px, fx, fy, 0.145, -0.165, 0.068, [255, 212, 92], [242, 108, 18], [116, 48, 10], 0.012, aa);
  const oLeaf = Math.hypot((fx - 0.175) * 0.85, (fy + 0.24) * 1.45) - 0.025;
  blend(px, 64, 198, 72, clamp01(0.5 - oLeaf / aa));

  // 3) Juicy purple GRAPES cluster (right-bottom canopy)
  const gOut = [66, 26, 112];
  const grapes = [
    [0.1, 0.005],
    [0.155, 0.005],
    [0.21, 0.005],
    [0.128, 0.048],
    [0.183, 0.048],
    [0.155, 0.092]
  ];
  for (const [gx, gy] of grapes) {
    drawGlossCircle(px, fx, fy, gx, gy, 0.034, [202, 152, 255], [112, 52, 206], gOut, 0.0085, aa);
  }

  // 4) Plump red STRAWBERRY (top-center hero fruit!)
  const stX = -0.015,
    stY = -0.14;
  const localSx = fx - stX;
  const localSy = fy - stY;
  // Heart/cone silhouette for strawberry
  const stW = 0.088 * (1 - clamp01((localSy + 0.04) / 0.15) * 0.58);
  const stD = Math.hypot(localSx / Math.max(0.018, stW), localSy / 0.094) - 0.88;
  blend(px, 98, 22, 34, clamp01(0.5 - (stD - 0.16) / aa));
  const stA = clamp01(0.5 - stD / aa);
  if (stA > 0) {
    const sg = clamp01(Math.hypot(localSx + 0.025, localSy + 0.03) / 0.12);
    blend(px, mix(255, 212, sg), mix(96, 30, sg), mix(106, 52, sg), stA);
  }
  // Strawberry seeds
  const seeds = [
    [-0.028, -0.015],
    [0.012, -0.018],
    [0.036, 0.008],
    [-0.012, 0.02],
    [0.018, 0.036]
  ];
  for (const [sdx, sdy] of seeds) {
    drawCircle(px, localSx, localSy, sdx, sdy, 0.0085, [255, 232, 102], null, 0, aa);
  }
  // Green leafy crown on strawberry
  drawCircle(px, localSx, localSy, -0.028, -0.068, 0.024, [72, 202, 74], [30, 92, 34], 0.006, aa);
  drawCircle(px, localSx, localSy, 0.026, -0.068, 0.024, [72, 202, 74], [30, 92, 34], 0.006, aa);
  drawCircle(px, localSx, localSy, 0, -0.072, 0.025, [104, 224, 88], [30, 92, 34], 0.006, aa);

  // 5) Floating GOLDEN MUSICAL NOTE (♪) top-left!
  const nx = -0.295,
    ny = -0.295;
  const stemN = sdSegment(fx, fy, nx + 0.028, ny + 0.018, nx + 0.028, ny - 0.088) - 0.011;
  const flagN = sdQuad(fx, fy, nx + 0.028, ny - 0.088, nx + 0.088, ny - 0.065, nx + 0.066, ny - 0.01) - 0.01;
  const headN = Math.hypot((fx - nx) / 1.25, (fy - (ny + 0.026)) / 0.9) - 0.03;
  const noteD = Math.min(stemN, flagN, headN);
  blend(px, 128, 72, 10, clamp01(0.5 - (noteD - 0.012) / aa));
  blend(px, 255, 226, 64, clamp01(0.5 - noteD / aa));

  // Magical sparkles (clear of the fruits so every fruit shines cleanly!)
  blend(px, 255, 240, 102, clamp01(0.5 - sdSparkle(fx + 0.33, fy + 0.14, 0.056) / aa));
  blend(px, 255, 252, 198, clamp01(0.5 - sdSparkle(fx - 0.31, fy - 0.18, 0.05) / aa));
  blend(px, 255, 255, 238, clamp01(0.5 - sdSparkle(fx + 0.13, fy + 0.26, 0.042) / aa));

  const idx = 0; // unused placeholder avoided in caller
  void idx;
  return px;
}

function renderIcon(size, mode) {
  // 2x2 supersampling for super crisp anti-aliased edges!
  const rgba = Buffer.alloc(size * size * 4);
  const aa = 1.15 / size;
  const offsets = [
    [-0.25, -0.25],
    [0.25, -0.25],
    [-0.25, 0.25],
    [0.25, 0.25]
  ];

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let sr = 0,
        sg = 0,
        sb = 0,
        sa = 0;
      for (const [ox, oy] of offsets) {
        const u = (x + 0.5 + ox) / size - 0.5;
        const v = (y + 0.5 + oy) / size - 0.5;
        const p = drawSample(u, v, mode, aa);
        sr += p[0];
        sg += p[1];
        sb += p[2];
        sa += p[3];
      }
      const idx = (y * size + x) * 4;
      rgba[idx] = Math.round(sr / 4);
      rgba[idx + 1] = Math.round(sg / 4);
      rgba[idx + 2] = Math.round(sb / 4);
      rgba[idx + 3] = Math.round(sa / 4);
    }
  }
  return encodePNG(size, size, rgba);
}

const resDir = path.join(process.cwd(), 'android', 'app', 'src', 'main', 'res');
const specs = [
  ['mipmap-mdpi', 48, 108],
  ['mipmap-hdpi', 72, 162],
  ['mipmap-xhdpi', 96, 216],
  ['mipmap-xxhdpi', 144, 324],
  ['mipmap-xxxhdpi', 192, 432]
];

for (const [folder, legacySize, fgSize] of specs) {
  const dir = path.join(resDir, folder);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'ic_launcher.png'), renderIcon(legacySize, 'square'));
  fs.writeFileSync(path.join(dir, 'ic_launcher_round.png'), renderIcon(legacySize, 'round'));
  fs.writeFileSync(path.join(dir, 'ic_launcher_foreground.png'), renderIcon(fgSize, 'foreground'));
  console.log(`Generated ${folder}: ${legacySize}px / fg ${fgSize}px`);
}

fs.writeFileSync(path.join(process.cwd(), 'icon-preview.png'), renderIcon(384, 'square'));
console.log('Generated icon-preview.png (384px)');
