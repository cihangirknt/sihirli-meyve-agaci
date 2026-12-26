function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const rad = Math.max(0, Math.min(r, w * 0.5, h * 0.5));
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

export function drawTapGuide(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  time: number
): void {
  ctx.save();
  ctx.translate(x, y);

  // Two nested pulsing golden/white target rings
  for (let i = 0; i < 2; i++) {
    const phase = (time * 1.15 + i * 0.5) % 1;
    const r = 14 + phase * 42;
    const alpha = (1 - phase) * 0.85;
    ctx.strokeStyle = i === 0 ? `rgba(255, 255, 255, ${alpha})` : `rgba(255, 224, 92, ${alpha})`;
    ctx.lineWidth = 4 - phase * 2;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Cute glowing dot at exact tap center
  const dotPulse = 1 + Math.sin(time * 6) * 0.15;
  ctx.fillStyle = 'rgba(255, 232, 102, 0.75)';
  ctx.beginPath();
  ctx.arc(0, 0, 11 * dotPulse, 0, Math.PI * 2);
  ctx.fill();

  // Bouncing adorable cartoon pointing hand
  const bounce = Math.abs(Math.sin(time * 4.2)) * 14;
  ctx.translate(8, 12 + bounce);
  ctx.rotate(-0.22);

  // Soft shadow behind hand
  ctx.fillStyle = 'rgba(74, 46, 27, 0.18)';
  ctx.beginPath();
  ctx.ellipse(4, 24, 18, 22, 0, 0, Math.PI * 2);
  ctx.fill();

  const skinGrad = ctx.createLinearGradient(-16, -10, 22, 34);
  skinGrad.addColorStop(0, '#FFF5EC');
  skinGrad.addColorStop(0.55, '#FFE0C7');
  skinGrad.addColorStop(1, '#F7BE99');

  ctx.fillStyle = skinGrad;
  ctx.strokeStyle = '#4A2E1B';
  ctx.lineWidth = 3.2;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Cute chunky cartoon hand silhouette with index finger pointing up-left
  ctx.beginPath();
  ctx.moveTo(-6, 12);
  ctx.lineTo(-6, -14);
  ctx.arc(0, -14, 6, Math.PI, 0, false); // Index fingertip
  ctx.lineTo(6, 4);
  // Curled fingers
  ctx.arc(10.5, 5, 4.8, Math.PI, 0, false);
  ctx.lineTo(15.3, 9);
  ctx.arc(18.5, 10, 4.2, Math.PI, 0, false);
  ctx.lineTo(22.7, 17);
  // Rounded palm base
  ctx.bezierCurveTo(22.7, 32, 11, 36, 1, 36);
  ctx.bezierCurveTo(-12, 36, -18, 24, -14, 15);
  ctx.quadraticCurveTo(-10, 8, -6, 12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Soft rosy fingernail dot
  ctx.fillStyle = 'rgba(255, 190, 205, 0.85)';
  ctx.beginPath();
  ctx.ellipse(0, -14.5, 3.2, 2.6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Cute pastel cuff wristband
  ctx.fillStyle = '#FF7EB6';
  roundRectPath(ctx, -10, 31, 24, 10, 5);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

export function drawMusicNote(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: string,
  alpha: number,
  variant: 0 | 1 = 0
): void {
  if (alpha <= 0.01 || size <= 1) return;

  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const outline = 'rgba(74, 46, 27, 0.45)';
  const outlineW = Math.max(1.2, size * 0.14);

  if (variant === 0) {
    // Single cute ♪ note
    const headR = size * 0.28;
    const stemX = headR * 0.72;

    // White/dark subtle outline pass
    ctx.strokeStyle = outline;
    ctx.lineWidth = Math.max(1.5, size * 0.22) + outlineW;
    ctx.beginPath();
    ctx.moveTo(stemX, 0);
    ctx.lineTo(stemX, -size * 0.92);
    ctx.quadraticCurveTo(stemX + size * 0.48, -size * 0.78, stemX + size * 0.36, -size * 0.36);
    ctx.stroke();

    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(1.5, size * 0.18);
    ctx.beginPath();
    ctx.moveTo(stemX, 0);
    ctx.lineTo(stemX, -size * 0.92);
    ctx.quadraticCurveTo(stemX + size * 0.48, -size * 0.78, stemX + size * 0.36, -size * 0.36);
    ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(-size * 0.08, 0, headR * 1.15, headR * 0.85, -0.35, 0, Math.PI * 2);
    ctx.strokeStyle = outline;
    ctx.lineWidth = outlineW * 1.8;
    ctx.stroke();
    ctx.fill();
  } else {
    // Beamed pair ♫ note
    const headR = size * 0.24;
    const x1 = -size * 0.34;
    const x2 = size * 0.34;
    const y1 = size * 0.08;
    const y2 = -size * 0.04;
    const top1 = -size * 0.82;
    const top2 = -size * 0.96;

    // Stems & beam outline
    ctx.strokeStyle = outline;
    ctx.lineWidth = Math.max(1.5, size * 0.18) + outlineW;
    ctx.beginPath();
    ctx.moveTo(x1 + headR * 0.75, y1);
    ctx.lineTo(x1 + headR * 0.75, top1);
    ctx.lineTo(x2 + headR * 0.75, top2);
    ctx.lineTo(x2 + headR * 0.75, y2);
    ctx.stroke();

    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(1.5, size * 0.15);
    ctx.beginPath();
    ctx.moveTo(x1 + headR * 0.75, y1);
    ctx.lineTo(x1 + headR * 0.75, top1);
    ctx.lineTo(x2 + headR * 0.75, top2);
    ctx.lineTo(x2 + headR * 0.75, y2);
    ctx.stroke();

    // Thick top beam bar
    ctx.lineWidth = Math.max(2.2, size * 0.22);
    ctx.beginPath();
    ctx.moveTo(x1 + headR * 0.75, top1);
    ctx.lineTo(x2 + headR * 0.75, top2);
    ctx.stroke();

    for (const [hx, hy] of [
      [x1, y1],
      [x2, y2]
    ]) {
      ctx.beginPath();
      ctx.ellipse(hx, hy, headR * 1.15, headR * 0.86, -0.35, 0, Math.PI * 2);
      ctx.strokeStyle = outline;
      ctx.lineWidth = outlineW * 1.8;
      ctx.stroke();
      ctx.fill();
    }
  }

  ctx.restore();
}

export function drawSparkle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: string,
  alpha: number,
  rotation = 0
): void {
  if (alpha <= 0.01 || size <= 0.4) return;

  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(x, y);
  ctx.rotate(rotation);

  // Soft 4-point fairy sparkle star
  const inner = size * 0.24;
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const r = i % 2 === 0 ? size : inner;
    const px = Math.cos(a) * r;
    const py = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();

  // Bright center pinpoint
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(0, 0, size * 0.16, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

export function drawHeart(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: string,
  alpha: number
): void {
  if (alpha <= 0.01 || size <= 0.5) return;

  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(x, y);

  ctx.fillStyle = color;
  ctx.strokeStyle = 'rgba(110, 32, 54, 0.42)';
  ctx.lineWidth = Math.max(1.1, size * 0.1);
  ctx.lineJoin = 'round';

  ctx.beginPath();
  ctx.moveTo(0, size * 0.72);
  ctx.bezierCurveTo(-size * 0.95, size * 0.2, -size * 0.98, -size * 0.62, -size * 0.42, -size * 0.68);
  ctx.bezierCurveTo(-size * 0.14, -size * 0.72, 0, -size * 0.42, 0, -size * 0.34);
  ctx.bezierCurveTo(0, -size * 0.42, size * 0.14, -size * 0.72, size * 0.42, -size * 0.68);
  ctx.bezierCurveTo(size * 0.98, -size * 0.62, size * 0.95, size * 0.2, 0, size * 0.72);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Tiny glossy highlight
  ctx.fillStyle = 'rgba(255, 255, 255, 0.62)';
  ctx.beginPath();
  ctx.ellipse(-size * 0.36, -size * 0.28, size * 0.16, size * 0.22, 0.52, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

export function drawBalloon(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  color: string,
  time: number,
  phase: number
): void {
  if (radius <= 1) return;

  const sway = Math.sin(time * 2.1 + phase) * 0.1;

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(sway);

  // Cute wavy string dangling down
  const strLen = radius * 2.25;
  ctx.strokeStyle = 'rgba(92, 62, 42, 0.55)';
  ctx.lineWidth = Math.max(1.4, radius * 0.08);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, radius * 1.18);
  ctx.bezierCurveTo(
    Math.sin(time * 3 + phase) * radius * 0.38,
    radius * 1.7,
    -Math.sin(time * 3 + phase) * radius * 0.38,
    radius * 2.5,
    Math.sin(time * 2 + phase) * radius * 0.28,
    strLen + radius * 0.9
  );
  ctx.stroke();

  // Little tied knot at balloon base
  ctx.fillStyle = color;
  ctx.strokeStyle = 'rgba(74, 46, 27, 0.55)';
  ctx.lineWidth = Math.max(1.4, radius * 0.09);
  ctx.beginPath();
  ctx.moveTo(-radius * 0.15, radius * 1.06);
  ctx.lineTo(radius * 0.15, radius * 1.06);
  ctx.lineTo(radius * 0.22, radius * 1.24);
  ctx.lineTo(-radius * 0.22, radius * 1.24);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Plump oval balloon body
  ctx.beginPath();
  ctx.moveTo(0, radius * 1.08);
  ctx.bezierCurveTo(radius * 0.88, radius * 0.92, radius * 1.04, -radius * 0.24, radius * 0.86, -radius * 0.68);
  ctx.bezierCurveTo(radius * 0.64, -radius * 1.2, -radius * 0.64, -radius * 1.2, -radius * 0.86, -radius * 0.68);
  ctx.bezierCurveTo(-radius * 1.04, -radius * 0.24, -radius * 0.88, radius * 0.92, 0, radius * 1.08);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();

  // Soft shading gradient overlay for glossy 3D toy look
  const sheen = ctx.createRadialGradient(
    -radius * 0.32,
    -radius * 0.42,
    radius * 0.08,
    0,
    radius * 0.1,
    radius * 1.35
  );
  sheen.addColorStop(0, 'rgba(255, 255, 255, 0.5)');
  sheen.addColorStop(0.35, 'rgba(255, 255, 255, 0.08)');
  sheen.addColorStop(0.75, 'rgba(0, 0, 0, 0)');
  sheen.addColorStop(1, 'rgba(55, 25, 45, 0.22)');
  ctx.fillStyle = sheen;
  ctx.fill();

  ctx.strokeStyle = 'rgba(74, 46, 27, 0.52)';
  ctx.lineWidth = Math.max(1.8, radius * 0.09);
  ctx.stroke();

  // Bright curved white specular shine
  ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
  ctx.beginPath();
  ctx.ellipse(-radius * 0.4, -radius * 0.42, radius * 0.18, radius * 0.32, 0.45, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-radius * 0.52, radius * 0.02, radius * 0.075, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

export interface ButtonStyleOptions {
  bgTop: string;
  bgBottom: string;
  lipColor: string;
  textColor?: string;
  borderColor?: string;
  pulse?: number;
  fontSize?: number;
  icon?: 'play' | 'back' | 'sound-on' | 'sound-off' | 'pause' | 'home' | 'fruits' | 'none';
}

function drawButtonIcon(
  ctx: CanvasRenderingContext2D,
  icon: NonNullable<ButtonStyleOptions['icon']>,
  cx: number,
  cy: number,
  size: number,
  color: string,
  outlineColor: string
): void {
  if (icon === 'none') return;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const drawStrokeAndFill = (pathFn: () => void, strokeOnly = false) => {
    ctx.beginPath();
    pathFn();
    ctx.strokeStyle = outlineColor;
    ctx.lineWidth = strokeOnly ? Math.max(4, size * 0.36) : Math.max(2.5, size * 0.24);
    ctx.stroke();

    if (strokeOnly) {
      ctx.beginPath();
      pathFn();
      ctx.strokeStyle = color;
      ctx.lineWidth = Math.max(2.5, size * 0.2);
      ctx.stroke();
    } else {
      ctx.fillStyle = color;
      ctx.fill();
    }
  };

  if (icon === 'play') {
    const s = size * 0.56;
    drawStrokeAndFill(() => {
      ctx.moveTo(-s * 0.65, -s * 0.92);
      ctx.lineTo(s * 0.98, 0);
      ctx.lineTo(-s * 0.65, s * 0.92);
      ctx.closePath();
    });
  } else if (icon === 'back') {
    const s = size * 0.48;
    drawStrokeAndFill(() => {
      ctx.moveTo(s * 0.35, -s * 0.78);
      ctx.lineTo(-s * 0.48, 0);
      ctx.lineTo(s * 0.35, s * 0.78);
    }, true);
  } else if (icon === 'sound-on' || icon === 'sound-off') {
    const s = size * 0.46;
    // Cute speaker cone
    drawStrokeAndFill(() => {
      ctx.moveTo(-s * 0.85, -s * 0.34);
      ctx.lineTo(-s * 0.34, -s * 0.34);
      ctx.lineTo(s * 0.22, -s * 0.82);
      ctx.lineTo(s * 0.22, s * 0.82);
      ctx.lineTo(-s * 0.34, s * 0.34);
      ctx.lineTo(-s * 0.85, s * 0.34);
      ctx.closePath();
    });

    if (icon === 'sound-on') {
      // Friendly sound waves
      drawStrokeAndFill(() => {
        ctx.arc(s * 0.26, 0, s * 0.48, -Math.PI * 0.34, Math.PI * 0.34);
      }, true);
      drawStrokeAndFill(() => {
        ctx.arc(s * 0.26, 0, s * 0.84, -Math.PI * 0.32, Math.PI * 0.32);
      }, true);
    } else {
      // Gentle muted X mark
      drawStrokeAndFill(() => {
        ctx.moveTo(s * 0.48, -s * 0.34);
        ctx.lineTo(s * 1.0, s * 0.34);
        ctx.moveTo(s * 1.0, -s * 0.34);
        ctx.lineTo(s * 0.48, s * 0.34);
      }, true);
    }
  } else if (icon === 'pause') {
    const s = size * 0.56;
    const barW = s * 0.52;
    const barH = s * 1.65;
    const gap = s * 0.32;
    for (const side of [-1, 1]) {
      const bx = side * (gap * 0.5 + barW * 0.5) - barW * 0.5;
      const by = -barH * 0.5;
      roundRectPath(ctx, bx, by, barW, barH, barW * 0.45);
      ctx.strokeStyle = outlineColor;
      ctx.lineWidth = Math.max(2.5, size * 0.22);
      ctx.stroke();
      ctx.fillStyle = color;
      ctx.fill();
    }
  } else if (icon === 'home') {
    const s = size * 0.54;
    // Cozy square house body
    drawStrokeAndFill(() => {
      ctx.moveTo(-s * 0.72, -s * 0.02);
      ctx.lineTo(s * 0.72, -s * 0.02);
      ctx.lineTo(s * 0.72, s * 0.86);
      ctx.lineTo(-s * 0.72, s * 0.86);
      ctx.closePath();
    });
    // Cute triangular pitched roof
    drawStrokeAndFill(() => {
      ctx.moveTo(-s * 1.0, s * 0.04);
      ctx.lineTo(0, -s * 0.9);
      ctx.lineTo(s * 1.0, s * 0.04);
      ctx.closePath();
    });
    // Little arched cozy door cutout
    ctx.fillStyle = outlineColor;
    ctx.beginPath();
    ctx.arc(0, s * 0.52, s * 0.22, Math.PI, 0);
    ctx.lineTo(s * 0.22, s * 0.88);
    ctx.lineTo(-s * 0.22, s * 0.88);
    ctx.closePath();
    ctx.fill();
  } else if (icon === 'fruits') {
    // 2x2 grid of 4 colorful plump fruit dots (red, yellow, orange, purple)
    const offset = size * 0.28;
    const dotR = size * 0.24;
    const dots: Array<[number, number, string]> = [
      [-offset, -offset, '#FF4D6D'],
      [offset, -offset, '#FFE047'],
      [-offset, offset, '#FB923C'],
      [offset, offset, '#A78BFA']
    ];
    for (const [dx, dy, col] of dots) {
      ctx.beginPath();
      ctx.arc(dx, dy, dotR, 0, Math.PI * 2);
      ctx.strokeStyle = outlineColor;
      ctx.lineWidth = Math.max(2, size * 0.16);
      ctx.stroke();
      ctx.fillStyle = col;
      ctx.fill();
      // Tiny glossy catchlight
      ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
      ctx.beginPath();
      ctx.arc(dx - dotR * 0.3, dy - dotR * 0.3, dotR * 0.28, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();
}

export function drawRoundedButton(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  label: string,
  opts: ButtonStyleOptions
): void {
  const pulse = opts.pulse ?? 1;
  const textColor = opts.textColor ?? '#FFFFFF';
  const borderColor = opts.borderColor ?? '#4A2E1B';
  const icon = opts.icon ?? 'none';

  const cx = x + w * 0.5;
  const cy = y + h * 0.5;
  const r = Math.min(h * 0.48, w * 0.48);
  const lipH = Math.max(5, h * 0.14);
  const faceH = h - lipH;
  const strokeW = Math.max(2.5, Math.min(4.2, h * 0.065));

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(pulse, pulse);
  ctx.translate(-cx, -cy);

  // Soft drop shadow underneath
  ctx.fillStyle = 'rgba(42, 68, 28, 0.22)';
  roundRectPath(ctx, x + 1, y + lipH + 4, w, faceH, r);
  ctx.fill();

  // Thick bottom 3D toy lip
  ctx.fillStyle = opts.lipColor;
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = strokeW;
  roundRectPath(ctx, x, y + lipH, w, faceH, r);
  ctx.fill();
  ctx.stroke();

  // Main glossy pill face
  const grad = ctx.createLinearGradient(0, y, 0, y + faceH);
  grad.addColorStop(0, opts.bgTop);
  grad.addColorStop(1, opts.bgBottom);
  ctx.fillStyle = grad;
  roundRectPath(ctx, x, y, w, faceH, r);
  ctx.fill();
  ctx.stroke();

  // Subtle top glossy specular rim above the label so white text stays razor-sharp
  ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
  const glossPadX = Math.max(r * 0.5, w * 0.13);
  const glossH = Math.max(4, faceH * 0.16);
  roundRectPath(ctx, x + glossPadX, y + faceH * 0.06, Math.max(8, w - glossPadX * 2), glossH, glossH * 0.5);
  ctx.fill();

  // Center label and/or vector icon
  const hasLabel = label.trim().length > 0;
  const hasIcon = icon !== 'none';
  const faceCy = y + faceH * 0.52;

  if (hasIcon && !hasLabel) {
    drawButtonIcon(ctx, icon, cx, faceCy, Math.min(w, faceH) * 0.56, textColor, borderColor);
  } else if (hasLabel) {
    const fontSize = opts.fontSize ?? Math.max(16, faceH * 0.44);
    ctx.font = `900 ${fontSize}px "Nunito", "Comic Sans MS", "Trebuchet MS", system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    const iconSize = fontSize * 0.96;
    const gap = hasIcon ? fontSize * 0.45 : 0;
    const textMetrics = ctx.measureText(label);
    const totalW = (hasIcon ? iconSize + gap : 0) + textMetrics.width;

    let textX = cx;
    if (hasIcon) {
      const iconX = cx - totalW * 0.5 + iconSize * 0.42;
      drawButtonIcon(ctx, icon, iconX, faceCy, iconSize * 0.88, textColor, borderColor);
      textX = cx - totalW * 0.5 + iconSize + gap + textMetrics.width * 0.5;
    }

    ctx.strokeStyle = borderColor;
    ctx.lineWidth = Math.max(3, fontSize * 0.2);
    ctx.strokeText(label, textX, faceCy + 1);

    ctx.fillStyle = textColor;
    ctx.fillText(label, textX, faceCy + 1);
  }

  ctx.restore();
}

export function drawStarBadge(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  time: number
): void {
  if (radius <= 1) return;

  const pulse = 1 + Math.sin(time * 4.2) * 0.06;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(pulse, pulse);

  // Soft golden aura
  const aura = ctx.createRadialGradient(0, 0, radius * 0.4, 0, 0, radius * 1.45);
  aura.addColorStop(0, 'rgba(255, 232, 92, 0.72)');
  aura.addColorStop(1, 'rgba(255, 232, 92, 0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 1.45, 0, Math.PI * 2);
  ctx.fill();

  // Crisp white circular badge backing
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#C98A10';
  ctx.lineWidth = Math.max(2, radius * 0.14);
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Plump rounded golden 5-point star
  const outer = radius * 0.78;
  const inner = radius * 0.4;
  const starGrad = ctx.createLinearGradient(0, -outer, 0, outer);
  starGrad.addColorStop(0, '#FFF58C');
  starGrad.addColorStop(0.45, '#FFD433');
  starGrad.addColorStop(1, '#F59E0B');

  ctx.fillStyle = starGrad;
  ctx.strokeStyle = '#9A5B06';
  ctx.lineWidth = Math.max(1.5, radius * 0.1);
  ctx.lineJoin = 'round';
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    const r = i % 2 === 0 ? outer : inner;
    const px = Math.cos(a) * r;
    const py = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Tiny twinkling white sparkle on top-right edge
  const spAlpha = 0.55 + Math.sin(time * 6.5) * 0.4;
  drawSparkle(ctx, radius * 0.58, -radius * 0.56, radius * 0.34, '#FFFFFF', spAlpha, time * 1.6);

  ctx.restore();
}

export function drawSoapBubble(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  time: number
): void {
  if (radius <= 1) return;

  const wobX = 1 + Math.sin(time * 4.2 + x * 0.03) * 0.045;
  const wobY = 1 - Math.sin(time * 4.2 + x * 0.03) * 0.045;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(wobX, wobY);

  // Translucent iridescent bubble interior
  const bodyGrad = ctx.createRadialGradient(-radius * 0.28, -radius * 0.3, radius * 0.08, 0, 0, radius);
  bodyGrad.addColorStop(0, 'rgba(255, 255, 255, 0.38)');
  bodyGrad.addColorStop(0.55, 'rgba(186, 240, 255, 0.16)');
  bodyGrad.addColorStop(0.82, 'rgba(255, 198, 240, 0.28)');
  bodyGrad.addColorStop(1, 'rgba(130, 218, 255, 0.48)');

  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fill();

  // Rainbow shimmering rim arcs
  const rimGrad = ctx.createLinearGradient(-radius, -radius, radius, radius);
  rimGrad.addColorStop(0, 'rgba(255, 165, 222, 0.85)');
  rimGrad.addColorStop(0.35, 'rgba(128, 232, 255, 0.85)');
  rimGrad.addColorStop(0.68, 'rgba(255, 244, 152, 0.82)');
  rimGrad.addColorStop(1, 'rgba(196, 162, 255, 0.88)');

  ctx.strokeStyle = rimGrad;
  ctx.lineWidth = Math.max(1.8, radius * 0.075);
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.96, 0, Math.PI * 2);
  ctx.stroke();

  // Subtle pastel bottom bounce arc
  ctx.strokeStyle = 'rgba(255, 228, 175, 0.65)';
  ctx.lineWidth = Math.max(1.4, radius * 0.06);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.78, Math.PI * 0.18, Math.PI * 0.48);
  ctx.stroke();

  // Bright glossy curved window highlight
  ctx.fillStyle = 'rgba(255, 255, 255, 0.84)';
  ctx.beginPath();
  ctx.ellipse(-radius * 0.38, -radius * 0.36, radius * 0.22, radius * 0.34, 0.56, 0, Math.PI * 2);
  ctx.fill();

  // Secondary tiny crisp sparkle dot
  ctx.beginPath();
  ctx.arc(-radius * 0.56, radius * 0.06, radius * 0.085, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

export function drawRainbowStar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  time: number
): void {
  if (radius <= 1) return;

  const pulse = 1 + Math.sin(time * 6.4) * 0.09;

  ctx.save();
  ctx.translate(x, y);

  // Soft golden-rainbow glowing halo behind star
  const halo = ctx.createRadialGradient(0, 0, radius * 0.2, 0, 0, radius * 1.9 * pulse);
  halo.addColorStop(0, 'rgba(255, 252, 185, 0.95)');
  halo.addColorStop(0.38, 'rgba(255, 198, 232, 0.52)');
  halo.addColorStop(0.7, 'rgba(130, 225, 255, 0.28)');
  halo.addColorStop(1, 'rgba(130, 225, 255, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 1.9 * pulse, 0, Math.PI * 2);
  ctx.fill();

  // Gently spinning 5-point plump rainbow star
  ctx.save();
  ctx.rotate(time * 1.55);
  ctx.scale(pulse, pulse);

  const outer = radius * 1.02;
  const inner = radius * 0.52;
  const starGrad = ctx.createLinearGradient(-outer, -outer, outer, outer);
  starGrad.addColorStop(0, '#FF75A8');
  starGrad.addColorStop(0.26, '#FFE14D');
  starGrad.addColorStop(0.54, '#7EF068');
  starGrad.addColorStop(0.78, '#66D0FF');
  starGrad.addColorStop(1, '#C490FF');

  ctx.fillStyle = starGrad;
  ctx.strokeStyle = '#7A460A';
  ctx.lineWidth = Math.max(2, radius * 0.11);
  ctx.lineJoin = 'round';

  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    const rr = i % 2 === 0 ? outer : inner;
    const px = Math.cos(a) * rr;
    const py = Math.sin(a) * rr;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Bright warm golden inner shine core
  ctx.fillStyle = 'rgba(255, 255, 240, 0.72)';
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Cute tiny orbiting fairy sparkles
  const sparkCols = ['#FFFFFF', '#FFE45E', '#FFB3E6', '#A0F0FF'];
  for (let i = 0; i < 4; i++) {
    const a = time * 2.8 + (i * Math.PI) / 2;
    const orbit = radius * (1.26 + Math.sin(time * 5 + i) * 0.1);
    const sx = Math.cos(a) * orbit;
    const sy = Math.sin(a) * orbit;
    const sSize = radius * (0.22 + Math.sin(time * 7 + i * 1.4) * 0.06);
    drawSparkle(ctx, sx, sy, sSize, sparkCols[i], 0.94, time * 2.2 + i);
  }

  ctx.restore();
}
