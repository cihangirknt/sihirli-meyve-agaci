import { soundEngine } from '../audio/soundEngine';
import { drawRoundedButton, drawSparkle } from '../graphics/drawEffects';
import type { SceneContext } from '../types';

const FONT_FAMILY =
  "'Fredoka', 'Baloo 2', 'Nunito', 'Comic Sans MS', 'Segoe UI Rounded', system-ui, sans-serif";

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

function hitRect(px: number, py: number, r: Rect, pad = 8): boolean {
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

export class PauseOverlay {
  private card: Rect = { x: 0, y: 0, w: 300, h: 390 };
  private resumeBtn: Rect = { x: 0, y: 0, w: 240, h: 58 };
  private fruitsBtn: Rect = { x: 0, y: 0, w: 240, h: 58 };
  private muteBtn: Rect = { x: 0, y: 0, w: 240, h: 58 };
  private homeBtn: Rect = { x: 0, y: 0, w: 240, h: 58 };
  private titleY = 0;
  private titleSize = 28;

  private layout(ctx: SceneContext): void {
    const { w, h } = ctx;
    const cardW = Math.min(w - 36, 332);
    const padX = Math.max(18, Math.min(26, cardW * 0.08));
    const btnW = cardW - padX * 2;
    const btnH = Math.min(62, Math.max(52, h * 0.084));
    const btnGap = Math.max(11, Math.min(16, h * 0.02));
    const titleAreaH = Math.min(68, Math.max(54, h * 0.088));
    const padTop = 18;
    const padBottom = 22;

    const cardH = padTop + titleAreaH + btnH * 4 + btnGap * 3 + padBottom;
    const cardX = (w - cardW) * 0.5;
    const cardY = (h - cardH) * 0.5;

    this.card = { x: cardX, y: cardY, w: cardW, h: cardH };
    this.titleY = cardY + padTop + titleAreaH * 0.44;
    this.titleSize = Math.min(30, Math.max(22, cardW * 0.088));

    const bx = cardX + padX;
    let by = cardY + padTop + titleAreaH;

    this.resumeBtn = { x: bx, y: by, w: btnW, h: btnH };
    by += btnH + btnGap;
    this.fruitsBtn = { x: bx, y: by, w: btnW, h: btnH };
    by += btnH + btnGap;
    this.muteBtn = { x: bx, y: by, w: btnW, h: btnH };
    by += btnH + btnGap;
    this.homeBtn = { x: bx, y: by, w: btnW, h: btnH };
  }

  render(rc: CanvasRenderingContext2D, ctx: SceneContext): void {
    this.layout(ctx);
    const { w, h } = ctx;
    const { x, y, w: cw, h: ch } = this.card;
    const radius = 30;

    // Soft dark glass backdrop
    rc.save();
    rc.fillStyle = 'rgba(18, 38, 68, 0.5)';
    rc.fillRect(0, 0, w, h);

    // Subtle modal drop shadow
    rc.fillStyle = 'rgba(15, 23, 42, 0.28)';
    roundRectPath(rc, x, y + 10, cw, ch, radius);
    rc.fill();

    // Soft cream-blue 3D card lip
    rc.fillStyle = '#CBD5E1';
    roundRectPath(rc, x, y + 5, cw, ch - 2, radius);
    rc.fill();

    // Glossy white/cream card surface
    const bgGrad = rc.createLinearGradient(x, y, x, y + ch);
    bgGrad.addColorStop(0, '#FFFFFF');
    bgGrad.addColorStop(0.65, '#FFFDF7');
    bgGrad.addColorStop(1, '#FEF9E7');
    rc.fillStyle = bgGrad;
    roundRectPath(rc, x, y, cw, ch - 4, radius);
    rc.fill();

    // Friendly sky-gold rim border
    rc.lineWidth = 4.5;
    rc.strokeStyle = '#7DD3FC';
    roundRectPath(rc, x + 2, y + 2, cw - 4, ch - 8, radius - 2);
    rc.stroke();

    // Soft top gloss streak
    rc.fillStyle = 'rgba(255, 255, 255, 0.72)';
    roundRectPath(rc, x + 18, y + 8, cw - 36, 22, 11);
    rc.fill();

    // Decorative corner sparkles
    drawSparkle(rc, x + 26, y + 34, 9, '#FACC15', 0.85, 0.3);
    drawSparkle(rc, x + cw - 26, y + 34, 9, '#38BDF8', 0.85, -0.3);

    // Title: "Oyun Duraklatıldı" (auto-scaled to stay strictly inside card)
    const maxTitleW = cw - 44;
    let tSize = this.titleSize;
    rc.font = `900 ${tSize}px ${FONT_FAMILY}`;
    const tw = rc.measureText('Oyun Duraklatıldı').width;
    if (tw > maxTitleW) {
      tSize = Math.max(18, tSize * (maxTitleW / tw));
      rc.font = `900 ${tSize}px ${FONT_FAMILY}`;
    }
    rc.textAlign = 'center';
    rc.textBaseline = 'middle';
    rc.lineJoin = 'round';
    rc.lineWidth = 5;
    rc.strokeStyle = '#FFFFFF';
    rc.strokeText('Oyun Duraklatıldı', w * 0.5, this.titleY);
    rc.fillStyle = '#1E3A5F';
    rc.fillText('Oyun Duraklatıldı', w * 0.5, this.titleY);
    rc.restore();

    const btnFont = Math.min(22, Math.max(17, this.resumeBtn.h * 0.37));

    // 1. Devam Et
    drawRoundedButton(
      rc,
      this.resumeBtn.x,
      this.resumeBtn.y,
      this.resumeBtn.w,
      this.resumeBtn.h,
      'Devam Et',
      {
        bgTop: '#4ADE80',
        bgBottom: '#16A34A',
        lipColor: '#15803D',
        textColor: '#FFFFFF',
        borderColor: '#DCFCE7',
        fontSize: btnFont,
        icon: 'play'
      }
    );

    // 2. Meyve Değiş
    drawRoundedButton(
      rc,
      this.fruitsBtn.x,
      this.fruitsBtn.y,
      this.fruitsBtn.w,
      this.fruitsBtn.h,
      'Meyve Değiş',
      {
        bgTop: '#FB923C',
        bgBottom: '#EA580C',
        lipColor: '#C2410C',
        textColor: '#FFFFFF',
        borderColor: '#FFEDD5',
        fontSize: btnFont,
        icon: 'fruits'
      }
    );

    // 3. Ses: Açık / Kapalı
    const muted = ctx.saveData.muted;
    drawRoundedButton(
      rc,
      this.muteBtn.x,
      this.muteBtn.y,
      this.muteBtn.w,
      this.muteBtn.h,
      muted ? 'Ses: Kapalı' : 'Ses: Açık',
      {
        bgTop: muted ? '#CBD5E1' : '#38BDF8',
        bgBottom: muted ? '#94A3B8' : '#0284C7',
        lipColor: muted ? '#64748B' : '#0369A1',
        textColor: '#FFFFFF',
        borderColor: muted ? '#F1F5F9' : '#E0F2FE',
        fontSize: btnFont,
        icon: muted ? 'sound-off' : 'sound-on'
      }
    );

    // 4. Ana Sayfa
    drawRoundedButton(
      rc,
      this.homeBtn.x,
      this.homeBtn.y,
      this.homeBtn.w,
      this.homeBtn.h,
      'Ana Sayfa',
      {
        bgTop: '#FDE047',
        bgBottom: '#F59E0B',
        lipColor: '#D97706',
        textColor: '#FFFFFF',
        borderColor: '#FEF9C3',
        fontSize: btnFont,
        icon: 'home'
      }
    );
  }

  onPointerDown(x: number, y: number, ctx: SceneContext): void {
    this.layout(ctx);

    if (hitRect(x, y, this.resumeBtn, 8)) {
      soundEngine.playSelect();
      ctx.closePause();
      return;
    }

    if (hitRect(x, y, this.fruitsBtn, 8)) {
      soundEngine.playSelect();
      ctx.closePause();
      ctx.navigate('select');
      return;
    }

    if (hitRect(x, y, this.muteBtn, 8)) {
      ctx.toggleMute();
      soundEngine.playSelect();
      return;
    }

    if (hitRect(x, y, this.homeBtn, 8)) {
      soundEngine.playSelect();
      ctx.closePause();
      ctx.navigate('title');
      return;
    }
  }
}
