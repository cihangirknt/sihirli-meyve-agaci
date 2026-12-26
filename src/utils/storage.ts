import type { FruitId, SaveData } from '../types';

const STORAGE_KEY = 'sihirli_meyve_agaci_v1';

const VALID_FRUITS = new Set<FruitId>([
  'kiraz',
  'cilek',
  'elma',
  'muz',
  'portakal',
  'uzum',
  'seftali',
  'karpuz',
  'armut',
  'ananas',
  'kivi',
  'yabanmersini'
]);

const DEFAULT_SAVE: SaveData = {
  completedFruits: [],
  muted: false
};

export function loadSaveData(): SaveData {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_SAVE, completedFruits: [] };
    const parsed = JSON.parse(raw) as Partial<SaveData>;
    const completed = Array.isArray(parsed.completedFruits)
      ? parsed.completedFruits.filter(
          (id): id is FruitId => typeof id === 'string' && VALID_FRUITS.has(id as FruitId)
        )
      : [];
    return {
      completedFruits: Array.from(new Set(completed)),
      muted: Boolean(parsed.muted)
    };
  } catch {
    return { ...DEFAULT_SAVE, completedFruits: [] };
  }
}

export function saveSaveData(data: SaveData): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota or private browsing errors
  }
}
