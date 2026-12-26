export type FruitId =
  | 'kiraz'
  | 'cilek'
  | 'elma'
  | 'muz'
  | 'portakal'
  | 'uzum'
  | 'seftali'
  | 'karpuz'
  | 'armut'
  | 'ananas'
  | 'kivi'
  | 'yabanmersini';

export type GameScreen = 'title' | 'select' | 'tree' | 'catch' | 'celebration';

export interface FruitDef {
  id: FruitId;
  name: string;
  primaryColor: string;
  secondaryColor: string;
  skyTop: string;
  skyBottom: string;
  blossomColor: string;
  accentColor: string;
}

export interface SaveData {
  completedFruits: FruitId[];
  muted: boolean;
}

export interface SceneContext {
  w: number;
  h: number;
  selectedFruit: FruitDef;
  saveData: SaveData;
  safeTop: number;
  safeBottom: number;
  isPaused: boolean;
  navigate: (screen: GameScreen, fruitId?: FruitId) => void;
  markFruitCompleted: (id: FruitId) => void;
  toggleMute: () => void;
  openPause: () => void;
  closePause: () => void;
}

export interface Scene {
  enter: (ctx: SceneContext) => void;
  exit?: () => void;
  update: (dt: number, ctx: SceneContext) => void;
  render: (rc: CanvasRenderingContext2D, ctx: SceneContext) => void;
  onPointerDown: (x: number, y: number, ctx: SceneContext) => void;
  onPointerMove?: (x: number, y: number, ctx: SceneContext) => void;
  onPointerUp?: (x: number, y: number, ctx: SceneContext) => void;
  onShake?: (ctx: SceneContext) => void;
}
