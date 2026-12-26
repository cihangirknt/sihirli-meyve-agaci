import { soundEngine } from '../audio/soundEngine';
import {
  drawBalloon,
  drawHeart,
  drawMusicNote,
  drawRoundedButton,
  drawSparkle,
  drawStarBadge
} from '../graphics/drawEffects';
import { drawFruit } from '../graphics/drawFruits';
import { drawBasket, drawSkyAndHills } from '../graphics/drawWorld';
import type { FruitId, Scene, SceneContext } from '../types';

const FONT_FAMILY =
  "'Fredoka', 'Baloo 2', 'Nunito', 'Comic Sans MS', 'Segoe UI Rounded', system-ui, sans-serif";

const BALLOON_COLORS = ['#FF8FAB', '#FFD166', '#72EFDD', '#C77DFF', '#7DD3FC', '#FFADAD', '#9BF6FF'];
const CONFETTI_COLORS = ['#FF4D6D', '#FACC15', '#4ADE80', '#38BDF8', '#A855F7', '#FB923C', '#FFFFFF'];

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface ConfettiPiece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  color: string;
  rotation: number;
  vrot: number;
  phase: number;
}

interface BalloonEntity {
  x: number;
  baseX: number;
  y: number;
  radius: number;
  color: string;
  speed: number;
  phase: number;
  swayAmp: number;
}

interface BasketHopFruit {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  rot: number;
  vrot: number;
  life: number;
  maxLife: number;
}

interface PopParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
  kind: 'sparkle' | 'note' | 'heart' | 'confetti';
  variant: 0 | 1;
  rotation: number;
}

function easeOutBack(t: number): number {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

function hitRect(px: number, py: number, r: Rect, pad = 12): boolean {
  return px >= r.x - pad && px <= r.x + r.w + pad && py >= r.y - pad && py <= r.y + r.h + pad;
}

function roundRectPath(
  rc: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number
): void {
  const r = Math.min(radius, w * 0.5, h * 0.5);
  rc.beginPath();
  rc.moveTo(x + r, y);
  rc.arcTo(x + w, y, x + w, y + h, r);
  rc.arcTo(x + w, y + h, x, y + h, r);
  rc.arcTo(x, y + h, x, y, r);
  rc.arcTo(x, y, x + w, y, r);
  rc.closePath();
}

export class CelebrationScene implements Scene {
  private time = 0;
  private extraBounce = 0;
  private extraBounceVel = 0;

  private confetti: ConfettiPiece[] = [];
  private balloons: BalloonEntity[] = [];
  private hopFruits: BasketHopFruit[] = [];
  private particles: PopParticle[] = [];
  private basketFruits: FruitId[] = [];

  private muteBtn: Rect = { x: 0, y: 0, w: 48, h: 48 };
  private ctaBtn: Rect = { x: 0, y: 0, w: 260, h: 68 };
  private basketGeom = { cx: 180, cy: 380, w: 180, h: 100 };
  private titleY = 76;
  private starsY = 128;
  private subY = 166;
  private titleFontSize = 62;

  enter(ctx: SceneContext): void {
    soundEngine.stopBackgroundMusic();
    ctx.markFruitCompleted(ctx.selectedFruit.id);
    soundEngine.playCelebration();

    this.time = 0;
    this.extraBounce = 0.8;
    this.extraBounceVel = 0;
    this.hopFruits = [];
    this.particles = [];
    this.basketFruits = Array.from({ length: 15 }, () => ctx.selectedFruit.id);

    this.layout(ctx);

    this.confetti = [];
    for (let i = 0; i < 42; i++) {
      this.confetti.push(this.createConfetti(ctx.w, ctx.h, true));
    }

    this.balloons = [];
    for (let i = 0; i < 6; i++) {
      this.balloons.push(this.createBalloon(ctx.w, ctx.h, i, true));
    }
  }

  private layout(ctx: SceneContext): void {
    const { w, h } = ctx;
    const topPad = Math.max(10, ctx.safeTop);
    const bottomPad = Math.max(14, ctx.safeBottom);

    const btnSize = Math.min(52, Math.max(44, Math.min(w, h) * 0.12));
    this.muteBtn = { x: w - 14 - btnSize, y: topPad + 4, w: btnSize, h: btnSize };

    this.titleFontSize = Math.min(76, Math.max(46, Math.min(w * 0.16, h * 0.095)));
    this.titleY = Math.max(this.muteBtn.y + this.muteBtn.h * 0.5 + 22, topPad + this.titleFontSize * 0.72 + 12);
    this.starsY = this.titleY + this.titleFontSize * 0.62 + 20;
    this.subY = this.starsY + 38;

    const ctaW = Math.min(w - 44, 306);
    const ctaH = Math.min(76, Math.max(60, h * 0.09));
    this.ctaBtn = {
      x: (w - ctaW) * 0.5,
      y: h - bottomPad - ctaH - Math.max(12, h * 0.03),
      w: ctaW,
      h: ctaH
    };

    // Place overflowing basket cleanly centered inside open gap between subY and ctaBtn
    const gapTop = this.subY + 26;
    const gapBottom = this.ctaBtn.y - 20;
    const gapH = Math.max(140, gapBottom - gapTop);
    const basketW = Math.min(w * 0.52, gapH * 1.15, 224);
    const basketH = basketW * 0.56;
    this.basketGeom = {
      cx: w * 0.5,
      cy: gapTop + gapH * 0.62,
      w: basketW,
      h: basketH
    };
  }

  private createConfetti(w: number, h: number, randomY: boolean): ConfettiPiece {
    return {
      x: Math.random() * w,
      y: randomY ? Math.random() * h : -15 - Math.random() * 40,
      vx: (Math.random() - 0.5) * 32,
      vy: 65 + Math.random() * 75,
      w: 8 + Math.random() * 8,
      h: 5 + Math.random() * 6,
      color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
      rotation: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 6,
      phase: Math.random() * Math.PI * 2
    };
  }

  private createBalloon(w: number, h: number, idx: number, staggered: boolean): BalloonEntity {
    const radius = Math.max(22, Math.min(36, Math.min(w, h) * 0.068));
    const laneCount = 6;
    const laneW = (w - radius * 2.2) / laneCount;
    const baseX = radius * 1.1 + laneW * (idx % laneCount) + laneW * (0.25 + Math.random() * 0.5);
    return {
      x: baseX,
      baseX,
      y: staggered ? h * (0.35 + Math.random() * 0.72) : h + radius + 20 + Math.random() * 80,
      radius,
      color: BALLOON_COLORS[idx % BALLOON_COLORS.length],
      speed: 55 + Math.random() * 38,
      phase: Math.random() * Math.PI * 2,
      swayAmp: 12 + Math.random() * 14
    };
  }

  update(dt: number, ctx: SceneContext): void {
    this.time += dt;
    this.layout(ctx);

    const k = 120;
    const damp = 9;
    this.extraBounceVel += (-k * this.extraBounce - damp * this.extraBounceVel) * dt;
    this.extraBounce += this.extraBounceVel * dt;

    for (let i = 0; i < this.confetti.length; i++) {
      const c = this.confetti[i];
      c.x += (c.vx + Math.sin(this.time * 2.4 + c.phase) * 24) * dt;
      c.y += c.vy * dt;
      c.rotation += c.vrot * dt;
      if (c.y > ctx.h + 24) {
        this.confetti[i] = this.createConfetti(ctx.w, ctx.h, false);
      }
    }

    for (let i = 0; i < this.balloons.length; i++) {
      const b = this.balloons[i];
      b.y -= b.speed * dt;
      b.x = b.baseX + Math.sin(this.time * 1.8 + b.phase) * b.swayAmp;
      if (b.y < -b.radius * 2.4) {
        this.balloons[i] = this.createBalloon(ctx.w, ctx.h, i, false);
      }
    }

    for (let i = this.hopFruits.length - 1; i >= 0; i--) {
      const hf = this.hopFruits[i];
      hf.life += dt;
      if (hf.life >= hf.maxLife) {
        this.hopFruits.splice(i, 1);
        continue;
      }
      hf.x += hf.vx * dt;
      hf.y += hf.vy * dt;
      hf.vy += 680 * dt;
      hf.rot += hf.vrot * dt;
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.kind === 'confetti') {
        p.vy += 180 * dt;
        p.rotation += dt * 7;
      } else if (p.kind === 'sparkle') {
        p.vy += 70 * dt;
        p.rotation += dt * 4;
      }
    }
  }

  render(rc: CanvasRenderingContext2D, ctx: SceneContext): void {
    const { w, h, selectedFruit } = ctx;
    drawSkyAndHills(rc, w, h, this.time, selectedFruit);

    // Floating pastel balloons
    for (let i = 0; i < this.balloons.length; i++) {
      const b = this.balloons[i];
      drawBalloon(rc, b.x, b.y, b.radius, b.color, this.time, b.phase);
    }

    // Confetti shower
    for (let i = 0; i < this.confetti.length; i++) {
      const c = this.confetti[i];
      rc.save();
      rc.translate(c.x, c.y);
      rc.rotate(c.rotation);
      rc.fillStyle = c.color;
      roundRectPath(rc, -c.w * 0.5, -c.h * 0.5, c.w, c.h, 2);
      rc.fill();
      rc.restore();
    }

    // Happy hopping mini-fruits launched when child taps the basket
    for (let i = 0; i < this.hopFruits.length; i++) {
      const hf = this.hopFruits[i];
      const alpha = Math.max(0, 1 - Math.max(0, (hf.life - (hf.maxLife - 0.3)) / 0.3));
      rc.save();
      rc.globalAlpha = alpha;
      drawFruit(rc, selectedFruit.id, hf.x, hf.y, hf.radius, hf.rot, {
        time: this.time + i,
        happy: true
      });
      rc.restore();
    }

    // Overflowing happily bouncing smiling basket
    const basketBounce = Math.abs(Math.sin(this.time * 4.4)) * 0.42 + Math.max(0, this.extraBounce);
    drawBasket(
      rc,
      this.basketGeom.cx,
      this.basketGeom.cy,
      this.basketGeom.w,
      this.basketGeom.h,
      this.basketFruits,
      basketBounce,
      { comboGlow: 0.65, smiling: true }
    );

    // Big OLEY!, 3 swaying gold stars & subtitle
    this.drawHeader(rc, ctx);

    // Orbiting sparkles around OLEY!
    for (let i = 0; i < 6; i++) {
      const ang = this.time * 1.4 + (Math.PI * 2 * i) / 6;
      const rx = Math.min(136, w * 0.34);
      const ry = 36;
      const sx = w * 0.5 + Math.cos(ang) * rx;
      const sy = this.titleY + Math.sin(ang) * ry;
      const alpha = 0.45 + 0.55 * Math.abs(Math.sin(this.time * 3.5 + i));
      drawSparkle(rc, sx, sy, 10 + (i % 2) * 4, i % 2 === 0 ? '#FFF59D' : '#FFFFFF', alpha, ang);
    }

    // Pop particles
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      const alpha = Math.max(0, 1 - p.life / p.maxLife);
      if (p.kind === 'note') {
        drawMusicNote(rc, p.x, p.y, p.size, p.color, alpha, p.variant);
      } else if (p.kind === 'heart') {
        drawHeart(rc, p.x, p.y, p.size, p.color, alpha);
      } else if (p.kind === 'confetti') {
        rc.save();
        rc.globalAlpha = alpha;
        rc.translate(p.x, p.y);
        rc.rotate(p.rotation);
        rc.fillStyle = p.color;
        rc.fillRect(-p.size * 0.5, -p.size * 0.3, p.size, p.size * 0.6);
        rc.restore();
      } else {
        drawSparkle(rc, p.x, p.y, p.size, p.color, alpha, p.rotation);
      }
    }

    // After 1.1s reveal big bouncing "Yeni Meyve Seç!" button
    if (this.time >= 1.1) {
      const enterP = Math.min(1, (this.time - 1.1) / 0.42);
      const scaleIn = easeOutBack(enterP);
      const pulse = scaleIn * (1 + Math.sin((this.time - 1.1) * 4.2) * 0.045);
      const fontSize = Math.min(26, Math.max(19, this.ctaBtn.h * 0.36));

      drawRoundedButton(
        rc,
        this.ctaBtn.x,
        this.ctaBtn.y,
        this.ctaBtn.w,
        this.ctaBtn.h,
        'Yeni Meyve Seç!',
        {
          bgTop: '#4ADE80',
          bgBottom: '#16A34A',
          lipColor: '#15803D',
          textColor: '#FFFFFF',
          borderColor: '#DCFCE7',
          pulse,
          fontSize,
          icon: 'none'
        }
      );
    }

    // Top-right mute button
    const muted = ctx.saveData.muted;
    drawRoundedButton(rc, this.muteBtn.x, this.muteBtn.y, this.muteBtn.w, this.muteBtn.h, '', {
      bgTop: muted ? '#CBD5E1' : '#38BDF8',
      bgBottom: muted ? '#94A3B8' : '#0284C7',
      lipColor: muted ? '#64748B' : '#0369A1',
      borderColor: '#FFFFFF',
      textColor: '#FFFFFF',
      icon: muted ? 'sound-off' : 'sound-on'
    });
  }

  private drawHeader(rc: CanvasRenderingContext2D, ctx: SceneContext): void {
    const { w, selectedFruit } = ctx;
    const popScale = 1 + Math.sin(this.time * 5.2) * 0.06;
    const fontSize = this.titleFontSize;

    // OLEY! title
    rc.save();
    rc.translate(w * 0.5, this.titleY);
    rc.scale(popScale, popScale);
    rc.rotate(Math.sin(this.time * 3.1) * 0.032);
    rc.font = `900 ${fontSize}px ${FONT_FAMILY}`;
    rc.textAlign = 'center';
    rc.textBaseline = 'middle';
    rc.lineJoin = 'round';
    rc.lineCap = 'round';

    rc.fillStyle = 'rgba(30, 58, 95, 0.25)';
    rc.fillText('OLEY!', 0, 6);
    rc.lineWidth = Math.max(14, fontSize * 0.24);
    rc.strokeStyle = '#FFFFFF';
    rc.strokeText('OLEY!', 0, 0);
    rc.lineWidth = Math.max(6, fontSize * 0.1);
    rc.strokeStyle = '#4C1D95';
    rc.strokeText('OLEY!', 0, 0);

    const grad = rc.createLinearGradient(0, -fontSize * 0.5, 0, fontSize * 0.5);
    grad.addColorStop(0, '#FEF08A');
    grad.addColorStop(0.5, '#FACC15');
    grad.addColorStop(1, '#F97316');
    rc.fillStyle = grad;
    rc.fillText('OLEY!', 0, 0);
    rc.restore();

    // 3 big swaying gold stars
    const starR = Math.min(26, Math.max(18, w * 0.056));
    const starGap = starR * 2.55;
    for (let i = 0; i < 3; i++) {
      const ox = (i - 1) * starGap;
      const oy = i === 1 ? -6 : 4;
      const sway = Math.sin(this.time * 3.2 + i * 0.9) * 4;
      drawStarBadge(rc, w * 0.5 + ox, this.starsY + oy + sway, starR, this.time + i * 0.5);
    }

    // Auto-fitted cheerful subtitle
    const subText = `Harikasın! ${selectedFruit.name} topladın!`;
    const maxSubW = Math.max(180, w - 34);
    let subSize = Math.min(22, Math.max(16, w * 0.048));
    rc.save();
    rc.font = `800 ${subSize}px ${FONT_FAMILY}`;
    const sw = rc.measureText(subText).width;
    if (sw > maxSubW) {
      subSize = Math.max(13, subSize * (maxSubW / sw));
      rc.font = `800 ${subSize}px ${FONT_FAMILY}`;
    }
    rc.textAlign = 'center';
    rc.textBaseline = 'middle';
    rc.lineJoin = 'round';
    rc.lineWidth = 6;
    rc.strokeStyle = '#FFFFFF';
    rc.strokeText(subText, w * 0.5, this.subY);
    rc.fillStyle = selectedFruit.accentColor;
    rc.fillText(subText, w * 0.5, this.subY);
    rc.restore();
  }

  private spawnBasketHop(): void {
    const { cx, cy, w, h } = this.basketGeom;
    for (let i = 0; i < 3; i++) {
      this.hopFruits.push({
        x: cx + (Math.random() - 0.5) * w * 0.36,
        y: cy - h * 0.38,
        vx: (Math.random() - 0.5) * 140,
        vy: -210 - Math.random() * 110,
        radius: Math.max(18, Math.min(26, w * 0.12)),
        rot: 0,
        vrot: (Math.random() - 0.5) * 8,
        life: 0,
        maxLife: 1.05
      });
    }
  }

  private spawnBalloonPop(x: number, y: number, color: string): void {
    for (let i = 0; i < 12; i++) {
      const angle = (Math.PI * 2 * i) / 12 + (Math.random() - 0.5) * 0.25;
      const speed = 90 + Math.random() * 140;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 30,
        size: 9 + Math.random() * 8,
        color: i % 3 === 0 ? '#FFFFFF' : i % 3 === 1 ? '#FDE047' : color,
        life: 0,
        maxLife: 0.55 + Math.random() * 0.3,
        kind: i % 2 === 0 ? 'sparkle' : 'confetti',
        variant: 0,
        rotation: Math.random() * Math.PI
      });
    }

    for (let i = 0; i < 2; i++) {
      this.particles.push({
        x: x + (Math.random() - 0.5) * 20,
        y,
        vx: (Math.random() - 0.5) * 55,
        vy: -95 - Math.random() * 45,
        size: 16,
        color: i === 0 ? color : '#EC4899',
        life: 0,
        maxLife: 0.85,
        kind: i === 0 ? 'note' : 'heart',
        variant: i === 0 ? 0 : 1,
        rotation: 0
      });
    }
  }

  onPointerDown(x: number, y: number, ctx: SceneContext): void {
    if (hitRect(x, y, this.muteBtn, 12)) {
      ctx.toggleMute();
      if (!ctx.saveData.muted) {
        soundEngine.playSelect();
      }
      return;
    }

    if (this.time >= 1.1 && hitRect(x, y, this.ctaBtn, 16)) {
      soundEngine.playSelect();
      ctx.navigate('select');
      return;
    }

    // Pop any tapped pastel balloon!
    for (let i = this.balloons.length - 1; i >= 0; i--) {
      const b = this.balloons[i];
      if (Math.hypot(x - b.x, y - b.y) <= b.radius * 1.45) {
        soundEngine.playBalloonPop();
        this.spawnBalloonPop(b.x, b.y, b.color);
        this.extraBounce = 0.45;
        this.extraBounceVel = 3.5;
        this.balloons[i] = this.createBalloon(ctx.w, ctx.h, i, false);
        return;
      }
    }

    // Playful interactive basket bounce: hops fruits & plays xylophone + giggle!
    const bd = Math.hypot(x - this.basketGeom.cx, y - this.basketGeom.cy);
    if (bd < this.basketGeom.w * 0.62) {
      soundEngine.playNextMelodyNote(false);
      soundEngine.playGiggle();
      this.extraBounce = 0.72;
      this.extraBounceVel = 4.6;
      this.spawnBasketHop();
      this.spawnBalloonPop(x, y, '#FACC15');
    }
  }
}
