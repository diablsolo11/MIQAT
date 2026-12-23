import type { AudioPresetId, DuaPresetId } from '../types';

export const REGULAR_ADHAN_PHRASES: string[] = [
  'اللَّهُ أَكْبَرُ، اللَّهُ أَكْبَرُ',
  'اللَّهُ أَكْبَرُ، اللَّهُ أَكْبَرُ',
  'أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ',
  'أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ',
  'أَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ اللَّهِ',
  'أَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ اللَّهِ',
  'حَيَّ عَلَى الصَّلَاةِ',
  'حَيَّ عَلَى الصَّلَاةِ',
  'حَيَّ عَلَى الْفَلَاحِ',
  'حَيَّ عَلَى الْفَلَاحِ',
  'اللَّهُ أَكْبَرُ، اللَّهُ أَكْبَرُ',
  'لَا إِلَهَ إِلَّا اللَّهُ',
];

export const FAJR_ADHAN_PHRASES: string[] = [
  'اللَّهُ أَكْبَرُ، اللَّهُ أَكْبَرُ',
  'اللَّهُ أَكْبَرُ، اللَّهُ أَكْبَرُ',
  'أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ',
  'أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ',
  'أَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ اللَّهِ',
  'أَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ اللَّهِ',
  'حَيَّ عَلَى الصَّلَاةِ',
  'حَيَّ عَلَى الصَّلَاةِ',
  'حَيَّ عَلَى الْفَلَاحِ',
  'حَيَّ عَلَى الْفَلَاحِ',
  'الصَّلَاةُ خَيْرٌ مِنَ النَّوْمِ',
  'الصَّلَاةُ خَيْرٌ مِنَ النَّوْمِ',
  'اللَّهُ أَكْبَرُ، اللَّهُ أَكْبَرُ',
  'لَا إِلَهَ إِلَّا اللَّهُ',
];

export const DUA_PHRASES: string[] = [
  'اللَّهُمَّ رَبَّ هَذِهِ الدَّعْوَةِ التَّامَّةِ',
  'وَالصَّلَاةِ الْقَائِمَةِ',
  'آتِ مُحَمَّدًا الْوَسِيلَةَ وَالْفَضِيلَةَ',
  'وَابْعَثْهُ مَقَامًا مَحْمُودًا الَّذِي وَعَدْتَهُ',
  'إِنَّكَ لَا تُخْلِفُ الْمِيعَادَ',
];

/**
 * Exact phrase start timestamps (seconds) locked to the cleaned MP3 files:
 * (+0.65s silent lead-in added to all except madinah which trimmed 2.55s pop & added 0.65s = -1.90s net).
 */
export const REGULAR_ADHAN_STARTS: Record<AudioPresetId, number[]> = {
  dosari: [0.65, 15.85, 35.05, 51.75, 67.55, 81.65, 96.25, 107.35, 120.15, 130.45, 141.55, 156.85],
  alafasy: [0.65, 13.35, 26.45, 43.15, 58.65, 78.25, 94.65, 108.35, 124.75, 140.75, 157.15, 173.15],
  surayhi: [0.65, 16.55, 32.85, 47.95, 65.45, 79.45, 94.75, 109.35, 126.05, 140.95, 158.35, 172.95],
  makkah: [0.65, 10.65, 25.35, 43.35, 64.05, 82.35, 101.25, 117.95, 135.75, 150.65, 169.95, 179.95],
  madinah: [1.4, 23.0, 41.7, 65.4, 88.7, 108.8, 125.6, 144.5, 161.5, 171.2, 182.0, 188.9],
  qatami: [0.65, 14.55, 27.95, 38.95, 48.75, 59.55, 68.45, 78.55, 89.85, 99.15, 110.75, 120.35],
  slimane: [0.75, 18.25, 33.95, 51.55, 69.45, 90.25, 107.15, 125.65, 142.55, 161.25, 179.25, 187.15],
};

export const FAJR_ADHAN_STARTS: Partial<Record<AudioPresetId, number[]>> = {
  dosari: [1.25, 18.65, 37.05, 52.65, 69.85, 82.95, 96.65, 106.65, 116.35, 124.65, 135.45, 147.45, 158.65, 167.95],
  alafasy: [1.35, 6.55, 21.35, 36.05, 52.35, 68.25, 81.85, 94.65, 106.05, 117.25, 129.65, 141.75, 158.15, 170.65],
};

/** Exact phrase start times for each bundled Dua after Adhan MP3 (all include +0.45s clean lead-in). */
export const DUA_STARTS: Record<DuaPresetId, number[]> = {
  classic: [0.45, 5.2, 9.2, 14.8, 20.6],
  afasy: [0.45, 3.8, 6.4, 10.1, 12.6],
  shaarawy: [0.45, 10.5, 22.0, 38.0, 56.0],
};

const VOICE_SYNC_LAG_SEC = 0.45;

export function getAdhanPhraseAtTime(
  presetId: AudioPresetId,
  isFajr: boolean,
  currentSec: number
): { phrases: string[]; index: number } {
  const fajrStarts = isFajr ? FAJR_ADHAN_STARTS[presetId] : undefined;
  const phrases = fajrStarts ? FAJR_ADHAN_PHRASES : REGULAR_ADHAN_PHRASES;
  const starts = fajrStarts ?? REGULAR_ADHAN_STARTS[presetId] ?? REGULAR_ADHAN_STARTS.dosari;

  const adjustedSec = Math.max(0, currentSec - VOICE_SYNC_LAG_SEC);
  let active = 0;
  for (let i = 0; i < starts.length; i++) {
    if (adjustedSec >= starts[i]) {
      active = i;
    } else {
      break;
    }
  }
  return { phrases, index: active };
}

export function getDuaPhraseAtTime(
  duaPresetId: DuaPresetId,
  currentSec: number
): { phrases: string[]; index: number } {
  const starts = DUA_STARTS[duaPresetId] ?? DUA_STARTS.classic;
  const adjustedSec = Math.max(0, currentSec - 0.3);
  let active = 0;
  for (let i = 0; i < starts.length; i++) {
    if (adjustedSec >= starts[i]) {
      active = i;
    } else {
      break;
    }
  }
  return { phrases: DUA_PHRASES, index: active };
}
