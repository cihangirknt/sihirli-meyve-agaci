import { soundEngine } from '../audio/soundEngine';
import {
  drawHeart,
  drawMusicNote,
  drawRoundedButton,
  drawSparkle,
  drawTapGuide
} from '../graphics/drawEffects';
import { drawFruit } from '../graphics/drawFruits';
import { drawBasket, drawMagicalTree, drawSkyAndHills, drawTopCanopy } from '../graphics/drawWorld';
import type { Scene, SceneContext } from '../types';

const FONT_FAMILY =
  "'Fredoka', 'Baloo 2', 'Nunito', 'Comic Sans MS', 'Segoe UI Rounded', system-ui, sans-serif";

const REQUIRED_TAPS = 3;
const TRANSITION_DURATION = 0.85;

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface HangingSlot {
  dx: number;
  dy: number;
  baseScale: number;
  phase: number;
  detached: boolean;
  fx: number;
  fy: number;
  fvx: number;
  fvy: number;
  rot: number;
  vrot: number;
}

interface MiniBounceFruit {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  rot: number;
  vrot: number;
  life: number;
  maxLife: number;
  bounced: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  rotation: number;
  vrot: number;
  life: number;
  maxLife: number;
  kind: 'leaf' | 'sparkle' | 'note' | 'heart';
  variant: 0 | 1;
}

const HANGING_OFFSETS: Array<[number, number, number]> = [
  [-84, -22, 0.96],
  [-56, -66, 1.0],
  [-20, -80, 0.92],
  [26, -76, 1.02],
  [64, -52, 0.95],
  [86, -8, 1.0],
  [-72, 24, 1.02],
  [-30, 42, 0.96],
  [18, 46, 1.04],
  [58, 30, 0.95],
  [-12, -24, 1.0],
  [34, -14, 0.94]
];

function hitRect(px: number, py: number, r: Rect, pad = 10): boolean {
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

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function easeOutBack(t: number): number {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

export class TreeShakeScene implements Scene {
  private time = 0;
  private taps = 0;
  private shakePos = 0;
  private shakeVel = 0;
  private shakeCooldown = 0;
  private transitionTimer = -1;
  private blinkTimer = 1.8;
  private isBlinking = false;
  private fruitJiggle = 0;
  private dotPopTimers = [0, 0, 0];

  // Interactive clickable butterfly
  private bfPos = { x: 180, y: 200 };
  private bfSpinTimer = 0;
  private bfPhaseOffset = 0;
  private bfAnchorOffset = { dx: 118, dy: -90 };

  private hanging: HangingSlot[] = [];
  private miniFruits: MiniBounceFruit[] = [];
  private particles: Particle[] = [];

  private backBtn: Rect = { x: 0, y: 0, w: 48, h: 48 };
  private pauseBtn: Rect = { x: 0, y: 0, w: 48, h: 48 };
  private treeCenter = { x: 0, y: 0, scale: 1 };

  enter(ctx: SceneContext): void {
    // Fresh random royalty-free melody starts right here and continues seamlessly through CatchScene!
    soundEngine.startRoundMusic();

    this.time = 0;
    this.taps = 0;
    this.shakePos = 0;
    this.shakeVel = 0;
    this.shakeCooldown = 0;
    this.transitionTimer = -1;
    this.blinkTimer = 1.8;
    this.isBlinking = false;
    this.fruitJiggle = 0;
    this.dotPopTimers = [0, 0, 0];
    this.bfSpinTimer = 0;
    this.bfPhaseOffset = 0;
    this.bfAnchorOffset = { dx: 118, dy: -90 };
    this.miniFruits = [];
    this.particles = [];

    this.hanging = HANGING_OFFSETS.map(([dx, dy, baseScale], i) => ({
      dx,
      dy,
      baseScale,
      phase: i * 0.7 + Math.random() * 0.5,
      detached: false,
      fx: 0,
      fy: 0,
      fvx: 0,
      fvy: 0,
      rot: 0,
      vrot: 0
    }));

    this.layout(ctx);
  }

  private layout(ctx: SceneContext): void {
    const { w, h } = ctx;
    const topPad = Math.max(10, ctx.safeTop);
    const bottomPad = Math.max(12, ctx.safeBottom);

    const btnSize = Math.min(52, Math.max(44, Math.min(w, h) * 0.12));
    this.backBtn = { x: 14, y: topPad + 4, w: btnSize, h: btnSize };
    this.pauseBtn = { x: w - 14 - btnSize, y: topPad + 4, w: btnSize, h: btnSize };

    // Progress pill occupies bottom ~62px; header occupies top ~64px
    const headerFloor = this.backBtn.y + this.backBtn.h + 12;
    const pillTop = h - bottomPad - 58;
    const availH = Math.max(240, pillTop - headerFloor);

    const scale = Math.max(0.56, Math.min(w / 385, availH / 410, 1.24));
    this.treeCenter = {
      x: w * 0.5,
      y: Math.min(pillTop - 10, h * 0.79),
      scale
    };
  }

  update(dt: number, ctx: SceneContext): void {
    this.time += dt;
    this.layout(ctx);

    if (this.shakeCooldown > 0) {
      this.shakeCooldown = Math.max(0, this.shakeCooldown - dt);
    }

    // Spring-damped trunk/canopy shake
    const k = this.taps >= REQUIRED_TAPS ? 190 : 145;
    const damp = this.taps >= REQUIRED_TAPS ? 7.5 : 8.5;
    const accel = -k * this.shakePos - damp * this.shakeVel;
    this.shakeVel += accel * dt;
    this.shakePos += this.shakeVel * dt;

    this.fruitJiggle = Math.max(0, this.fruitJiggle - dt * 1.9);

    for (let i = 0; i < this.dotPopTimers.length; i++) {
      this.dotPopTimers[i] = Math.max(0, this.dotPopTimers[i] - dt * 2.8);
    }

    // Cute periodic blinking
    this.blinkTimer -= dt;
    if (this.blinkTimer <= 0) {
      if (this.isBlinking) {
        this.isBlinking = false;
        this.blinkTimer = 2.4 + Math.random() * 2.1;
      } else {
        this.isBlinking = true;
        this.blinkTimer = 0.14;
      }
    }

    // Update interactive butterfly orbit
    if (this.bfSpinTimer > 0) {
      this.bfSpinTimer = Math.max(0, this.bfSpinTimer - dt);
    }
    const { x: cx, y: baseY, scale } = this.treeCenter;
    const crownCy = baseY - 220 * scale;
    const bfT = this.time * 1.45 + this.bfPhaseOffset;
    const rawBfX = cx + this.bfAnchorOffset.dx * scale + Math.sin(bfT) * 28 * scale;
    const rawBfY = crownCy + this.bfAnchorOffset.dy * scale + Math.cos(bfT * 1.7) * 20 * scale;
    this.bfPos.x = Math.max(28, Math.min(ctx.w - 28, rawBfX));
    this.bfPos.y = Math.max(this.backBtn.y + this.backBtn.h + 26, Math.min(ctx.h - 110, rawBfY));

    // Update mini bouncing preview fruits (from taps 1 & 2)
    const groundY = Math.min(ctx.h - 72, this.treeCenter.y + 8);
    for (let i = this.miniFruits.length - 1; i >= 0; i--) {
      const m = this.miniFruits[i];
      m.life += dt;
      if (m.life >= m.maxLife) {
        this.miniFruits.splice(i, 1);
        continue;
      }
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      m.vy += 860 * dt;
      m.rot += m.vrot * dt;
      if (m.y >= groundY && m.vy > 0 && !m.bounced) {
        m.y = groundY;
        m.vy = -m.vy * 0.42;
        m.vx *= 0.72;
        m.bounced = true;
      }
    }

    // Update detached tumbling fruits during final drop transition
    for (let i = 0; i < this.hanging.length; i++) {
      const slot = this.hanging[i];
      if (!slot.detached) continue;
      slot.fx += slot.fvx * dt;
      slot.fy += slot.fvy * dt;
      slot.fvy += 980 * dt;
      slot.rot += slot.vrot * dt;
    }

    // Update particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
        continue;
      }
      if (p.kind === 'leaf') {
        p.x += (p.vx + Math.sin(this.time * 5.2 + i) * 34) * dt;
        p.y += p.vy * dt;
        p.vy += 120 * dt;
        p.rotation += p.vrot * dt;
      } else if (p.kind === 'note' || p.kind === 'heart') {
        p.x += (p.vx + Math.sin(this.time * 4 + i) * 18) * dt;
        p.y += p.vy * dt;
      } else {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 90 * dt;
        p.rotation += p.vrot * dt;
      }
    }

    // Smooth 0.85s tree -> canopy transition into CatchScene
    if (this.transitionTimer >= 0) {
      this.transitionTimer += dt;
      if (this.transitionTimer >= TRANSITION_DURATION) {
        this.transitionTimer = -1;
        ctx.navigate('catch');
      }
    }
  }

  render(rc: CanvasRenderingContext2D, ctx: SceneContext): void {
    const { w, h, selectedFruit } = ctx;
    const isTransitioning = this.transitionTimer >= 0;
    const p = isTransitioning ? Math.min(1, this.transitionTimer / TRANSITION_DURATION) : 0;

    const hillOffsetY = isTransitioning ? easeInOutCubic(p) * (h * 0.08) : 0;
    drawSkyAndHills(rc, w, h, this.time, selectedFruit, hillOffsetY);

    // Friendly prompt badge cleanly centered between header buttons
    if (!isTransitioning && this.taps < REQUIRED_TAPS) {
      const promptText = this.taps === 0 ? 'Ağaca Dokun!' : 'Biraz Daha!';
      const promptY = this.backBtn.y + this.backBtn.h * 0.5;
      const maxPromptW = Math.max(120, this.pauseBtn.x - (this.backBtn.x + this.backBtn.w) - 16);
      let fontSize = Math.min(26, Math.max(19, w * 0.056));
      rc.save();
      rc.font = `900 ${fontSize}px ${FONT_FAMILY}`;
      const pw = rc.measureText(promptText).width;
      if (pw > maxPromptW) {
        fontSize = Math.max(16, fontSize * (maxPromptW / pw));
        rc.font = `900 ${fontSize}px ${FONT_FAMILY}`;
      }
      rc.textAlign = 'center';
      rc.textBaseline = 'middle';
      rc.lineJoin = 'round';
      rc.lineWidth = Math.max(6, fontSize * 0.24);
      rc.strokeStyle = '#FFFFFF';
      rc.strokeText(promptText, w * 0.5, promptY);
      rc.lineWidth = Math.max(2.5, fontSize * 0.1);
      rc.strokeStyle = '#1E3A5F';
      rc.strokeText(promptText, w * 0.5, promptY);
      rc.fillStyle = selectedFruit.primaryColor;
      rc.fillText(promptText, w * 0.5, promptY);
      rc.restore();
    }

    // Tree transforms (slides down smoothly during transition)
    const treeSlideY = isTransitioning ? easeInOutCubic(p) * (h * 0.72) : 0;
    const baseY = this.treeCenter.y + treeSlideY;
    const crownCx = this.treeCenter.x + this.shakePos * 1.1;
    const crownCy = baseY - 220 * this.treeCenter.scale;
    const shakeAngle = this.shakePos * 0.0046 + Math.sin(this.time * 1.1) * 0.012;

    const hangingFruits = this.hanging.map((slot) => {
      const jiggle =
        Math.sin(this.time * 16 + slot.phase) * this.fruitJiggle * 0.26 +
        Math.sin(this.time * 1.8 + slot.phase) * 0.05;
      return {
        dx: slot.dx,
        dy: slot.dy,
        fruitId: selectedFruit.id,
        scale: slot.baseScale * (1 + Math.sin(this.time * 12 + slot.phase) * this.fruitJiggle * 0.09),
        rotation: jiggle,
        visible: !slot.detached
      };
    });

    drawMagicalTree(rc, this.treeCenter.x, baseY, this.treeCenter.scale, this.time, selectedFruit.id, {
      shakeAngle,
      shakeOffsetX: this.shakePos * 0.55,
      blossomColor: selectedFruit.blossomColor,
      hangingFruits,
      showFace: true,
      blink: this.isBlinking,
      butterfly: false,
      happyLevel: Math.min(1, this.taps / REQUIRED_TAPS),
      chargeProgress: Math.min(1, this.taps / REQUIRED_TAPS)
    });

    // Mini bouncing fruits from taps 1 & 2
    for (let i = 0; i < this.miniFruits.length; i++) {
      const m = this.miniFruits[i];
      const alpha = Math.max(0, 1 - Math.max(0, (m.life - (m.maxLife - 0.35)) / 0.35));
      rc.save();
      rc.globalAlpha = alpha;
      drawFruit(rc, selectedFruit.id, m.x, m.y, m.radius, m.rot, {
        time: this.time + i,
        happy: true
      });
      rc.restore();
    }

    // Detached tumbling fruits during final drop
    const detachedRadius = Math.max(18, Math.min(28, 22 * this.treeCenter.scale));
    for (let i = 0; i < this.hanging.length; i++) {
      const slot = this.hanging[i];
      if (!slot.detached) continue;
      drawFruit(rc, selectedFruit.id, slot.fx, slot.fy, detachedRadius, slot.rot, {
        time: this.time + slot.phase,
        happy: true
      });
    }

    // Clickable fluttering cute butterfly
    if (!isTransitioning) {
      this.drawButterfly(rc, this.bfPos.x, this.bfPos.y, Math.max(14, 18 * this.treeCenter.scale));
    }

    // Particles
    for (let i = 0; i < this.particles.length; i++) {
      const pt = this.particles[i];
      const alpha = Math.max(0, 1 - pt.life / pt.maxLife);
      if (pt.kind === 'leaf') {
        this.drawLeaf(rc, pt.x, pt.y, pt.size, pt.color, alpha, pt.rotation);
      } else if (pt.kind === 'note') {
        drawMusicNote(rc, pt.x, pt.y, pt.size, pt.color, alpha, pt.variant);
      } else if (pt.kind === 'heart') {
        drawHeart(rc, pt.x, pt.y, pt.size, pt.color, alpha);
      } else {
        drawSparkle(rc, pt.x, pt.y, pt.size, pt.color, alpha, pt.rotation);
      }
    }

    // Tap guide over tree crown when resting
    if (
      !isTransitioning &&
      this.taps < REQUIRED_TAPS &&
      Math.abs(this.shakePos) < 4.5 &&
      this.shakeCooldown <= 0.12
    ) {
      drawTapGuide(
        rc,
        crownCx + 34 * this.treeCenter.scale,
        crownCy + 10 * this.treeCenter.scale,
        this.time
      );
    }

    // Seamless incoming top canopy & rising basket during transition to CatchScene
    if (isTransitioning) {
      const canopyHide = Math.min(220, h * 0.28);
      const canopyOffset = -canopyHide * (1 - easeOutBack(Math.min(1, p * 1.15)));
      drawTopCanopy(rc, w, h, this.time, selectedFruit.blossomColor, canopyOffset);

      const bottomPad = Math.max(12, ctx.safeBottom);
      const basketW = Math.min(w * 0.44, 178);
      const basketH = basketW * 0.56;
      const targetBasketCy = h - bottomPad - basketH * 0.56;
      const riseOffset = (1 - easeOutCubic(Math.min(1, p * 1.1))) * (h * 0.30);
      drawBasket(rc, w * 0.5, targetBasketCy + riseOffset, basketW, basketH, [], 0, {
        smiling: true
      });
    } else {
      this.drawProgressDots(rc, ctx);
    }

    // Header buttons
    drawRoundedButton(rc, this.backBtn.x, this.backBtn.y, this.backBtn.w, this.backBtn.h, '', {
      bgTop: '#FDE047',
      bgBottom: '#F59E0B',
      lipColor: '#D97706',
      borderColor: '#FFFFFF',
      textColor: '#FFFFFF',
      icon: 'back'
    });

    drawRoundedButton(rc, this.pauseBtn.x, this.pauseBtn.y, this.pauseBtn.w, this.pauseBtn.h, '', {
      bgTop: '#38BDF8',
      bgBottom: '#0284C7',
      lipColor: '#0369A1',
      borderColor: '#FFFFFF',
      textColor: '#FFFFFF',
      icon: 'pause'
    });
  }

  private drawButterfly(rc: CanvasRenderingContext2D, x: number, y: number, size: number): void {
    const flap = 0.52 + 0.48 * Math.abs(Math.sin(this.time * (this.bfSpinTimer > 0 ? 22 : 11)));
    const spin = this.bfSpinTimer > 0 ? (1 - this.bfSpinTimer / 0.55) * Math.PI * 2 : 0;

    rc.save();
    rc.translate(x, y);
    rc.rotate(spin + Math.sin(this.time * 2.8) * 0.14);

    // Upper wings
    rc.fillStyle = '#FF7EB6';
    rc.strokeStyle = '#FFFFFF';
    rc.lineWidth = 2;
    rc.beginPath();
    rc.ellipse(-size * 0.65 * flap, -size * 0.3, size * 0.72 * flap, size * 0.56, -0.35, 0, Math.PI * 2);
    rc.fill();
    rc.stroke();
    rc.beginPath();
    rc.ellipse(size * 0.65 * flap, -size * 0.3, size * 0.72 * flap, size * 0.56, 0.35, 0, Math.PI * 2);
    rc.fill();
    rc.stroke();

    // Lower wings
    rc.fillStyle = '#FDE047';
    rc.beginPath();
    rc.ellipse(-size * 0.48 * flap, size * 0.34, size * 0.48 * flap, size * 0.38, 0.3, 0, Math.PI * 2);
    rc.fill();
    rc.beginPath();
    rc.ellipse(size * 0.48 * flap, size * 0.34, size * 0.48 * flap, size * 0.38, -0.3, 0, Math.PI * 2);
    rc.fill();

    // Cute body
    rc.fillStyle = '#4C1D95';
    rc.beginPath();
    rc.ellipse(0, 0, size * 0.16, size * 0.56, 0, 0, Math.PI * 2);
    rc.fill();

    // Antennae
    rc.strokeStyle = '#4C1D95';
    rc.lineWidth = 1.8;
    rc.beginPath();
    rc.moveTo(-2, -size * 0.48);
    rc.quadraticCurveTo(-size * 0.25, -size * 0.9, -size * 0.36, -size * 0.85);
    rc.moveTo(2, -size * 0.48);
    rc.quadraticCurveTo(size * 0.25, -size * 0.9, size * 0.36, -size * 0.85);
    rc.stroke();

    rc.restore();
  }

  private drawLeaf(
    rc: CanvasRenderingContext2D,
    x: number,
    y: number,
    size: number,
    color: string,
    alpha: number,
    rotation: number
  ): void {
    rc.save();
    rc.globalAlpha = alpha;
    rc.translate(x, y);
    rc.rotate(rotation);
    rc.fillStyle = color;
    rc.beginPath();
    rc.ellipse(0, 0, size, size * 0.52, 0, 0, Math.PI * 2);
    rc.fill();
    rc.strokeStyle = 'rgba(255,255,255,0.45)';
    rc.lineWidth = 1.5;
    rc.beginPath();
    rc.moveTo(-size * 0.65, 0);
    rc.lineTo(size * 0.65, 0);
    rc.stroke();
    rc.restore();
  }

  private drawProgressDots(rc: CanvasRenderingContext2D, ctx: SceneContext): void {
    const { w, h, selectedFruit } = ctx;
    const bottomPad = Math.max(12, ctx.safeBottom);
    const y = h - bottomPad - 30;
    const spacing = 54;
    const startX = w * 0.5 - spacing;

    rc.save();
    rc.fillStyle = 'rgba(255, 255, 255, 0.82)';
    rc.strokeStyle = '#FFFFFF';
    rc.lineWidth = 3;
    const pillW = 176;
    const pillH = 46;
    roundRectPath(rc, w * 0.5 - pillW * 0.5, y - pillH * 0.5, pillW, pillH, 23);
    rc.fill();
    rc.stroke();
    rc.restore();

    for (let i = 0; i < REQUIRED_TAPS; i++) {
      const dx = startX + i * spacing;
      const filled = i < this.taps;
      const pop = Math.sin(this.dotPopTimers[i] * Math.PI) * 0.35;
      const r = 13.5 * (1 + pop);

      rc.save();
      rc.beginPath();
      rc.arc(dx, y, r + 3, 0, Math.PI * 2);
      rc.fillStyle = filled ? '#FFFFFF' : 'rgba(148, 163, 184, 0.25)';
      rc.fill();

      rc.beginPath();
      rc.arc(dx, y, r, 0, Math.PI * 2);
      rc.fillStyle = filled ? '#FACC15' : '#E2E8F0';
      rc.fill();
      rc.restore();

      if (filled) {
        drawFruit(rc, selectedFruit.id, dx, y, r * 0.92, 0, {
          time: this.time + i * 0.5,
          happy: false
        });
      }
    }
  }

  private spawnMiniDropFruits(count: number): void {
    const { x: cx, y: baseY, scale } = this.treeCenter;
    const crownCy = baseY - 220 * scale;
    for (let i = 0; i < count; i++) {
      const spread = (Math.random() - 0.5) * 140 * scale;
      this.miniFruits.push({
        x: cx + spread,
        y: crownCy + (Math.random() - 0.5) * 60 * scale,
        vx: (Math.random() - 0.5) * 130,
        vy: -110 - Math.random() * 90,
        radius: Math.max(15, 19 * scale),
        rot: 0,
        vrot: (Math.random() - 0.5) * 6,
        life: 0,
        maxLife: 1.45 + Math.random() * 0.3,
        bounced: false
      });
    }
  }

  private spawnShakeParticles(level: 1 | 2 | 3, ctx: SceneContext): void {
    const { scale, x: cx, y: baseY } = this.treeCenter;
    const crownCy = baseY - 220 * scale;
    const leafCount = level === 1 ? 8 : level === 2 ? 15 : 24;
    const leafColors = ['#4ADE80', '#22C55E', '#86EFAC', ctx.selectedFruit.blossomColor];

    for (let i = 0; i < leafCount; i++) {
      this.particles.push({
        x: cx + (Math.random() - 0.5) * 230 * scale,
        y: crownCy + (Math.random() - 0.5) * 150 * scale,
        vx: (Math.random() - 0.5) * (60 + level * 25),
        vy: 30 + Math.random() * 80 - level * 20,
        size: 8 + Math.random() * 7,
        color: leafColors[Math.floor(Math.random() * leafColors.length)],
        rotation: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 6,
        life: 0,
        maxLife: 0.9 + Math.random() * 0.6,
        kind: 'leaf',
        variant: 0
      });
    }

    const sparkleCount = level === 1 ? 6 : level === 2 ? 10 : 16;
    for (let i = 0; i < sparkleCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 50 + Math.random() * (60 + level * 40);
      this.particles.push({
        x: cx + (Math.random() - 0.5) * 140 * scale,
        y: crownCy + (Math.random() - 0.5) * 110 * scale,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 40,
        size: 8 + Math.random() * 8,
        color: i % 2 === 0 ? '#FFF59D' : '#FFFFFF',
        rotation: Math.random() * Math.PI,
        vrot: 3,
        life: 0,
        maxLife: 0.6 + Math.random() * 0.35,
        kind: 'sparkle',
        variant: 0
      });
    }

    const noteCount = level === 1 ? 1 : level === 2 ? 3 : 5;
    for (let i = 0; i < noteCount; i++) {
      this.particles.push({
        x: cx + (Math.random() - 0.5) * 150 * scale,
        y: crownCy - 30 * scale + (Math.random() - 0.5) * 40 * scale,
        vx: (Math.random() - 0.5) * 50,
        vy: -75 - Math.random() * 45,
        size: 15 + Math.random() * 5,
        color: i % 2 === 0 ? '#EC4899' : '#3B82F6',
        rotation: 0,
        vrot: 0,
        life: 0,
        maxLife: 0.9 + Math.random() * 0.35,
        kind: 'note',
        variant: i % 2 === 0 ? 0 : 1
      });
    }
  }

  private spawnButterflyHearts(x: number, y: number): void {
    for (let i = 0; i < 4; i++) {
      this.particles.push({
        x: x + (Math.random() - 0.5) * 24,
        y: y + (Math.random() - 0.5) * 16,
        vx: (Math.random() - 0.5) * 70,
        vy: -85 - Math.random() * 45,
        size: 12 + Math.random() * 4,
        color: i % 2 === 0 ? '#FF5D8F' : '#F472B6',
        rotation: 0,
        vrot: 0,
        life: 0,
        maxLife: 0.8 + Math.random() * 0.3,
        kind: 'heart',
        variant: 0
      });
    }
    for (let i = 0; i < 6; i++) {
      const ang = (Math.PI * 2 * i) / 6;
      this.particles.push({
        x,
        y,
        vx: Math.cos(ang) * 85,
        vy: Math.sin(ang) * 85,
        size: 8,
        color: i % 2 === 0 ? '#FDE047' : '#FFFFFF',
        rotation: ang,
        vrot: 3,
        life: 0,
        maxLife: 0.55,
        kind: 'sparkle',
        variant: 0
      });
    }
  }

  private triggerShake(ctx: SceneContext): void {
    if (this.transitionTimer >= 0 || this.taps >= REQUIRED_TAPS) return;
    if (this.shakeCooldown > 0.22) return;

    this.taps += 1;
    this.shakeCooldown = 0.38;
    const level = Math.min(3, this.taps) as 1 | 2 | 3;
    const dir = this.taps % 2 === 1 ? 1 : -1;

    this.dotPopTimers[this.taps - 1] = 1;
    this.shakeVel = dir * (170 + level * 115);
    this.fruitJiggle = Math.min(1.2, 0.55 + level * 0.28);

    soundEngine.playTreeShake(level);
    this.spawnShakeParticles(level, ctx);

    if (level < 3) {
      this.spawnMiniDropFruits(level === 1 ? 2 : 3);
    } else {
      soundEngine.playFruitDrop();
      const { x: cx, y: baseY, scale } = this.treeCenter;
      const crownCy = baseY - 220 * scale;

      for (let i = 0; i < this.hanging.length; i++) {
        const slot = this.hanging[i];
        slot.detached = true;
        slot.fx = cx + slot.dx * scale;
        slot.fy = crownCy + slot.dy * scale;
        slot.fvx = slot.dx * 1.4 + (Math.random() - 0.5) * 90;
        slot.fvy = -120 - Math.random() * 140;
        slot.rot = 0;
        slot.vrot = (Math.random() - 0.5) * 7;
      }

      this.transitionTimer = 0;
    }
  }

  onPointerDown(x: number, y: number, ctx: SceneContext): void {
    if (hitRect(x, y, this.pauseBtn, 12)) {
      soundEngine.playSelect();
      ctx.openPause();
      return;
    }

    if (this.transitionTimer >= 0) return;

    if (hitRect(x, y, this.backBtn, 12)) {
      soundEngine.playSelect();
      ctx.navigate('select');
      return;
    }

    // Check clickable butterfly first!
    if (Math.hypot(x - this.bfPos.x, y - this.bfPos.y) <= 38) {
      soundEngine.playGiggle();
      this.spawnButterflyHearts(this.bfPos.x, this.bfPos.y);
      this.bfSpinTimer = 0.55;
      this.bfPhaseOffset += Math.PI * 0.7;
      this.bfAnchorOffset = {
        dx: this.bfAnchorOffset.dx > 0 ? -112 : 112,
        dy: -50 - Math.random() * 65
      };
      return;
    }

    // Generous whole-tree tap area
    if (y > this.backBtn.y + this.backBtn.h - 4 && y < ctx.h - 62) {
      this.triggerShake(ctx);
    }
  }

  onShake(ctx: SceneContext): void {
    this.triggerShake(ctx);
  }
}
