import './style.css';
import { soundEngine } from './audio/soundEngine';
import { FRUITS, getFruitById } from './data/fruits';
import { CatchScene } from './scenes/CatchScene';
import { CelebrationScene } from './scenes/CelebrationScene';
import { FruitSelectScene } from './scenes/FruitSelectScene';
import { PauseOverlay } from './scenes/PauseOverlay';
import { TitleScene } from './scenes/TitleScene';
import { TreeShakeScene } from './scenes/TreeShakeScene';
import type { FruitId, GameScreen, Scene, SceneContext } from './types';
import { loadSaveData, saveSaveData } from './utils/storage';

declare global {
  interface Window {
    __GAME_DEBUG__?: {
      readonly getState: () => {
        screen: GameScreen;
        paused: boolean;
        audioState: string;
        melody: string;
        roundPlaying: boolean;
        completedCount: number;
      };
    };
  }
}

const canvasEl = document.getElementById('game-canvas') as HTMLCanvasElement | null;
if (!canvasEl) {
  throw new Error('game-canvas element not found');
}
const canvas = canvasEl;

const rcRaw = canvas.getContext('2d');
if (!rcRaw) {
  throw new Error('2D canvas context unavailable');
}
const rc = rcRaw;

const saveData = loadSaveData();
soundEngine.setMuted(saveData.muted);

const scenes: Record<GameScreen, Scene> = {
  title: new TitleScene(),
  select: new FruitSelectScene(),
  tree: new TreeShakeScene(),
  catch: new CatchScene(),
  celebration: new CelebrationScene()
};

const pauseOverlay = new PauseOverlay();

let currentScreen: GameScreen = 'title';
let activeScene: Scene = scenes.title;
let paused = false;

// Soft cross-fade state (0.22s total: 0.11s fade out -> switch -> 0.11s fade in)
const CROSS_FADE_HALF = 0.11;
let fadePhase: 'idle' | 'out' | 'in' = 'idle';
let fadeProgress = 0;
let pendingScreen: GameScreen | null = null;
let pendingFruitId: FruitId | undefined;

const sceneCtx: SceneContext = {
  w: window.innerWidth,
  h: window.innerHeight,
  selectedFruit: FRUITS[0],
  saveData,
  safeTop: 0,
  safeBottom: 0,
  isPaused: false,
  navigate,
  markFruitCompleted,
  toggleMute,
  openPause,
  closePause
};

// Read-only QA debug handle
Object.defineProperty(window, '__GAME_DEBUG__', {
  value: Object.freeze({
    getState: () => ({
      screen: currentScreen,
      paused,
      audioState: soundEngine.getAudioState(),
      melody: soundEngine.getCurrentMelodyName(),
      roundPlaying: soundEngine.isRoundMusicPlaying(),
      completedCount: saveData.completedFruits.length
    })
  }),
  writable: false,
  configurable: false
});

function measureSafeAreas(): void {
  try {
    const probe = document.createElement('div');
    probe.style.position = 'fixed';
    probe.style.top = '0';
    probe.style.left = '0';
    probe.style.width = '0';
    probe.style.height = '0';
    probe.style.visibility = 'hidden';
    probe.style.pointerEvents = 'none';
    probe.style.paddingTop = 'env(safe-area-inset-top, 0px)';
    probe.style.paddingBottom = 'env(safe-area-inset-bottom, 0px)';
    document.body.appendChild(probe);
    const styles = window.getComputedStyle(probe);
    sceneCtx.safeTop = parseFloat(styles.paddingTop) || 0;
    sceneCtx.safeBottom = parseFloat(styles.paddingBottom) || 0;
    document.body.removeChild(probe);
  } catch {
    sceneCtx.safeTop = 0;
    sceneCtx.safeBottom = 0;
  }
}

function resizeCanvas(): void {
  const rect = canvas.getBoundingClientRect();
  const w = Math.max(1, Math.round(rect.width || window.innerWidth));
  const h = Math.max(1, Math.round(rect.height || window.innerHeight));
  const dpr = Math.min(2.5, Math.max(1, window.devicePixelRatio || 1));

  sceneCtx.w = w;
  sceneCtx.h = h;
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  rc.setTransform(dpr, 0, 0, dpr, 0, 0);
  measureSafeAreas();
}

function openPause(): void {
  if (currentScreen !== 'tree' && currentScreen !== 'catch') return;
  paused = true;
  sceneCtx.isPaused = true;
  soundEngine.setPaused(true);
}

function closePause(): void {
  paused = false;
  sceneCtx.isPaused = false;
  soundEngine.setPaused(false);
}

function switchSceneNow(screen: GameScreen, fruitId?: FruitId): void {
  closePause();
  if (fruitId) {
    sceneCtx.selectedFruit = getFruitById(fruitId);
  }
  activeScene.exit?.();
  currentScreen = screen;
  activeScene = scenes[screen];
  activeScene.enter(sceneCtx);
}

function navigate(screen: GameScreen, fruitId?: FruitId): void {
  closePause();

  // TreeShakeScene performs its own seamless tree -> canopy camera transition into CatchScene
  if (currentScreen === 'tree' && screen === 'catch') {
    fadePhase = 'idle';
    fadeProgress = 0;
    pendingScreen = null;
    switchSceneNow(screen, fruitId);
    return;
  }

  pendingScreen = screen;
  pendingFruitId = fruitId;
  fadePhase = 'out';
  fadeProgress = 0;
}

function markFruitCompleted(id: FruitId): void {
  if (!saveData.completedFruits.includes(id)) {
    saveData.completedFruits.push(id);
    saveSaveData(saveData);
  }
}

function toggleMute(): void {
  saveData.muted = !saveData.muted;
  soundEngine.setMuted(saveData.muted);
  saveSaveData(saveData);
}

// DeviceMotion shake detection (gentle, throttled, silent fallback if unsupported/denied)
let motionAttached = false;
let lastMotionSample: { x: number; y: number; z: number } | null = null;
let lastShakeTrigger = 0;

function onDeviceMotion(e: DeviceMotionEvent): void {
  if (paused) return;
  const acc = e.accelerationIncludingGravity ?? e.acceleration;
  if (!acc || acc.x === null || acc.y === null || acc.z === null) return;

  const sample = { x: acc.x, y: acc.y, z: acc.z };
  if (lastMotionSample) {
    const dx = sample.x - lastMotionSample.x;
    const dy = sample.y - lastMotionSample.y;
    const dz = sample.z - lastMotionSample.z;
    const delta = Math.sqrt(dx * dx + dy * dy + dz * dz);
    const now = performance.now();
    if (delta > 15 && now - lastShakeTrigger > 650) {
      lastShakeTrigger = now;
      if (fadePhase === 'idle' && !paused) {
        activeScene.onShake?.(sceneCtx);
      }
    }
  }
  lastMotionSample = sample;
}

interface DeviceMotionEventWithPermission extends EventTarget {
  requestPermission?: () => Promise<'granted' | 'denied'>;
}

function ensureMotionListener(): void {
  if (motionAttached || typeof window.DeviceMotionEvent === 'undefined') return;
  const ctor = window.DeviceMotionEvent as unknown as DeviceMotionEventWithPermission;
  if (typeof ctor.requestPermission === 'function') {
    motionAttached = true;
    ctor
      .requestPermission()
      .then((state) => {
        if (state === 'granted') {
          window.addEventListener('devicemotion', onDeviceMotion, { passive: true });
        }
      })
      .catch(() => {
        // Silently ignore permission rejection
      });
  } else {
    motionAttached = true;
    window.addEventListener('devicemotion', onDeviceMotion, { passive: true });
  }
}

function unlockAudioCapture(): void {
  soundEngine.unlock();
  if (!soundEngine.isRoundMusicPlaying() && (currentScreen === 'title' || currentScreen === 'select')) {
    soundEngine.startMenuMusic();
  }
  ensureMotionListener();
}

// Capture-phase unlock on all user gesture types so no first tap ever misses audio
window.addEventListener('pointerdown', unlockAudioCapture, { capture: true, passive: true });
window.addEventListener('touchstart', unlockAudioCapture, { capture: true, passive: true });
window.addEventListener('click', unlockAudioCapture, { capture: true, passive: true });
window.addEventListener('keydown', unlockAudioCapture, { capture: true, passive: true });

// Auto-pause when switching away / locking phone during active gameplay
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden' && (currentScreen === 'tree' || currentScreen === 'catch')) {
    openPause();
  }
});

function toCanvasCoords(e: PointerEvent): { x: number; y: number } {
  const rect = canvas.getBoundingClientRect();
  return {
    x: e.clientX - rect.left,
    y: e.clientY - rect.top
  };
}

function handlePointerDown(e: PointerEvent): void {
  e.preventDefault();
  soundEngine.unlock();
  ensureMotionListener();

  const { x, y } = toCanvasCoords(e);

  if (paused) {
    pauseOverlay.onPointerDown(x, y, sceneCtx);
    return;
  }

  if (fadePhase === 'out') return;

  activeScene.onPointerDown(x, y, sceneCtx);
}

function handlePointerMove(e: PointerEvent): void {
  if (paused) return;
  const { x, y } = toCanvasCoords(e);
  activeScene.onPointerMove?.(x, y, sceneCtx);
}

function handlePointerUp(e: PointerEvent): void {
  if (paused) return;
  const { x, y } = toCanvasCoords(e);
  activeScene.onPointerUp?.(x, y, sceneCtx);
}

canvas.addEventListener('pointerdown', handlePointerDown);
canvas.addEventListener('pointermove', handlePointerMove);
canvas.addEventListener('pointerup', handlePointerUp);
canvas.addEventListener('pointercancel', handlePointerUp);
canvas.addEventListener('pointerleave', handlePointerUp);

window.addEventListener('resize', resizeCanvas);
window.addEventListener('orientationchange', () => {
  window.setTimeout(resizeCanvas, 80);
});

// Boot
resizeCanvas();
soundEngine.startMenuMusic();
activeScene.enter(sceneCtx);

let lastTime = performance.now();

function frame(now: number): void {
  const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
  lastTime = now;

  // Cross-fade timing update
  if (!paused) {
    if (fadePhase === 'out') {
      fadeProgress += dt / CROSS_FADE_HALF;
      if (fadeProgress >= 1) {
        fadeProgress = 0;
        const target = pendingScreen;
        const fid = pendingFruitId;
        pendingScreen = null;
        pendingFruitId = undefined;
        if (target) {
          switchSceneNow(target, fid);
        }
        fadePhase = 'in';
      }
    } else if (fadePhase === 'in') {
      fadeProgress += dt / CROSS_FADE_HALF;
      if (fadeProgress >= 1) {
        fadePhase = 'idle';
        fadeProgress = 0;
      }
    }

    activeScene.update(dt, sceneCtx);
  }

  rc.clearRect(0, 0, sceneCtx.w, sceneCtx.h);
  activeScene.render(rc, sceneCtx);

  if (paused) {
    pauseOverlay.render(rc, sceneCtx);
  } else if (fadePhase !== 'idle') {
    const alpha = fadePhase === 'out' ? Math.min(1, fadeProgress) : Math.max(0, 1 - fadeProgress);
    rc.save();
    rc.globalAlpha = alpha * 0.85;
    rc.fillStyle = '#FFFDF5';
    rc.fillRect(0, 0, sceneCtx.w, sceneCtx.h);
    rc.restore();
  }

  window.requestAnimationFrame(frame);
}

window.requestAnimationFrame(frame);
