import { soundEngine } from '../audio/soundEngine';
import { drawMusicNote, drawRoundedButton, drawSparkle } from '../graphics/drawEffects';
import { drawMagicalTree, drawSkyAndHills, getSunGeometry } from '../graphics/drawWorld';
import type { Scene, SceneContext } from '../types';

const FONT_FAMILY =
  "'Fredoka', 'Baloo 2', 'Nunito', 'Comic Sans MS', 'Segoe UI Rounded', system-ui, sans-serif";

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface AmbientSparkle {
  xNorm: number;
  yNorm: number;
  size: number;
  color: string;
  phase: number;
  speed: number;
}

interface BurstParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
  rotation: number;
  kind: 'sparkle' | 'note';
  variant: 0 | 1;
}

const SPARKLE_COLORS = ['#FFF59D', '#FDE047', '#FFFFFF', '#FFB8D1', '#A5F3FC'];
const NOTE_COLORS = ['#EC4899', '#8B5CF6', '#06B6D4', '#F59E0B', '#22C55E'];
const RAINBOW_COLORS = [
  '#FF4D6D',
  '#FF8A00',
  '#FFD000',
  '#22C55E',
  '#06B6D4',
  '#3B82F6',
  '#A855F7',
  '#EC4899'
];

function hitRect(px: number, py: number, r: Rect, pad = 10): boolean {
  return px >= r.x - pad && px <= r.x + r.w + pad && py >= r.y - pad && py <= r.y + r.h + pad;
}

export class TitleScene implements Scene {
  private time = 0;
  private treeBounce = 0;
  private treeBounceVel = 0;
  private sunBounce = 0;
  private sunBounceVel = 0;
  private blinkTimer = 0;
  private isBlinking = false;
  private transitionTimer = -1;
  private ambientSparkles: AmbientSparkle[] = [];
  private bursts: BurstParticle[] = [];

  private playBtn: Rect = { x: 0, y: 0, w: 260, h: 74 };
  private muteBtn: Rect = { x: 0, y: 0, w: 48, h: 48 };
  private treeCenter = { x: 0, y: 0, scale: 1 };
  private titleBottomY = 170;

  enter(ctx: SceneContext): void {
    soundEngine.startMenuMusic();

    this.time = 0;
    this.treeBounce = 0;
    this.treeBounceVel = 0;
    this.sunBounce = 0;
    this.sunBounceVel = 0;
    this.blinkTimer = 1.6;
    this.isBlinking = false;
    this.transitionTimer = -1;
    this.bursts = [];

    this.ambientSparkles = [];
    for (let i = 0; i < 12; i++) {
      this.ambientSparkles.push({
        xNorm: 0.08 + Math.random() * 0.84,
        yNorm: 0.24 + Math.random() * 0.50,
        size: 7 + Math.random() * 8,
        color: SPARKLE_COLORS[i % SPARKLE_COLORS.length],
        phase: Math.random() * Math.PI * 2,
        speed: 0.8 + Math.random() * 0.9
      });
    }

    this.layout(ctx);
  }

  private layout(ctx: SceneContext): void {
    const { w, h } = ctx;
    const topPad = Math.max(10, ctx.safeTop);
    const bottomPad = Math.max(14, ctx.safeBottom);

    const btnSize = Math.min(52, Math.max(44, Math.min(w, h) * 0.12));
    this.muteBtn = {
      x: w - 14 - btnSize,
      y: topPad + 4,
      w: btnSize,
      h: btnSize
    };

    const playW = Math.min(w - 44, 296);
    const playH = Math.min(78, Math.max(60, h * 0.095));
    this.playBtn = {
      x: (w - playW) * 0.5,
      y: h - bottomPad - playH - Math.max(14, h * 0.036),
      w: playW,
      h: playH
    };

    // Reserve safe top zone strictly below BOTH mute button and left sun
    const sun = getSunGeometry(w, h, 'left');
    const isNarrow = w < 560;
    const rawFontSize = isNarrow
      ? Math.min(48, Math.max(30, w * 0.112))
      : Math.min(58, Math.max(36, w * 0.068));
    const lineGap = rawFontSize * 1.1;
    const headerFloor = Math.max(this.muteBtn.y + this.muteBtn.h, sun.y + sun.r * 0.48) + 14;
    const linesCount = isNarrow ? 2 : 1;
    this.titleBottomY = headerFloor + linesCount * lineGap + 4;

    const availTreeH = Math.max(190, this.playBtn.y - this.titleBottomY + 12);
    const scaleByW = w / 410;
    const scaleByH = availTreeH / 345;
    const scale = Math.max(0.52, Math.min(scaleByW, scaleByH, 1.15));

    this.treeCenter = {
      x: w * 0.5,
      y: Math.min(h * 0.80, this.playBtn.y + 4),
      scale
    };
  }

  update(dt: number, ctx: SceneContext): void {
    this.time += dt;
    this.layout(ctx);

    // Blinking cute eyes
    this.blinkTimer -= dt;
    if (this.blinkTimer <= 0) {
      if (this.isBlinking) {
        this.isBlinking = false;
        this.blinkTimer = 2.6 + Math.random() * 2.2;
      } else {
        this.isBlinking = true;
        this.blinkTimer = 0.15;
      }
    }

    // Spring bounce for tree
    const tk = 120;
    const td = 11;
    this.treeBounceVel += (-tk * this.treeBounce - td * this.treeBounceVel) * dt;
    this.treeBounce += this.treeBounceVel * dt;

    // Spring bounce for sun giggle
    const sk = 160;
    const sd = 9;
    this.sunBounceVel += (-sk * this.sunBounce - sd * this.sunBounceVel) * dt;
    this.sunBounce += this.sunBounceVel * dt;

    // Update bursts
    for (let i = this.bursts.length - 1; i >= 0; i--) {
      const p = this.bursts[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.bursts.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.kind === 'sparkle') {
        p.vy += 120 * dt;
        p.rotation += dt * 3.2;
      } else {
        p.x += Math.sin(this.time * 5 + i) * 18 * dt;
      }
    }

    if (this.transitionTimer >= 0) {
      this.transitionTimer += dt;
      if (this.transitionTimer >= 0.16) {
        this.transitionTimer = -1;
        ctx.navigate('select');
      }
    }
  }

  render(rc: CanvasRenderingContext2D, ctx: SceneContext): void {
    const { w, h } = ctx;

    // Keep sun in left corner away from top-right mute button
    drawSkyAndHills(rc, w, h, this.time, undefined, 0, {
      sunBounce: Math.max(0, this.sunBounce),
      sunCorner: 'left'
    });

    // Ambient floating sparkles behind tree
    for (let i = 0; i < this.ambientSparkles.length; i++) {
      const s = this.ambientSparkles[i];
      const sx = s.xNorm * w + Math.sin(this.time * s.speed + s.phase) * 10;
      const sy = s.yNorm * h + Math.cos(this.time * s.speed * 0.7 + s.phase) * 8;
      const alpha = 0.35 + 0.55 * Math.max(0, Math.sin(this.time * 2.2 + s.phase));
      drawSparkle(rc, sx, sy, s.size, s.color, alpha, this.time * 0.8 + s.phase);
    }

    // Gentle swaying magical tree with mixed preview fruits
    const swayAngle = Math.sin(this.time * 0.95) * 0.018 + this.treeBounce * 0.045;
    const bounceOffsetX = this.treeBounce * 8;
    drawMagicalTree(rc, this.treeCenter.x, this.treeCenter.y, this.treeCenter.scale, this.time, 'elma', {
      shakeAngle: swayAngle,
      shakeOffsetX: bounceOffsetX,
      mixedPreview: true,
      butterfly: true,
      showFace: true,
      blink: this.isBlinking,
      happyLevel: this.treeBounce !== 0 ? 1 : 0.45
    });

    // Title text cleanly below mute button & sun, guaranteed to fit width
    this.drawTitle(rc, ctx);

    // Big green bouncy Play button
    const isPressed = this.transitionTimer >= 0;
    const pulse = isPressed ? 1.08 : 1 + Math.sin(this.time * 3.8) * 0.04;
    const fontSize = Math.min(29, Math.max(21, this.playBtn.h * 0.38));

    drawRoundedButton(
      rc,
      this.playBtn.x,
      this.playBtn.y,
      this.playBtn.w,
      this.playBtn.h,
      'Oyuna Başla',
      {
        bgTop: '#4ADE80',
        bgBottom: '#16A34A',
        lipColor: '#15803D',
        textColor: '#FFFFFF',
        borderColor: '#DCFCE7',
        pulse,
        fontSize,
        icon: 'play'
      }
    );

    // Sparkle accents beside Play button
    const leftSpA = 0.5 + 0.5 * Math.sin(this.time * 3.2);
    const rightSpA = 0.5 + 0.5 * Math.sin(this.time * 3.2 + Math.PI);
    drawSparkle(rc, this.playBtn.x - 10, this.playBtn.y + 12, 10, '#FFF59D', leftSpA, this.time * 1.5);
    drawSparkle(
      rc,
      this.playBtn.x + this.playBtn.w + 10,
      this.playBtn.y + this.playBtn.h - 16,
      10,
      '#FFFFFF',
      rightSpA,
      -this.time * 1.4
    );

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

    // Interactive burst particles
    for (let i = 0; i < this.bursts.length; i++) {
      const p = this.bursts[i];
      const alpha = Math.max(0, 1 - p.life / p.maxLife);
      if (p.kind === 'note') {
        drawMusicNote(rc, p.x, p.y, p.size, p.color, alpha, p.variant);
      } else {
        drawSparkle(rc, p.x, p.y, p.size, p.color, alpha, p.rotation);
      }
    }
  }

  private drawTitle(rc: CanvasRenderingContext2D, ctx: SceneContext): void {
    const { w, h } = ctx;
    const sun = getSunGeometry(w, h, 'left');
    const isNarrow = w < 560;
    const lines = isNarrow ? ['Sihirli', 'Meyve Ağacı'] : ['Sihirli Meyve Ağacı'];
    const maxLineW = Math.max(180, w - 44);

    let fontSize = isNarrow
      ? Math.min(48, Math.max(30, w * 0.112))
      : Math.min(58, Math.max(36, w * 0.068));

    rc.save();
    rc.font = `900 ${fontSize}px ${FONT_FAMILY}`;
    let widest = 0;
    for (let i = 0; i < lines.length; i++) {
      widest = Math.max(widest, rc.measureText(lines[i]).width);
    }
    if (widest > maxLineW) {
      fontSize = Math.max(24, fontSize * (maxLineW / widest));
      rc.font = `900 ${fontSize}px ${FONT_FAMILY}`;
    }

    const lineGap = fontSize * 1.1;
    const topSafeY = Math.max(this.muteBtn.y + this.muteBtn.h, sun.y + sun.r * 0.48) + 14;
    const firstLineCenterY = topSafeY + fontSize * 0.52;

    rc.textAlign = 'center';
    rc.textBaseline = 'middle';
    rc.lineJoin = 'round';
    rc.lineCap = 'round';

    let colorIdx = 0;
    for (let li = 0; li < lines.length; li++) {
      const text = lines[li];
      const yLine = firstLineCenterY + li * lineGap;
      const chars = Array.from(text);
      const totalWidth = rc.measureText(text).width;
      let cursorX = w * 0.5 - totalWidth * 0.5;

      for (let ci = 0; ci < chars.length; ci++) {
        const ch = chars[ci];
        const cw = rc.measureText(ch).width;
        if (ch !== ' ') {
          const waveY = Math.sin(this.time * 3.1 + colorIdx * 0.55) * 4;
          const cx = cursorX + cw * 0.5;
          const cy = yLine + waveY;
          const fill = RAINBOW_COLORS[colorIdx % RAINBOW_COLORS.length];

          // Soft playful shadow
          rc.fillStyle = 'rgba(30, 58, 95, 0.25)';
          rc.fillText(ch, cx, cy + 4);

          // Crisp white sticker halo
          rc.lineWidth = Math.max(9, fontSize * 0.24);
          rc.strokeStyle = '#FFFFFF';
          rc.strokeText(ch, cx, cy);

          // Rich dark outline for crisp contrast
          rc.lineWidth = Math.max(4.5, fontSize * 0.11);
          rc.strokeStyle = '#1E3A5F';
          rc.strokeText(ch, cx, cy);

          // Rainbow letter fill
          rc.fillStyle = fill;
          rc.fillText(ch, cx, cy);

          colorIdx++;
        }
        cursorX += cw;
      }
    }

    rc.restore();
  }

  private spawnBurst(x: number, y: number, count: number, withNotes: boolean): void {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const speed = 70 + Math.random() * 140;
      this.bursts.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 60,
        size: 8 + Math.random() * 8,
        color: SPARKLE_COLORS[Math.floor(Math.random() * SPARKLE_COLORS.length)],
        life: 0,
        maxLife: 0.45 + Math.random() * 0.35,
        rotation: Math.random() * Math.PI,
        kind: 'sparkle',
        variant: 0
      });
    }

    if (withNotes) {
      for (let i = 0; i < 3; i++) {
        this.bursts.push({
          x: x + (Math.random() - 0.5) * 40,
          y: y - 10,
          vx: (Math.random() - 0.5) * 60,
          vy: -80 - Math.random() * 45,
          size: 16,
          color: NOTE_COLORS[Math.floor(Math.random() * NOTE_COLORS.length)],
          life: 0,
          maxLife: 0.85,
          rotation: 0,
          kind: 'note',
          variant: i % 2 === 0 ? 0 : 1
        });
      }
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

    if (this.transitionTimer >= 0) return;

    if (hitRect(x, y, this.playBtn, 18)) {
      soundEngine.playSelect();
      this.spawnBurst(
        this.playBtn.x + this.playBtn.w * 0.5,
        this.playBtn.y + this.playBtn.h * 0.5,
        16,
        true
      );
      this.transitionTimer = 0;
      return;
    }

    // Playful interactive sun giggle!
    const sun = getSunGeometry(ctx.w, ctx.h, 'left');
    if (Math.hypot(x - sun.x, y - sun.y) <= sun.r * 1.45) {
      soundEngine.playGiggle();
      this.sunBounce = 0.25;
      this.sunBounceVel = 9;
      this.spawnBurst(sun.x, sun.y, 12, true);
      return;
    }

    // Playful tree poke reaction anywhere on the tree crown
    const crownCenterY = this.treeCenter.y - 220 * this.treeCenter.scale;
    const dx = x - this.treeCenter.x;
    const dy = y - crownCenterY;
    if (Math.hypot(dx, dy) < 165 * this.treeCenter.scale) {
      soundEngine.playSelect();
      this.treeBounceVel = dx >= 0 ? -9 : 9;
      this.spawnBurst(x, y, 10, true);
    }
  }
}
