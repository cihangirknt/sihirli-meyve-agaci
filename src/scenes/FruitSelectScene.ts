import { soundEngine } from '../audio/soundEngine';
import { FRUITS } from '../data/fruits';
import { drawRoundedButton, drawSparkle, drawStarBadge } from '../graphics/drawEffects';
import { drawFruit } from '../graphics/drawFruits';
import { drawSkyAndHills } from '../graphics/drawWorld';
import type { FruitDef, Scene, SceneContext } from '../types';

const FONT_FAMILY =
  "'Fredoka', 'Baloo 2', 'Nunito', 'Comic Sans MS', 'Segoe UI Rounded', system-ui, sans-serif";

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface CardSlot extends Rect {
  fruit: FruitDef;
  index: number;
}

interface SparkleParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
}

function hitRect(px: number, py: number, r: Rect, pad = 6): boolean {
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

export class FruitSelectScene implements Scene {
  private time = 0;
  private backBtn: Rect = { x: 0, y: 0, w: 48, h: 48 };
  private muteBtn: Rect = { x: 0, y: 0, w: 48, h: 48 };
  private cards: CardSlot[] = [];
  private selectedCardIdx = -1;
  private transitionTimer = -1;
  private sparkles: SparkleParticle[] = [];

  enter(ctx: SceneContext): void {
    soundEngine.startMenuMusic();

    this.time = 0;
    this.selectedCardIdx = -1;
    this.transitionTimer = -1;
    this.sparkles = [];
    this.layout(ctx);
  }

  private layout(ctx: SceneContext): void {
    const { w, h } = ctx;
    const topPad = Math.max(10, ctx.safeTop);
    const bottomPad = Math.max(10, ctx.safeBottom);

    const btnSize = Math.min(52, Math.max(44, Math.min(w, h) * 0.12));
    this.backBtn = { x: 14, y: topPad + 4, w: btnSize, h: btnSize };
    this.muteBtn = { x: w - 14 - btnSize, y: topPad + 4, w: btnSize, h: btnSize };

    // Progress badge sits cleanly right beneath header row
    const badgeH = 24;
    const badgeBottom = this.backBtn.y + this.backBtn.h + 4 + badgeH;
    const headerBottom = badgeBottom + 10;

    // 3 columns × 4 rows = 12 fruits
    const cols = 3;
    const rows = 4;
    const availH = Math.max(260, h - headerBottom - bottomPad - 10);
    const gridMaxW = Math.min(w - 24, 468);
    const gapX = Math.max(8, Math.min(14, gridMaxW * 0.032));
    const gapY = Math.max(8, Math.min(14, availH * 0.022));

    const cardW = (gridMaxW - gapX * (cols - 1)) / cols;
    const cardH = Math.min(156, (availH - gapY * (rows - 1)) / rows);
    const totalGridH = cardH * rows + gapY * (rows - 1);
    const startX = (w - gridMaxW) * 0.5;
    const startY = headerBottom + (availH - totalGridH) * 0.5;

    this.cards = FRUITS.map((fruit, index) => {
      const col = index % cols;
      const row = Math.floor(index / cols);
      return {
        fruit,
        index,
        x: startX + col * (cardW + gapX),
        y: startY + row * (cardH + gapY),
        w: cardW,
        h: cardH
      };
    });
  }

  update(dt: number, ctx: SceneContext): void {
    this.time += dt;
    this.layout(ctx);

    for (let i = this.sparkles.length - 1; i >= 0; i--) {
      const s = this.sparkles[i];
      s.life += dt;
      if (s.life >= s.maxLife) {
        this.sparkles.splice(i, 1);
        continue;
      }
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vy += 110 * dt;
    }

    if (this.transitionTimer >= 0 && this.selectedCardIdx >= 0) {
      this.transitionTimer += dt;
      if (this.transitionTimer >= 0.17) {
        const fruitId = this.cards[this.selectedCardIdx].fruit.id;
        this.transitionTimer = -1;
        this.selectedCardIdx = -1;
        ctx.navigate('tree', fruitId);
      }
    }
  }

  render(rc: CanvasRenderingContext2D, ctx: SceneContext): void {
    const { w, h } = ctx;
    drawSkyAndHills(rc, w, h, this.time, undefined, 0, { hideSun: true });

    // Header title strictly constrained between back & mute buttons
    const headerY = this.backBtn.y + this.backBtn.h * 0.5;
    const maxTitleW = Math.max(120, this.muteBtn.x - (this.backBtn.x + this.backBtn.w) - 16);
    let titleSize = Math.min(32, Math.max(20, w * 0.065));
    rc.save();
    rc.font = `900 ${titleSize}px ${FONT_FAMILY}`;
    const titleW = rc.measureText('Meyveni Seç!').width;
    if (titleW > maxTitleW) {
      titleSize = Math.max(17, titleSize * (maxTitleW / titleW));
      rc.font = `900 ${titleSize}px ${FONT_FAMILY}`;
    }
    rc.textAlign = 'center';
    rc.textBaseline = 'middle';
    rc.lineJoin = 'round';
    rc.fillStyle = 'rgba(30, 58, 95, 0.22)';
    rc.fillText('Meyveni Seç!', w * 0.5, headerY + 3);
    rc.lineWidth = Math.max(6, titleSize * 0.22);
    rc.strokeStyle = '#FFFFFF';
    rc.strokeText('Meyveni Seç!', w * 0.5, headerY);
    rc.lineWidth = Math.max(2.5, titleSize * 0.09);
    rc.strokeStyle = '#1E3A5F';
    rc.strokeText('Meyveni Seç!', w * 0.5, headerY);
    rc.fillStyle = '#FF595E';
    rc.fillText('Meyveni Seç!', w * 0.5, headerY);
    rc.restore();

    // Cute compact ⭐ X / 12 progress badge right below header
    const completedSet = new Set(ctx.saveData.completedFruits);
    const badgeW = 92;
    const badgeH = 24;
    const badgeX = (w - badgeW) * 0.5;
    const badgeY = this.backBtn.y + this.backBtn.h + 4;
    rc.save();
    rc.fillStyle = 'rgba(255, 255, 255, 0.88)';
    rc.strokeStyle = '#FACC15';
    rc.lineWidth = 2;
    roundRectPath(rc, badgeX, badgeY, badgeW, badgeH, 12);
    rc.fill();
    rc.stroke();
    drawStarBadge(rc, badgeX + 16, badgeY + badgeH * 0.5, 9, this.time);
    rc.font = `800 13px ${FONT_FAMILY}`;
    rc.fillStyle = '#1E293B';
    rc.textAlign = 'center';
    rc.textBaseline = 'middle';
    rc.fillText(`${completedSet.size} / ${FRUITS.length}`, badgeX + badgeW * 0.58, badgeY + badgeH * 0.5 + 0.5);
    rc.restore();

    // 12 Fruit cards (3x4 grid)
    for (let i = 0; i < this.cards.length; i++) {
      this.drawCard(rc, this.cards[i], completedSet.has(this.cards[i].fruit.id));
    }

    // Back button (top-left)
    drawRoundedButton(rc, this.backBtn.x, this.backBtn.y, this.backBtn.w, this.backBtn.h, '', {
      bgTop: '#FDE047',
      bgBottom: '#F59E0B',
      lipColor: '#D97706',
      borderColor: '#FFFFFF',
      textColor: '#FFFFFF',
      icon: 'back'
    });

    // Mute button (top-right)
    const muted = ctx.saveData.muted;
    drawRoundedButton(rc, this.muteBtn.x, this.muteBtn.y, this.muteBtn.w, this.muteBtn.h, '', {
      bgTop: muted ? '#CBD5E1' : '#38BDF8',
      bgBottom: muted ? '#94A3B8' : '#0284C7',
      lipColor: muted ? '#64748B' : '#0369A1',
      borderColor: '#FFFFFF',
      textColor: '#FFFFFF',
      icon: muted ? 'sound-off' : 'sound-on'
    });

    // Selection burst sparkles
    for (let i = 0; i < this.sparkles.length; i++) {
      const s = this.sparkles[i];
      const alpha = Math.max(0, 1 - s.life / s.maxLife);
      drawSparkle(rc, s.x, s.y, s.size, s.color, alpha, this.time * 3 + i);
    }
  }

  private drawCard(rc: CanvasRenderingContext2D, card: CardSlot, completed: boolean): void {
    const { fruit, x, y, w, h, index } = card;
    const isPicked = this.selectedCardIdx === index && this.transitionTimer >= 0;

    let scaleX = 1;
    let scaleY = 1;
    if (isPicked) {
      const p = Math.min(1, this.transitionTimer / 0.17);
      const pop = Math.sin(p * Math.PI);
      scaleX = 1 + pop * 0.12;
      scaleY = 1 - pop * 0.05 + p * 0.08;
    }

    const cx = x + w * 0.5;
    const cy = y + h * 0.5;
    const radius = Math.min(22, Math.min(w, h) * 0.2);

    rc.save();
    rc.translate(cx, cy);
    rc.scale(scaleX, scaleY);
    rc.translate(-w * 0.5, -h * 0.5);

    // Soft ground shadow
    rc.fillStyle = 'rgba(30, 58, 95, 0.16)';
    roundRectPath(rc, 0, 6, w, h - 1, radius);
    rc.fill();

    // Colored 3D lip under card
    rc.fillStyle = fruit.accentColor;
    roundRectPath(rc, 0, 4, w, h - 2, radius);
    rc.fill();

    // Glossy cream/white card body
    const bodyGrad = rc.createLinearGradient(0, 0, 0, h);
    bodyGrad.addColorStop(0, '#FFFFFF');
    bodyGrad.addColorStop(0.75, '#FFFDF9');
    bodyGrad.addColorStop(1, completed ? '#FEF9C3' : '#F8FAFC');
    rc.fillStyle = bodyGrad;
    roundRectPath(rc, 0, 0, w, h - 4, radius);
    rc.fill();

    // Soft colored border
    rc.lineWidth = completed ? 4 : 3;
    rc.strokeStyle = completed ? '#FACC15' : fruit.secondaryColor;
    roundRectPath(rc, 1.5, 1.5, w - 3, h - 7, Math.max(8, radius - 1.5));
    rc.stroke();

    // Subtle top sheen highlight
    rc.fillStyle = 'rgba(255, 255, 255, 0.72)';
    roundRectPath(rc, 8, 5, w - 16, h * 0.18, 10);
    rc.fill();

    // Gentle fruit sway
    const fruitRadius = Math.max(18, Math.min(w * 0.275, h * 0.27));
    const fruitCx = w * 0.5;
    const fruitCy = h * 0.4;
    const wobble = Math.sin(this.time * 2.2 + index * 0.72) * 0.085;
    const bob = Math.sin(this.time * 2.8 + index * 0.95) * 2;

    drawFruit(rc, fruit.id, fruitCx, fruitCy + bob, fruitRadius, wobble, {
      time: this.time + index * 0.35,
      happy: false
    });

    // Auto-fitted Turkish fruit name (guarantees "Yaban Mersini" has clean padding on 360px phones!)
    const maxNameW = Math.max(40, w - 16);
    let labelSize = Math.min(18, Math.max(12, h * 0.145));
    rc.font = `800 ${labelSize}px ${FONT_FAMILY}`;
    const measuredW = rc.measureText(fruit.name).width;
    if (measuredW > maxNameW) {
      labelSize = Math.max(10, labelSize * (maxNameW / measuredW));
      rc.font = `800 ${labelSize}px ${FONT_FAMILY}`;
    }
    rc.textAlign = 'center';
    rc.textBaseline = 'middle';
    rc.lineJoin = 'round';
    rc.lineWidth = 3.5;
    rc.strokeStyle = 'rgba(255, 255, 255, 0.92)';
    rc.strokeText(fruit.name, w * 0.5, h * 0.79);
    rc.fillStyle = '#1E293B';
    rc.fillText(fruit.name, w * 0.5, h * 0.79);

    // Completed golden star badge in top-right corner
    if (completed) {
      const badgeR = Math.min(15, Math.max(10.5, Math.min(w, h) * 0.125));
      drawStarBadge(rc, w - badgeR * 0.9, badgeR * 0.9, badgeR, this.time + index * 0.3);
    }

    rc.restore();
  }

  private spawnSparkles(x: number, y: number, color: string): void {
    const palette = ['#FFF59D', '#FFFFFF', color, '#FDE047'];
    for (let i = 0; i < 12; i++) {
      const angle = (Math.PI * 2 * i) / 12 + (Math.random() - 0.5) * 0.3;
      const speed = 60 + Math.random() * 120;
      this.sparkles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 40,
        size: 7 + Math.random() * 8,
        color: palette[i % palette.length],
        life: 0,
        maxLife: 0.4 + Math.random() * 0.25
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

    if (hitRect(x, y, this.backBtn, 12)) {
      soundEngine.playSelect();
      ctx.navigate('title');
      return;
    }

    if (this.transitionTimer >= 0) return;

    for (let i = 0; i < this.cards.length; i++) {
      const card = this.cards[i];
      if (hitRect(x, y, card, 4)) {
        soundEngine.playSelect();
        this.selectedCardIdx = i;
        this.transitionTimer = 0;
        this.spawnSparkles(card.x + card.w * 0.5, card.y + card.h * 0.5, card.fruit.secondaryColor);
        return;
      }
    }
  }
}
