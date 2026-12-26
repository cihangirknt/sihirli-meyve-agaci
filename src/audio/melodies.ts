export interface MelodyNote {
  /** MIDI note number (0 = rest / silence). */
  midi: number;
  /** Duration in beats (0.5 = eighth, 1 = quarter, 1.5 = dotted quarter, 2 = half). */
  beats: number;
  /** Optional MIDI bass root note. */
  bass?: number;
  /** Optional chord tones active at this moment (keeps tap chimes 100% harmonic). */
  chord?: number[];
}

export interface Melody {
  id: string;
  name: string;
  source: 'public-domain' | 'original';
  bpm: number;
  /** Pitch classes (0..11) — ensures tap SFX never clash or sound out of key. */
  scale: number[];
  notes: MelodyNote[];
}

/**
 * Converts a MIDI note number (e.g. A4 = 69, C5 = 72) to frequency in Hz.
 */
export function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

// Common C-major harmonic chords (MIDI pitches used for pitch-class extraction)
const C_MAJ_SCALE = [0, 2, 4, 5, 7, 9, 11];
const CH_C = [60, 64, 67];
const CH_DM = [62, 65, 69];
const CH_F = [65, 69, 72];
const CH_G = [67, 71, 74];
const CH_AM = [57, 60, 64];

// Bass roots
const B_C = 48;
const B_D = 50;
const B_F = 53;
const B_G = 55;
const B_A = 45;

/**
 * Fixed, joyful, original welcome theme played ONLY on Title & Fruit Select screens.
 */
export const OPENING_MELODY: Melody = {
  id: 'acilis-nesesi',
  name: 'Açılış Neşesi',
  source: 'original',
  bpm: 118,
  scale: C_MAJ_SCALE,
  notes: [
    // Bar 1 (C)
    { midi: 72, beats: 0.5, bass: B_C, chord: CH_C },
    { midi: 76, beats: 0.5 },
    { midi: 79, beats: 0.5 },
    { midi: 84, beats: 0.5 },
    { midi: 79, beats: 1, bass: B_C, chord: CH_C },
    { midi: 76, beats: 1 },
    // Bar 2 (F -> G)
    { midi: 77, beats: 0.5, bass: B_F, chord: CH_F },
    { midi: 81, beats: 0.5 },
    { midi: 84, beats: 0.5 },
    { midi: 81, beats: 0.5 },
    { midi: 79, beats: 1, bass: B_G, chord: CH_G },
    { midi: 74, beats: 0.5 },
    { midi: 79, beats: 0.5 },
    // Bar 3 (C -> Am)
    { midi: 76, beats: 0.5, bass: B_C, chord: CH_C },
    { midi: 79, beats: 0.5 },
    { midi: 84, beats: 0.5 },
    { midi: 86, beats: 0.5 },
    { midi: 84, beats: 1, bass: B_A, chord: CH_AM },
    { midi: 81, beats: 1 },
    // Bar 4 (Dm -> G -> C)
    { midi: 79, beats: 0.5, bass: B_D, chord: CH_DM },
    { midi: 77, beats: 0.5 },
    { midi: 76, beats: 0.5, bass: B_G, chord: CH_G },
    { midi: 74, beats: 0.5 },
    { midi: 72, beats: 1.5, bass: B_C, chord: CH_C },
    { midi: 0, beats: 0.5 },
  ],
};

/**
 * 14 beloved, 100% public-domain children's songs with authentic melodies & rhythms.
 */
export const MELODIES: Melody[] = [
  // 1. Twinkle Twinkle Little Star (1761)
  {
    id: 'twinkle',
    name: 'Daha Dün Annemizin',
    source: 'public-domain',
    bpm: 108,
    scale: C_MAJ_SCALE,
    notes: [
      { midi: 72, beats: 1, bass: B_C, chord: CH_C },
      { midi: 72, beats: 1 },
      { midi: 79, beats: 1, bass: B_C, chord: CH_C },
      { midi: 79, beats: 1 },
      { midi: 81, beats: 1, bass: B_F, chord: CH_F },
      { midi: 81, beats: 1 },
      { midi: 79, beats: 2, bass: B_C, chord: CH_C },

      { midi: 77, beats: 1, bass: B_F, chord: CH_F },
      { midi: 77, beats: 1 },
      { midi: 76, beats: 1, bass: B_C, chord: CH_C },
      { midi: 76, beats: 1 },
      { midi: 74, beats: 1, bass: B_G, chord: CH_G },
      { midi: 74, beats: 1 },
      { midi: 72, beats: 2, bass: B_C, chord: CH_C },

      { midi: 79, beats: 1, bass: B_C, chord: CH_C },
      { midi: 79, beats: 1 },
      { midi: 77, beats: 1, bass: B_F, chord: CH_F },
      { midi: 77, beats: 1 },
      { midi: 76, beats: 1, bass: B_C, chord: CH_C },
      { midi: 76, beats: 1 },
      { midi: 74, beats: 2, bass: B_G, chord: CH_G },

      { midi: 79, beats: 1, bass: B_C, chord: CH_C },
      { midi: 79, beats: 1 },
      { midi: 77, beats: 1, bass: B_F, chord: CH_F },
      { midi: 77, beats: 1 },
      { midi: 76, beats: 1, bass: B_C, chord: CH_C },
      { midi: 76, beats: 1 },
      { midi: 74, beats: 2, bass: B_G, chord: CH_G },

      { midi: 72, beats: 1, bass: B_C, chord: CH_C },
      { midi: 72, beats: 1 },
      { midi: 79, beats: 1, bass: B_C, chord: CH_C },
      { midi: 79, beats: 1 },
      { midi: 81, beats: 1, bass: B_F, chord: CH_F },
      { midi: 81, beats: 1 },
      { midi: 79, beats: 2, bass: B_C, chord: CH_C },

      { midi: 77, beats: 1, bass: B_F, chord: CH_F },
      { midi: 77, beats: 1 },
      { midi: 76, beats: 1, bass: B_C, chord: CH_C },
      { midi: 76, beats: 1 },
      { midi: 74, beats: 1, bass: B_G, chord: CH_G },
      { midi: 74, beats: 1 },
      { midi: 72, beats: 2, bass: B_C, chord: CH_C },
    ],
  },

  // 2. Old MacDonald Had a Farm (18th c.)
  {
    id: 'old-macdonald',
    name: "Ali Baba'nın Çiftliği",
    source: 'public-domain',
    bpm: 120,
    scale: C_MAJ_SCALE,
    notes: [
      { midi: 72, beats: 1, bass: B_C, chord: CH_C },
      { midi: 72, beats: 1 },
      { midi: 72, beats: 1, bass: B_C, chord: CH_C },
      { midi: 67, beats: 1 },
      { midi: 69, beats: 1, bass: B_F, chord: CH_F },
      { midi: 69, beats: 1 },
      { midi: 67, beats: 2, bass: B_C, chord: CH_C },

      { midi: 76, beats: 1, bass: B_C, chord: CH_C },
      { midi: 76, beats: 1 },
      { midi: 74, beats: 1, bass: B_G, chord: CH_G },
      { midi: 74, beats: 1 },
      { midi: 72, beats: 3, bass: B_C, chord: CH_C },
      { midi: 67, beats: 1, bass: B_G, chord: CH_G },

      { midi: 72, beats: 1, bass: B_C, chord: CH_C },
      { midi: 72, beats: 1 },
      { midi: 72, beats: 1, bass: B_C, chord: CH_C },
      { midi: 67, beats: 1 },
      { midi: 69, beats: 1, bass: B_F, chord: CH_F },
      { midi: 69, beats: 1 },
      { midi: 67, beats: 2, bass: B_C, chord: CH_C },

      { midi: 76, beats: 1, bass: B_C, chord: CH_C },
      { midi: 76, beats: 1 },
      { midi: 74, beats: 1, bass: B_G, chord: CH_G },
      { midi: 74, beats: 1 },
      { midi: 72, beats: 3, bass: B_C, chord: CH_C },
      { midi: 0, beats: 1 },
    ],
  },

  // 3. Frère Jacques (18th c.)
  {
    id: 'frere-jacques',
    name: 'Kardeş Jak',
    source: 'public-domain',
    bpm: 112,
    scale: C_MAJ_SCALE,
    notes: [
      { midi: 72, beats: 1, bass: B_C, chord: CH_C },
      { midi: 74, beats: 1 },
      { midi: 76, beats: 1, bass: B_C, chord: CH_C },
      { midi: 72, beats: 1 },

      { midi: 72, beats: 1, bass: B_C, chord: CH_C },
      { midi: 74, beats: 1 },
      { midi: 76, beats: 1, bass: B_C, chord: CH_C },
      { midi: 72, beats: 1 },

      { midi: 76, beats: 1, bass: B_C, chord: CH_C },
      { midi: 77, beats: 1, bass: B_F, chord: CH_F },
      { midi: 79, beats: 2, bass: B_C, chord: CH_C },

      { midi: 76, beats: 1, bass: B_C, chord: CH_C },
      { midi: 77, beats: 1, bass: B_F, chord: CH_F },
      { midi: 79, beats: 2, bass: B_C, chord: CH_C },

      { midi: 79, beats: 0.5, bass: B_G, chord: CH_G },
      { midi: 81, beats: 0.5 },
      { midi: 79, beats: 0.5 },
      { midi: 77, beats: 0.5 },
      { midi: 76, beats: 1, bass: B_C, chord: CH_C },
      { midi: 72, beats: 1 },

      { midi: 79, beats: 0.5, bass: B_G, chord: CH_G },
      { midi: 81, beats: 0.5 },
      { midi: 79, beats: 0.5 },
      { midi: 77, beats: 0.5 },
      { midi: 76, beats: 1, bass: B_C, chord: CH_C },
      { midi: 72, beats: 1 },

      { midi: 72, beats: 1, bass: B_C, chord: CH_C },
      { midi: 67, beats: 1, bass: B_G, chord: CH_G },
      { midi: 72, beats: 2, bass: B_C, chord: CH_C },

      { midi: 72, beats: 1, bass: B_C, chord: CH_C },
      { midi: 67, beats: 1, bass: B_G, chord: CH_G },
      { midi: 72, beats: 2, bass: B_C, chord: CH_C },
    ],
  },

  // 4. Mary Had a Little Lamb (1830)
  {
    id: 'mary-lamb',
    name: 'Küçük Kuzu',
    source: 'public-domain',
    bpm: 118,
    scale: C_MAJ_SCALE,
    notes: [
      { midi: 76, beats: 1, bass: B_C, chord: CH_C },
      { midi: 74, beats: 1 },
      { midi: 72, beats: 1, bass: B_C, chord: CH_C },
      { midi: 74, beats: 1 },
      { midi: 76, beats: 1, bass: B_C, chord: CH_C },
      { midi: 76, beats: 1 },
      { midi: 76, beats: 2, bass: B_C, chord: CH_C },

      { midi: 74, beats: 1, bass: B_G, chord: CH_G },
      { midi: 74, beats: 1 },
      { midi: 74, beats: 2, bass: B_G, chord: CH_G },
      { midi: 76, beats: 1, bass: B_C, chord: CH_C },
      { midi: 79, beats: 1 },
      { midi: 79, beats: 2, bass: B_C, chord: CH_C },

      { midi: 76, beats: 1, bass: B_C, chord: CH_C },
      { midi: 74, beats: 1 },
      { midi: 72, beats: 1, bass: B_C, chord: CH_C },
      { midi: 74, beats: 1 },
      { midi: 76, beats: 1, bass: B_C, chord: CH_C },
      { midi: 76, beats: 1 },
      { midi: 76, beats: 1, bass: B_C, chord: CH_C },
      { midi: 76, beats: 1 },

      { midi: 74, beats: 1, bass: B_G, chord: CH_G },
      { midi: 74, beats: 1 },
      { midi: 76, beats: 1, bass: B_G, chord: CH_G },
      { midi: 74, beats: 1 },
      { midi: 72, beats: 3, bass: B_C, chord: CH_C },
      { midi: 0, beats: 1 },
    ],
  },

  // 5. Row, Row, Row Your Boat (1852)
  {
    id: 'row-boat',
    name: 'Kürek Çek',
    source: 'public-domain',
    bpm: 132,
    scale: C_MAJ_SCALE,
    notes: [
      { midi: 72, beats: 1.5, bass: B_C, chord: CH_C },
      { midi: 72, beats: 1.5, bass: B_C, chord: CH_C },
      { midi: 72, beats: 1, bass: B_C, chord: CH_C },
      { midi: 74, beats: 0.5 },
      { midi: 76, beats: 1.5, bass: B_C, chord: CH_C },

      { midi: 76, beats: 1, bass: B_C, chord: CH_C },
      { midi: 74, beats: 0.5 },
      { midi: 76, beats: 1, bass: B_G, chord: CH_G },
      { midi: 77, beats: 0.5 },
      { midi: 79, beats: 3, bass: B_C, chord: CH_C },

      { midi: 84, beats: 0.5, bass: B_C, chord: CH_C },
      { midi: 84, beats: 0.5 },
      { midi: 84, beats: 0.5 },
      { midi: 79, beats: 0.5, bass: B_C, chord: CH_C },
      { midi: 79, beats: 0.5 },
      { midi: 79, beats: 0.5 },
      { midi: 76, beats: 0.5, bass: B_C, chord: CH_C },
      { midi: 76, beats: 0.5 },
      { midi: 76, beats: 0.5 },
      { midi: 72, beats: 0.5, bass: B_C, chord: CH_C },
      { midi: 72, beats: 0.5 },
      { midi: 72, beats: 0.5 },

      { midi: 79, beats: 1, bass: B_G, chord: CH_G },
      { midi: 77, beats: 0.5 },
      { midi: 76, beats: 1, bass: B_G, chord: CH_G },
      { midi: 74, beats: 0.5 },
      { midi: 72, beats: 3, bass: B_C, chord: CH_C },
    ],
  },

  // 6. London Bridge Is Falling Down (18th c.)
  {
    id: 'london-bridge',
    name: 'Londra Köprüsü',
    source: 'public-domain',
    bpm: 120,
    scale: C_MAJ_SCALE,
    notes: [
      { midi: 79, beats: 1.5, bass: B_C, chord: CH_C },
      { midi: 81, beats: 0.5 },
      { midi: 79, beats: 1, bass: B_C, chord: CH_C },
      { midi: 77, beats: 1 },
      { midi: 76, beats: 1, bass: B_C, chord: CH_C },
      { midi: 77, beats: 1 },
      { midi: 79, beats: 2, bass: B_C, chord: CH_C },

      { midi: 74, beats: 1, bass: B_G, chord: CH_G },
      { midi: 76, beats: 1 },
      { midi: 77, beats: 2, bass: B_G, chord: CH_G },
      { midi: 76, beats: 1, bass: B_C, chord: CH_C },
      { midi: 77, beats: 1 },
      { midi: 79, beats: 2, bass: B_C, chord: CH_C },

      { midi: 79, beats: 1.5, bass: B_C, chord: CH_C },
      { midi: 81, beats: 0.5 },
      { midi: 79, beats: 1, bass: B_C, chord: CH_C },
      { midi: 77, beats: 1 },
      { midi: 76, beats: 1, bass: B_C, chord: CH_C },
      { midi: 77, beats: 1 },
      { midi: 79, beats: 2, bass: B_C, chord: CH_C },

      { midi: 74, beats: 2, bass: B_G, chord: CH_G },
      { midi: 79, beats: 2, bass: B_G, chord: CH_G },
      { midi: 76, beats: 1, bass: B_C, chord: CH_C },
      { midi: 72, beats: 2, bass: B_C, chord: CH_C },
      { midi: 0, beats: 1 },
    ],
  },

  // 7. The Wheels on the Bus (traditional PD)
  {
    id: 'wheels-bus',
    name: 'Otobüste Tekerlekler',
    source: 'public-domain',
    bpm: 124,
    scale: C_MAJ_SCALE,
    notes: [
      { midi: 67, beats: 0.5, bass: B_G, chord: CH_G },
      { midi: 72, beats: 1, bass: B_C, chord: CH_C },
      { midi: 72, beats: 0.5 },
      { midi: 72, beats: 0.5 },
      { midi: 72, beats: 1, bass: B_C, chord: CH_C },
      { midi: 76, beats: 1 },

      { midi: 79, beats: 1, bass: B_C, chord: CH_C },
      { midi: 76, beats: 1 },
      { midi: 72, beats: 2, bass: B_C, chord: CH_C },

      { midi: 74, beats: 1, bass: B_G, chord: CH_G },
      { midi: 71, beats: 1 },
      { midi: 67, beats: 2, bass: B_G, chord: CH_G },

      { midi: 76, beats: 1, bass: B_C, chord: CH_C },
      { midi: 79, beats: 1 },
      { midi: 72, beats: 1.5, bass: B_C, chord: CH_C },
      { midi: 67, beats: 0.5, bass: B_G, chord: CH_G },

      { midi: 72, beats: 1, bass: B_C, chord: CH_C },
      { midi: 72, beats: 0.5 },
      { midi: 72, beats: 0.5 },
      { midi: 72, beats: 1, bass: B_C, chord: CH_C },
      { midi: 76, beats: 1 },

      { midi: 79, beats: 1, bass: B_C, chord: CH_C },
      { midi: 76, beats: 1 },
      { midi: 72, beats: 2, bass: B_C, chord: CH_C },

      { midi: 74, beats: 1, bass: B_G, chord: CH_G },
      { midi: 67, beats: 1 },
      { midi: 67, beats: 1, bass: B_G, chord: CH_G },
      { midi: 72, beats: 2, bass: B_C, chord: CH_C },
      { midi: 0, beats: 1 },
    ],
  },

  // 8. If You're Happy and You Know It (traditional PD)
  {
    id: 'happy-clap',
    name: 'Mutluysan Alkışla',
    source: 'public-domain',
    bpm: 126,
    scale: C_MAJ_SCALE,
    notes: [
      { midi: 67, beats: 0.5, bass: B_G, chord: CH_G },
      { midi: 67, beats: 0.5 },
      { midi: 72, beats: 0.5, bass: B_C, chord: CH_C },
      { midi: 72, beats: 0.5 },
      { midi: 72, beats: 0.5 },
      { midi: 72, beats: 0.5 },
      { midi: 71, beats: 0.5 },
      { midi: 72, beats: 0.5 },
      { midi: 74, beats: 1, bass: B_G, chord: CH_G },
      { midi: 0, beats: 1 },

      { midi: 67, beats: 0.5, bass: B_G, chord: CH_G },
      { midi: 67, beats: 0.5 },
      { midi: 74, beats: 0.5, bass: B_G, chord: CH_G },
      { midi: 74, beats: 0.5 },
      { midi: 74, beats: 0.5 },
      { midi: 74, beats: 0.5 },
      { midi: 72, beats: 0.5 },
      { midi: 74, beats: 0.5 },
      { midi: 76, beats: 1, bass: B_C, chord: CH_C },
      { midi: 0, beats: 1 },

      { midi: 76, beats: 0.5, bass: B_C, chord: CH_C },
      { midi: 76, beats: 0.5 },
      { midi: 77, beats: 0.5, bass: B_F, chord: CH_F },
      { midi: 77, beats: 0.5 },
      { midi: 77, beats: 0.5 },
      { midi: 77, beats: 0.5 },
      { midi: 79, beats: 0.5, bass: B_C, chord: CH_C },
      { midi: 79, beats: 0.5 },
      { midi: 77, beats: 0.5, bass: B_F, chord: CH_F },
      { midi: 76, beats: 0.5 },
      { midi: 76, beats: 0.5, bass: B_C, chord: CH_C },
      { midi: 74, beats: 0.5 },
      { midi: 74, beats: 0.5, bass: B_G, chord: CH_G },
      { midi: 72, beats: 1, bass: B_C, chord: CH_C },

      { midi: 67, beats: 0.5, bass: B_G, chord: CH_G },
      { midi: 67, beats: 0.5 },
      { midi: 72, beats: 0.5, bass: B_C, chord: CH_C },
      { midi: 72, beats: 0.5 },
      { midi: 72, beats: 0.5 },
      { midi: 72, beats: 0.5 },
      { midi: 76, beats: 0.5, bass: B_G, chord: CH_G },
      { midi: 74, beats: 0.5 },
      { midi: 72, beats: 2, bass: B_C, chord: CH_C },
      { midi: 0, beats: 1 },
    ],
  },

  // 9. Jingle Bells (1857, James Lord Pierpont)
  {
    id: 'jingle-bells',
    name: 'Neşeli Çanlar',
    source: 'public-domain',
    bpm: 132,
    scale: C_MAJ_SCALE,
    notes: [
      { midi: 76, beats: 1, bass: B_C, chord: CH_C },
      { midi: 76, beats: 1 },
      { midi: 76, beats: 2, bass: B_C, chord: CH_C },
      { midi: 76, beats: 1, bass: B_C, chord: CH_C },
      { midi: 76, beats: 1 },
      { midi: 76, beats: 2, bass: B_C, chord: CH_C },

      { midi: 76, beats: 1, bass: B_C, chord: CH_C },
      { midi: 79, beats: 1 },
      { midi: 72, beats: 1.5, bass: B_C, chord: CH_C },
      { midi: 74, beats: 0.5 },
      { midi: 76, beats: 3, bass: B_C, chord: CH_C },
      { midi: 0, beats: 1 },

      { midi: 77, beats: 1, bass: B_F, chord: CH_F },
      { midi: 77, beats: 1 },
      { midi: 77, beats: 1.5, bass: B_F, chord: CH_F },
      { midi: 77, beats: 0.5 },
      { midi: 77, beats: 1, bass: B_C, chord: CH_C },
      { midi: 76, beats: 1 },
      { midi: 76, beats: 1, bass: B_C, chord: CH_C },
      { midi: 76, beats: 0.5 },
      { midi: 76, beats: 0.5 },

      { midi: 76, beats: 1, bass: B_G, chord: CH_G },
      { midi: 74, beats: 1 },
      { midi: 74, beats: 1, bass: B_G, chord: CH_G },
      { midi: 76, beats: 1 },
      { midi: 74, beats: 2, bass: B_G, chord: CH_G },
      { midi: 79, beats: 2, bass: B_G, chord: CH_G },

      { midi: 76, beats: 1, bass: B_C, chord: CH_C },
      { midi: 76, beats: 1 },
      { midi: 76, beats: 2, bass: B_C, chord: CH_C },
      { midi: 76, beats: 1, bass: B_C, chord: CH_C },
      { midi: 76, beats: 1 },
      { midi: 76, beats: 2, bass: B_C, chord: CH_C },

      { midi: 76, beats: 1, bass: B_C, chord: CH_C },
      { midi: 79, beats: 1 },
      { midi: 72, beats: 1.5, bass: B_C, chord: CH_C },
      { midi: 74, beats: 0.5 },
      { midi: 76, beats: 3, bass: B_C, chord: CH_C },
      { midi: 0, beats: 1 },

      { midi: 77, beats: 1, bass: B_F, chord: CH_F },
      { midi: 77, beats: 1 },
      { midi: 77, beats: 1.5, bass: B_F, chord: CH_F },
      { midi: 77, beats: 0.5 },
      { midi: 77, beats: 1, bass: B_C, chord: CH_C },
      { midi: 76, beats: 1 },
      { midi: 76, beats: 1, bass: B_C, chord: CH_C },
      { midi: 76, beats: 0.5 },
      { midi: 76, beats: 0.5 },

      { midi: 79, beats: 1, bass: B_G, chord: CH_G },
      { midi: 79, beats: 1 },
      { midi: 77, beats: 1, bass: B_G, chord: CH_G },
      { midi: 74, beats: 1 },
      { midi: 72, beats: 3, bass: B_C, chord: CH_C },
      { midi: 0, beats: 1 },
    ],
  },

  // 10. Happy Birthday (1893, Patty & Mildred Hill)
  {
    id: 'happy-birthday',
    name: 'İyi Ki Doğdun',
    source: 'public-domain',
    bpm: 112,
    scale: C_MAJ_SCALE,
    notes: [
      { midi: 67, beats: 0.5, bass: B_G, chord: CH_G },
      { midi: 67, beats: 0.5 },
      { midi: 69, beats: 1, bass: B_C, chord: CH_C },
      { midi: 67, beats: 1 },
      { midi: 72, beats: 1 },
      { midi: 71, beats: 2, bass: B_G, chord: CH_G },

      { midi: 67, beats: 0.5 },
      { midi: 67, beats: 0.5 },
      { midi: 69, beats: 1, bass: B_G, chord: CH_G },
      { midi: 67, beats: 1 },
      { midi: 74, beats: 1 },
      { midi: 72, beats: 2, bass: B_C, chord: CH_C },

      { midi: 67, beats: 0.5 },
      { midi: 67, beats: 0.5 },
      { midi: 79, beats: 1, bass: B_C, chord: CH_C },
      { midi: 76, beats: 1 },
      { midi: 72, beats: 1 },
      { midi: 71, beats: 1, bass: B_F, chord: CH_F },
      { midi: 69, beats: 2 },

      { midi: 77, beats: 0.5, bass: B_F, chord: CH_F },
      { midi: 77, beats: 0.5 },
      { midi: 76, beats: 1, bass: B_C, chord: CH_C },
      { midi: 72, beats: 1 },
      { midi: 74, beats: 1, bass: B_G, chord: CH_G },
      { midi: 72, beats: 2, bass: B_C, chord: CH_C },
      { midi: 0, beats: 1 },
    ],
  },

  // 11. Head, Shoulders, Knees and Toes (19th c. PD)
  {
    id: 'head-shoulders',
    name: 'Omuz Baş Diz Ayak',
    source: 'public-domain',
    bpm: 120,
    scale: C_MAJ_SCALE,
    notes: [
      { midi: 72, beats: 1, bass: B_C, chord: CH_C },
      { midi: 67, beats: 0.5 },
      { midi: 72, beats: 0.5 },
      { midi: 76, beats: 1, bass: B_C, chord: CH_C },
      { midi: 72, beats: 1 },
      { midi: 74, beats: 1, bass: B_G, chord: CH_G },
      { midi: 71, beats: 1 },
      { midi: 67, beats: 2, bass: B_G, chord: CH_G },

      { midi: 72, beats: 1, bass: B_C, chord: CH_C },
      { midi: 67, beats: 0.5 },
      { midi: 72, beats: 0.5 },
      { midi: 76, beats: 1, bass: B_C, chord: CH_C },
      { midi: 72, beats: 1 },
      { midi: 74, beats: 1, bass: B_G, chord: CH_G },
      { midi: 67, beats: 1 },
      { midi: 72, beats: 2, bass: B_C, chord: CH_C },

      { midi: 76, beats: 1, bass: B_C, chord: CH_C },
      { midi: 76, beats: 1 },
      { midi: 77, beats: 1, bass: B_F, chord: CH_F },
      { midi: 74, beats: 1 },
      { midi: 79, beats: 1, bass: B_G, chord: CH_G },
      { midi: 77, beats: 1 },
      { midi: 76, beats: 1, bass: B_C, chord: CH_C },
      { midi: 74, beats: 1 },

      { midi: 72, beats: 1, bass: B_C, chord: CH_C },
      { midi: 67, beats: 0.5 },
      { midi: 72, beats: 0.5 },
      { midi: 76, beats: 1, bass: B_C, chord: CH_C },
      { midi: 72, beats: 1 },
      { midi: 74, beats: 1, bass: B_G, chord: CH_G },
      { midi: 67, beats: 1 },
      { midi: 72, beats: 2, bass: B_C, chord: CH_C },
    ],
  },

  // 12. Itsy Bitsy Spider (traditional PD)
  {
    id: 'itsy-bitsy',
    name: 'Küçük Örümcek',
    source: 'public-domain',
    bpm: 118,
    scale: C_MAJ_SCALE,
    notes: [
      { midi: 67, beats: 0.5, bass: B_G, chord: CH_G },
      { midi: 72, beats: 1, bass: B_C, chord: CH_C },
      { midi: 72, beats: 0.5 },
      { midi: 72, beats: 1 },
      { midi: 74, beats: 0.5 },
      { midi: 76, beats: 1.5, bass: B_C, chord: CH_C },
      { midi: 76, beats: 1 },
      { midi: 74, beats: 0.5 },
      { midi: 72, beats: 1, bass: B_C, chord: CH_C },
      { midi: 74, beats: 0.5 },
      { midi: 76, beats: 1.5, bass: B_G, chord: CH_G },
      { midi: 72, beats: 1.5, bass: B_C, chord: CH_C },
      { midi: 0, beats: 0.5 },

      { midi: 76, beats: 1.5, bass: B_C, chord: CH_C },
      { midi: 76, beats: 1 },
      { midi: 77, beats: 0.5 },
      { midi: 79, beats: 1.5, bass: B_C, chord: CH_C },
      { midi: 79, beats: 1.5 },
      { midi: 77, beats: 1, bass: B_F, chord: CH_F },
      { midi: 76, beats: 0.5 },
      { midi: 77, beats: 1, bass: B_G, chord: CH_G },
      { midi: 79, beats: 0.5 },
      { midi: 76, beats: 1.5, bass: B_C, chord: CH_C },
      { midi: 0, beats: 0.5 },

      { midi: 72, beats: 1.5, bass: B_C, chord: CH_C },
      { midi: 72, beats: 1 },
      { midi: 74, beats: 0.5 },
      { midi: 76, beats: 1.5, bass: B_C, chord: CH_C },
      { midi: 76, beats: 1.5 },
      { midi: 74, beats: 1, bass: B_G, chord: CH_G },
      { midi: 72, beats: 0.5 },
      { midi: 74, beats: 1, bass: B_G, chord: CH_G },
      { midi: 76, beats: 0.5 },
      { midi: 72, beats: 1.5, bass: B_C, chord: CH_C },
      { midi: 67, beats: 1, bass: B_G, chord: CH_G },
      { midi: 67, beats: 0.5 },

      { midi: 72, beats: 1, bass: B_C, chord: CH_C },
      { midi: 72, beats: 0.5 },
      { midi: 72, beats: 1 },
      { midi: 74, beats: 0.5 },
      { midi: 76, beats: 1.5, bass: B_C, chord: CH_C },
      { midi: 76, beats: 1 },
      { midi: 74, beats: 0.5 },
      { midi: 72, beats: 1, bass: B_C, chord: CH_C },
      { midi: 74, beats: 0.5 },
      { midi: 76, beats: 1, bass: B_G, chord: CH_G },
      { midi: 72, beats: 2, bass: B_C, chord: CH_C },
    ],
  },

  // 13. Yankee Doodle (18th c. PD)
  {
    id: 'yankee-doodle',
    name: 'Neşeli Yürüyüş',
    source: 'public-domain',
    bpm: 128,
    scale: C_MAJ_SCALE,
    notes: [
      { midi: 72, beats: 1, bass: B_C, chord: CH_C },
      { midi: 72, beats: 1 },
      { midi: 74, beats: 1, bass: B_C, chord: CH_C },
      { midi: 76, beats: 1 },
      { midi: 72, beats: 1, bass: B_C, chord: CH_C },
      { midi: 76, beats: 1 },
      { midi: 74, beats: 2, bass: B_G, chord: CH_G },

      { midi: 72, beats: 1, bass: B_C, chord: CH_C },
      { midi: 72, beats: 1 },
      { midi: 74, beats: 1, bass: B_C, chord: CH_C },
      { midi: 76, beats: 1 },
      { midi: 72, beats: 2, bass: B_C, chord: CH_C },
      { midi: 71, beats: 2, bass: B_G, chord: CH_G },

      { midi: 72, beats: 1, bass: B_C, chord: CH_C },
      { midi: 72, beats: 1 },
      { midi: 74, beats: 1, bass: B_C, chord: CH_C },
      { midi: 76, beats: 1 },
      { midi: 77, beats: 1, bass: B_F, chord: CH_F },
      { midi: 76, beats: 1 },
      { midi: 74, beats: 1, bass: B_G, chord: CH_G },
      { midi: 72, beats: 1 },

      { midi: 71, beats: 1, bass: B_G, chord: CH_G },
      { midi: 67, beats: 1 },
      { midi: 69, beats: 1, bass: B_G, chord: CH_G },
      { midi: 71, beats: 1 },
      { midi: 72, beats: 2, bass: B_C, chord: CH_C },
      { midi: 72, beats: 2, bass: B_C, chord: CH_C },

      // Chorus
      { midi: 69, beats: 1.5, bass: B_F, chord: CH_F },
      { midi: 71, beats: 0.5 },
      { midi: 69, beats: 1, bass: B_F, chord: CH_F },
      { midi: 67, beats: 1 },
      { midi: 69, beats: 1, bass: B_C, chord: CH_C },
      { midi: 71, beats: 1 },
      { midi: 72, beats: 2, bass: B_C, chord: CH_C },

      { midi: 67, beats: 1.5, bass: B_G, chord: CH_G },
      { midi: 69, beats: 0.5 },
      { midi: 67, beats: 1, bass: B_G, chord: CH_G },
      { midi: 65, beats: 1 },
      { midi: 64, beats: 2, bass: B_C, chord: CH_C },
      { midi: 67, beats: 2, bass: B_C, chord: CH_C },

      { midi: 69, beats: 1.5, bass: B_F, chord: CH_F },
      { midi: 71, beats: 0.5 },
      { midi: 69, beats: 1, bass: B_F, chord: CH_F },
      { midi: 67, beats: 1 },
      { midi: 69, beats: 1, bass: B_C, chord: CH_C },
      { midi: 71, beats: 1 },
      { midi: 72, beats: 1, bass: B_C, chord: CH_C },
      { midi: 69, beats: 1 },

      { midi: 67, beats: 1, bass: B_G, chord: CH_G },
      { midi: 72, beats: 1 },
      { midi: 71, beats: 1, bass: B_G, chord: CH_G },
      { midi: 74, beats: 1 },
      { midi: 72, beats: 2, bass: B_C, chord: CH_C },
      { midi: 0, beats: 2 },
    ],
  },

  // 14. Pop Goes the Weasel (1853 PD)
  {
    id: 'pop-weasel',
    name: 'Sürpriz Kutu',
    source: 'public-domain',
    bpm: 132,
    scale: C_MAJ_SCALE,
    notes: [
      { midi: 72, beats: 1, bass: B_C, chord: CH_C },
      { midi: 72, beats: 0.5 },
      { midi: 74, beats: 1, bass: B_G, chord: CH_G },
      { midi: 74, beats: 0.5 },
      { midi: 76, beats: 0.5, bass: B_C, chord: CH_C },
      { midi: 79, beats: 0.5 },
      { midi: 76, beats: 0.5 },
      { midi: 72, beats: 1, bass: B_C, chord: CH_C },
      { midi: 67, beats: 0.5 },

      { midi: 72, beats: 1, bass: B_C, chord: CH_C },
      { midi: 72, beats: 0.5 },
      { midi: 74, beats: 1, bass: B_G, chord: CH_G },
      { midi: 74, beats: 0.5 },
      { midi: 76, beats: 1.5, bass: B_C, chord: CH_C },
      { midi: 72, beats: 1 },
      { midi: 67, beats: 0.5 },

      { midi: 72, beats: 1, bass: B_C, chord: CH_C },
      { midi: 72, beats: 0.5 },
      { midi: 74, beats: 1, bass: B_G, chord: CH_G },
      { midi: 74, beats: 0.5 },
      { midi: 76, beats: 0.5, bass: B_C, chord: CH_C },
      { midi: 79, beats: 0.5 },
      { midi: 76, beats: 0.5 },
      { midi: 72, beats: 1.5, bass: B_C, chord: CH_C },

      // POP! goes the weasel!
      { midi: 81, beats: 1.5, bass: B_F, chord: CH_F },
      { midi: 74, beats: 1, bass: B_G, chord: CH_G },
      { midi: 77, beats: 0.5 },
      { midi: 76, beats: 1.5, bass: B_C, chord: CH_C },
      { midi: 72, beats: 1.5, bass: B_C, chord: CH_C },

      { midi: 79, beats: 1, bass: B_C, chord: CH_C },
      { midi: 79, beats: 0.5 },
      { midi: 76, beats: 1, bass: B_C, chord: CH_C },
      { midi: 79, beats: 0.5 },
      { midi: 77, beats: 1.5, bass: B_F, chord: CH_F },
      { midi: 74, beats: 1.5, bass: B_G, chord: CH_G },

      { midi: 76, beats: 1, bass: B_C, chord: CH_C },
      { midi: 76, beats: 0.5 },
      { midi: 72, beats: 1, bass: B_C, chord: CH_C },
      { midi: 76, beats: 0.5 },
      { midi: 74, beats: 1.5, bass: B_G, chord: CH_G },
      { midi: 67, beats: 1.5, bass: B_G, chord: CH_G },

      { midi: 72, beats: 1, bass: B_C, chord: CH_C },
      { midi: 74, beats: 0.5 },
      { midi: 76, beats: 1, bass: B_C, chord: CH_C },
      { midi: 77, beats: 0.5 },
      { midi: 79, beats: 1.5, bass: B_F, chord: CH_F },
      { midi: 81, beats: 1.5, bass: B_F, chord: CH_F },

      { midi: 76, beats: 0.5, bass: B_G, chord: CH_G },
      { midi: 79, beats: 0.5 },
      { midi: 76, beats: 0.5 },
      { midi: 74, beats: 1, bass: B_G, chord: CH_G },
      { midi: 71, beats: 0.5 },
      { midi: 72, beats: 3, bass: B_C, chord: CH_C },
    ],
  },
];

/**
 * Picks a random melody different from `lastId` whenever possible.
 */
export function pickRandomMelody(lastId?: string): Melody {
  const candidates = lastId
    ? MELODIES.filter((melody) => melody.id !== lastId)
    : MELODIES;
  const pool = candidates.length > 0 ? candidates : MELODIES;
  const index = Math.floor(Math.random() * pool.length);
  return pool[index];
}
