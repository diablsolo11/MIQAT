import type { AudioPresetId } from '../types';

export interface AdhanPhraseSpec {
  text: string;
}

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

/**
 * Exact phrase start timestamps (in seconds) measured directly from the bundled MP3 waveforms
 * via silencedetect/RMS analysis. A small +0.4s safety lag ensures text NEVER runs ahead of the muezzin.
 */
export const REGULAR_ADHAN_STARTS: Record<AudioPresetId, number[]> = {
  dosari: [0.0, 15.2, 34.4, 51.1, 66.9, 81.0, 95.6, 106.7, 119.5, 129.8, 140.9, 156.2],
  alafasy: [0.0, 12.7, 25.8, 42.5, 58.0, 77.6, 94.0, 107.7, 124.1, 140.1, 156.5, 172.5],
  surayhi: [0.0, 15.9, 32.2, 47.3, 64.8, 78.8, 94.1, 108.7, 125.4, 140.3, 157.7, 172.3],
  makkah: [0.0, 10.0, 24.7, 42.7, 63.4, 81.7, 100.6, 117.3, 135.1, 150.0, 169.3, 179.3],
  madinah: [3.3, 24.9, 43.6, 67.3, 90.6, 110.7, 127.5, 146.4, 163.4, 173.1, 183.9, 190.8],
  qatami: [0.0, 13.9, 27.3, 38.3, 48.1, 58.9, 67.8, 77.9, 89.2, 98.5, 110.1, 119.7],
  slimane: [0.1, 17.6, 33.3, 50.9, 68.8, 89.6, 106.5, 125.0, 141.9, 160.6, 178.6, 186.5],
};

export const FAJR_ADHAN_STARTS: Partial<Record<AudioPresetId, number[]>> = {
  dosari: [0.6, 18.0, 36.4, 52.0, 69.2, 82.3, 96.0, 106.0, 115.7, 124.0, 134.8, 146.8, 158.0, 167.3],
  alafasy: [0.7, 5.9, 20.7, 35.4, 51.7, 67.6, 81.2, 94.0, 105.4, 116.6, 129.0, 141.1, 157.5, 170.0],
};

/** Small trailing offset so the displayed phrase never jumps ahead of the muezzin's actual voice. */
const VOICE_SYNC_LAG_SEC = 0.4;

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
