import { soundEngine } from '../audio/soundEngine';
import {
  drawBalloon,
  drawHeart,
  drawMusicNote,
  drawRainbowStar,
  drawRoundedButton,
  drawSoapBubble,
  drawSparkle,
  drawStarBadge
} from '../graphics/drawEffects';
import { drawFruit } from '../graphics/drawFruits';
import { drawBasket, drawSkyAndHills, drawTopCanopy, getSunGeometry } from '../graphics/drawWorld';
import type { FruitId, Scene, SceneContext } from '../types';

const FONT_FAMILY =
  "'Fredoka', 'Baloo 2', 'Nunito', 'Comic Sans MS', 'Segoe UI Rounded', system-ui, sans-serif";

const MILESTONE_STEP = 15;
const MILESTONE_DURATION = 3.2;
const MAX_ACTIVE_FALLING = 4;
const MAX_BASKET_FRUITS = 16;

type FallingKind = 'normal' | 'golden' | 'bubble' | 'star';

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface FallingObject {
  id: number;
  kind: FallingKind;
  fruitId: FruitId;
  x: number;
  baseX: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  speed: number;
  swayAmp: number;
  swayFreq: number;
  phase: number;
  age: number;
  poofing: boolean;
  poofTime: number;
  fountainBoost: boolean;
}

interface FlyingFruit {
  fruitId: FruitId;
  startX: number;
  startY: number;
  ctrlX: number;
  ctrlY: number;
  targetX: number;
  targetY: number;
  startRadius: number;
  golden: boolean;
  comboTrail: boolean;
  t: number;
  duration: number;
  rotation: number;
}

interface EffectParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
  kind: 'note' | 'sparkle' | 'heart' | 'poof' | 'ring' | 'confetti';
  variant: 0 | 1;
  rotation: number;
  vrot: number;
}

interface MilestoneBalloon {
  x: number;
  baseX: number;
  y: number;
  radius: number;
  color: string;
  speed: number;
  phase: number;
  swayAmp: number;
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
  life: number;
  maxLife: number;
}

const NOTE_COLORS = ['#EC4899', '#8B5CF6', '#06B6D4', '#F59E0B', '#10B981', '#EF4444'];
const GOLD_COLORS = ['#FDE047', '#FACC15', '#FFFFFF', '#FB923C'];
const RAINBOW_COLORS = ['#FF4D6D', '#FACC15', '#4ADE80', '#38BDF8', '#A855F7', '#FB923C'];
const BALLOON_COLORS = ['#FF8FAB', '#FFD166', '#72EFDD', '#C77DFF', '#7DD3FC'];
const CONFETTI_COLORS = ['#FF4D6D', '#FACC15', '#4ADE80', '#38BDF8', '#A855F7', '#FB923C', '#FFFFFF'];

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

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

export class CatchScene implements Scene {
  private time = 0;
  private nextObjectId = 1;
  private collected = 0;
  private displayProgress = 0;
  private progressPop = 0;
  private spawnTimer = 0.25;

  private goldenSpawned = false;
  private bubbleSpawned = false;
  private nextStarThreshold = 6;

  // Inline mini-"OLEY!" milestone celebration (game & music never stop!)
  private milestoneTimer = 0;
  private milestoneBalloons: MilestoneBalloon[] = [];
  private milestoneConfetti: ConfettiPiece[] = [];

  private comboCount = 0;
  private comboDecayTimer = 0;
  private comboGlow = 0;
  private sunBounce = 0;
  private sunBounceVel = 0;

  private falling: FallingObject[] = [];
  private flying: FlyingFruit[] = [];
  private particles: EffectParticle[] = [];
  private basketFruits: FruitId[] = [];
  private basketBounce = 0;
  private basketBounceVel = 0;

  private draggingBasket = false;
  private basketTargetX = 180;

  private fruitsBtn: Rect = { x: 0, y: 0, w: 48, h: 48 };
  private pauseBtn: Rect = { x: 0, y: 0, w: 48, h: 48 };
  private basketGeom = { cx: 180, cy: 560, w: 156, h: 88 };
  private canopySpawnY = 82;
  private fruitRadius = 34;

  enter(ctx: SceneContext): void {
    // Keep the exact round melody playing seamlessly from TreeShakeScene!
    if (!soundEngine.isRoundMusicPlaying()) {
      soundEngine.startRoundMusic();
    }

    this.time = 0;
    this.nextObjectId = 1;
    this.collected = 0;
    this.displayProgress = 0;
    this.progressPop = 0;
    this.spawnTimer = 0.22;
    this.goldenSpawned = false;
    this.bubbleSpawned = false;
    this.nextStarThreshold = 5 + Math.floor(Math.random() * 4);

    this.milestoneTimer = 0;
    this.milestoneBalloons = [];
    this.milestoneConfetti = [];

    this.comboCount = 0;
    this.comboDecayTimer = 0;
    this.comboGlow = 0;
    this.sunBounce = 0;
    this.sunBounceVel = 0;

    this.falling = [];
    this.flying = [];
    this.particles = [];
    this.basketFruits = [];
    this.basketBounce = 0.65;
    this.basketBounceVel = 0;
    this.draggingBasket = false;

    this.layout(ctx);
    this.basketGeom.cx = ctx.w * 0.5;
    this.basketTargetX = ctx.w * 0.5;

    this.spawnObject(ctx);
  }

  private layout(ctx: SceneContext): void {
    const { w, h } = ctx;
    const topPad = Math.max(10, ctx.safeTop);
    const bottomPad = Math.max(12, ctx.safeBottom);

    const btnSize = Math.min(52, Math.max(44, Math.min(w, h) * 0.12));
    this.fruitsBtn = { x: 14, y: topPad + 4, w: btnSize, h: btnSize };
    this.pauseBtn = { x: w - 14 - btnSize, y: topPad + 4, w: btnSize, h: btnSize };

    this.fruitRadius = clamp(Math.min(w, h) * 0.08, 27, 42);
    this.canopySpawnY = clamp(h * 0.125, 74, 118);

    const basketW = Math.min(w * 0.42, 174);
    const basketH = basketW * 0.56;
    const halfW = basketW * 0.5;
    this.basketGeom.w = basketW;
    this.basketGeom.h = basketH;
    this.basketGeom.cy = h - bottomPad - basketH * 0.56;
    this.basketTargetX = clamp(this.basketTargetX, halfW + 8, Math.max(halfW + 8, w - halfW - 8));
    this.basketGeom.cx = clamp(this.basketGeom.cx, halfW + 8, Math.max(halfW + 8, w - halfW - 8));
  }

  private pushBasketFruit(fruitId: FruitId): void {
    this.basketFruits.push(fruitId);
    if (this.basketFruits.length > MAX_BASKET_FRUITS) {
      this.basketFruits.shift();
    }
  }

  private triggerMilestone(ctx: SceneContext): void {
    ctx.markFruitCompleted(ctx.selectedFruit.id);
    this.milestoneTimer = MILESTONE_DURATION;

    // Gentle crystal chime that harmonizes with active song
    soundEngine.playNextMelodyNote(true);

    // Spawn cheerful confetti shower
    for (let i = 0; i < 34; i++) {
      this.milestoneConfetti.push({
        x: Math.random() * ctx.w,
        y: -15 - Math.random() * 140,
        vx: (Math.random() - 0.5) * 45,
        vy: 75 + Math.random() * 85,
        w: 8 + Math.random() * 7,
        h: 5 + Math.random() * 5,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        rotation: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 7,
        phase: Math.random() * Math.PI * 2,
        life: 0,
        maxLife: 2.6 + Math.random() * 1.1
      });
    }

    // Spawn 5 poppable pastel balloons floating up from the bottom
    const radius = Math.max(24, Math.min(34, Math.min(ctx.w, ctx.h) * 0.068));
    const laneCount = 5;
    const laneW = (ctx.w - radius * 2.2) / laneCount;
    for (let i = 0; i < laneCount; i++) {
      const baseX = radius * 1.1 + laneW * i + laneW * (0.25 + Math.random() * 0.5);
      this.milestoneBalloons.push({
        x: baseX,
        baseX,
        y: ctx.h + radius + 16 + Math.random() * 90,
        radius,
        color: BALLOON_COLORS[i % BALLOON_COLORS.length],
        speed: 105 + Math.random() * 42,
        phase: Math.random() * Math.PI * 2,
        swayAmp: 12 + Math.random() * 12
      });
    }
  }

  private spawnObject(ctx: SceneContext): void {
    const activeCount = this.falling.filter((f) => !f.poofing && !f.fountainBoost).length;
    if (activeCount >= MAX_ACTIVE_FALLING) return;

    const { w, h } = ctx;
    const margin = this.fruitRadius + 22;
    const minX = margin;
    const maxX = Math.max(minX + 10, w - margin);

    // Choose non-overlapping X lane
    let chosenX = minX + Math.random() * (maxX - minX);
    for (let attempt = 0; attempt < 10; attempt++) {
      const candidate = minX + Math.random() * (maxX - minX);
      const tooClose = this.falling.some(
        (f) =>
          !f.poofing &&
          f.y < this.canopySpawnY + this.fruitRadius * 4.2 &&
          Math.abs(f.baseX - candidate) < this.fruitRadius * 2.5
      );
      if (!tooClose) {
        chosenX = candidate;
        break;
      }
      chosenX = candidate;
    }

    const hasKind = (kind: FallingKind): boolean =>
      this.falling.some((f) => !f.poofing && f.kind === kind);

    let kind: FallingKind = 'normal';
    if (this.collected >= this.nextStarThreshold && !hasKind('star')) {
      kind = 'star';
      this.nextStarThreshold = this.collected + 12 + Math.floor(Math.random() * 5);
    } else if (!this.goldenSpawned && this.collected >= 6 && !hasKind('golden')) {
      kind = 'golden';
      this.goldenSpawned = true;
    } else if (!this.bubbleSpawned && this.collected >= 8 && !hasKind('bubble')) {
      kind = 'bubble';
      this.bubbleSpawned = true;
    } else {
      const roll = Math.random();
      if (roll < 0.15 && !hasKind('golden')) {
        kind = 'golden';
        this.goldenSpawned = true;
      } else if (roll < 0.33 && !hasKind('bubble')) {
        kind = 'bubble';
        this.bubbleSpawned = true;
      }
    }

    const heightScale = clamp(h / 760, 0.85, 1.15);
    const baseSpeed = (112 + Math.random() * 42) * heightScale;
    const speed =
      kind === 'bubble'
        ? baseSpeed * 0.8
        : kind === 'star'
          ? baseSpeed * 0.86
          : kind === 'golden'
            ? baseSpeed * 0.9
            : baseSpeed;
    const radius =
      kind === 'star'
        ? this.fruitRadius * 1.08
        : kind === 'golden'
          ? this.fruitRadius * 1.06
          : this.fruitRadius;

    this.falling.push({
      id: this.nextObjectId++,
      kind,
      fruitId: ctx.selectedFruit.id,
      x: chosenX,
      baseX: chosenX,
      y: this.canopySpawnY - radius * 0.4,
      vx: 0,
      vy: 0,
      radius,
      speed,
      swayAmp: kind === 'bubble' ? 20 + Math.random() * 14 : 12 + Math.random() * 12,
      swayFreq: kind === 'bubble' ? 1.2 + Math.random() * 0.6 : 1.5 + Math.random() * 1.0,
      phase: Math.random() * Math.PI * 2,
      age: 0,
      poofing: false,
      poofTime: 0,
      fountainBoost: false
    });
  }

  private spawnStarFountain(x: number, y: number, ctx: SceneContext): void {
    const count = 4;
    for (let i = 0; i < count; i++) {
      const spread = (i - (count - 1) * 0.5) * 1.0;
      const vx = spread * (68 + Math.random() * 24);
      const vy = -210 - Math.random() * 75;
      this.falling.push({
        id: this.nextObjectId++,
        kind: i === 0 ? 'golden' : 'normal',
        fruitId: ctx.selectedFruit.id,
        x: clamp(x, this.fruitRadius + 14, ctx.w - this.fruitRadius - 14),
        baseX: x,
        y,
        vx,
        vy,
        radius: this.fruitRadius * 0.96,
        speed: 96,
        swayAmp: 10,
        swayFreq: 1.8,
        phase: Math.random() * Math.PI * 2,
        age: 0,
        poofing: false,
        poofTime: 0,
        fountainBoost: true
      });
    }

    for (let i = 0; i < 20; i++) {
      const ang = (Math.PI * 2 * i) / 20;
      const spd = 90 + Math.random() * 150;
      this.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 35,
        size: 11 + Math.random() * 8,
        color: RAINBOW_COLORS[i % RAINBOW_COLORS.length],
        life: 0,
        maxLife: 0.65 + Math.random() * 0.25,
        kind: 'sparkle',
        variant: 0,
        rotation: ang,
        vrot: 3.5
      });
    }
  }

  update(dt: number, ctx: SceneContext): void {
    this.time += dt;
    this.layout(ctx);

    // Progress bar fills smoothly through each 15-fruit milestone cycle
    const inMilestoneShow = this.milestoneTimer > 2.35;
    const targetProg = inMilestoneShow
      ? 1
      : (this.collected % MILESTONE_STEP) / MILESTONE_STEP;
    this.displayProgress += (targetProg - this.displayProgress) * Math.min(1, dt * 8);
    this.progressPop = Math.max(0, this.progressPop - dt * 3.5);

    // Milestone inline celebration timers
    if (this.milestoneTimer > 0) {
      this.milestoneTimer = Math.max(0, this.milestoneTimer - dt);
    }

    // Update milestone confetti
    for (let i = this.milestoneConfetti.length - 1; i >= 0; i--) {
      const c = this.milestoneConfetti[i];
      c.life += dt;
      c.x += (c.vx + Math.sin(this.time * 2.6 + c.phase) * 24) * dt;
      c.y += c.vy * dt;
      c.rotation += c.vrot * dt;
      if (c.life >= c.maxLife || c.y > ctx.h + 24) {
        this.milestoneConfetti.splice(i, 1);
      }
    }

    // Update milestone poppable balloons
    for (let i = this.milestoneBalloons.length - 1; i >= 0; i--) {
      const b = this.milestoneBalloons[i];
      b.y -= b.speed * dt;
      b.x = b.baseX + Math.sin(this.time * 2.0 + b.phase) * b.swayAmp;
      if (b.y < -b.radius * 2.4) {
        this.milestoneBalloons.splice(i, 1);
      }
    }

    // Gentle positive combo decay
    if (this.comboDecayTimer > 0) {
      this.comboDecayTimer -= dt;
      if (this.comboDecayTimer <= 0) {
        this.comboCount = 0;
      }
    }
    const targetGlow = this.comboCount >= 3 ? 1 : 0;
    this.comboGlow += (targetGlow - this.comboGlow) * Math.min(1, dt * 5);

    // Smooth basket horizontal drag follow
    this.basketGeom.cx += (this.basketTargetX - this.basketGeom.cx) * Math.min(1, dt * 16);

    // Basket spring bounce
    this.basketBounceVel += (-155 * this.basketBounce - 10 * this.basketBounceVel) * dt;
    this.basketBounce += this.basketBounceVel * dt;

    // Sun giggle spring bounce
    this.sunBounceVel += (-160 * this.sunBounce - 9 * this.sunBounceVel) * dt;
    this.sunBounce += this.sunBounceVel * dt;

    // Endless spawning!
    const activeCount = this.falling.filter((f) => !f.poofing && !f.fountainBoost).length;
    this.spawnTimer -= dt;
    if (activeCount === 0 && this.spawnTimer > 0.35) {
      this.spawnTimer = 0.35;
    }
    if (this.spawnTimer <= 0 && activeCount < MAX_ACTIVE_FALLING) {
      this.spawnObject(ctx);
      this.spawnTimer = 0.8 + Math.random() * 0.42;
    }

    // Update falling objects & basket catch collision
    const grassY = Math.min(ctx.h * 0.91, this.basketGeom.cy + 24);
    for (let i = this.falling.length - 1; i >= 0; i--) {
      const f = this.falling[i];
      if (f.poofing) {
        f.poofTime += dt;
        if (f.poofTime >= 0.3) {
          this.falling.splice(i, 1);
        }
        continue;
      }

      f.age += dt;
      if (f.fountainBoost) {
        f.x += f.vx * dt;
        f.y += f.vy * dt;
        f.vy += 420 * dt;
        if (f.x < f.radius + 10) {
          f.x = f.radius + 10;
          f.vx = Math.abs(f.vx) * 0.6;
        } else if (f.x > ctx.w - f.radius - 10) {
          f.x = ctx.w - f.radius - 10;
          f.vx = -Math.abs(f.vx) * 0.6;
        }
        if (f.vy >= f.speed) {
          f.fountainBoost = false;
          f.baseX = f.x;
          f.vx = 0;
          f.vy = 0;
        }
      } else {
        f.y += f.speed * dt;
        const sway = Math.sin(f.age * f.swayFreq + f.phase) * f.swayAmp;
        f.x = clamp(f.baseX + sway, f.radius + 10, ctx.w - f.radius - 10);
      }

      // Golden / star sparkle trails
      if ((f.kind === 'golden' || f.kind === 'star') && Math.random() < dt * 9) {
        this.particles.push({
          x: f.x + (Math.random() - 0.5) * f.radius * 1.4,
          y: f.y + (Math.random() - 0.5) * f.radius * 1.2,
          vx: (Math.random() - 0.5) * 20,
          vy: -25 - Math.random() * 25,
          size: 7 + Math.random() * 6,
          color:
            f.kind === 'star'
              ? RAINBOW_COLORS[Math.floor(Math.random() * RAINBOW_COLORS.length)]
              : GOLD_COLORS[Math.floor(Math.random() * GOLD_COLORS.length)],
          life: 0,
          maxLife: 0.45,
          kind: 'sparkle',
          variant: 0,
          rotation: Math.random() * Math.PI,
          vrot: 3
        });
      }

      // Direct basket catch!
      const descending = !f.fountainBoost || f.vy > 0;
      const inBasketX = Math.abs(f.x - this.basketGeom.cx) <= this.basketGeom.w * 0.54 + f.radius * 0.35;
      const inBasketY =
        f.y + f.radius * 0.4 >= this.basketGeom.cy - this.basketGeom.h * 0.48 &&
        f.y <= this.basketGeom.cy + this.basketGeom.h * 0.28;
      if (descending && inBasketX && inBasketY) {
        this.falling.splice(i, 1);
        this.collectObject(f, ctx, true);
        continue;
      }

      // Zero-stress soft poof at grass line
      if (!f.fountainBoost && f.y >= grassY) {
        f.poofing = true;
        f.poofTime = 0;
        this.spawnPoof(f.x, grassY - 6, ctx.selectedFruit.secondaryColor);
      }
    }

    // Update flying fruits swooping into basket
    for (let i = this.flying.length - 1; i >= 0; i--) {
      const ff = this.flying[i];
      ff.t += dt / ff.duration;

      if (ff.comboTrail && Math.random() < dt * 24) {
        const u = clamp(ff.t, 0, 1);
        const inv = 1 - u;
        const tx = inv * inv * ff.startX + 2 * inv * u * ff.ctrlX + u * u * ff.targetX;
        const ty = inv * inv * ff.startY + 2 * inv * u * ff.ctrlY + u * u * ff.targetY;
        this.particles.push({
          x: tx,
          y: ty,
          vx: (Math.random() - 0.5) * 28,
          vy: (Math.random() - 0.5) * 28,
          size: 7 + Math.random() * 5,
          color: RAINBOW_COLORS[Math.floor(Math.random() * RAINBOW_COLORS.length)],
          life: 0,
          maxLife: 0.35,
          kind: 'sparkle',
          variant: 0,
          rotation: Math.random() * Math.PI,
          vrot: 4
        });
      }

      if (ff.t >= 1) {
        this.flying.splice(i, 1);
        this.pushBasketFruit(ff.fruitId);
        if (ff.golden) {
          this.pushBasketFruit(ff.fruitId);
        }
        this.basketBounce = 0.85;
        this.basketBounceVel = 4.2;
        this.spawnBasketRimSparkles(ff.targetX, ff.targetY, ff.golden);
      }
    }

    // Update particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
        continue;
      }
      if (p.kind === 'note' || p.kind === 'heart') {
        p.x += (p.vx + Math.sin(this.time * 5 + i) * 18) * dt;
        p.y += p.vy * dt;
      } else if (p.kind === 'poof') {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= 0.94;
        p.vy *= 0.94;
      } else if (p.kind === 'confetti') {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 180 * dt;
        p.rotation += p.vrot * dt;
      } else if (p.kind === 'sparkle') {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 110 * dt;
        p.rotation += p.vrot * dt;
      }
    }
  }

  private addScoreAndCheckMilestone(points: number, ctx: SceneContext): void {
    const oldCollected = this.collected;
    this.collected += points;
    this.progressPop = 1;

    if (Math.floor(this.collected / MILESTONE_STEP) > Math.floor(oldCollected / MILESTONE_STEP)) {
      this.triggerMilestone(ctx);
    }
  }

  private collectObject(f: FallingObject, ctx: SceneContext, directlyInBasket: boolean): void {
    this.comboCount += 1;
    this.comboDecayTimer = 4.5;

    if (f.kind === 'star') {
      soundEngine.playMagicBurst();
      this.spawnStarFountain(f.x, f.y, ctx);
      this.spawnCatchBurst(f.x, f.y, true, false);
      this.addScoreAndCheckMilestone(1, ctx);
      this.basketBounce = 0.9;
      this.basketBounceVel = 4.8;
      return;
    }

    const isGolden = f.kind === 'golden';
    const isBubble = f.kind === 'bubble';
    if (isBubble) {
      soundEngine.playBubblePop();
    }
    soundEngine.playNextMelodyNote(isGolden);
    this.spawnCatchBurst(f.x, f.y, isGolden, isBubble);

    const points = isGolden || isBubble ? 2 : 1;
    this.addScoreAndCheckMilestone(points, ctx);

    if (directlyInBasket) {
      this.pushBasketFruit(f.fruitId);
      if (isGolden || isBubble) {
        this.pushBasketFruit(f.fruitId);
      }
      this.basketBounce = 0.95;
      this.basketBounceVel = 4.8;
      this.spawnBasketRimSparkles(
        this.basketGeom.cx,
        this.basketGeom.cy - this.basketGeom.h * 0.3,
        isGolden
      );
    } else {
      const sideOffset = (Math.random() - 0.5) * this.basketGeom.w * 0.34;
      const targetX = this.basketGeom.cx + sideOffset;
      const targetY = this.basketGeom.cy - this.basketGeom.h * 0.32;
      const arcSide = f.x < ctx.w * 0.5 ? -55 : 55;
      const ctrlX = clamp((f.x + targetX) * 0.5 + arcSide, 30, ctx.w - 30);
      const ctrlY = Math.min(f.y, targetY) - 65;

      this.flying.push({
        fruitId: f.fruitId,
        startX: f.x,
        startY: f.y,
        ctrlX,
        ctrlY,
        targetX,
        targetY,
        startRadius: f.radius,
        golden: isGolden || isBubble,
        comboTrail: this.comboCount >= 3,
        t: 0,
        duration: 0.46,
        rotation: 0
      });
    }
  }

  render(rc: CanvasRenderingContext2D, ctx: SceneContext): void {
    const { w, h, selectedFruit } = ctx;

    // Sunny fruit-themed sky & hills with giggling sun
    drawSkyAndHills(rc, w, h, this.time, selectedFruit, 0, {
      sunBounce: Math.max(0, this.sunBounce),
      sunCorner: 'right'
    });

    // Milestone poppable pastel balloons floating gently behind fruits
    for (let i = 0; i < this.milestoneBalloons.length; i++) {
      const b = this.milestoneBalloons[i];
      drawBalloon(rc, b.x, b.y, b.radius, b.color, this.time, b.phase);
    }

    // Milestone confetti rain
    for (let i = 0; i < this.milestoneConfetti.length; i++) {
      const c = this.milestoneConfetti[i];
      const alpha = Math.max(0, 1 - Math.max(0, (c.life - (c.maxLife - 0.6)) / 0.6));
      rc.save();
      rc.globalAlpha = alpha;
      rc.translate(c.x, c.y);
      rc.rotate(c.rotation);
      rc.fillStyle = c.color;
      roundRectPath(rc, -c.w * 0.5, -c.h * 0.5, c.w, c.h, 2);
      rc.fill();
      rc.restore();
    }

    // Falling objects emerging from top canopy
    for (let i = 0; i < this.falling.length; i++) {
      const f = this.falling[i];
      if (f.poofing) {
        const p = f.poofTime / 0.3;
        rc.save();
        rc.globalAlpha = Math.max(0, 1 - p);
        if (f.kind === 'star') {
          drawRainbowStar(rc, f.x, f.y, f.radius * (1 + p * 0.3), this.time);
        } else {
          drawFruit(rc, f.fruitId, f.x, f.y, f.radius, 0, {
            golden: f.kind === 'golden',
            scaleX: 1 + p * 0.45,
            scaleY: Math.max(0.2, 1 - p * 0.65),
            time: this.time,
            happy: false
          });
        }
        rc.restore();
        continue;
      }

      if (f.kind === 'star') {
        drawRainbowStar(rc, f.x, f.y, f.radius, this.time + f.phase);
        continue;
      }

      const rot = Math.sin(f.age * f.swayFreq + f.phase) * 0.16;
      const squash = 1 + Math.sin(f.age * 4 + f.phase) * 0.03;
      const isGolden = f.kind === 'golden';
      drawFruit(rc, f.fruitId, f.x, f.y, f.radius, rot, {
        golden: isGolden,
        scaleX: 1 / squash,
        scaleY: squash,
        time: this.time + f.phase,
        happy: isGolden || f.kind === 'bubble'
      });

      if (f.kind === 'bubble') {
        drawSoapBubble(rc, f.x, f.y, f.radius * 1.38, this.time + f.phase);
      } else if (isGolden) {
        const spAlpha = 0.5 + 0.5 * Math.sin(this.time * 8 + f.phase);
        drawSparkle(rc, f.x - f.radius * 0.72, f.y - f.radius * 0.68, 12, '#FFFFFF', spAlpha, this.time * 3);
        drawSparkle(rc, f.x + f.radius * 0.76, f.y + f.radius * 0.5, 10, '#FFF59D', spAlpha, -this.time * 2.5);
      }
    }

    // Lush top canopy framing the sky
    drawTopCanopy(rc, w, h, this.time, selectedFruit.blossomColor, 0);

    // Draggable smiling basket with combo glow!
    drawBasket(
      rc,
      this.basketGeom.cx,
      this.basketGeom.cy,
      this.basketGeom.w,
      this.basketGeom.h,
      this.basketFruits,
      Math.max(0, this.basketBounce),
      {
        comboGlow: this.comboGlow,
        smiling: this.comboCount >= 3 || this.draggingBasket || this.milestoneTimer > 0
      }
    );

    // Flying fruits swooping cleanly into basket
    for (let i = 0; i < this.flying.length; i++) {
      const ff = this.flying[i];
      const u = clamp(ff.t, 0, 1);
      const inv = 1 - u;
      const x = inv * inv * ff.startX + 2 * inv * u * ff.ctrlX + u * u * ff.targetX;
      const y = inv * inv * ff.startY + 2 * inv * u * ff.ctrlY + u * u * ff.targetY;
      const r = ff.startRadius * (1 - u * 0.42);
      const spin = ff.rotation + u * Math.PI * 1.4;
      const stretch = 1 + Math.sin(u * Math.PI) * 0.14;

      drawFruit(rc, ff.fruitId, x, y, r, spin, {
        golden: ff.golden,
        scaleX: 1 / Math.sqrt(stretch),
        scaleY: stretch,
        time: this.time,
        happy: true
      });
    }

    // Inline mini-"OLEY! ⭐" banner during 15-fruit milestone celebration
    if (this.milestoneTimer > 0) {
      this.drawMilestoneBanner(rc, ctx);
    }

    // Particles
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      const alpha = Math.max(0, 1 - p.life / p.maxLife);
      if (p.kind === 'note') {
        drawMusicNote(rc, p.x, p.y, p.size, p.color, alpha, p.variant);
      } else if (p.kind === 'heart') {
        drawHeart(rc, p.x, p.y, p.size, p.color, alpha);
      } else if (p.kind === 'ring') {
        drawSoapBubble(rc, p.x, p.y, p.size * (0.9 + (p.life / p.maxLife) * 1.2), this.time);
      } else if (p.kind === 'confetti') {
        rc.save();
        rc.globalAlpha = alpha;
        rc.translate(p.x, p.y);
        rc.rotate(p.rotation);
        rc.fillStyle = p.color;
        rc.fillRect(-p.size * 0.5, -p.size * 0.3, p.size, p.size * 0.6);
        rc.restore();
      } else if (p.kind === 'poof') {
        rc.save();
        rc.globalAlpha = alpha * 0.85;
        rc.fillStyle = p.color;
        rc.beginPath();
        rc.arc(p.x, p.y, p.size * (0.7 + (p.life / p.maxLife) * 0.8), 0, Math.PI * 2);
        rc.fill();
        rc.restore();
      } else {
        drawSparkle(rc, p.x, p.y, p.size, p.color, alpha, p.rotation);
      }
    }

    // Score & 15-step progress bar + live dynamic melody badge
    this.drawProgressBar(rc, ctx);

    // Top-left: Meyve Değiş button
    drawRoundedButton(
      rc,
      this.fruitsBtn.x,
      this.fruitsBtn.y,
      this.fruitsBtn.w,
      this.fruitsBtn.h,
      '',
      {
        bgTop: '#FB923C',
        bgBottom: '#EA580C',
        lipColor: '#C2410C',
        borderColor: '#FFFFFF',
        textColor: '#FFFFFF',
        icon: 'fruits'
      }
    );

    // Top-right: Pause button
    drawRoundedButton(rc, this.pauseBtn.x, this.pauseBtn.y, this.pauseBtn.w, this.pauseBtn.h, '', {
      bgTop: '#38BDF8',
      bgBottom: '#0284C7',
      lipColor: '#0369A1',
      borderColor: '#FFFFFF',
      textColor: '#FFFFFF',
      icon: 'pause'
    });
  }

  private drawMilestoneBanner(rc: CanvasRenderingContext2D, ctx: SceneContext): void {
    const { w, h } = ctx;
    const elapsed = MILESTONE_DURATION - this.milestoneTimer;
    const fadeIn = Math.min(1, elapsed / 0.25);
    const fadeOut = Math.min(1, this.milestoneTimer / 0.45);
    const alpha = Math.min(fadeIn, fadeOut);
    const pop = 1 + Math.sin(this.time * 8) * 0.06;
    const bannerY = Math.max(this.fruitsBtn.y + this.fruitsBtn.h + 74, h * 0.28);
    const fontSize = Math.min(54, Math.max(38, w * 0.12));

    rc.save();
    rc.globalAlpha = alpha;
    rc.translate(w * 0.5, bannerY);
    rc.scale(pop, pop);
    rc.rotate(Math.sin(this.time * 4.5) * 0.04);

    rc.font = `900 ${fontSize}px ${FONT_FAMILY}`;
    rc.textAlign = 'center';
    rc.textBaseline = 'middle';
    rc.lineJoin = 'round';
    rc.lineCap = 'round';

    const label = 'OLEY! ⭐';
    rc.fillStyle = 'rgba(30, 58, 95, 0.22)';
    rc.fillText(label, 0, 5);
    rc.lineWidth = Math.max(10, fontSize * 0.22);
    rc.strokeStyle = '#FFFFFF';
    rc.strokeText(label, 0, 0);
    rc.lineWidth = Math.max(4, fontSize * 0.09);
    rc.strokeStyle = '#4C1D95';
    rc.strokeText(label, 0, 0);

    const grad = rc.createLinearGradient(0, -fontSize * 0.5, 0, fontSize * 0.5);
    grad.addColorStop(0, '#FEF08A');
    grad.addColorStop(0.55, '#FACC15');
    grad.addColorStop(1, '#F97316');
    rc.fillStyle = grad;
    rc.fillText(label, 0, 0);
    rc.restore();
  }

  private drawProgressBar(rc: CanvasRenderingContext2D, ctx: SceneContext): void {
    const { w, selectedFruit } = ctx;
    const maxCenterW = Math.max(120, this.pauseBtn.x - (this.fruitsBtn.x + this.fruitsBtn.w) - 18);
    const barW = Math.min(240, maxCenterW);
    const barH = 36;
    const x = (w - barW) * 0.5;
    const y = this.fruitsBtn.y + (this.fruitsBtn.h - barH) * 0.5;
    const pop = 1 + Math.sin(this.progressPop * Math.PI) * 0.08;

    rc.save();
    rc.translate(w * 0.5, y + barH * 0.5);
    rc.scale(pop, pop);
    rc.translate(-w * 0.5, -(y + barH * 0.5));

    // Drop shadow
    rc.fillStyle = 'rgba(30, 58, 95, 0.2)';
    roundRectPath(rc, x, y + 3, barW, barH, barH * 0.5);
    rc.fill();

    // Pill container
    rc.fillStyle = 'rgba(255, 255, 255, 0.94)';
    rc.strokeStyle = '#FFFFFF';
    rc.lineWidth = 3;
    roundRectPath(rc, x, y, barW, barH, barH * 0.5);
    rc.fill();
    rc.stroke();

    // Inner track (cycles smoothly through 15 fruits!)
    const innerPad = 5;
    const trackX = x + 34;
    const trackW = barW - 60;
    const trackH = barH - innerPad * 2 - 2;
    const trackY = y + innerPad + 1;

    rc.fillStyle = '#E2E8F0';
    roundRectPath(rc, trackX, trackY, trackW, trackH, trackH * 0.5);
    rc.fill();

    if (this.displayProgress > 0.01) {
      const fillW = Math.max(trackH, trackW * Math.min(1, this.displayProgress));
      const fillGrad = rc.createLinearGradient(trackX, trackY, trackX, trackY + trackH);
      fillGrad.addColorStop(0, '#FDE047');
      fillGrad.addColorStop(0.55, '#4ADE80');
      fillGrad.addColorStop(1, '#16A34A');
      rc.fillStyle = fillGrad;
      roundRectPath(rc, trackX, trackY, fillW, trackH, trackH * 0.5);
      rc.fill();

      rc.fillStyle = 'rgba(255, 255, 255, 0.45)';
      roundRectPath(rc, trackX + 5, trackY + 2.5, Math.max(8, fillW - 10), trackH * 0.32, 5);
      rc.fill();
    }

    // Mini fruit icon on left
    drawFruit(rc, selectedFruit.id, x + 18, y + barH * 0.5, 12, 0, {
      time: this.time,
      happy: false
    });

    // Total collected counter inside track
    rc.font = `900 16px ${FONT_FAMILY}`;
    rc.textAlign = 'center';
    rc.textBaseline = 'middle';
    rc.lineJoin = 'round';
    rc.lineWidth = 4;
    rc.strokeStyle = 'rgba(255, 255, 255, 0.9)';
    rc.strokeText(`${this.collected}`, trackX + trackW * 0.5, y + barH * 0.5 + 0.5);
    rc.fillStyle = '#1E293B';
    rc.fillText(`${this.collected}`, trackX + trackW * 0.5, y + barH * 0.5 + 0.5);

    // Small gold star badge on right side of pill
    drawStarBadge(rc, x + barW - 15, y + barH * 0.5, 10, this.time);

    rc.restore();

    // Dynamic melody badge read every frame so song changes appear automatically!
    const melodyName = soundEngine.getCurrentMelodyName();
    if (melodyName) {
      const mText = `♪ ${melodyName}`;
      const maxBadgeW = Math.min(230, w - 32);
      let mFont = 11.5;
      rc.save();
      rc.font = `700 ${mFont}px ${FONT_FAMILY}`;
      let rawW = rc.measureText(mText).width;
      let mW = rawW + 18;
      if (mW > maxBadgeW) {
        mFont = Math.max(9.5, mFont * ((maxBadgeW - 18) / Math.max(1, rawW)));
        rc.font = `700 ${mFont}px ${FONT_FAMILY}`;
        rawW = rc.measureText(mText).width;
        mW = Math.min(maxBadgeW, rawW + 16);
      }
      const mH = 20;
      const mX = (w - mW) * 0.5;
      const mY = y + barH + 5;
      rc.fillStyle = 'rgba(255, 255, 255, 0.8)';
      roundRectPath(rc, mX, mY, mW, mH, 10);
      rc.fill();
      rc.fillStyle = '#334155';
      rc.textAlign = 'center';
      rc.textBaseline = 'middle';
      rc.fillText(mText, w * 0.5, mY + mH * 0.5 + 0.5);
      rc.restore();
    }
  }

  private spawnBalloonPop(x: number, y: number, color: string): void {
    for (let i = 0; i < 10; i++) {
      const angle = (Math.PI * 2 * i) / 10 + (Math.random() - 0.5) * 0.25;
      const speed = 80 + Math.random() * 130;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 30,
        size: 8 + Math.random() * 7,
        color: i % 3 === 0 ? '#FFFFFF' : i % 3 === 1 ? '#FDE047' : color,
        life: 0,
        maxLife: 0.55 + Math.random() * 0.25,
        kind: i % 2 === 0 ? 'sparkle' : 'confetti',
        variant: 0,
        rotation: Math.random() * Math.PI,
        vrot: 6
      });
    }
    this.particles.push({
      x,
      y,
      vx: (Math.random() - 0.5) * 40,
      vy: -90,
      size: 16,
      color,
      life: 0,
      maxLife: 0.8,
      kind: 'note',
      variant: 0,
      rotation: 0,
      vrot: 0
    });
  }

  private spawnCatchBurst(x: number, y: number, isGolden: boolean, isBubble: boolean): void {
    const noteCount = isGolden ? 4 : 2;
    for (let i = 0; i < noteCount; i++) {
      this.particles.push({
        x: x + (Math.random() - 0.5) * 26,
        y: y + (Math.random() - 0.5) * 16,
        vx: (Math.random() - 0.5) * 65,
        vy: -85 - Math.random() * 55,
        size: isGolden ? 18 + Math.random() * 6 : 15 + Math.random() * 5,
        color: isGolden
          ? GOLD_COLORS[i % GOLD_COLORS.length]
          : NOTE_COLORS[Math.floor(Math.random() * NOTE_COLORS.length)],
        life: 0,
        maxLife: 0.78 + Math.random() * 0.35,
        kind: 'note',
        variant: i % 2 === 0 ? 0 : 1,
        rotation: 0,
        vrot: 0
      });
    }

    const heartCount = isGolden || isBubble ? 3 : 1;
    for (let i = 0; i < heartCount; i++) {
      this.particles.push({
        x: x + (Math.random() - 0.5) * 30,
        y: y - 10,
        vx: (Math.random() - 0.5) * 55,
        vy: -95 - Math.random() * 40,
        size: isGolden ? 14 : 12,
        color: isBubble ? '#38BDF8' : isGolden ? '#FB7185' : '#FF5D8F',
        life: 0,
        maxLife: 0.72 + Math.random() * 0.28,
        kind: 'heart',
        variant: 0,
        rotation: 0,
        vrot: 0
      });
    }

    if (isBubble) {
      this.particles.push({
        x,
        y,
        vx: 0,
        vy: 0,
        size: this.fruitRadius * 1.15,
        color: '#A5F3FC',
        life: 0,
        maxLife: 0.3,
        kind: 'ring',
        variant: 0,
        rotation: 0,
        vrot: 0
      });
    }

    const sparkleCount = isGolden ? 16 : 8;
    for (let i = 0; i < sparkleCount; i++) {
      const angle = (Math.PI * 2 * i) / sparkleCount + (Math.random() - 0.5) * 0.3;
      const speed = (isGolden ? 90 : 65) + Math.random() * 115;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 40,
        size: (isGolden ? 10 : 7) + Math.random() * 7,
        color: isGolden
          ? GOLD_COLORS[i % GOLD_COLORS.length]
          : isBubble
            ? RAINBOW_COLORS[i % RAINBOW_COLORS.length]
            : i % 2 === 0
              ? '#FFF59D'
              : '#FFFFFF',
        life: 0,
        maxLife: 0.45 + Math.random() * 0.3,
        kind: 'sparkle',
        variant: 0,
        rotation: Math.random() * Math.PI,
        vrot: 3.5
      });
    }
  }

  private spawnBasketRimSparkles(x: number, y: number, isGolden: boolean): void {
    const count = isGolden ? 9 : 5;
    for (let i = 0; i < count; i++) {
      const angle = -Math.PI * (0.15 + Math.random() * 0.7);
      const speed = 50 + Math.random() * 80;
      this.particles.push({
        x: x + (Math.random() - 0.5) * 32,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 7 + Math.random() * 6,
        color: isGolden ? '#FDE047' : '#FFFFFF',
        life: 0,
        maxLife: 0.38 + Math.random() * 0.22,
        kind: 'sparkle',
        variant: 0,
        rotation: Math.random() * Math.PI,
        vrot: 3.5
      });
    }
  }

  private spawnPoof(x: number, y: number, color: string): void {
    for (let i = 0; i < 6; i++) {
      const angle = -Math.PI * Math.random();
      const speed = 35 + Math.random() * 45;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 15,
        size: 6 + Math.random() * 6,
        color: i % 2 === 0 ? '#FFFFFF' : color,
        life: 0,
        maxLife: 0.35 + Math.random() * 0.2,
        kind: 'poof',
        variant: 0,
        rotation: 0,
        vrot: 0
      });
    }
  }

  onPointerDown(x: number, y: number, ctx: SceneContext): void {
    // 1. Top bar buttons
    if (hitRect(x, y, this.fruitsBtn, 12)) {
      soundEngine.playSelect();
      ctx.navigate('select');
      return;
    }

    if (hitRect(x, y, this.pauseBtn, 12)) {
      soundEngine.playSelect();
      ctx.openPause();
      return;
    }

    // 2. Falling fruits / bubbles / stars (highest gameplay priority!)
    let bestIdx = -1;
    let bestDist = Infinity;
    for (let i = 0; i < this.falling.length; i++) {
      const f = this.falling[i];
      if (f.poofing) continue;
      const dist = Math.hypot(x - f.x, y - f.y);
      const mult = f.kind === 'star' ? 1.65 : f.kind === 'golden' || f.kind === 'bubble' ? 1.55 : 1.48;
      if (dist <= f.radius * mult && dist < bestDist) {
        bestDist = dist;
        bestIdx = i;
      }
    }

    if (bestIdx !== -1) {
      const obj = this.falling[bestIdx];
      this.falling.splice(bestIdx, 1);
      this.collectObject(obj, ctx, false);
      return;
    }

    // 3. Milestone poppable pastel balloons!
    for (let i = this.milestoneBalloons.length - 1; i >= 0; i--) {
      const b = this.milestoneBalloons[i];
      if (Math.hypot(x - b.x, y - b.y) <= b.radius * 1.45) {
        soundEngine.playBalloonPop();
        this.spawnBalloonPop(b.x, b.y, b.color);
        this.milestoneBalloons.splice(i, 1);
        this.basketBounce = 0.4;
        this.basketBounceVel = 3.2;
        return;
      }
    }

    // 4. Interactive giggling sun
    const sun = getSunGeometry(ctx.w, ctx.h, 'right');
    if (Math.hypot(x - sun.x, y - sun.y) <= sun.r * 1.4) {
      soundEngine.playGiggle();
      this.sunBounce = 0.25;
      this.sunBounceVel = 9;
      this.spawnBasketRimSparkles(sun.x, sun.y, true);
      return;
    }

    // 5. Drag basket smoothly across lower screen
    if (y >= this.basketGeom.cy - this.basketGeom.h * 1.6) {
      this.draggingBasket = true;
      const halfW = this.basketGeom.w * 0.5;
      this.basketTargetX = clamp(x, halfW + 8, Math.max(halfW + 8, ctx.w - halfW - 8));
    }
  }

  onPointerMove(x: number, _y: number, ctx: SceneContext): void {
    if (!this.draggingBasket) return;
    const halfW = this.basketGeom.w * 0.5;
    this.basketTargetX = clamp(x, halfW + 8, Math.max(halfW + 8, ctx.w - halfW - 8));
  }

  onPointerUp(_x: number, _y: number, _ctx: SceneContext): void {
    this.draggingBasket = false;
  }
}
