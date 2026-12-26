import type { FruitId } from '../types';

export interface DrawFruitOptions {
  golden?: boolean;
  scaleX?: number;
  scaleY?: number;
  time?: number;
  happy?: boolean;
}

const OUTLINE_DARK = '#4A2E1B';

function drawMiniSparkle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: string,
  alpha: number,
  rotation = 0
): void {
  if (alpha <= 0.01 || size <= 0.2) return;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.fillStyle = color;
  ctx.beginPath();
  const inner = size * 0.26;
  for (let i = 0; i < 8; i++) {
    const angle = (i * Math.PI) / 4;
    const r = i % 2 === 0 ? size : inner;
    const px = Math.cos(angle) * r;
    const py = Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawHappyFace(
  ctx: CanvasRenderingContext2D,
  fx: number,
  fy: number,
  faceScale: number,
  cheekColor = 'rgba(255, 130, 165, 0.72)'
): void {
  const s = faceScale;
  ctx.save();
  ctx.translate(fx, fy);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Rosy cheeks
  ctx.fillStyle = cheekColor;
  ctx.beginPath();
  ctx.ellipse(-s * 0.48, s * 0.12, s * 0.2, s * 0.13, 0, 0, Math.PI * 2);
  ctx.ellipse(s * 0.48, s * 0.12, s * 0.2, s * 0.13, 0, 0, Math.PI * 2);
  ctx.fill();

  // Sparkling eyes
  const eyeX = s * 0.31;
  const eyeY = -s * 0.08;
  const eyeR = s * 0.155;
  for (const side of [-1, 1]) {
    ctx.fillStyle = '#3B2314';
    ctx.beginPath();
    ctx.ellipse(side * eyeX, eyeY, eyeR * 0.92, eyeR * 1.08, 0, 0, Math.PI * 2);
    ctx.fill();

    // Big catchlight
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(side * eyeX - eyeR * 0.28, eyeY - eyeR * 0.3, eyeR * 0.42, 0, Math.PI * 2);
    ctx.fill();

    // Tiny secondary sparkle
    ctx.beginPath();
    ctx.arc(side * eyeX + eyeR * 0.28, eyeY + eyeR * 0.28, eyeR * 0.18, 0, Math.PI * 2);
    ctx.fill();
  }

  // Sweet curved smile
  ctx.strokeStyle = '#3B2314';
  ctx.lineWidth = Math.max(1.2, s * 0.11);
  ctx.beginPath();
  ctx.arc(0, s * 0.04, s * 0.23, 0.2 * Math.PI, 0.8 * Math.PI);
  ctx.stroke();

  ctx.restore();
}

function drawCuteLeaf(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  len: number,
  wid: number,
  angle: number,
  strokeW: number
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);

  const grad = ctx.createLinearGradient(0, -wid, len, wid);
  grad.addColorStop(0, '#8BF059');
  grad.addColorStop(0.55, '#46C73A');
  grad.addColorStop(1, '#269128');

  ctx.fillStyle = grad;
  ctx.strokeStyle = '#1E5E20';
  ctx.lineWidth = strokeW;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(len * 0.48, -wid * 1.15, len, 0);
  ctx.quadraticCurveTo(len * 0.48, wid * 1.05, 0, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Center vein
  ctx.strokeStyle = 'rgba(218, 255, 168, 0.85)';
  ctx.lineWidth = Math.max(0.9, strokeW * 0.55);
  ctx.beginPath();
  ctx.moveTo(len * 0.1, 0);
  ctx.quadraticCurveTo(len * 0.48, -wid * 0.12, len * 0.82, 0);
  ctx.stroke();

  ctx.restore();
}

function drawGoldenBackAura(
  ctx: CanvasRenderingContext2D,
  r: number,
  time: number
): void {
  const pulse = 1 + Math.sin(time * 5.2) * 0.1;

  // Soft warm glowing halo
  const halo = ctx.createRadialGradient(0, 0, r * 0.25, 0, 0, r * 1.65 * pulse);
  halo.addColorStop(0, 'rgba(255, 246, 150, 0.92)');
  halo.addColorStop(0.45, 'rgba(255, 212, 60, 0.55)');
  halo.addColorStop(0.75, 'rgba(255, 190, 50, 0.18)');
  halo.addColorStop(1, 'rgba(255, 190, 50, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.65 * pulse, 0, Math.PI * 2);
  ctx.fill();

  // Gentle spinning sunbeam rays
  ctx.save();
  ctx.rotate(time * 0.9);
  const rays = 10;
  ctx.fillStyle = 'rgba(255, 245, 160, 0.42)';
  for (let i = 0; i < rays; i++) {
    ctx.rotate((Math.PI * 2) / rays);
    ctx.beginPath();
    ctx.moveTo(r * 0.45, -r * 0.08);
    ctx.lineTo(r * 1.48 * pulse, 0);
    ctx.lineTo(r * 0.45, r * 0.08);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Golden ring shimmer
  ctx.strokeStyle = `rgba(255, 232, 92, ${0.55 + Math.sin(time * 6) * 0.25})`;
  ctx.lineWidth = Math.max(1.5, r * 0.075);
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.14 * pulse, 0, Math.PI * 2);
  ctx.stroke();
}

function drawGoldenFrontStars(
  ctx: CanvasRenderingContext2D,
  r: number,
  time: number
): void {
  const starCount = 5;
  for (let i = 0; i < starCount; i++) {
    const angle = time * 1.85 + (i * Math.PI * 2) / starCount;
    const orbit = r * (1.18 + Math.sin(time * 4 + i * 1.7) * 0.08);
    const sx = Math.cos(angle) * orbit;
    const sy = Math.sin(angle) * orbit * 0.92;
    const sSize = r * (0.19 + Math.sin(time * 6.5 + i * 2.1) * 0.06);
    const col = i % 2 === 0 ? '#FFFFFF' : '#FFE45E';
    drawMiniSparkle(ctx, sx, sy, sSize, col, 0.96, time * 2 + i);
  }
}

function drawKiraz(ctx: CanvasRenderingContext2D, r: number, happy: boolean): void {
  const sw = Math.max(1.4, r * 0.085);

  // Curved green stems meeting at top
  ctx.strokeStyle = '#1E5E20';
  ctx.lineWidth = sw * 1.75;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-r * 0.42, r * 0.05);
  ctx.quadraticCurveTo(-r * 0.34, -r * 0.62, r * 0.06, -r * 0.88);
  ctx.moveTo(r * 0.44, r * 0.14);
  ctx.quadraticCurveTo(r * 0.36, -r * 0.56, r * 0.06, -r * 0.88);
  ctx.stroke();

  ctx.strokeStyle = '#53CE3E';
  ctx.lineWidth = sw * 0.85;
  ctx.stroke();

  // Cute leaf perched near top stem
  drawCuteLeaf(ctx, r * 0.06, -r * 0.84, r * 0.58, r * 0.25, -0.32, sw * 0.85);

  // Cute little brown twig cap
  ctx.fillStyle = OUTLINE_DARK;
  ctx.beginPath();
  ctx.arc(r * 0.06, -r * 0.88, r * 0.075, 0, Math.PI * 2);
  ctx.fill();

  // Helper to paint each plump glossy cherry
  const paintBerry = (bx: number, by: number, br: number, tilt: number) => {
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(tilt);

    const grad = ctx.createRadialGradient(-br * 0.32, -br * 0.34, br * 0.12, 0, br * 0.1, br * 1.15);
    grad.addColorStop(0, '#FF7A99');
    grad.addColorStop(0.32, '#F42453');
    grad.addColorStop(0.82, '#C80E39');
    grad.addColorStop(1, '#98082B');

    ctx.fillStyle = grad;
    ctx.strokeStyle = '#5A091E';
    ctx.lineWidth = sw;
    ctx.beginPath();
    ctx.moveTo(0, -br * 0.82);
    ctx.bezierCurveTo(br * 0.72, -br * 1.05, br * 1.15, -br * 0.2, br * 0.94, br * 0.52);
    ctx.bezierCurveTo(br * 0.72, br * 1.12, -br * 0.72, br * 1.12, -br * 0.94, br * 0.52);
    ctx.bezierCurveTo(-br * 1.15, -br * 0.2, -br * 0.72, -br * 1.05, 0, -br * 0.82);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Subtle dimple
    ctx.strokeStyle = 'rgba(90, 9, 30, 0.45)';
    ctx.lineWidth = sw * 0.65;
    ctx.beginPath();
    ctx.arc(0, -br * 0.75, br * 0.22, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();

    // Bright glossy white highlight
    ctx.fillStyle = 'rgba(255, 255, 255, 0.86)';
    ctx.beginPath();
    ctx.ellipse(-br * 0.38, -br * 0.3, br * 0.22, br * 0.34, 0.48, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(-br * 0.54, br * 0.14, br * 0.08, 0, Math.PI * 2);
    ctx.fill();

    // Soft warm bounce light
    ctx.fillStyle = 'rgba(255, 190, 208, 0.35)';
    ctx.beginPath();
    ctx.ellipse(br * 0.28, br * 0.52, br * 0.32, br * 0.14, -0.3, 0, Math.PI * 2);
    ctx.fill();

    if (happy) {
      drawHappyFace(ctx, 0, br * 0.1, br * 0.68, 'rgba(255, 180, 200, 0.72)');
    }

    ctx.restore();
  };

  paintBerry(-r * 0.44, r * 0.32, r * 0.52, -0.14);
  paintBerry(r * 0.43, r * 0.42, r * 0.54, 0.12);
}

function drawCilek(ctx: CanvasRenderingContext2D, r: number, happy: boolean): void {
  const sw = Math.max(1.4, r * 0.088);

  // Cute plump heart-triangle body
  const grad = ctx.createRadialGradient(-r * 0.28, -r * 0.25, r * 0.1, 0, r * 0.12, r * 1.18);
  grad.addColorStop(0, '#FF8095');
  grad.addColorStop(0.32, '#FF3E55');
  grad.addColorStop(0.78, '#E11D38');
  grad.addColorStop(1, '#B31229');

  ctx.fillStyle = grad;
  ctx.strokeStyle = '#5F0A1B';
  ctx.lineWidth = sw;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(0, r * 0.96);
  ctx.bezierCurveTo(r * 0.62, r * 0.72, r * 0.96, -r * 0.02, r * 0.84, -r * 0.38);
  ctx.bezierCurveTo(r * 0.74, -r * 0.72, r * 0.3, -r * 0.74, 0, -r * 0.62);
  ctx.bezierCurveTo(-r * 0.3, -r * 0.74, -r * 0.74, -r * 0.72, -r * 0.84, -r * 0.38);
  ctx.bezierCurveTo(-r * 0.96, -r * 0.02, -r * 0.62, r * 0.72, 0, r * 0.96);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Golden teardrop seeds
  const seeds = happy
    ? [
        [-0.5, -0.22],
        [0.5, -0.22],
        [-0.52, 0.18],
        [0.52, 0.18],
        [-0.28, 0.56],
        [0.28, 0.56],
        [0, 0.72]
      ]
    : [
        [-0.36, -0.24],
        [0, -0.28],
        [0.36, -0.24],
        [-0.48, 0.08],
        [-0.18, 0.05],
        [0.18, 0.05],
        [0.48, 0.08],
        [-0.28, 0.42],
        [0.02, 0.38],
        [0.3, 0.42],
        [0, 0.68]
      ];
  ctx.fillStyle = '#FFE478';
  ctx.strokeStyle = 'rgba(130, 62, 10, 0.35)';
  ctx.lineWidth = Math.max(0.6, sw * 0.32);
  for (const [sx, sy] of seeds) {
    ctx.beginPath();
    ctx.ellipse(sx * r, sy * r, r * 0.06, r * 0.095, sx * 0.28, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Glossy white highlight
  ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.beginPath();
  ctx.ellipse(-r * 0.42, -r * 0.32, r * 0.16, r * 0.24, 0.45, 0, Math.PI * 2);
  ctx.fill();

  // Stem
  ctx.strokeStyle = '#1E5E20';
  ctx.lineWidth = sw * 1.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, -r * 0.68);
  ctx.quadraticCurveTo(r * 0.05, -r * 0.92, r * 0.16, -r * 1.0);
  ctx.stroke();
  ctx.strokeStyle = '#6CE046';
  ctx.lineWidth = sw * 0.68;
  ctx.stroke();

  // Lush leafy crown
  const leafGrad = ctx.createLinearGradient(0, -r * 0.85, 0, -r * 0.25);
  leafGrad.addColorStop(0, '#96F45E');
  leafGrad.addColorStop(0.55, '#47C93A');
  leafGrad.addColorStop(1, '#269128');

  ctx.fillStyle = leafGrad;
  ctx.strokeStyle = '#1E5E20';
  ctx.lineWidth = sw * 0.85;
  ctx.beginPath();
  ctx.moveTo(0, -r * 0.66);
  ctx.quadraticCurveTo(-r * 0.38, -r * 0.88, -r * 0.72, -r * 0.56);
  ctx.quadraticCurveTo(-r * 0.42, -r * 0.35, -r * 0.26, -r * 0.45);
  ctx.quadraticCurveTo(-r * 0.14, -r * 0.16, 0, -r * 0.42);
  ctx.quadraticCurveTo(r * 0.14, -r * 0.16, r * 0.26, -r * 0.45);
  ctx.quadraticCurveTo(r * 0.42, -r * 0.35, r * 0.72, -r * 0.56);
  ctx.quadraticCurveTo(r * 0.38, -r * 0.88, 0, -r * 0.66);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (happy) {
    drawHappyFace(ctx, 0, r * 0.04, r * 0.56, 'rgba(255, 196, 210, 0.75)');
  }
}

function drawElma(ctx: CanvasRenderingContext2D, r: number, happy: boolean): void {
  const sw = Math.max(1.4, r * 0.088);

  // Cozy brown stem
  ctx.strokeStyle = OUTLINE_DARK;
  ctx.lineWidth = sw * 1.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, -r * 0.64);
  ctx.quadraticCurveTo(-r * 0.04, -r * 0.96, r * 0.12, -r * 1.04);
  ctx.stroke();

  ctx.strokeStyle = '#9C5E31';
  ctx.lineWidth = sw * 0.78;
  ctx.stroke();

  // Cheerful leaf
  drawCuteLeaf(ctx, r * 0.06, -r * 0.78, r * 0.62, r * 0.27, -0.45, sw * 0.88);

  // Classic plump apple shape
  const grad = ctx.createRadialGradient(-r * 0.34, -r * 0.3, r * 0.1, 0, r * 0.12, r * 1.18);
  grad.addColorStop(0, '#FF8080');
  grad.addColorStop(0.28, '#F43636');
  grad.addColorStop(0.76, '#CE1B25');
  grad.addColorStop(1, '#9E111B');

  ctx.fillStyle = grad;
  ctx.strokeStyle = '#5B1115';
  ctx.lineWidth = sw;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(0, -r * 0.64);
  ctx.bezierCurveTo(r * 0.35, -r * 0.92, r * 0.96, -r * 0.68, r * 0.92, -r * 0.02);
  ctx.bezierCurveTo(r * 0.9, r * 0.62, r * 0.44, r * 0.98, r * 0.14, r * 0.86);
  ctx.quadraticCurveTo(0, r * 0.8, -r * 0.14, r * 0.86);
  ctx.bezierCurveTo(-r * 0.44, r * 0.98, -r * 0.9, r * 0.62, -r * 0.92, -r * 0.02);
  ctx.bezierCurveTo(-r * 0.96, -r * 0.68, -r * 0.35, -r * 0.92, 0, -r * 0.64);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Top dimple shadow
  ctx.strokeStyle = 'rgba(91, 17, 21, 0.42)';
  ctx.lineWidth = sw * 0.7;
  ctx.beginPath();
  ctx.arc(0, -r * 0.64, r * 0.25, 0.18 * Math.PI, 0.82 * Math.PI);
  ctx.stroke();

  // Glossy white highlight
  ctx.fillStyle = 'rgba(255, 255, 255, 0.84)';
  ctx.beginPath();
  ctx.ellipse(-r * 0.46, -r * 0.24, r * 0.17, r * 0.32, 0.38, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-r * 0.56, r * 0.18, r * 0.075, 0, Math.PI * 2);
  ctx.fill();

  // Warm bottom bounce light
  ctx.fillStyle = 'rgba(255, 186, 150, 0.28)';
  ctx.beginPath();
  ctx.ellipse(r * 0.25, r * 0.58, r * 0.32, r * 0.12, -0.35, 0, Math.PI * 2);
  ctx.fill();

  if (happy) {
    drawHappyFace(ctx, 0, r * 0.08, r * 0.6, 'rgba(255, 178, 194, 0.72)');
  }
}

function drawMuz(ctx: CanvasRenderingContext2D, r: number, happy: boolean): void {
  const sw = Math.max(1.4, r * 0.088);

  ctx.save();
  ctx.rotate(-0.18);

  // Joyful curved banana body
  const grad = ctx.createLinearGradient(-r * 0.65, -r * 0.65, r * 0.65, r * 0.65);
  grad.addColorStop(0, '#FFF58C');
  grad.addColorStop(0.35, '#FFE135');
  grad.addColorStop(0.75, '#FACC15');
  grad.addColorStop(1, '#E5A308');

  ctx.fillStyle = grad;
  ctx.strokeStyle = '#6B480A';
  ctx.lineWidth = sw;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  ctx.beginPath();
  ctx.moveTo(-r * 0.88, -r * 0.36);
  ctx.quadraticCurveTo(-r * 0.86, r * 0.56, -r * 0.06, r * 0.76);
  ctx.quadraticCurveTo(r * 0.78, r * 0.94, r * 0.96, r * 0.08);
  ctx.quadraticCurveTo(r * 0.98, -r * 0.12, r * 0.86, -r * 0.22);
  ctx.quadraticCurveTo(r * 0.58, r * 0.36, -r * 0.04, r * 0.24);
  ctx.quadraticCurveTo(-r * 0.54, r * 0.14, -r * 0.66, -r * 0.42);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Creamy sunny ridge highlight
  ctx.strokeStyle = 'rgba(255, 253, 214, 0.88)';
  ctx.lineWidth = Math.max(1.5, r * 0.12);
  ctx.beginPath();
  ctx.moveTo(-r * 0.58, r * 0.18);
  ctx.quadraticCurveTo(-r * 0.12, r * 0.46, r * 0.64, r * 0.24);
  ctx.stroke();

  // Soft warm bottom contour shade
  ctx.strokeStyle = 'rgba(217, 138, 0, 0.42)';
  ctx.lineWidth = Math.max(1.2, r * 0.08);
  ctx.beginPath();
  ctx.moveTo(-r * 0.62, r * 0.42);
  ctx.quadraticCurveTo(r * 0.02, r * 0.74, r * 0.72, r * 0.38);
  ctx.stroke();

  // Cute stem cap (left)
  ctx.fillStyle = '#7A4E1D';
  ctx.strokeStyle = '#4A2E1B';
  ctx.lineWidth = sw * 0.82;
  ctx.beginPath();
  ctx.moveTo(-r * 0.88, -r * 0.36);
  ctx.lineTo(-r * 0.95, -r * 0.56);
  ctx.quadraticCurveTo(-r * 0.82, -r * 0.66, -r * 0.68, -r * 0.58);
  ctx.lineTo(-r * 0.66, -r * 0.4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Cute tiny tip dot (right)
  ctx.fillStyle = '#6B480A';
  ctx.beginPath();
  ctx.arc(r * 0.9, -r * 0.19, r * 0.09, 0, Math.PI * 2);
  ctx.fill();

  if (happy) {
    drawHappyFace(ctx, r * 0.06, r * 0.48, r * 0.42, 'rgba(255, 130, 120, 0.62)');
  }

  ctx.restore();
}

function drawPortakal(ctx: CanvasRenderingContext2D, r: number, happy: boolean): void {
  const sw = Math.max(1.4, r * 0.088);

  // Leaf + tiny green collar behind top
  drawCuteLeaf(ctx, r * 0.04, -r * 0.82, r * 0.58, r * 0.25, -0.5, sw * 0.85);

  // Plump bright orange circle
  const grad = ctx.createRadialGradient(-r * 0.32, -r * 0.34, r * 0.1, 0, r * 0.1, r * 1.15);
  grad.addColorStop(0, '#FFD27A');
  grad.addColorStop(0.28, '#FFA22A');
  grad.addColorStop(0.74, '#F97316');
  grad.addColorStop(1, '#D95006');

  ctx.fillStyle = grad;
  ctx.strokeStyle = '#6E2804';
  ctx.lineWidth = sw;
  ctx.beginPath();
  ctx.ellipse(0, r * 0.04, r * 0.89, r * 0.85, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Gentle citrus texture dimples
  const dots = [
    [0.52, 0.22],
    [0.36, 0.44],
    [0.64, -0.02],
    [0.44, -0.26],
    [-0.56, 0.34],
    [-0.36, 0.52],
    [0.14, 0.58]
  ];
  ctx.fillStyle = 'rgba(184, 62, 0, 0.28)';
  for (const [dx, dy] of dots) {
    ctx.beginPath();
    ctx.arc(dx * r, dy * r, r * 0.042, 0, Math.PI * 2);
    ctx.fill();
  }

  // Glossy white highlight
  ctx.fillStyle = 'rgba(255, 255, 255, 0.82)';
  ctx.beginPath();
  ctx.ellipse(-r * 0.4, -r * 0.3, r * 0.18, r * 0.28, 0.52, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-r * 0.56, r * 0.08, r * 0.07, 0, Math.PI * 2);
  ctx.fill();

  // Tiny green star calyx button on top
  ctx.fillStyle = '#47C93A';
  ctx.strokeStyle = '#1E5E20';
  ctx.lineWidth = sw * 0.72;
  ctx.beginPath();
  ctx.arc(0, -r * 0.74, r * 0.12, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (happy) {
    drawHappyFace(ctx, 0, r * 0.08, r * 0.58, 'rgba(255, 110, 125, 0.65)');
  }
}

function drawUzum(ctx: CanvasRenderingContext2D, r: number, happy: boolean): void {
  const sw = Math.max(1.3, r * 0.082);

  // Cute curly tendril
  ctx.strokeStyle = '#2B8A2E';
  ctx.lineWidth = sw * 0.85;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(r * 0.02, -r * 0.78);
  ctx.bezierCurveTo(r * 0.44, -r * 1.12, r * 0.88, -r * 0.82, r * 0.64, -r * 0.52);
  ctx.bezierCurveTo(r * 0.5, -r * 0.36, r * 0.36, -r * 0.54, r * 0.48, -r * 0.64);
  ctx.stroke();

  // Brown woody stem
  ctx.strokeStyle = OUTLINE_DARK;
  ctx.lineWidth = sw * 1.45;
  ctx.beginPath();
  ctx.moveTo(0, -r * 0.56);
  ctx.quadraticCurveTo(-r * 0.04, -r * 0.84, r * 0.08, -r * 1.0);
  ctx.stroke();
  ctx.strokeStyle = '#9C5E31';
  ctx.lineWidth = sw * 0.7;
  ctx.stroke();

  // Cute grape leaf on top-left
  drawCuteLeaf(ctx, -r * 0.02, -r * 0.72, r * 0.62, r * 0.3, -2.55, sw * 0.82);

  // 8 plump joyful grape berries (back row first for overlapping plush look)
  const gr = r * 0.32;
  const berries: Array<[number, number]> = [
    // Back/top row (3)
    [-r * 0.46, -r * 0.28],
    [r * 0.46, -r * 0.28],
    [0, -r * 0.36],
    // Middle row (3)
    [-r * 0.36, r * 0.16],
    [r * 0.36, r * 0.16],
    [0, r * 0.12],
    // Bottom pair (2)
    [-r * 0.19, r * 0.58],
    [r * 0.19, r * 0.58]
  ];

  // Wait: draw center-most last so face sits cleanly on the cozy cluster
  const drawOrder = [0, 1, 2, 6, 7, 3, 4, 5];
  for (const idx of drawOrder) {
    const [bx, by] = berries[idx];
    const grad = ctx.createRadialGradient(bx - gr * 0.3, by - gr * 0.32, gr * 0.1, bx, by + gr * 0.1, gr * 1.15);
    grad.addColorStop(0, '#E9D5FF');
    grad.addColorStop(0.32, '#B784FF');
    grad.addColorStop(0.75, '#8B5CF6');
    grad.addColorStop(1, '#5B21B6');

    ctx.fillStyle = grad;
    ctx.strokeStyle = '#3B126E';
    ctx.lineWidth = sw * 0.92;
    ctx.beginPath();
    ctx.arc(bx, by, gr, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Crisp glossy highlight dot
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.beginPath();
    ctx.ellipse(bx - gr * 0.34, by - gr * 0.32, gr * 0.26, gr * 0.18, -0.58, 0, Math.PI * 2);
    ctx.fill();
  }

  if (happy) {
    drawHappyFace(ctx, 0, r * 0.12, r * 0.5, 'rgba(255, 160, 210, 0.78)');
  }
}

function drawSeftali(ctx: CanvasRenderingContext2D, r: number, happy: boolean): void {
  const sw = Math.max(1.4, r * 0.088);

  // Cute stem + two-tone rounded leaf
  ctx.strokeStyle = OUTLINE_DARK;
  ctx.lineWidth = sw * 1.45;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, -r * 0.64);
  ctx.quadraticCurveTo(r * 0.02, -r * 0.92, -r * 0.12, -r * 1.0);
  ctx.stroke();
  ctx.strokeStyle = '#9C5E31';
  ctx.lineWidth = sw * 0.68;
  ctx.stroke();

  drawCuteLeaf(ctx, r * 0.02, -r * 0.74, r * 0.62, r * 0.27, -0.4, sw * 0.85);

  // Soft velvet peach body with subtle heart-point bottom
  const grad = ctx.createRadialGradient(-r * 0.32, -r * 0.22, r * 0.08, r * 0.12, r * 0.18, r * 1.25);
  grad.addColorStop(0, '#FFF1A8');
  grad.addColorStop(0.28, '#FFC08A');
  grad.addColorStop(0.62, '#FF857A');
  grad.addColorStop(1, '#F2506B');

  ctx.fillStyle = grad;
  ctx.strokeStyle = '#6E251A';
  ctx.lineWidth = sw;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(0, -r * 0.66);
  ctx.bezierCurveTo(r * 0.42, -r * 0.92, r * 0.96, -r * 0.56, r * 0.9, r * 0.08);
  ctx.bezierCurveTo(r * 0.84, r * 0.64, r * 0.34, r * 0.88, 0, r * 0.94);
  ctx.bezierCurveTo(-r * 0.34, r * 0.88, -r * 0.84, r * 0.64, -r * 0.9, r * 0.08);
  ctx.bezierCurveTo(-r * 0.96, -r * 0.56, -r * 0.42, -r * 0.92, 0, -r * 0.66);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Velvety rosy cheek blush
  ctx.fillStyle = 'rgba(255, 118, 152, 0.38)';
  ctx.beginPath();
  ctx.ellipse(r * 0.34, r * 0.18, r * 0.36, r * 0.42, -0.25, 0, Math.PI * 2);
  ctx.fill();

  // Soft curved peach crease from top
  ctx.strokeStyle = 'rgba(204, 70, 58, 0.42)';
  ctx.lineWidth = sw * 0.68;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, -r * 0.65);
  ctx.quadraticCurveTo(r * 0.16, -r * 0.25, r * 0.04, r * 0.02);
  ctx.stroke();

  // Glossy soft highlight
  ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.beginPath();
  ctx.ellipse(-r * 0.42, -r * 0.26, r * 0.18, r * 0.26, 0.48, 0, Math.PI * 2);
  ctx.fill();

  if (happy) {
    drawHappyFace(ctx, 0, r * 0.12, r * 0.56, 'rgba(255, 120, 155, 0.72)');
  }
}

function drawKarpuz(ctx: CanvasRenderingContext2D, r: number, happy: boolean): void {
  const sw = Math.max(1.4, r * 0.088);

  ctx.save();
  ctx.translate(0, -r * 0.12);

  // Outer green rind
  const rindGrad = ctx.createLinearGradient(0, 0, 0, r * 1.0);
  rindGrad.addColorStop(0, '#4ADE80');
  rindGrad.addColorStop(0.55, '#22C55E');
  rindGrad.addColorStop(1, '#15803D');

  ctx.fillStyle = rindGrad;
  ctx.strokeStyle = '#14532D';
  ctx.lineWidth = sw;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.98, 0.02 * Math.PI, 0.98 * Math.PI);
  ctx.quadraticCurveTo(0, -r * 0.08, r * 0.98 * Math.cos(0.02 * Math.PI), r * 0.98 * Math.sin(0.02 * Math.PI));
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Subtle decorative dark green rind stripes
  ctx.strokeStyle = 'rgba(20, 83, 45, 0.35)';
  ctx.lineWidth = sw * 0.95;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.89, 0.12 * Math.PI, 0.88 * Math.PI);
  ctx.stroke();

  // Crisp creamy-white inner rind
  ctx.fillStyle = '#F7FEE7';
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.81, 0.02 * Math.PI, 0.98 * Math.PI);
  ctx.closePath();
  ctx.fill();

  // Juicy pink-red flesh
  const fleshGrad = ctx.createRadialGradient(0, r * 0.12, r * 0.05, 0, r * 0.25, r * 0.85);
  fleshGrad.addColorStop(0, '#FF8AA1');
  fleshGrad.addColorStop(0.45, '#FF4D6D');
  fleshGrad.addColorStop(1, '#E11D48');

  ctx.fillStyle = fleshGrad;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.72, 0.02 * Math.PI, 0.98 * Math.PI);
  ctx.closePath();
  ctx.fill();

  // Cute glossy top lip outline
  ctx.strokeStyle = '#7F122D';
  ctx.lineWidth = sw * 0.85;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-r * 0.97, r * 0.04);
  ctx.lineTo(r * 0.97, r * 0.04);
  ctx.stroke();

  // Cute teardrop seeds arranged symmetrically
  const seeds: Array<[number, number, number]> = happy
    ? [
        [-0.45, 0.26, -0.5],
        [0.45, 0.26, 0.5],
        [-0.25, 0.52, -0.25],
        [0.25, 0.52, 0.25],
        [0, 0.56, 0]
      ]
    : [
        [-0.45, 0.24, -0.45],
        [-0.16, 0.24, -0.15],
        [0.16, 0.24, 0.15],
        [0.45, 0.24, 0.45],
        [-0.28, 0.49, -0.25],
        [0, 0.53, 0],
        [0.28, 0.49, 0.25]
      ];

  ctx.fillStyle = '#3B2314';
  for (const [sx, sy, sa] of seeds) {
    ctx.save();
    ctx.translate(sx * r, sy * r);
    ctx.rotate(sa);
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.085);
    ctx.bezierCurveTo(r * 0.06, -r * 0.01, r * 0.055, r * 0.08, 0, r * 0.085);
    ctx.bezierCurveTo(-r * 0.055, r * 0.08, -r * 0.06, -r * 0.01, 0, -r * 0.085);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Glossy white highlight strip
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.68)';
  ctx.lineWidth = Math.max(1.2, r * 0.075);
  ctx.beginPath();
  ctx.moveTo(-r * 0.54, r * 0.14);
  ctx.lineTo(-r * 0.2, r * 0.14);
  ctx.stroke();

  if (happy) {
    drawHappyFace(ctx, 0, r * 0.26, r * 0.48, 'rgba(255, 198, 212, 0.78)');
  }

  ctx.restore();
}

function drawArmut(ctx: CanvasRenderingContext2D, r: number, happy: boolean): void {
  const sw = Math.max(1.4, r * 0.086);

  // Cute curved brown stem
  ctx.strokeStyle = OUTLINE_DARK;
  ctx.lineWidth = sw * 1.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, -r * 0.72);
  ctx.quadraticCurveTo(r * 0.05, -r * 0.96, r * 0.18, -r * 1.04);
  ctx.stroke();

  ctx.strokeStyle = '#9C5E31';
  ctx.lineWidth = sw * 0.72;
  ctx.stroke();

  // Sweet green leaf
  drawCuteLeaf(ctx, r * 0.05, -r * 0.82, r * 0.56, r * 0.24, -0.35, sw * 0.82);

  // Classic plump pear silhouette
  const grad = ctx.createRadialGradient(-r * 0.28, -r * 0.22, r * 0.1, 0, r * 0.26, r * 1.24);
  grad.addColorStop(0, '#F7FF9C');
  grad.addColorStop(0.32, '#C7F047');
  grad.addColorStop(0.75, '#7DD028');
  grad.addColorStop(1, '#4C9B14');

  ctx.fillStyle = grad;
  ctx.strokeStyle = '#2A590D';
  ctx.lineWidth = sw;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(0, -r * 0.76);
  ctx.bezierCurveTo(r * 0.34, -r * 0.76, r * 0.44, -r * 0.38, r * 0.46, -r * 0.14);
  ctx.bezierCurveTo(r * 0.78, r * 0.06, r * 0.92, r * 0.5, r * 0.62, r * 0.8);
  ctx.bezierCurveTo(r * 0.36, r * 1.02, -r * 0.36, r * 1.02, -r * 0.62, r * 0.8);
  ctx.bezierCurveTo(-r * 0.92, r * 0.5, -r * 0.78, r * 0.06, -r * 0.46, -r * 0.14);
  ctx.bezierCurveTo(-r * 0.44, -r * 0.38, -r * 0.34, -r * 0.76, 0, -r * 0.76);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Gentle rosy pear blush on lower belly
  ctx.fillStyle = 'rgba(255, 138, 152, 0.32)';
  ctx.beginPath();
  ctx.ellipse(r * 0.34, r * 0.4, r * 0.28, r * 0.22, -0.25, 0, Math.PI * 2);
  ctx.fill();

  // Glossy curved white highlight
  ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
  ctx.beginPath();
  ctx.ellipse(-r * 0.36, r * 0.2, r * 0.14, r * 0.28, 0.38, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-r * 0.22, -r * 0.34, r * 0.075, 0, Math.PI * 2);
  ctx.fill();

  if (happy) {
    drawHappyFace(ctx, 0, r * 0.28, r * 0.54, 'rgba(255, 132, 168, 0.66)');
  }
}

function drawAnanas(ctx: CanvasRenderingContext2D, r: number, happy: boolean): void {
  const sw = Math.max(1.3, r * 0.084);

  // Joyful spiky green leafy crown on top
  const drawCrownLeaf = (
    tx: number,
    ty: number,
    angle: number,
    len: number,
    wid: number,
    c1: string,
    c2: string
  ) => {
    ctx.save();
    ctx.translate(tx, ty);
    ctx.rotate(angle);
    const lg = ctx.createLinearGradient(0, 0, 0, -len);
    lg.addColorStop(0, c2);
    lg.addColorStop(1, c1);
    ctx.fillStyle = lg;
    ctx.strokeStyle = '#1E5E20';
    ctx.lineWidth = sw * 0.82;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-wid * 0.5, 0);
    ctx.quadraticCurveTo(-wid * 0.45, -len * 0.62, 0, -len);
    ctx.quadraticCurveTo(wid * 0.45, -len * 0.62, wid * 0.5, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  };

  // Back side leaves
  drawCrownLeaf(-r * 0.14, -r * 0.42, -0.78, r * 0.62, r * 0.28, '#5CE04A', '#248F29');
  drawCrownLeaf(r * 0.14, -r * 0.42, 0.78, r * 0.62, r * 0.28, '#5CE04A', '#248F29');
  // Mid leaves
  drawCrownLeaf(-r * 0.08, -r * 0.44, -0.36, r * 0.68, r * 0.3, '#8BF059', '#38B834');
  drawCrownLeaf(r * 0.08, -r * 0.44, 0.36, r * 0.68, r * 0.3, '#8BF059', '#38B834');
  // Center tall leaf
  drawCrownLeaf(0, -r * 0.46, 0, r * 0.74, r * 0.32, '#A8F86A', '#47C93A');

  // Plump golden-yellow pineapple body
  const grad = ctx.createRadialGradient(-r * 0.28, r * 0.02, r * 0.1, 0, r * 0.28, r * 0.96);
  grad.addColorStop(0, '#FFF28A');
  grad.addColorStop(0.35, '#FACC15');
  grad.addColorStop(0.78, '#F59E0B');
  grad.addColorStop(1, '#D97706');

  ctx.save();
  ctx.beginPath();
  ctx.ellipse(0, r * 0.24, r * 0.68, r * 0.72, 0, 0, Math.PI * 2);
  ctx.fillStyle = grad;
  ctx.fill();

  // Clip soft criss-cross diamond pattern inside body
  ctx.save();
  ctx.clip();
  ctx.strokeStyle = 'rgba(180, 83, 9, 0.34)';
  ctx.lineWidth = Math.max(1.1, sw * 0.65);
  ctx.lineCap = 'round';
  const step = r * 0.36;
  for (let i = -3; i <= 3; i++) {
    ctx.beginPath();
    ctx.moveTo(i * step - r * 0.8, -r * 0.5);
    ctx.lineTo(i * step + r * 0.8, r * 1.1);
    ctx.moveTo(i * step + r * 0.8, -r * 0.5);
    ctx.lineTo(i * step - r * 0.8, r * 1.1);
    ctx.stroke();
  }
  ctx.restore();

  // Crisp outer outline (re-declare ellipse path because ctx.restore() does not restore current path)
  ctx.beginPath();
  ctx.ellipse(0, r * 0.24, r * 0.68, r * 0.72, 0, 0, Math.PI * 2);
  ctx.strokeStyle = '#6E3806';
  ctx.lineWidth = sw;
  ctx.stroke();
  ctx.restore();

  // Glossy white highlight
  ctx.fillStyle = 'rgba(255, 255, 255, 0.68)';
  ctx.beginPath();
  ctx.ellipse(-r * 0.34, r * 0.02, r * 0.14, r * 0.26, 0.35, 0, Math.PI * 2);
  ctx.fill();

  if (happy) {
    drawHappyFace(ctx, 0, r * 0.28, r * 0.5, 'rgba(255, 118, 130, 0.68)');
  }
}

function drawKivi(ctx: CanvasRenderingContext2D, r: number, happy: boolean): void {
  const sw = Math.max(1.4, r * 0.088);

  // Soft warm-brown fuzzy outer rind
  const rindGrad = ctx.createRadialGradient(-r * 0.2, -r * 0.2, r * 0.2, 0, 0, r * 0.98);
  rindGrad.addColorStop(0, '#B58352');
  rindGrad.addColorStop(0.7, '#8C5B32');
  rindGrad.addColorStop(1, '#683E1E');

  ctx.fillStyle = rindGrad;
  ctx.strokeStyle = '#4A2E1B';
  ctx.lineWidth = sw;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.92, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Bright emerald-green juicy flesh
  const fleshGrad = ctx.createRadialGradient(0, 0, r * 0.12, 0, 0, r * 0.8);
  fleshGrad.addColorStop(0, '#D9FF85');
  fleshGrad.addColorStop(0.38, '#7BE03C');
  fleshGrad.addColorStop(0.82, '#22C55E');
  fleshGrad.addColorStop(1, '#15803D');

  ctx.fillStyle = fleshGrad;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.78, 0, Math.PI * 2);
  ctx.fill();

  // Creamy starburst core
  ctx.fillStyle = '#F7FEE7';
  ctx.beginPath();
  const rays = 10;
  for (let i = 0; i < rays * 2; i++) {
    const a = (i * Math.PI) / rays;
    const rr = i % 2 === 0 ? r * 0.36 : r * 0.24;
    const px = Math.cos(a) * rr;
    const py = Math.sin(a) * rr;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();

  // Cute ring of tiny black kiwi seeds
  const seedCount = 12;
  ctx.fillStyle = '#2B1B12';
  for (let i = 0; i < seedCount; i++) {
    const a = (i * Math.PI * 2) / seedCount;
    const sx = Math.cos(a) * r * 0.5;
    const sy = Math.sin(a) * r * 0.5;
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(a);
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.068, r * 0.038, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Glossy white curved highlight
  ctx.fillStyle = 'rgba(255, 255, 255, 0.56)';
  ctx.beginPath();
  ctx.ellipse(-r * 0.44, -r * 0.34, r * 0.14, r * 0.24, 0.65, 0, Math.PI * 2);
  ctx.fill();

  if (happy) {
    drawHappyFace(ctx, 0, r * 0.04, r * 0.48, 'rgba(255, 138, 170, 0.72)');
  }
}

function drawYabanMersini(ctx: CanvasRenderingContext2D, r: number, happy: boolean): void {
  const sw = Math.max(1.3, r * 0.082);

  // Two cute green leaves behind the blueberry trio
  drawCuteLeaf(ctx, -r * 0.08, -r * 0.42, r * 0.62, r * 0.28, -2.25, sw * 0.85);
  drawCuteLeaf(ctx, r * 0.08, -r * 0.42, r * 0.62, r * 0.28, -0.85, sw * 0.85);

  const paintBlueberry = (bx: number, by: number, br: number, crownAngle: number, showFace: boolean) => {
    ctx.save();
    ctx.translate(bx, by);

    const grad = ctx.createRadialGradient(-br * 0.3, -br * 0.32, br * 0.08, 0, br * 0.1, br * 1.15);
    grad.addColorStop(0, '#BFDBFE');
    grad.addColorStop(0.28, '#60A5FA');
    grad.addColorStop(0.68, '#2563EB');
    grad.addColorStop(1, '#1E3A8A');

    ctx.fillStyle = grad;
    ctx.strokeStyle = '#172554';
    ctx.lineWidth = sw * 0.94;
    ctx.beginPath();
    ctx.arc(0, 0, br, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cute tiny 5-point star calyx crown on top
    ctx.save();
    ctx.translate(Math.sin(crownAngle) * br * 0.18, -br * 0.74);
    ctx.rotate(crownAngle);
    ctx.fillStyle = '#1E3A8A';
    ctx.strokeStyle = '#172554';
    ctx.lineWidth = Math.max(1, sw * 0.5);
    ctx.beginPath();
    const pts = 5;
    for (let i = 0; i < pts * 2; i++) {
      const a = (i * Math.PI) / pts - Math.PI / 2;
      const cr = i % 2 === 0 ? br * 0.28 : br * 0.12;
      const px = Math.cos(a) * cr;
      const py = Math.sin(a) * cr * 0.68;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Glossy white highlight dot
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.beginPath();
    ctx.ellipse(-br * 0.36, -br * 0.28, br * 0.22, br * 0.3, 0.45, 0, Math.PI * 2);
    ctx.fill();

    if (showFace) {
      drawHappyFace(ctx, 0, br * 0.12, br * 0.62, 'rgba(255, 162, 208, 0.76)');
    }

    ctx.restore();
  };

  // Back two berries
  paintBlueberry(-r * 0.42, r * 0.04, r * 0.46, -0.22, false);
  paintBlueberry(r * 0.42, r * 0.04, r * 0.46, 0.22, false);
  // Front plump berry in center
  paintBlueberry(0, r * 0.3, r * 0.52, 0.04, happy);
}

export function drawFruit(
  ctx: CanvasRenderingContext2D,
  fruitId: FruitId,
  x: number,
  y: number,
  radius: number,
  rotation = 0,
  opts?: DrawFruitOptions
): void {
  if (radius <= 0.5) return;

  const golden = Boolean(opts?.golden);
  const scaleX = opts?.scaleX ?? 1;
  const scaleY = opts?.scaleY ?? 1;
  const time = opts?.time ?? 0;
  const happy = Boolean(opts?.happy);

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.scale(scaleX, scaleY);

  if (golden) {
    drawGoldenBackAura(ctx, radius, time);
  }

  switch (fruitId) {
    case 'kiraz':
      drawKiraz(ctx, radius, happy);
      break;
    case 'cilek':
      drawCilek(ctx, radius, happy);
      break;
    case 'elma':
      drawElma(ctx, radius, happy);
      break;
    case 'muz':
      drawMuz(ctx, radius, happy);
      break;
    case 'portakal':
      drawPortakal(ctx, radius, happy);
      break;
    case 'uzum':
      drawUzum(ctx, radius, happy);
      break;
    case 'seftali':
      drawSeftali(ctx, radius, happy);
      break;
    case 'karpuz':
      drawKarpuz(ctx, radius, happy);
      break;
    case 'armut':
      drawArmut(ctx, radius, happy);
      break;
    case 'ananas':
      drawAnanas(ctx, radius, happy);
      break;
    case 'kivi':
      drawKivi(ctx, radius, happy);
      break;
    case 'yabanmersini':
      drawYabanMersini(ctx, radius, happy);
      break;
  }

  if (golden) {
    // Subtle shimmering golden sheen across the fruit
    const sheen = ctx.createRadialGradient(
      -radius * 0.2,
      -radius * 0.2,
      radius * 0.05,
      0,
      0,
      radius * 1.0
    );
    sheen.addColorStop(0, `rgba(255, 250, 190, ${0.32 + Math.sin(time * 7) * 0.1})`);
    sheen.addColorStop(0.6, 'rgba(255, 215, 65, 0.14)');
    sheen.addColorStop(1, 'rgba(255, 215, 65, 0)');
    ctx.fillStyle = sheen;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 1.02, 0, Math.PI * 2);
    ctx.fill();

    drawGoldenFrontStars(ctx, radius, time);
  }

  ctx.restore();
}
