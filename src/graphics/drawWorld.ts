import { FRUIT_MAP, FRUITS } from '../data/fruits';
import type { FruitDef, FruitId } from '../types';
import { drawFruit } from './drawFruits';

function drawSkyAndHillsPalette(
  fruitId: FruitId | undefined,
  defaultTop: string,
  defaultBottom: string
): {
  skyTop: string;
  skyMid: string;
  skyBottom: string;
  farHillTop: string;
  farHillBot: string;
  midHillTop: string;
  midHillBot: string;
  frontHillTop: string;
  frontHillBot: string;
  hillStroke: string;
  cloudTint: string;
  cloudShade: string;
  doubleRainbow: boolean;
} {
  switch (fruitId) {
    case 'kiraz':
      return {
        skyTop: '#78CEFA',
        skyMid: '#FFDDE9',
        skyBottom: '#FFF5F8',
        farHillTop: '#B9EFA0',
        farHillBot: '#82D96A',
        midHillTop: '#95E86A',
        midHillBot: '#5DC740',
        frontHillTop: '#7BE057',
        frontHillBot: '#46B830',
        hillStroke: '#2D8223',
        cloudTint: '#FFF7FA',
        cloudShade: '#F8D4E2',
        doubleRainbow: false
      };
    case 'cilek':
      return {
        skyTop: '#56CFFA',
        skyMid: '#DCFBEF',
        skyBottom: '#FFFDF0',
        farHillTop: '#B8F088',
        farHillBot: '#7CD85E',
        midHillTop: '#8BE75C',
        midHillBot: '#53C437',
        frontHillTop: '#72DF4A',
        frontHillBot: '#40B42C',
        hillStroke: '#287A1E',
        cloudTint: '#FFFFFF',
        cloudShade: '#D9F1FF',
        doubleRainbow: false
      };
    case 'elma':
      return {
        skyTop: '#55C5F5',
        skyMid: '#DCF6EE',
        skyBottom: '#FFFDF2',
        farHillTop: '#B4EA82',
        farHillBot: '#7AD054',
        midHillTop: '#8EE055',
        midHillBot: '#55BA32',
        frontHillTop: '#73D544',
        frontHillBot: '#41A828',
        hillStroke: '#2B781E',
        cloudTint: '#FFFFFF',
        cloudShade: '#D8F0FA',
        doubleRainbow: false
      };
    case 'muz':
      return {
        skyTop: '#3BC8FA',
        skyMid: '#C8F5FF',
        skyBottom: '#FFF8D6',
        farHillTop: '#FFE799',
        farHillBot: '#F7CC5E',
        midHillTop: '#FFEA9E',
        midHillBot: '#F5C44E',
        frontHillTop: '#FFE38A',
        frontHillBot: '#E8B242',
        hillStroke: '#C28A26',
        cloudTint: '#FFFFFF',
        cloudShade: '#D0F1FF',
        doubleRainbow: false
      };
    case 'portakal':
      return {
        skyTop: '#4CBFF7',
        skyMid: '#FFE8CB',
        skyBottom: '#FFFBF0',
        farHillTop: '#C2EA88',
        farHillBot: '#8BD158',
        midHillTop: '#9ADE5C',
        midHillBot: '#65BD36',
        frontHillTop: '#82D146',
        frontHillBot: '#4CA728',
        hillStroke: '#357E1E',
        cloudTint: '#FFFBF5',
        cloudShade: '#FDE4C8',
        doubleRainbow: false
      };
    case 'uzum':
      return {
        skyTop: '#6DBCF9',
        skyMid: '#EEE2FF',
        skyBottom: '#FFF7FF',
        farHillTop: '#C7B8F5',
        farHillBot: '#9B82E0',
        midHillTop: '#9ADFA0',
        midHillBot: '#62BA68',
        frontHillTop: '#74D268',
        frontHillBot: '#44A646',
        hillStroke: '#357B3A',
        cloudTint: '#FCF9FF',
        cloudShade: '#E4D8FF',
        doubleRainbow: false
      };
    case 'seftali':
      return {
        skyTop: '#79C9FA',
        skyMid: '#FFD6E5',
        skyBottom: '#FFF0E4',
        farHillTop: '#C4F0B4',
        farHillBot: '#88DA82',
        midHillTop: '#9CE988',
        midHillBot: '#64C85E',
        frontHillTop: '#7EE068',
        frontHillBot: '#4EB646',
        hillStroke: '#358432',
        cloudTint: '#FFF0F5',
        cloudShade: '#FBD2E1',
        doubleRainbow: true
      };
    case 'karpuz':
      return {
        skyTop: '#3AC8F8',
        skyMid: '#D8FAFF',
        skyBottom: '#FFFBE6',
        farHillTop: '#A4EEB0',
        farHillBot: '#64D484',
        midHillTop: '#FFE9A8',
        midHillBot: '#F7CE72',
        frontHillTop: '#7BE362',
        frontHillBot: '#44BC42',
        hillStroke: '#288232',
        cloudTint: '#FFFFFF',
        cloudShade: '#D2F2FF',
        doubleRainbow: false
      };
    case 'armut':
      return {
        skyTop: '#56CAF8',
        skyMid: '#E3FBD0',
        skyBottom: '#FFFFF0',
        farHillTop: '#A9EE84',
        farHillBot: '#68D056',
        midHillTop: '#7FE358',
        midHillBot: '#44BC38',
        frontHillTop: '#64D848',
        frontHillBot: '#349E2C',
        hillStroke: '#22751E',
        cloudTint: '#FFFFFF',
        cloudShade: '#D9F4EE',
        doubleRainbow: false
      };
    case 'ananas':
      return {
        skyTop: '#26C2F5',
        skyMid: '#C0F8FF',
        skyBottom: '#FFFBE0',
        farHillTop: '#FFE89B',
        farHillBot: '#F5CB62',
        midHillTop: '#FFF0B0',
        midHillBot: '#F2C65A',
        frontHillTop: '#FFE285',
        frontHillBot: '#E6AF3E',
        hillStroke: '#BF8824',
        cloudTint: '#FFFFFF',
        cloudShade: '#CCF3FF',
        doubleRainbow: false
      };
    case 'kivi':
      return {
        skyTop: '#4ECBF2',
        skyMid: '#D8FCEA',
        skyBottom: '#FFFDF2',
        farHillTop: '#9BE9A2',
        farHillBot: '#56C876',
        midHillTop: '#6CD872',
        midHillBot: '#36B052',
        frontHillTop: '#52C854',
        frontHillBot: '#2A943B',
        hillStroke: '#1D6B2B',
        cloudTint: '#FFFFFF',
        cloudShade: '#D4F5EA',
        doubleRainbow: true
      };
    case 'yabanmersini':
      return {
        skyTop: '#4D9FF8',
        skyMid: '#DBE9FF',
        skyBottom: '#F4F9FF',
        farHillTop: '#8BCBF0',
        farHillBot: '#5DA6D6',
        midHillTop: '#67C9A2',
        midHillBot: '#3A9E84',
        frontHillTop: '#4BB88A',
        frontHillBot: '#2B8E6E',
        hillStroke: '#1E6454',
        cloudTint: '#FFFFFF',
        cloudShade: '#D8E7FF',
        doubleRainbow: false
      };
    default:
      return {
        skyTop: defaultTop,
        skyMid: defaultBottom,
        skyBottom: '#FFFDF2',
        farHillTop: '#B6EE8C',
        farHillBot: '#7CD662',
        midHillTop: '#8BE55E',
        midHillBot: '#58C43A',
        frontHillTop: '#72DC4C',
        frontHillBot: '#319623',
        hillStroke: '#2B7D20',
        cloudTint: '#FFFFFF',
        cloudShade: '#D9F1FF',
        doubleRainbow: false
      };
  }
}

function drawTintedCloud(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  alpha: number,
  topColor: string,
  shadeColor: string
): void {
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  ctx.fillStyle = shadeColor;
  ctx.beginPath();
  ctx.ellipse(0, 14, 52, 18, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = topColor;
  ctx.beginPath();
  ctx.arc(-34, 8, 22, 0, Math.PI * 2);
  ctx.arc(-10, -8, 30, 0, Math.PI * 2);
  ctx.arc(20, -4, 26, 0, Math.PI * 2);
  ctx.arc(38, 10, 19, 0, Math.PI * 2);
  ctx.fillRect(-38, 6, 78, 22);
  ctx.fill();

  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
  ctx.beginPath();
  ctx.arc(-12, -14, 18, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawTinyFlower(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  petalColor: string,
  centerColor = '#FFE047',
  sway = 0
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(sway);

  // Tiny stem
  ctx.strokeStyle = '#2F8F31';
  ctx.lineWidth = Math.max(1.2, size * 0.28);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, size * 0.2);
  ctx.lineTo(0, size * 1.45);
  ctx.stroke();

  // 5 soft petals
  ctx.fillStyle = petalColor;
  ctx.strokeStyle = 'rgba(74, 46, 27, 0.22)';
  ctx.lineWidth = Math.max(0.8, size * 0.14);
  for (let i = 0; i < 5; i++) {
    const a = (i * Math.PI * 2) / 5 - Math.PI / 2;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * size * 0.62, Math.sin(a) * size * 0.62, size * 0.48, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Cheerful yellow center
  ctx.fillStyle = centerColor;
  ctx.beginPath();
  ctx.arc(0, 0, size * 0.42, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawBlossom(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: string,
  rot = 0
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);

  ctx.fillStyle = color;
  ctx.strokeStyle = 'rgba(110, 62, 74, 0.35)';
  ctx.lineWidth = Math.max(1, size * 0.12);
  for (let i = 0; i < 5; i++) {
    const a = (i * Math.PI * 2) / 5 - Math.PI / 2;
    ctx.beginPath();
    ctx.ellipse(
      Math.cos(a) * size * 0.58,
      Math.sin(a) * size * 0.58,
      size * 0.52,
      size * 0.4,
      a,
      0,
      Math.PI * 2
    );
    ctx.fill();
    ctx.stroke();
  }

  ctx.fillStyle = '#FFE366';
  ctx.strokeStyle = '#C98A14';
  ctx.lineWidth = Math.max(0.8, size * 0.1);
  ctx.beginPath();
  ctx.arc(0, 0, size * 0.34, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

export function getSunGeometry(
  w: number,
  h: number,
  corner: 'right' | 'left' = 'right'
): { x: number; y: number; r: number } {
  if (w < 500) {
    if (corner === 'left') {
      // Top-left has no button on TitleScene, so nestle high and cute in the corner
      const r = Math.min(26, w * 0.068);
      return { x: w * 0.13, y: Math.max(44, h * 0.062), r };
    }
    // Right side has the mute button at top; place sun cleanly below it so rays never collide
    const r = Math.min(25, w * 0.065);
    return { x: w * 0.87, y: Math.max(108, h * 0.155), r };
  }
  const r = Math.max(30, Math.min(44, Math.min(w, h) * 0.062));
  const x = corner === 'left' ? w * 0.11 : w * 0.86;
  const y = corner === 'left' ? Math.max(54, h * 0.082) : Math.max(114, h * 0.15);
  return { x, y, r };
}

function drawSkySparkle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: string,
  alpha: number
): void {
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const r = i % 2 === 0 ? size : size * 0.28;
    const px = Math.cos(a) * r;
    const py = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawPalmTree(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  lean: number,
  sway: number
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Curved sandy-brown trunk
  ctx.strokeStyle = '#6B3E1E';
  ctx.lineWidth = 17;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(lean * 22, -46, lean * 36 + sway * 6, -86);
  ctx.stroke();

  ctx.strokeStyle = '#C98A4B';
  ctx.lineWidth = 11;
  ctx.stroke();

  // Gentle trunk rings
  ctx.strokeStyle = 'rgba(107, 62, 30, 0.35)';
  ctx.lineWidth = 2;
  for (let i = 1; i <= 4; i++) {
    const t = i / 5;
    const rx = lean * 34 * t;
    const ry = -84 * t;
    ctx.beginPath();
    ctx.moveTo(rx - 5, ry);
    ctx.lineTo(rx + 5, ry);
    ctx.stroke();
  }

  // Leafy fronds swaying softly
  const topX = lean * 36 + sway * 6;
  const topY = -86;
  ctx.translate(topX, topY);
  const fronds = [-2.5, -1.9, -1.1, -0.35, 0.35, 1.05];
  for (let i = 0; i < fronds.length; i++) {
    ctx.save();
    ctx.rotate(fronds[i] + sway * 0.08 * (i % 2 === 0 ? 1 : -1));
    ctx.fillStyle = i % 2 === 0 ? '#3EC44A' : '#6CE052';
    ctx.strokeStyle = '#206E26';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(18, -14, 42, 2);
    ctx.quadraticCurveTo(20, 4, 0, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

function drawPineTree(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Cute chunky trunk
  ctx.fillStyle = '#8C542B';
  ctx.strokeStyle = '#4A2E1B';
  ctx.lineWidth = 2.4;
  ctx.fillRect(-6, -12, 12, 18);
  ctx.strokeRect(-6, -12, 12, 18);

  // Three rounded layered emerald triangles
  const tiers: Array<[number, number, number, string]> = [
    [-8, 28, 26, '#238C3B'],
    [-26, 23, 24, '#34AD4A'],
    [-42, 17, 22, '#5BD664']
  ];
  for (const [ty, halfW, h, col] of tiers) {
    ctx.fillStyle = col;
    ctx.strokeStyle = '#185E29';
    ctx.lineWidth = 2.4;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(0, ty - h);
    ctx.lineTo(halfW, ty);
    ctx.quadraticCurveTo(0, ty + 6, -halfW, ty);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}

function drawMushroom(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number
): void {
  ctx.save();
  ctx.translate(x, y);

  // Cream stalk
  ctx.fillStyle = '#FFF5DE';
  ctx.strokeStyle = '#5E3D28';
  ctx.lineWidth = Math.max(1.5, size * 0.14);
  ctx.beginPath();
  ctx.moveTo(-size * 0.34, 0);
  ctx.quadraticCurveTo(-size * 0.28, -size * 0.72, -size * 0.22, -size * 0.8);
  ctx.lineTo(size * 0.22, -size * 0.8);
  ctx.quadraticCurveTo(size * 0.28, -size * 0.72, size * 0.34, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Cheerful red cap
  ctx.fillStyle = '#F43F5E';
  ctx.beginPath();
  ctx.arc(0, -size * 0.65, size * 0.74, Math.PI, 0, false);
  ctx.quadraticCurveTo(0, -size * 0.45, -size * 0.74, -size * 0.65);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // White polka dots
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(-size * 0.32, -size * 0.94, size * 0.14, 0, Math.PI * 2);
  ctx.arc(size * 0.22, -size * 1.02, size * 0.16, 0, Math.PI * 2);
  ctx.arc(size * 0.42, -size * 0.76, size * 0.1, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawLadybug(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  angle: number
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);

  // Cute round red shell
  ctx.fillStyle = '#EF4444';
  ctx.strokeStyle = '#3B1F16';
  ctx.lineWidth = Math.max(1.2, size * 0.16);
  ctx.beginPath();
  ctx.ellipse(0, 0, size, size * 0.82, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Center wing line + head
  ctx.beginPath();
  ctx.moveTo(-size * 0.7, 0);
  ctx.lineTo(size * 0.8, 0);
  ctx.stroke();

  ctx.fillStyle = '#3B1F16';
  ctx.beginPath();
  ctx.arc(size * 0.82, 0, size * 0.42, -Math.PI * 0.55, Math.PI * 0.55);
  ctx.fill();

  // Tiny spots
  ctx.beginPath();
  ctx.arc(-size * 0.25, -size * 0.34, size * 0.18, 0, Math.PI * 2);
  ctx.arc(size * 0.22, -size * 0.3, size * 0.16, 0, Math.PI * 2);
  ctx.arc(-size * 0.22, size * 0.34, size * 0.18, 0, Math.PI * 2);
  ctx.arc(size * 0.24, size * 0.32, size * 0.16, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawThemeSkyDecor(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  time: number,
  fruitId: FruitId | undefined,
  hideSun: boolean
): void {
  if (!fruitId) return;

  if (fruitId === 'kiraz') {
    // Soft pink sakura petals gently drifting in the sunny breeze
    const count = 12;
    for (let i = 0; i < count; i++) {
      const speedX = 16 + (i % 3) * 7;
      const speedY = 18 + (i % 4) * 5;
      const px = ((i * 97 + time * speedX) % (w + 40)) - 20;
      const py = ((i * 73 + time * speedY) % (h * 0.82));
      const rot = time * (1.2 + (i % 3) * 0.4) + i;
      const sz = Math.max(4, Math.min(8.5, Math.min(w, h) * 0.015));
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(rot);
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 174, 206, 0.85)' : 'rgba(255, 210, 228, 0.9)';
      ctx.beginPath();
      ctx.ellipse(0, 0, sz, sz * 0.56, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  } else if (fruitId === 'karpuz' && !hideSun) {
    // Cheerful summer beach bunting flags strung high at both top sides (center stays open!)
    const drawGarland = (x0: number, y0: number, x1: number, y1: number, sag: number, flipCols: boolean) => {
      const flagCols = ['#FF5C8A', '#FFD93D', '#4ADE80', '#38BDF8', '#FB923C'];
      const flags = 5;
      ctx.save();
      ctx.strokeStyle = 'rgba(74, 46, 27, 0.45)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.quadraticCurveTo((x0 + x1) * 0.5, (y0 + y1) * 0.5 + sag, x1, y1);
      ctx.stroke();

      for (let i = 0; i < flags; i++) {
        const t = (i + 0.5) / flags;
        const tNext = Math.min(1, t + 0.14);
        const evalPt = (u: number) => {
          const omt = 1 - u;
          const px = omt * omt * x0 + 2 * omt * u * ((x0 + x1) * 0.5) + u * u * x1;
          const py = omt * omt * y0 + 2 * omt * u * ((y0 + y1) * 0.5 + sag) + u * u * y1;
          return [px, py] as const;
        };
        const [ax, ay] = evalPt(Math.max(0, t - 0.08));
        const [bx, by] = evalPt(tNext);
        const midX = (ax + bx) * 0.5 + Math.sin(time * 3 + i) * 2;
        const midY = (ay + by) * 0.5 + Math.max(14, Math.min(24, w * 0.042));
        ctx.fillStyle = flagCols[(i + (flipCols ? 2 : 0)) % flagCols.length];
        ctx.strokeStyle = 'rgba(74, 46, 27, 0.35)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.lineTo(bx, by);
        ctx.lineTo(midX, midY);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    };
    drawGarland(-8, h * 0.08, w * 0.32, -4, 24, false);
    drawGarland(w * 0.68, -4, w + 8, h * 0.08, 24, true);
  } else if (fruitId === 'yabanmersini') {
    // Twinkling gentle daytime fairy stars in the bright azure sky
    const stars = [
      [0.14, 0.14, 9, 0.2],
      [0.29, 0.08, 7, 1.4],
      [0.46, 0.11, 10, 2.5],
      [0.62, 0.07, 7, 0.9],
      [0.74, 0.19, 8, 3.1],
      [0.22, 0.26, 6.5, 2.0],
      [0.54, 0.23, 6.5, 4.0],
      [0.88, 0.27, 7.5, 1.8]
    ];
    for (const [xf, yf, sz, ph] of stars) {
      const alpha = 0.45 + Math.sin(time * 2.8 + ph) * 0.35;
      const col = ph > 2 ? '#FFF7A8' : '#FFFFFF';
      drawSkySparkle(ctx, w * xf, h * yf, sz * (Math.min(w, h) / 460 + 0.35), col, alpha);
    }
  }
}

function drawThemeForegroundKiraz(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  minDim: number
): void {
  // Cute white wooden picket garden fence peeking left & right in the foreground
  const drawFence = (startX: number, count: number) => {
    const picketW = Math.max(8, minDim * 0.022);
    const picketH = Math.max(32, minDim * 0.085);
    const gap = picketW * 1.45;
    const baseY = h * 0.905;
    ctx.fillStyle = '#FFFDF9';
    ctx.strokeStyle = '#B89B8C';
    ctx.lineWidth = 1.8;

    const railW = (count - 1) * gap + picketW;
    ctx.fillRect(startX, baseY - picketH * 0.68, railW, picketH * 0.12);
    ctx.strokeRect(startX, baseY - picketH * 0.68, railW, picketH * 0.12);
    ctx.fillRect(startX, baseY - picketH * 0.32, railW, picketH * 0.12);
    ctx.strokeRect(startX, baseY - picketH * 0.32, railW, picketH * 0.12);

    for (let i = 0; i < count; i++) {
      const px = startX + i * gap;
      ctx.beginPath();
      ctx.moveTo(px, baseY);
      ctx.lineTo(px, baseY - picketH * 0.78);
      ctx.lineTo(px + picketW * 0.5, baseY - picketH);
      ctx.lineTo(px + picketW, baseY - picketH * 0.78);
      ctx.lineTo(px + picketW, baseY);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  };
  drawFence(w * 0.02, 5);
  drawFence(w * 0.80, 5);
}

function drawThemeForegroundCilek(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  time: number,
  minDim: number
): void {
  // Cute red-and-white checkered picnic blanket corner on the foreground left
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-12, h * 0.89);
  ctx.lineTo(w * 0.32, h * 0.92);
  ctx.lineTo(w * 0.24, h * 1.04);
  ctx.lineTo(-12, h * 1.04);
  ctx.closePath();
  ctx.fillStyle = '#FFF7F9';
  ctx.fill();
  ctx.save();
  ctx.clip();
  const cell = Math.max(12, minDim * 0.035);
  ctx.fillStyle = 'rgba(239, 68, 68, 0.72)';
  for (let gx = -20; gx < w * 0.36; gx += cell * 2) {
    ctx.fillRect(gx, h * 0.85, cell, h * 0.22);
  }
  for (let gy = h * 0.86; gy < h * 1.06; gy += cell * 2) {
    ctx.fillRect(-20, gy, w * 0.4, cell);
  }
  ctx.restore();
  ctx.strokeStyle = '#991B1B';
  ctx.lineWidth = 2.2;
  ctx.stroke();
  ctx.restore();

  // Cute tiny polka-dot ladybugs smiling on the meadow
  drawLadybug(ctx, w * 0.22, h * 0.94, Math.max(5.5, minDim * 0.015), -0.3 + Math.sin(time * 2) * 0.08);
  drawLadybug(ctx, w * 0.79, h * 0.93, Math.max(5, minDim * 0.014), 0.35 + Math.cos(time * 2.2) * 0.08);
}

function drawThemeForegroundKarpuz(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  minDim: number
): void {
  // Cheerful striped beach umbrella tucked neatly on lower-right foreground
  const ux = w * 0.82;
  const uy = h * 0.88;
  const ur = Math.max(26, minDim * 0.072);
  ctx.save();
  ctx.translate(ux, uy);
  ctx.rotate(-0.18);
  ctx.strokeStyle = '#7A4E1D';
  ctx.lineWidth = Math.max(4, ur * 0.13);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, -ur * 0.85);
  ctx.lineTo(0, ur * 0.65);
  ctx.stroke();

  const stripes = ['#FF4D6D', '#FFFFFF', '#FFE047', '#FFFFFF', '#4ADE80'];
  for (let i = 0; i < stripes.length; i++) {
    const a0 = Math.PI + (i * Math.PI) / stripes.length;
    const a1 = Math.PI + ((i + 1) * Math.PI) / stripes.length;
    ctx.fillStyle = stripes[i];
    ctx.beginPath();
    ctx.moveTo(0, -ur * 0.9);
    ctx.arc(0, -ur * 0.26, ur * 0.96, a0, a1);
    ctx.closePath();
    ctx.fill();
  }
  ctx.strokeStyle = '#5E2434';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(0, -ur * 0.26, ur * 0.96, Math.PI, 0);
  ctx.closePath();
  ctx.stroke();
  ctx.restore();
}

function drawThemeForegroundArmut(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  time: number
): void {
  // Sparkling winding blue creek curving down the emerald valley
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(w * 0.44, h * 0.785);
  ctx.bezierCurveTo(w * 0.56, h * 0.83, w * 0.34, h * 0.9, w * 0.46, h * 1.04);
  ctx.lineTo(w * 0.62, h * 1.04);
  ctx.bezierCurveTo(w * 0.48, h * 0.9, w * 0.66, h * 0.83, w * 0.52, h * 0.785);
  ctx.closePath();
  const creekGrad = ctx.createLinearGradient(0, h * 0.78, 0, h);
  creekGrad.addColorStop(0, '#93E5FF');
  creekGrad.addColorStop(1, '#38BDF8');
  ctx.fillStyle = creekGrad;
  ctx.fill();
  ctx.strokeStyle = '#0284C7';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  for (let i = 0; i < 4; i++) {
    const ry = h * (0.825 + i * 0.048) + Math.sin(time * 2.5 + i) * 2;
    const rx = w * (0.5 - (i % 2 === 0 ? 0.02 : -0.02));
    ctx.beginPath();
    ctx.moveTo(rx - 10, ry);
    ctx.lineTo(rx + 10, ry);
    ctx.stroke();
  }
  ctx.restore();
}

function drawThemeHorizonAndHillsDecor(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  time: number,
  fruitId: FruitId | undefined
): void {
  const minDim = Math.min(w, h);
  if (!fruitId) return;

  if (fruitId === 'kiraz') {
    // Pink cherry-blossom bushes along the far hill
    const bushes: Array<[number, number, number]> = [
      [0.12, 0.75, 26],
      [0.24, 0.74, 22],
      [0.76, 0.74, 28],
      [0.88, 0.76, 22]
    ];
    for (const [xf, yf, r] of bushes) {
      const bx = w * xf;
      const by = h * yf;
      const s = r * (minDim / 480 + 0.32);
      ctx.fillStyle = '#FFACC9';
      ctx.strokeStyle = 'rgba(180, 74, 118, 0.35)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(bx - s * 0.52, by + s * 0.14, s * 0.62, 0, Math.PI * 2);
      ctx.arc(bx, by - s * 0.12, s * 0.74, 0, Math.PI * 2);
      ctx.arc(bx + s * 0.54, by + s * 0.16, s * 0.58, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#FFD7E8';
      ctx.beginPath();
      ctx.arc(bx - s * 0.16, by - s * 0.34, s * 0.3, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (fruitId === 'elma') {
    // Cozy tiny cartoon red-roof farmhouse on the far-left hill
    const fhX = w * 0.16;
    const fhY = h * 0.755;
    const fs = Math.max(0.7, minDim / 480);
    ctx.save();
    ctx.translate(fhX, fhY);
    ctx.scale(fs, fs);
    ctx.fillStyle = '#FFF4DE';
    ctx.strokeStyle = '#6E3D26';
    ctx.lineWidth = 2.2;
    ctx.fillRect(-24, -22, 48, 30);
    ctx.strokeRect(-24, -22, 48, 30);
    // Red gabled roof
    ctx.fillStyle = '#DC2626';
    ctx.beginPath();
    ctx.moveTo(-30, -20);
    ctx.lineTo(0, -44);
    ctx.lineTo(30, -20);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Cozy arched door + window
    ctx.fillStyle = '#9C5E31';
    ctx.fillRect(-6, -8, 12, 16);
    ctx.strokeRect(-6, -8, 12, 16);
    ctx.fillStyle = '#BAE6FD';
    ctx.fillRect(10, -14, 9, 9);
    ctx.strokeRect(10, -14, 9, 9);
    ctx.restore();

    // Cute wooden windmill with slowly spinning sails on the right hill
    const wmX = w * 0.84;
    const wmY = h * 0.765;
    ctx.save();
    ctx.translate(wmX, wmY);
    ctx.scale(fs, fs);
    ctx.fillStyle = '#C98A55';
    ctx.strokeStyle = '#5E3418';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-14, 12);
    ctx.lineTo(-9, -42);
    ctx.lineTo(9, -42);
    ctx.lineTo(14, 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Roof cap
    ctx.fillStyle = '#DC2626';
    ctx.beginPath();
    ctx.arc(0, -42, 10, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Slowly spinning wooden sails
    ctx.save();
    ctx.translate(0, -38);
    ctx.rotate(time * 0.55);
    for (let i = 0; i < 4; i++) {
      ctx.rotate(Math.PI / 2);
      ctx.fillStyle = '#FFF8EB';
      ctx.strokeStyle = '#6E3D26';
      ctx.lineWidth = 1.8;
      ctx.fillRect(-3.5, -30, 7, 28);
      ctx.strokeRect(-3.5, -30, 7, 28);
    }
    ctx.fillStyle = '#FFE047';
    ctx.beginPath();
    ctx.arc(0, 0, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    ctx.restore();
  } else if (fruitId === 'muz' || fruitId === 'ananas') {
    // Shimmering tropical turquoise sea band right behind the sandy island hills
    const seaTop = h * (fruitId === 'ananas' ? 0.65 : 0.67);
    const seaGrad = ctx.createLinearGradient(0, seaTop, 0, h * 0.86);
    seaGrad.addColorStop(0, fruitId === 'ananas' ? '#1CD2EC' : '#32C7F2');
    seaGrad.addColorStop(1, fruitId === 'ananas' ? '#0DA1C9' : '#1E9CD6');
    ctx.fillStyle = seaGrad;
    ctx.fillRect(0, seaTop, w, h * 0.2);

    // Subtle sunny white wave sparkles
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      const wx = ((i * w * 0.19 + Math.sin(time * 1.4 + i) * 14) % w);
      const wy = seaTop + 14 + (i % 2) * 18;
      ctx.beginPath();
      ctx.moveTo(wx, wy);
      ctx.quadraticCurveTo(wx + 14, wy - 4, wx + 28, wy);
      ctx.stroke();
    }

    if (fruitId === 'ananas') {
      // Cute distant rounded island mound wearing a tiny fluffy cloud hat
      const isX = w * 0.72;
      const isY = seaTop + 8;
      ctx.fillStyle = '#47C94A';
      ctx.strokeStyle = '#1E6E24';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(isX, isY + 6, Math.max(26, minDim * 0.08), Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      drawTintedCloud(ctx, isX, isY - Math.max(20, minDim * 0.065), Math.max(0.32, minDim / 950), 0.94, '#FFFFFF', '#D0F5FF');
    }

    if (fruitId === 'muz') {
      // Two cute swaying palm trees framing left & right dunes
      const ps = Math.max(0.68, minDim / 470);
      drawPalmTree(ctx, w * 0.1, h * 0.85, ps, 0.5, Math.sin(time * 1.6));
      drawPalmTree(ctx, w * 0.9, h * 0.84, ps * 0.92, -0.5, Math.sin(time * 1.6 + 1.1));
    }
  } else if (fruitId === 'portakal') {
    // Two cute cream-walled Mediterranean coastal houses with terracotta-orange roofs
    const drawVilla = (vx: number, vy: number, s: number) => {
      ctx.save();
      ctx.translate(vx, vy);
      ctx.scale(s, s);
      ctx.fillStyle = '#FFF9EC';
      ctx.strokeStyle = '#8C5229';
      ctx.lineWidth = 2.2;
      ctx.fillRect(-20, -24, 40, 28);
      ctx.strokeRect(-20, -24, 40, 28);
      // Terracotta orange roof
      ctx.fillStyle = '#F97316';
      ctx.beginPath();
      ctx.moveTo(-25, -22);
      ctx.lineTo(0, -40);
      ctx.lineTo(25, -22);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Cute arched doorway
      ctx.fillStyle = '#38BDF8';
      ctx.beginPath();
      ctx.arc(0, -2, 6.5, Math.PI, 0);
      ctx.lineTo(6.5, 4);
      ctx.lineTo(-6.5, 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    };
    const vs = Math.max(0.68, minDim / 500);
    drawVilla(w * 0.16, h * 0.77, vs);
    drawVilla(w * 0.82, h * 0.755, vs * 0.88);
  } else if (fruitId === 'uzum') {
    // Soft purple lavender rows on the side hills
    ctx.save();
    ctx.strokeStyle = '#7C3AED';
    ctx.lineCap = 'round';
    const rowCols = ['#A78BFA', '#C4B5FD', '#8B5CF6'];
    for (let r = 0; r < 3; r++) {
      ctx.strokeStyle = rowCols[r];
      ctx.lineWidth = Math.max(7, minDim * 0.02);
      ctx.beginPath();
      ctx.moveTo(w * 0.02, h * (0.79 + r * 0.032));
      ctx.quadraticCurveTo(w * 0.22, h * (0.76 + r * 0.028), w * 0.36, h * (0.81 + r * 0.024));
      ctx.moveTo(w * 0.98, h * (0.79 + r * 0.032));
      ctx.quadraticCurveTo(w * 0.78, h * (0.76 + r * 0.028), w * 0.64, h * (0.81 + r * 0.024));
      ctx.stroke();
    }
    ctx.restore();

    // Charming pastel stone garden arch on center-far hill
    const ax = w * 0.5;
    const ay = h * 0.775;
    const as = Math.max(22, minDim * 0.068);
    ctx.save();
    ctx.translate(ax, ay);
    ctx.strokeStyle = '#F3EEFA';
    ctx.lineWidth = Math.max(8, as * 0.28);
    ctx.beginPath();
    ctx.arc(0, 0, as, Math.PI, 0);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(109, 40, 217, 0.3)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, as + Math.max(4, as * 0.14), Math.PI, 0);
    ctx.stroke();
    ctx.restore();
  } else if (fruitId === 'kivi') {
    // Cute layered pine trees along left and right hills
    const ts = Math.max(0.7, minDim / 480);
    drawPineTree(ctx, w * 0.1, h * 0.81, ts * 1.05);
    drawPineTree(ctx, w * 0.21, h * 0.785, ts * 0.82);
    drawPineTree(ctx, w * 0.8, h * 0.785, ts * 0.86);
    drawPineTree(ctx, w * 0.91, h * 0.82, ts * 1.08);
  }
}

export function drawSkyAndHills(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  time: number,
  fruit?: FruitDef,
  hillOffsetY = 0,
  extra?: { sunBounce?: number; sunCorner?: 'right' | 'left'; hideSun?: boolean }
): void {
  const palette = drawSkyAndHillsPalette(
    fruit?.id,
    fruit?.skyTop ?? '#5BC8FA',
    fruit?.skyBottom ?? '#E0F7FF'
  );

  // Sunny storybook sky gradient tailored to each fruit!
  const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
  skyGrad.addColorStop(0, palette.skyTop);
  skyGrad.addColorStop(0.68, palette.skyMid);
  skyGrad.addColorStop(1, palette.skyBottom);
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, w, h);

  // Pastel rainbow arc (clearly visible double rainbow for şeftali & kivi!)
  ctx.save();
  const rbCenterX = w * 0.5;
  const rbCenterY = h * 0.72 + hillOffsetY * 0.25;
  const rbRadius = Math.max(w, h) * 0.58;
  const rbAlpha = palette.doubleRainbow ? 0.34 : 0.16;
  const rbColors = [
    `rgba(255, 132, 168, ${rbAlpha})`,
    `rgba(255, 200, 96, ${rbAlpha})`,
    `rgba(255, 242, 118, ${rbAlpha})`,
    `rgba(128, 238, 152, ${rbAlpha})`,
    `rgba(122, 204, 255, ${rbAlpha})`
  ];
  const bandW = Math.max(8, Math.min(w, h) * 0.022);
  ctx.lineWidth = bandW;
  for (let i = 0; i < rbColors.length; i++) {
    ctx.strokeStyle = rbColors[i];
    ctx.beginPath();
    ctx.arc(rbCenterX, rbCenterY, rbRadius - i * bandW * 0.92, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
  }
  if (palette.doubleRainbow) {
    ctx.lineWidth = bandW * 0.72;
    for (let i = 0; i < rbColors.length; i++) {
      ctx.strokeStyle = rbColors[rbColors.length - 1 - i];
      ctx.globalAlpha = 0.55;
      ctx.beginPath();
      ctx.arc(rbCenterX, rbCenterY, rbRadius + bandW * 2.2 + i * bandW * 0.68, Math.PI * 1.14, Math.PI * 1.86);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  ctx.restore();

  // Smiling animated sun (positioned carefully above/clear of headers and buttons)
  const minDim = Math.min(w, h);
  const sunCorner = extra?.sunCorner ?? 'right';
  const sunBounce = Math.max(0, extra?.sunBounce ?? 0);
  const hideSun = Boolean(extra?.hideSun);
  const sunGeo = getSunGeometry(w, h, sunCorner);
  const sunR = sunGeo.r;
  const sunX = sunGeo.x;
  const sunY = sunGeo.y;
  const sunScale = 1 + sunBounce * 0.24;

  // Theme sky ornaments (sakura petals, summer bunting flags, daytime fairy stars)
  drawThemeSkyDecor(ctx, w, h, time, fruit?.id, hideSun);

  if (!hideSun) {
  // Sun warm ambient glow
  const glow = ctx.createRadialGradient(sunX, sunY, sunR * 0.55, sunX, sunY, sunR * (2.8 + sunBounce * 0.8));
  glow.addColorStop(0, `rgba(255, 245, 165, ${Math.min(0.9, 0.62 + sunBounce * 0.25)})`);
  glow.addColorStop(0.45, 'rgba(255, 232, 120, 0.22)');
  glow.addColorStop(1, 'rgba(255, 232, 120, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(sunX, sunY, sunR * (2.8 + sunBounce * 0.8), 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(sunX, sunY);
  ctx.scale(sunScale, sunScale);

  // Rotating rounded sun rays
  ctx.save();
  ctx.rotate(time * 0.28 + sunBounce * 1.4);
  const rayCount = 12;
  for (let i = 0; i < rayCount; i++) {
    const a = (i * Math.PI * 2) / rayCount;
    const stretch = i % 2 === 0 ? 1.56 : 1.38;
    const len = sunR * (stretch + Math.sin(time * 2.6 + i) * 0.06);
    ctx.save();
    ctx.rotate(a);
    ctx.fillStyle = i % 2 === 0 ? '#FFE14D' : '#FFD038';
    ctx.strokeStyle = 'rgba(217, 130, 12, 0.35)';
    ctx.lineWidth = Math.max(1.2, sunR * 0.04);
    ctx.beginPath();
    ctx.moveTo(-sunR * 0.15, -sunR * 0.96);
    ctx.quadraticCurveTo(0, -len, sunR * 0.15, -sunR * 0.96);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();

  // Sun face circle
  const sunGrad = ctx.createRadialGradient(-sunR * 0.25, -sunR * 0.28, sunR * 0.1, 0, 0, sunR * 1.05);
  sunGrad.addColorStop(0, '#FFF8A8');
  sunGrad.addColorStop(0.55, '#FFDD44');
  sunGrad.addColorStop(1, '#FFB81C');
  ctx.fillStyle = sunGrad;
  ctx.strokeStyle = '#C97A10';
  ctx.lineWidth = Math.max(2, sunR * 0.07);
  ctx.beginPath();
  ctx.arc(0, 0, sunR, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Sun rosy cheeks
  ctx.fillStyle = 'rgba(255, 130, 110, 0.55)';
  ctx.beginPath();
  ctx.ellipse(-sunR * 0.42, sunR * 0.12, sunR * 0.18, sunR * 0.11, 0, 0, Math.PI * 2);
  ctx.ellipse(sunR * 0.42, sunR * 0.12, sunR * 0.18, sunR * 0.11, 0, 0, Math.PI * 2);
  ctx.fill();

  // Sun eyes with sweet periodic blink/wink
  const blinkCycle = time % 4.6;
  const winking = blinkCycle > 4.18 && blinkCycle < 4.48;
  ctx.strokeStyle = '#6E3C0C';
  ctx.fillStyle = '#6E3C0C';
  ctx.lineWidth = Math.max(1.8, sunR * 0.075);
  ctx.lineCap = 'round';

  // Left eye
  ctx.beginPath();
  ctx.arc(-sunR * 0.27, -sunR * 0.1, sunR * 0.095, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(-sunR * 0.3, -sunR * 0.13, sunR * 0.036, 0, Math.PI * 2);
  ctx.fill();

  // Right eye (cute wink!)
  if (winking) {
    ctx.beginPath();
    ctx.arc(sunR * 0.27, -sunR * 0.06, sunR * 0.11, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#6E3C0C';
    ctx.beginPath();
    ctx.arc(sunR * 0.27, -sunR * 0.1, sunR * 0.095, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(sunR * 0.24, -sunR * 0.13, sunR * 0.036, 0, Math.PI * 2);
    ctx.fill();
  }

  // Sun smile
  ctx.beginPath();
  ctx.arc(0, sunR * 0.06, sunR * 0.23, 0.2 * Math.PI, 0.8 * Math.PI);
  ctx.stroke();

  ctx.restore();
  }

  // Fluffy drifting clouds (never gray/rainy!)
  const cloudScale = Math.max(0.62, Math.min(1.35, w / 480)) * (fruit?.id === 'seftali' ? 1.16 : 1);
  const cloudDefs = [
    { speed: 14, yFrac: 0.13, scale: 0.92, offset: 0.12 },
    { speed: 9.5, yFrac: 0.24, scale: 1.08, offset: 0.56 },
    { speed: 17, yFrac: 0.34, scale: 0.72, offset: 0.88 }
  ];
  const span = w + 260;
  for (const c of cloudDefs) {
    const cx = ((c.offset * span + time * c.speed) % span) - 130;
    const cy = h * c.yFrac + Math.sin(time * 0.7 + c.offset * 6) * 4;
    drawTintedCloud(ctx, cx, cy, cloudScale * c.scale, 0.92, palette.cloudTint, palette.cloudShade);
  }

  // Soft layered rolling hills tailored to each fruit world
  ctx.save();
  ctx.translate(0, hillOffsetY);

  // Far pastel hill (behind tropical sea when muz/ananas, in front otherwise)
  if (fruit?.id !== 'muz' && fruit?.id !== 'ananas') {
    const farGrad = ctx.createLinearGradient(0, h * 0.68, 0, h * 0.96);
    farGrad.addColorStop(0, palette.farHillTop);
    farGrad.addColorStop(1, palette.farHillBot);
    ctx.fillStyle = farGrad;
    ctx.beginPath();
    ctx.moveTo(0, h * 1.15);
    ctx.lineTo(0, h * 0.77);
    ctx.bezierCurveTo(w * 0.24, h * 0.69, w * 0.45, h * 0.79, w * 0.68, h * 0.73);
    ctx.bezierCurveTo(w * 0.84, h * 0.69, w * 0.95, h * 0.72, w, h * 0.75);
    ctx.lineTo(w, h * 1.15);
    ctx.closePath();
    ctx.fill();
  }

  // Horizon/sea & distant landmarks (farmhouse, windmill, sea, arches, sakura bushes)
  drawThemeHorizonAndHillsDecor(ctx, w, h, time, fruit?.id);

  // Mid hill
  const midGrad = ctx.createLinearGradient(0, h * 0.74, 0, h * 1.02);
  midGrad.addColorStop(0, palette.midHillTop);
  midGrad.addColorStop(1, palette.midHillBot);
  ctx.fillStyle = midGrad;
  ctx.strokeStyle = 'rgba(42, 128, 35, 0.24)';
  ctx.lineWidth = Math.max(2, minDim * 0.006);
  ctx.beginPath();
  ctx.moveTo(0, h * 1.15);
  ctx.lineTo(0, h * 0.82);
  ctx.bezierCurveTo(w * 0.22, h * 0.76, w * 0.46, h * 0.75, w * 0.72, h * 0.81);
  ctx.bezierCurveTo(w * 0.88, h * 0.84, w * 0.96, h * 0.8, w, h * 0.79);
  ctx.lineTo(w, h * 1.15);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Foreground lush hill
  const frontGrad = ctx.createLinearGradient(0, h * 0.82, 0, h * 1.1);
  frontGrad.addColorStop(0, palette.frontHillTop);
  frontGrad.addColorStop(1, palette.frontHillBot);
  ctx.fillStyle = frontGrad;
  ctx.strokeStyle = palette.hillStroke;
  ctx.lineWidth = Math.max(2, minDim * 0.006);
  ctx.beginPath();
  ctx.moveTo(0, h * 1.15);
  ctx.lineTo(0, h * 0.88);
  ctx.quadraticCurveTo(w * 0.28, h * 0.81, w * 0.56, h * 0.87);
  ctx.quadraticCurveTo(w * 0.82, h * 0.92, w, h * 0.85);
  ctx.lineTo(w, h * 1.15);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Re-draw foreground-only accents so they rest cleanly on top of the front hill
  if (fruit?.id === 'cilek') {
    drawThemeForegroundCilek(ctx, w, h, time, minDim);
  } else if (fruit?.id === 'kiraz') {
    drawThemeForegroundKiraz(ctx, w, h, minDim);
  } else if (fruit?.id === 'karpuz') {
    drawThemeForegroundKarpuz(ctx, w, h, minDim);
  } else if (fruit?.id === 'kivi') {
    drawMushroom(ctx, w * 0.17, h * 0.935, Math.max(12, minDim * 0.032));
    drawMushroom(ctx, w * 0.83, h * 0.94, Math.max(11, minDim * 0.029));
  } else if (fruit?.id === 'armut') {
    drawThemeForegroundArmut(ctx, w, h, time);
  }

  // Cute meadow flowers swaying softly in the breeze (color-matched per fruit!)
  const fBase = Math.max(7, minDim * 0.02);
  const flowerPalette =
    fruit?.id === 'kiraz'
      ? ['#FFB8D1', '#FFFFFF', '#FFC9DE']
      : fruit?.id === 'portakal'
        ? ['#FFFFFF', '#FFF8E0', '#FFE4C2']
        : fruit?.id === 'armut'
          ? ['#FFE45E', '#FFF06B', '#FFFFFF']
          : fruit?.id === 'ananas'
            ? ['#FF6FB5', '#FF99C8', '#FFE45E']
            : fruit?.id === 'yabanmersini'
              ? ['#60A5FA', '#93C5FD', '#DBEAFE']
              : ['#FFFFFF', '#FFB3D9', '#FFF06B'];
  const flowerSpots = [
    { xf: 0.09, yf: 0.90, col: flowerPalette[0], sz: 1.0, ph: 0.2 },
    { xf: 0.16, yf: 0.87, col: flowerPalette[1], sz: 0.82, ph: 1.1 },
    { xf: 0.27, yf: 0.89, col: flowerPalette[2], sz: 0.9, ph: 2.3 },
    { xf: 0.36, yf: 0.93, col: flowerPalette[0], sz: 1.08, ph: 0.8 },
    { xf: 0.64, yf: 0.92, col: flowerPalette[1], sz: 0.96, ph: 1.7 },
    { xf: 0.74, yf: 0.89, col: flowerPalette[2], sz: 0.85, ph: 2.9 },
    { xf: 0.83, yf: 0.91, col: flowerPalette[0], sz: 1.0, ph: 0.5 },
    { xf: 0.92, yf: 0.88, col: flowerPalette[1], sz: 0.88, ph: 2.0 }
  ];
  for (const fl of flowerSpots) {
    const sway = Math.sin(time * 2.1 + fl.ph) * 0.11;
    const center = fl.col === '#FFF06B' || fl.col === '#FFE45E' ? '#FF9F43' : '#FFE047';
    drawTinyFlower(ctx, w * fl.xf, h * fl.yf, fBase * fl.sz, fl.col, center, sway);
  }

  // Little soft grass tufts
  ctx.strokeStyle = palette.hillStroke;
  ctx.lineWidth = Math.max(1.5, minDim * 0.005);
  ctx.lineCap = 'round';
  const tufts = [
    [0.05, 0.94],
    [0.21, 0.93],
    [0.43, 0.95],
    [0.57, 0.94],
    [0.79, 0.95],
    [0.95, 0.93]
  ];
  for (const [tx, ty] of tufts) {
    const gx = w * tx;
    const gy = h * ty;
    const s = minDim * 0.015;
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.quadraticCurveTo(gx - s * 0.6, gy - s, gx - s * 0.9, gy - s * 0.7);
    ctx.moveTo(gx, gy);
    ctx.quadraticCurveTo(gx, gy - s * 1.25, gx + s * 0.15, gy - s * 1.3);
    ctx.moveTo(gx, gy);
    ctx.quadraticCurveTo(gx + s * 0.55, gy - s, gx + s * 0.88, gy - s * 0.72);
    ctx.stroke();
  }

  ctx.restore();
}

export interface TreeDrawOptions {
  shakeAngle?: number;
  shakeOffsetX?: number;
  blossomColor?: string;
  hangingFruits?: Array<{
    dx: number;
    dy: number;
    fruitId: FruitId;
    scale?: number;
    rotation?: number;
    visible?: boolean;
  }>;
  showFace?: boolean;
  blink?: boolean;
  butterfly?: boolean;
  happyLevel?: number;
  mixedPreview?: boolean;
  chargeProgress?: number;
}

const DEFAULT_MIXED_PREVIEW: Array<{ dx: number; dy: number; fruitId: FruitId; rot: number }> = [
  { dx: -82, dy: -42, fruitId: 'kiraz', rot: -0.1 },
  { dx: -16, dy: -74, fruitId: 'cilek', rot: 0.08 },
  { dx: 64, dy: -54, fruitId: 'elma', rot: 0.06 },
  { dx: -102, dy: 26, fruitId: 'muz', rot: -0.14 },
  { dx: -36, dy: 12, fruitId: 'portakal', rot: 0.04 },
  { dx: 36, dy: 10, fruitId: 'uzum', rot: -0.05 },
  { dx: 98, dy: 22, fruitId: 'seftali', rot: 0.1 },
  { dx: 4, dy: 64, fruitId: 'karpuz', rot: -0.04 }
];

function drawButterfly(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  time: number
): void {
  const flap = Math.abs(Math.sin(time * 11));
  const wingScale = 0.28 + flap * 0.72;

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.sin(time * 2.5) * 0.22 - 0.18);

  // Left & right pastel wings
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.scale(side * wingScale, 1);

    // Upper pink wing
    ctx.fillStyle = '#FF9ED2';
    ctx.strokeStyle = '#7A2F5A';
    ctx.lineWidth = Math.max(1, size * 0.12);
    ctx.beginPath();
    ctx.ellipse(size * 0.55, -size * 0.34, size * 0.62, size * 0.45, -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Lower butter-yellow wing
    ctx.fillStyle = '#FFE57F';
    ctx.beginPath();
    ctx.ellipse(size * 0.42, size * 0.28, size * 0.44, size * 0.34, 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cute wing spot
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(size * 0.62, -size * 0.38, size * 0.16, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  // Body & antennae
  ctx.fillStyle = '#593326';
  ctx.beginPath();
  ctx.ellipse(0, 0, size * 0.16, size * 0.52, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#593326';
  ctx.lineWidth = Math.max(1, size * 0.1);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-size * 0.05, -size * 0.45);
  ctx.quadraticCurveTo(-size * 0.3, -size * 0.85, -size * 0.4, -size * 0.78);
  ctx.moveTo(size * 0.05, -size * 0.45);
  ctx.quadraticCurveTo(size * 0.3, -size * 0.85, size * 0.4, -size * 0.78);
  ctx.stroke();

  ctx.restore();
}

export function drawMagicalTree(
  ctx: CanvasRenderingContext2D,
  cx: number,
  baseY: number,
  scale: number,
  time: number,
  fruitId: FruitId,
  opts?: TreeDrawOptions
): void {
  const fruitDef = FRUIT_MAP[fruitId] ?? FRUITS[0];
  const blossomColor = opts?.blossomColor ?? fruitDef.blossomColor;
  const shakeAngle = opts?.shakeAngle ?? 0;
  const shakeOffsetX = opts?.shakeOffsetX ?? 0;
  const showFace = opts?.showFace !== false;
  const happyLevel = opts?.happyLevel ?? 0.5;
  const mixedPreview = Boolean(opts?.mixedPreview);
  const chargeProgress = Math.max(0, Math.min(1, opts?.chargeProgress ?? 0));

  const gentleSway = Math.sin(time * 1.45) * 0.012;

  ctx.save();
  ctx.translate(cx + shakeOffsetX, baseY);
  ctx.scale(scale, scale);

  // Soft ground shadow beneath the tree
  ctx.fillStyle = 'rgba(34, 108, 28, 0.28)';
  ctx.beginPath();
  ctx.ellipse(0, 6, 98, 20, 0, 0, Math.PI * 2);
  ctx.fill();

  // Pivot from trunk base for natural elastic shake!
  ctx.rotate(shakeAngle + gentleSway);

  // Thick warm storybook trunk with curved roots
  const trunkGrad = ctx.createLinearGradient(-56, -150, 62, 0);
  trunkGrad.addColorStop(0, '#BA7A45');
  trunkGrad.addColorStop(0.45, '#96592B');
  trunkGrad.addColorStop(1, '#6E3E1C');

  ctx.fillStyle = trunkGrad;
  ctx.strokeStyle = '#4A2E1B';
  ctx.lineWidth = 5.5;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  ctx.beginPath();
  ctx.moveTo(-82, 8);
  ctx.bezierCurveTo(-50, -4, -38, -28, -36, -68);
  ctx.bezierCurveTo(-36, -110, -48, -148, -68, -178);
  ctx.lineTo(68, -178);
  ctx.bezierCurveTo(48, -148, 36, -110, 36, -68);
  ctx.bezierCurveTo(38, -28, 50, -4, 82, 8);
  ctx.quadraticCurveTo(30, 18, 0, 10);
  ctx.quadraticCurveTo(-30, 18, -82, 8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Soft warm highlight on left side of trunk
  ctx.fillStyle = 'rgba(255, 222, 178, 0.22)';
  ctx.beginPath();
  ctx.moveTo(-26, -158);
  ctx.quadraticCurveTo(-18, -90, -24, -18);
  ctx.quadraticCurveTo(-36, -24, -40, -14);
  ctx.quadraticCurveTo(-32, -88, -42, -158);
  ctx.closePath();
  ctx.fill();

  // Cute decorative bark curl lines
  ctx.strokeStyle = 'rgba(74, 46, 27, 0.35)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-16, -26);
  ctx.quadraticCurveTo(-22, -10, -32, -2);
  ctx.moveTo(18, -28);
  ctx.quadraticCurveTo(22, -12, 34, -2);
  ctx.stroke();

  // Little grass cushions hugging the roots
  ctx.fillStyle = '#5FD43E';
  ctx.strokeStyle = '#2B7D20';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.ellipse(-66, 9, 26, 11, -0.1, 0, Math.PI * 2);
  ctx.ellipse(68, 9, 24, 10, 0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Cute smiling tree face on trunk
  if (showFace) {
    const faceY = -88;
    const autoBlink = time % 5.1 > 4.82;
    const isBlink = Boolean(opts?.blink) || autoBlink;

    // Rosy cheeks
    ctx.fillStyle = 'rgba(255, 148, 178, 0.65)';
    ctx.beginPath();
    ctx.ellipse(-28, faceY + 12, 10.5, 6.5, 0, 0, Math.PI * 2);
    ctx.ellipse(28, faceY + 12, 10.5, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Eyes
    ctx.strokeStyle = '#3B2314';
    ctx.fillStyle = '#3B2314';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';

    if (isBlink) {
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.arc(side * 18, faceY + 1, 7.5, Math.PI * 1.12, Math.PI * 1.88);
        ctx.stroke();
      }
    } else {
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.ellipse(side * 18, faceY - 2, 6.5, 7.8, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(side * 18 - 2, faceY - 5, 2.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#3B2314';
      }
    }

    // Sweet smile (extra joyful open smile when happyLevel > 0.65)
    if (happyLevel > 0.65) {
      ctx.fillStyle = '#D9536F';
      ctx.strokeStyle = '#3B2314';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(0, faceY + 6, 13, 0.08 * Math.PI, 0.92 * Math.PI);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#FF99B0';
      ctx.beginPath();
      ctx.ellipse(0, faceY + 14.5, 6.5, 3.2, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(0, faceY + 4, 11.5, 0.16 * Math.PI, 0.84 * Math.PI);
      ctx.stroke();
    }
  }

  // Crown canopy centered at (0, -220), approx width = 290, height = 230
  ctx.save();
  ctx.translate(0, -220);

  // Subtle breathing bounce in the leaves
  const leafBreath = 1 + Math.sin(time * 2.1) * 0.014;
  ctx.scale(leafBreath, 2 - leafBreath);

  // Magical rainbow/golden charging aura around canopy when tapped (1 -> 2 -> 3)
  if (chargeProgress > 0.01) {
    ctx.save();
    const pulse = 1 + Math.sin(time * (6 + chargeProgress * 6)) * (0.04 + chargeProgress * 0.03);
    const auraR = (165 + chargeProgress * 22) * pulse;
    const auraGrad = ctx.createRadialGradient(0, -6, 92, 0, -6, auraR);
    auraGrad.addColorStop(0, `rgba(255, 248, 165, ${0.18 + chargeProgress * 0.34})`);
    auraGrad.addColorStop(0.55, `rgba(255, 195, 92, ${0.14 + chargeProgress * 0.28})`);
    auraGrad.addColorStop(1, 'rgba(255, 220, 120, 0)');
    ctx.fillStyle = auraGrad;
    ctx.beginPath();
    ctx.ellipse(0, -6, auraR * 1.12, auraR * 0.9, 0, 0, Math.PI * 2);
    ctx.fill();

    // Soft glowing rainbow dashed ring around crown
    const rbRing = ctx.createLinearGradient(-160, -120, 160, 120);
    rbRing.addColorStop(0, `rgba(255, 122, 162, ${0.35 + chargeProgress * 0.55})`);
    rbRing.addColorStop(0.25, `rgba(255, 214, 70, ${0.35 + chargeProgress * 0.55})`);
    rbRing.addColorStop(0.5, `rgba(110, 238, 130, ${0.35 + chargeProgress * 0.55})`);
    rbRing.addColorStop(0.75, `rgba(95, 200, 255, ${0.35 + chargeProgress * 0.55})`);
    rbRing.addColorStop(1, `rgba(196, 148, 255, ${0.35 + chargeProgress * 0.55})`);

    ctx.strokeStyle = rbRing;
    ctx.lineWidth = 4 + chargeProgress * 7;
    ctx.lineCap = 'round';
    ctx.setLineDash([18, 14]);
    ctx.lineDashOffset = -time * (38 + chargeProgress * 65);
    ctx.beginPath();
    ctx.ellipse(0, -6, (152 + chargeProgress * 12) * pulse, (124 + chargeProgress * 10) * pulse, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  // Puff coordinates defining our lush scalloped cloud canopy (~290 wide x ~230 tall)
  const canopyPuffs: Array<[number, number, number]> = [
    [-92, 24, 54],
    [92, 24, 54],
    [-100, -22, 46],
    [100, -22, 46],
    [-58, -64, 52],
    [58, -64, 52],
    [0, -78, 60],
    [-46, 52, 54],
    [46, 52, 54],
    [0, 56, 58],
    [0, -8, 86]
  ];

  // Outer crisp dark-green silhouette outline first
  ctx.fillStyle = '#216124';
  ctx.beginPath();
  for (const [px, py, pr] of canopyPuffs) {
    ctx.moveTo(px + pr + 6, py);
    ctx.arc(px, py, pr + 6, 0, Math.PI * 2);
  }
  ctx.fill();

  // Deep emerald shaded canopy fill
  ctx.fillStyle = '#2E9E35';
  ctx.beginPath();
  for (const [px, py, pr] of canopyPuffs) {
    ctx.moveTo(px + pr, py);
    ctx.arc(px, py, pr, 0, Math.PI * 2);
  }
  ctx.fill();

  // Lush mid spring-green layer shifted gently upward
  const midPuffs: Array<[number, number, number]> = [
    [-86, 10, 46],
    [86, 10, 46],
    [-92, -26, 40],
    [92, -26, 40],
    [-52, -62, 48],
    [52, -62, 48],
    [0, -74, 54],
    [-42, 34, 46],
    [42, 34, 46],
    [0, 26, 56],
    [0, -14, 78]
  ];
  ctx.fillStyle = '#4FD143';
  ctx.beginPath();
  for (const [px, py, pr] of midPuffs) {
    ctx.moveTo(px + pr, py);
    ctx.arc(px, py, pr, 0, Math.PI * 2);
  }
  ctx.fill();

  // Bright sunlit lime-mint top cushions
  const topPuffs: Array<[number, number, number]> = [
    [-50, -68, 36],
    [32, -72, 34],
    [-10, -84, 38],
    [-82, -28, 28],
    [76, -32, 26],
    [-18, -28, 42]
  ];
  ctx.fillStyle = '#8BF059';
  ctx.beginPath();
  for (const [px, py, pr] of topPuffs) {
    ctx.moveTo(px + pr, py);
    ctx.arc(px, py, pr, 0, Math.PI * 2);
  }
  ctx.fill();

  // Cute tiny glossy leaf crescent highlights
  ctx.fillStyle = 'rgba(232, 255, 198, 0.55)';
  ctx.beginPath();
  ctx.ellipse(-52, -88, 22, 9, -0.35, 0, Math.PI * 2);
  ctx.ellipse(-4, -104, 24, 9, -0.1, 0, Math.PI * 2);
  ctx.ellipse(54, -84, 18, 8, 0.35, 0, Math.PI * 2);
  ctx.fill();

  // Decorative fairy-tale blossoms around the crown
  const blossoms: Array<[number, number, number]> = [
    [-112, 8, 12],
    [-76, -66, 13],
    [22, -96, 12],
    [108, -16, 13],
    [76, 52, 11],
    [-78, 56, 11]
  ];
  for (let i = 0; i < blossoms.length; i++) {
    const [bx, by, bs] = blossoms[i];
    drawBlossom(ctx, bx, by, bs, blossomColor, time * 0.25 + i);
  }

  // Hanging fruits inside the crown coordinate space (dx, dy from canopy center!)
  if (opts?.hangingFruits && opts.hangingFruits.length > 0) {
    for (let i = 0; i < opts.hangingFruits.length; i++) {
      const hf = opts.hangingFruits[i];
      if (hf.visible === false) continue;
      const fScale = hf.scale ?? 1;
      const fRot = hf.rotation ?? Math.sin(time * 2.2 + i * 1.1) * 0.08;
      drawFruit(ctx, hf.fruitId, hf.dx, hf.dy, 25 * fScale, fRot, {
        time,
        happy: happyLevel > 0.72
      });
    }
  } else if (mixedPreview) {
    for (let i = 0; i < DEFAULT_MIXED_PREVIEW.length; i++) {
      const mp = DEFAULT_MIXED_PREVIEW[i];
      const bob = Math.sin(time * 2.4 + i * 0.9) * 0.07;
      drawFruit(ctx, mp.fruitId, mp.dx, mp.dy, 24, mp.rot + bob, {
        time,
        happy: true
      });
    }
  }

  // Fluttering butterfly near the magical tree
  if (opts?.butterfly) {
    const bx = 112 + Math.sin(time * 1.35) * 34;
    const by = -92 + Math.sin(time * 2.7) * 22;
    drawButterfly(ctx, bx, by, 14, time);
  }

  ctx.restore();
  ctx.restore();
}

export function drawTopCanopy(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  time: number,
  blossomColor = '#FFD6E7',
  offsetY = 0
): void {
  const canopyH = Math.max(66, h * 0.14);
  const puffR = Math.max(36, canopyH * 0.62);

  ctx.save();
  ctx.translate(0, offsetY);

  // Subtle wooden branch peeks framing top left & top right corners
  ctx.strokeStyle = '#4A2E1B';
  ctx.lineWidth = Math.max(10, puffR * 0.34);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-12, canopyH * 0.52);
  ctx.quadraticCurveTo(w * 0.12, canopyH * 0.92, w * 0.24, canopyH * 0.58);
  ctx.moveTo(w + 12, canopyH * 0.48);
  ctx.quadraticCurveTo(w * 0.88, canopyH * 0.9, w * 0.76, canopyH * 0.54);
  ctx.stroke();

  ctx.strokeStyle = '#8F5328';
  ctx.lineWidth = Math.max(6, puffR * 0.2);
  ctx.stroke();

  // Scalloped hanging puff row spanning full screen width
  const count = Math.ceil(w / (puffR * 1.15)) + 2;
  const step = w / Math.max(1, count - 2);
  const puffs: Array<{ x: number; y: number; r: number }> = [];
  for (let i = 0; i < count; i++) {
    const px = (i - 0.5) * step + Math.sin(time * 1.4 + i) * 3;
    const dip = Math.sin(i * 1.7 + 0.5) * (puffR * 0.22) + (i === 0 || i === count - 1 ? puffR * 0.28 : 0);
    const py = canopyH * 0.42 + dip + Math.sin(time * 1.9 + i * 0.8) * 2.5;
    const pr = puffR * (0.94 + (i % 2 === 0 ? 0.12 : -0.04));
    puffs.push({ x: px, y: py, r: pr });
  }

  // Dark green bottom outline
  ctx.fillStyle = '#216124';
  ctx.fillRect(-10, -20, w + 20, canopyH * 0.55 + 20);
  ctx.beginPath();
  for (const p of puffs) {
    ctx.moveTo(p.x + p.r + 5, p.y);
    ctx.arc(p.x, p.y, p.r + 5, 0, Math.PI * 2);
  }
  ctx.fill();

  // Rich emerald base canopy
  ctx.fillStyle = '#2FA136';
  ctx.fillRect(-10, -20, w + 20, canopyH * 0.5 + 20);
  ctx.beginPath();
  for (const p of puffs) {
    ctx.moveTo(p.x + p.r, p.y);
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
  }
  ctx.fill();

  // Bright spring-green inner puffs
  ctx.fillStyle = '#57D648';
  ctx.fillRect(-10, -20, w + 20, canopyH * 0.34 + 20);
  ctx.beginPath();
  for (const p of puffs) {
    const r2 = p.r * 0.84;
    ctx.moveTo(p.x + r2, p.y - p.r * 0.18);
    ctx.arc(p.x, p.y - p.r * 0.18, r2, 0, Math.PI * 2);
  }
  ctx.fill();

  // Sunny lime highlights
  ctx.fillStyle = '#92F262';
  for (let i = 0; i < puffs.length; i += 2) {
    const p = puffs[i];
    ctx.beginPath();
    ctx.ellipse(p.x - p.r * 0.18, p.y - p.r * 0.45, p.r * 0.48, p.r * 0.24, -0.1, 0, Math.PI * 2);
    ctx.fill();
  }

  // Cheerful blossoms sprinkled along the canopy edge
  const bSize = Math.max(8, puffR * 0.22);
  for (let i = 1; i < puffs.length - 1; i += 2) {
    const p = puffs[i];
    drawBlossom(ctx, p.x + p.r * 0.12, p.y + p.r * 0.18, bSize, blossomColor, time * 0.3 + i);
  }

  ctx.restore();
}

export function drawBasket(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  width: number,
  height: number,
  collectedFruits: FruitId[],
  bounce = 0,
  extra?: { comboGlow?: number; smiling?: boolean }
): void {
  const clampedBounce = Math.max(0, Math.min(1, bounce));
  const comboGlow = Math.max(0, Math.min(1, extra?.comboGlow ?? 0));
  const smiling = Boolean(extra?.smiling);
  const sx = 1 + clampedBounce * 0.14;
  const sy = 1 - clampedBounce * 0.12;
  const halfW = width * 0.5;
  const topY = -height * 0.4;
  const botY = height * 0.46;
  const sw = Math.max(2, width * 0.032);

  ctx.save();
  // Pivot squash-and-stretch at basket bottom
  ctx.translate(cx, cy + botY);
  ctx.scale(sx, sy);
  ctx.translate(0, -botY);

  // Warm golden-rainbow combo glow behind basket when comboGlow > 0
  if (comboGlow > 0.01) {
    const gR = Math.max(width, height) * (0.85 + comboGlow * 0.35);
    const glowGrad = ctx.createRadialGradient(0, -height * 0.06, width * 0.2, 0, -height * 0.06, gR);
    glowGrad.addColorStop(0, `rgba(255, 245, 140, ${0.62 * comboGlow})`);
    glowGrad.addColorStop(0.45, `rgba(255, 165, 210, ${0.38 * comboGlow})`);
    glowGrad.addColorStop(0.75, `rgba(115, 224, 255, ${0.24 * comboGlow})`);
    glowGrad.addColorStop(1, 'rgba(255, 245, 140, 0)');
    ctx.fillStyle = glowGrad;
    ctx.beginPath();
    ctx.arc(0, -height * 0.06, gR, 0, Math.PI * 2);
    ctx.fill();
  }

  // Soft ground contact shadow
  ctx.fillStyle = 'rgba(34, 108, 28, 0.26)';
  ctx.beginPath();
  ctx.ellipse(0, botY + height * 0.03, halfW * 0.88, height * 0.12, 0, 0, Math.PI * 2);
  ctx.fill();

  // Back curved braided wicker handle
  ctx.strokeStyle = '#4A2E1B';
  ctx.lineWidth = Math.max(7, width * 0.115);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(0, topY + height * 0.05, halfW * 0.72, Math.PI * 1.04, Math.PI * 1.96);
  ctx.stroke();

  ctx.strokeStyle = '#C98A4B';
  ctx.lineWidth = Math.max(4, width * 0.072);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255, 226, 170, 0.55)';
  ctx.lineWidth = Math.max(1.5, width * 0.022);
  ctx.setLineDash([width * 0.08, width * 0.07]);
  ctx.stroke();
  ctx.setLineDash([]);

  // Dark cozy inner basket lining behind fruits
  ctx.fillStyle = '#5E3418';
  ctx.beginPath();
  ctx.ellipse(0, topY + height * 0.04, halfW * 0.9, height * 0.16, 0, 0, Math.PI * 2);
  ctx.fill();

  // Collected fruits cheerfully peeking out of the basket (last 12 max, strictly inside rim)
  if (collectedFruits.length > 0) {
    const shown = collectedFruits.slice(-12);
    const fruitR = Math.max(9, Math.min(width * 0.125, height * 0.24));
    const maxSpreadX = Math.max(0, halfW * 0.62);

    ctx.save();
    // Clip tightly inside basket width so no fruit overflows left/right edges
    ctx.beginPath();
    ctx.rect(-halfW * 0.96, topY - height * 0.85, halfW * 1.92, height * 0.95);
    ctx.clip();

    for (let i = 0; i < shown.length; i++) {
      const fid = shown[i];
      const row = Math.floor(i / 4);
      const col = i % 4;
      const rawFx = (col - 1.5) * (width * 0.145) + (row % 2 === 1 ? width * 0.045 : -width * 0.03);
      const fx = Math.max(-maxSpreadX, Math.min(maxSpreadX, rawFx));
      const fy = topY - row * (fruitR * 0.52) - fruitR * 0.14 + Math.abs(col - 1.5) * fruitR * 0.1;
      const rot = (col - 1.5) * 0.16 + (row % 2 === 0 ? 0.05 : -0.05);
      drawFruit(ctx, fid, fx, fy, fruitR, rot, { happy: i >= shown.length - 4 });
    }
    ctx.restore();
  }

  // Front trapezoid basket body with soft rounded bottom corners
  const topW = halfW * 0.96;
  const botW = halfW * 0.72;
  const bodyGrad = ctx.createLinearGradient(-halfW, 0, halfW, 0);
  bodyGrad.addColorStop(0, '#D49250');
  bodyGrad.addColorStop(0.28, '#F2BB72');
  bodyGrad.addColorStop(0.65, '#DA974E');
  bodyGrad.addColorStop(1, '#AE6C30');

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-topW, topY + height * 0.06);
  ctx.lineTo(topW, topY + height * 0.06);
  ctx.lineTo(botW, botY - height * 0.12);
  ctx.quadraticCurveTo(botW - 2, botY, botW - width * 0.1, botY);
  ctx.lineTo(-botW + width * 0.1, botY);
  ctx.quadraticCurveTo(-botW + 2, botY, -botW, botY - height * 0.12);
  ctx.closePath();

  ctx.fillStyle = bodyGrad;
  ctx.fill();

  // Clip wicker weave texture inside basket body
  ctx.save();
  ctx.clip();

  // Horizontal weave rows
  ctx.strokeStyle = 'rgba(98, 52, 20, 0.36)';
  ctx.lineWidth = Math.max(1.5, height * 0.032);
  const rows = 5;
  for (let i = 1; i < rows; i++) {
    const ry = topY + height * 0.08 + ((botY - topY - height * 0.08) * i) / rows;
    ctx.beginPath();
    ctx.moveTo(-halfW, ry);
    ctx.quadraticCurveTo(0, ry + height * 0.045, halfW, ry);
    ctx.stroke();
  }

  // Diagonal criss-cross wicker lines
  ctx.strokeStyle = 'rgba(98, 52, 20, 0.28)';
  ctx.lineWidth = Math.max(1.2, width * 0.02);
  const diagStep = width * 0.15;
  for (let dx = -width; dx <= width; dx += diagStep) {
    ctx.beginPath();
    ctx.moveTo(dx, topY);
    ctx.lineTo(dx + height * 0.55, botY + 10);
    ctx.moveTo(dx, topY);
    ctx.lineTo(dx - height * 0.55, botY + 10);
    ctx.stroke();
  }

  // Soft glossy front-left highlight strip
  ctx.fillStyle = 'rgba(255, 244, 214, 0.26)';
  ctx.beginPath();
  ctx.moveTo(-topW * 0.65, topY);
  ctx.lineTo(-topW * 0.32, topY);
  ctx.lineTo(-botW * 0.35, botY);
  ctx.lineTo(-botW * 0.68, botY);
  ctx.closePath();
  ctx.fill();

  ctx.restore();

  // Thick soft brown outer contour on basket body (re-declare trapezoid path after clipped hatch strokes)
  ctx.beginPath();
  ctx.moveTo(-topW, topY + height * 0.06);
  ctx.lineTo(topW, topY + height * 0.06);
  ctx.lineTo(botW, botY - height * 0.12);
  ctx.quadraticCurveTo(botW - 2, botY, botW - width * 0.1, botY);
  ctx.lineTo(-botW + width * 0.1, botY);
  ctx.quadraticCurveTo(-botW + 2, botY, -botW, botY - height * 0.12);
  ctx.closePath();
  ctx.strokeStyle = '#4A2E1B';
  ctx.lineWidth = sw;
  ctx.lineJoin = 'round';
  ctx.stroke();
  ctx.restore();

  // Cute smiling face on basket front (or pastel pink bow when not smiling)
  if (smiling) {
    const faceY = topY + height * 0.44;
    const fs = Math.max(11, Math.min(width * 0.14, height * 0.24));

    // Rosy cheeks
    ctx.fillStyle = 'rgba(255, 130, 165, 0.72)';
    ctx.beginPath();
    ctx.ellipse(-fs * 1.15, faceY + fs * 0.22, fs * 0.42, fs * 0.26, 0, 0, Math.PI * 2);
    ctx.ellipse(fs * 1.15, faceY + fs * 0.22, fs * 0.42, fs * 0.26, 0, 0, Math.PI * 2);
    ctx.fill();

    // Sparkling eyes
    for (const side of [-1, 1]) {
      ctx.fillStyle = '#3B2314';
      ctx.beginPath();
      ctx.ellipse(side * fs * 0.68, faceY - fs * 0.12, fs * 0.26, fs * 0.3, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(side * fs * 0.68 - fs * 0.08, faceY - fs * 0.22, fs * 0.1, 0, Math.PI * 2);
      ctx.fill();
    }

    // Sweet happy smile
    ctx.strokeStyle = '#3B2314';
    ctx.lineWidth = Math.max(2, fs * 0.18);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, faceY + fs * 0.06, fs * 0.52, 0.16 * Math.PI, 0.84 * Math.PI);
    ctx.stroke();
  } else {
    // Cute tiny pastel pink bow ribbon on the front of the basket!
    const bowY = topY + height * 0.34;
    const bowS = Math.max(6, width * 0.085);
    ctx.fillStyle = '#FF7EB6';
    ctx.strokeStyle = '#7A274B';
    ctx.lineWidth = Math.max(1.4, sw * 0.55);
    ctx.beginPath();
    ctx.ellipse(-bowS * 1.1, bowY, bowS * 1.05, bowS * 0.65, -0.25, 0, Math.PI * 2);
    ctx.ellipse(bowS * 1.1, bowY, bowS * 1.05, bowS * 0.65, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FFB3D9';
    ctx.beginPath();
    ctx.arc(0, bowY, bowS * 0.55, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Thick rounded braided top rim lip
  const rimH = Math.max(12, height * 0.2);
  const rimR = rimH * 0.5;
  const rx = -halfW * 1.04;
  const ry = topY - rimH * 0.16;
  const rw = width * 1.04;
  const rimGrad = ctx.createLinearGradient(0, topY - rimH * 0.3, 0, topY + rimH);
  rimGrad.addColorStop(0, '#FAD08A');
  rimGrad.addColorStop(0.55, '#DF9A4E');
  rimGrad.addColorStop(1, '#B36C2E');

  ctx.fillStyle = rimGrad;
  ctx.strokeStyle = '#4A2E1B';
  ctx.lineWidth = sw;
  ctx.beginPath();
  ctx.moveTo(rx + rimR, ry);
  ctx.lineTo(rx + rw - rimR, ry);
  ctx.quadraticCurveTo(rx + rw, ry, rx + rw, ry + rimR);
  ctx.lineTo(rx + rw, ry + rimH - rimR);
  ctx.quadraticCurveTo(rx + rw, ry + rimH, rx + rw - rimR, ry + rimH);
  ctx.lineTo(rx + rimR, ry + rimH);
  ctx.quadraticCurveTo(rx, ry + rimH, rx, ry + rimH - rimR);
  ctx.lineTo(rx, ry + rimR);
  ctx.quadraticCurveTo(rx, ry, rx + rimR, ry);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Braided notches along top rim
  ctx.strokeStyle = 'rgba(74, 46, 27, 0.32)';
  ctx.lineWidth = Math.max(1.4, width * 0.02);
  ctx.lineCap = 'round';
  const notches = 7;
  for (let i = 1; i < notches; i++) {
    const nx = -halfW * 0.92 + (width * 0.92 * 2 * i) / notches;
    ctx.beginPath();
    ctx.moveTo(nx - 3, topY - rimH * 0.05);
    ctx.lineTo(nx + 3, topY + rimH * 0.72);
    ctx.stroke();
  }

  ctx.restore();
}
