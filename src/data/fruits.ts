import type { FruitDef, FruitId } from '../types';

export const FRUITS: FruitDef[] = [
  {
    id: 'kiraz',
    name: 'Kiraz',
    primaryColor: '#E11D48',
    secondaryColor: '#FB7185',
    skyTop: '#5EC8FA',
    skyBottom: '#DDF6FF',
    blossomColor: '#FFB8D1',
    accentColor: '#BE123C'
  },
  {
    id: 'cilek',
    name: 'Çilek',
    primaryColor: '#EF4444',
    secondaryColor: '#FCA5A5',
    skyTop: '#64CEF8',
    skyBottom: '#E6F9FF',
    blossomColor: '#FFF7F9',
    accentColor: '#DC2626'
  },
  {
    id: 'elma',
    name: 'Elma',
    primaryColor: '#DC2626',
    secondaryColor: '#F87171',
    skyTop: '#59C7F5',
    skyBottom: '#E0F7EE',
    blossomColor: '#FFD6E7',
    accentColor: '#991B1B'
  },
  {
    id: 'muz',
    name: 'Muz',
    primaryColor: '#FACC15',
    secondaryColor: '#FEF08A',
    skyTop: '#5BC8FA',
    skyBottom: '#FFF8D6',
    blossomColor: '#FFFBEB',
    accentColor: '#CA8A04'
  },
  {
    id: 'portakal',
    name: 'Portakal',
    primaryColor: '#F97316',
    secondaryColor: '#FDBA74',
    skyTop: '#56C6F8',
    skyBottom: '#FFEDD5',
    blossomColor: '#FFFDF7',
    accentColor: '#C2410C'
  },
  {
    id: 'uzum',
    name: 'Üzüm',
    primaryColor: '#8B5CF6',
    secondaryColor: '#C4B5FD',
    skyTop: '#63C2FA',
    skyBottom: '#F3E8FF',
    blossomColor: '#E9D5FF',
    accentColor: '#6D28D9'
  },
  {
    id: 'seftali',
    name: 'Şeftali',
    primaryColor: '#FB923C',
    secondaryColor: '#FBCFE8',
    skyTop: '#60CCF9',
    skyBottom: '#FFE9EE',
    blossomColor: '#FFC2DC',
    accentColor: '#EA580C'
  },
  {
    id: 'karpuz',
    name: 'Karpuz',
    primaryColor: '#F43F5E',
    secondaryColor: '#4ADE80',
    skyTop: '#52CCF4',
    skyBottom: '#E3FCEB',
    blossomColor: '#D1FAE5',
    accentColor: '#16A34A'
  },
  {
    id: 'armut',
    name: 'Armut',
    primaryColor: '#84CC16',
    secondaryColor: '#D9F99D',
    skyTop: '#5EC8FA',
    skyBottom: '#ECFCCB',
    blossomColor: '#FEF9C3',
    accentColor: '#4D7C0F'
  },
  {
    id: 'ananas',
    name: 'Ananas',
    primaryColor: '#F59E0B',
    secondaryColor: '#FDE68A',
    skyTop: '#4FC3F7',
    skyBottom: '#FFFBEB',
    blossomColor: '#FEF3C7',
    accentColor: '#B45309'
  },
  {
    id: 'kivi',
    name: 'Kivi',
    primaryColor: '#22C55E',
    secondaryColor: '#BBF7D0',
    skyTop: '#56CCF2',
    skyBottom: '#E6FBF0',
    blossomColor: '#DCFCE7',
    accentColor: '#15803D'
  },
  {
    id: 'yabanmersini',
    name: 'Yaban Mersini',
    primaryColor: '#3B82F6',
    secondaryColor: '#BFDBFE',
    skyTop: '#60A5FA',
    skyBottom: '#EFF6FF',
    blossomColor: '#DBEAFE',
    accentColor: '#1D4ED8'
  }
];

export const FRUIT_MAP: Record<FruitId, FruitDef> = FRUITS.reduce(
  (acc, f) => {
    acc[f.id] = f;
    return acc;
  },
  {} as Record<FruitId, FruitDef>
);

export function getFruitById(id: FruitId): FruitDef {
  return FRUIT_MAP[id] ?? FRUITS[0];
}
