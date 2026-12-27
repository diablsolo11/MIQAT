import type { AudioPresetId, DuaPresetId, IqamahPresetId } from '../types';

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

export const QASSAS_ADHAN_PHRASES: string[] = [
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

/** Exact verbatim spoken phrases for each bundled Dua MP3 (no extra words, no omissions). */
const DUA_CLASSIC_PHRASES: string[] = [
  'اللَّهُمَّ رَبَّ هَذِهِ الدَّعْوَةِ التَّامَّةِ',
  'وَالصَّلَاةِ الْقَائِمَةِ',
  'آتِ مُحَمَّدًا الْوَسِيلَةَ وَالْفَضِيلَةَ',
  'وَابْعَثْهُ مَقَامًا مَحْمُودًا الَّذِي وَعَدْتَهُ',
];

const DUA_AFASY_PHRASES: string[] = [
  'اللَّهُمَّ رَبَّ هَذِهِ الدَّعْوَةِ التَّامَّةِ',
  'وَالصَّلَاةِ الْقَائِمَةِ',
  'آتِ مُحَمَّدًا الْوَسِيلَةَ وَالْفَضِيلَةَ',
  'وَابْعَثْهُ مَقَامًا مَحْمُودًا الَّذِي وَعَدْتَهُ',
];

const DUA_SHAARAWY_PHRASES: string[] = [
  'اللَّهُمَّ رَبَّ هَذِهِ الدَّعْوَةِ التَّامَّةِ',
  'وَالصَّلَاةِ الْقَائِمَةِ',
  'آتِ سَيِّدَنَا مُحَمَّدًا الْوَسِيلَةَ وَالْفَضِيلَةَ',
  'وَالدَّرَجَةَ الرَّفِيعَةَ',
  'وَابْعَثْهُ اللَّهُمَّ الْمَقَامَ الْمَحْمُودَ الَّذِي وَعَدْتَهُ',
  'أَحْمَدُكَ رَبِّي',
  'عَلَى نِعْمَةِ الْإِيمَانِ بِكَ',
  'وَشَرَفِ الْإِسْلَامِ لَكَ',
  'وَأُصَلِّي وَأُسَلِّمُ عَلَى خَاتَمِ رُسُلِكَ وَخَاتَمِ أَنْبِيَائِكَ سَيِّدِنَا مُحَمَّدٍ',
  'أُذُنِ الْخَيْرِ الَّتِي اسْتَقْبَلَتْ آخِرَ إِرْسَالِ السَّمَاءِ لِهَدْيِ الْأَرْضِ',
  'وَلِسَانِ الصِّدْقِ الَّذِي بَلَّغَ عَنِ الْحَقِّ مُرَادَهُ مِنَ الْخَلْقِ',
  'سُبْحَانَكَ',
  'تَفَضَّلْتَ بِالتَّكْلِيفِ',
  'وَتَفَضَّلْتَ بِالْمَعُونَةِ',
  'فَأَنْتَ الْمُتَفَضِّلُ أَوَّلًا',
  'وَأَنْتَ الْمُتَفَضِّلُ آخِرًا',
  'وَصَلَّى اللَّهُ وَسَلَّمَ عَلَى سَيِّدِنَا وَمَوْلَانَا مُحَمَّدٍ وَعَلَى آلِهِ وَصَحْبِهِ أَجْمَعِينَ',
];

const DUA_IBRAHIMIYYAH_PHRASES: string[] = [
  'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ',
  'كَمَا صَلَّيْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ',
  'وَبَارِكْ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ',
  'كَمَا بَارَكْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ',
  'إِنَّكَ حَمِيدٌ مَجِيدٌ',
  'اللَّهُمَّ رَبَّ هَذِهِ الدَّعْوَةِ التَّامَّةِ',
  'وَالصَّلَاةِ الْقَائِمَةِ، آتِ مُحَمَّدًا الْوَسِيلَةَ وَالْفَضِيلَةَ',
  'وَابْعَثْهُ اللَّهُمَّ الْمَقَامَ الْمَحْمُودَ الَّذِي وَعَدْتَهُ',
];

const DUA_RIDHA_PHRASES: string[] = [
  'اللَّهُمَّ رَبَّ هَذِهِ الدَّعْوَةِ التَّامَّةِ',
  'وَالصَّلَاةِ الْقَائِمَةِ',
  'آتِ مُحَمَّدًا الْوَسِيلَةَ وَالْفَضِيلَةَ',
  'وَابْعَثْهُ اللَّهُمَّ الْمَقَامَ الْمَحْمُودَ الَّذِي وَعَدْتَهُ',
  'رَضِينَا بِاللَّهِ رَبًّا',
  'وَبِالْإِسْلَامِ دِينًا',
  'وَبِمُحَمَّدٍ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ نَبِيًّا وَرَسُولًا',
];

const DUA_KHUSHU_PHRASES: string[] = [
  'اللَّهُمَّ رَبَّ هَذِهِ الدَّعْوَةِ التَّامَّةِ',
  'وَالصَّلَاةِ الْقَائِمَةِ',
  'آتِ سَيِّدَنَا مُحَمَّدًا الْوَسِيلَةَ وَالْفَضِيلَةَ',
  'وَابْعَثْهُ اللَّهُمَّ الْمَقَامَ الْمَحْمُودَ الَّذِي وَعَدْتَهُ',
];

const DUA_MUKHTASAR_PHRASES: string[] = [
  'اللَّهُمَّ رَبَّ هَذِهِ الدَّعْوَةِ التَّامَّةِ',
  'وَالصَّلَاةِ الْقَائِمَةِ',
  'آتِ مُحَمَّدًا الْوَسِيلَةَ وَالْفَضِيلَةَ',
  'وَابْعَثْهُ مَقَامًا مَحْمُودًا الَّذِي وَعَدْتَهُ',
];

const DUA_MIAAD_PHRASES: string[] = [
  'اللَّهُمَّ رَبَّ هَذِهِ الدَّعْوَةِ التَّامَّةِ',
  'وَالصَّلَاةِ الْقَائِمَةِ',
  'آتِ مُحَمَّدًا الْوَسِيلَةَ وَالْفَضِيلَةَ',
  'وَابْعَثْهُ مَقَامًا مَحْمُودًا الَّذِي وَعَدْتَهُ',
  'إِنَّكَ لَا تُخْلِفُ الْمِيعَادَ',
];

export const DUA_PHRASES_BY_PRESET: Record<DuaPresetId, string[]> = {
  classic: DUA_CLASSIC_PHRASES,
  afasy: DUA_AFASY_PHRASES,
  shaarawy: DUA_SHAARAWY_PHRASES,
  ibrahimiyyah: DUA_IBRAHIMIYYAH_PHRASES,
  ridha: DUA_RIDHA_PHRASES,
  khushu: DUA_KHUSHU_PHRASES,
  mukhtasar: DUA_MUKHTASAR_PHRASES,
  miaad: DUA_MIAAD_PHRASES,
};

/**
 * Exact phrase start timestamps (seconds) locked to the cleaned MP3 files:
 * (surayhi uses the uncut 207.26s recording with 1.15s natural silent lead-in;
 * madinah trimmed 2.55s pop & added 0.65s = -1.90s net; others include +0.65s lead-in).
 */
export const REGULAR_ADHAN_STARTS: Record<AudioPresetId, number[]> = {
  dosari: [0.65, 15.85, 35.05, 51.75, 67.55, 81.65, 96.25, 107.35, 120.15, 130.45, 141.55, 156.85],
  alafasy: [0.65, 13.35, 26.45, 43.15, 58.65, 78.25, 94.65, 108.35, 124.75, 140.75, 157.15, 173.15],
  surayhi: [1.15, 19.31, 38.2, 55.37, 74.68, 89.91, 106.58, 122.21, 141.15, 158.31, 176.22, 191.0],
  makkah: [0.65, 10.65, 25.35, 43.35, 64.05, 82.35, 101.25, 117.95, 135.75, 150.65, 169.95, 179.95],
  madinah: [1.4, 23.0, 41.7, 65.4, 88.7, 108.8, 125.6, 144.5, 161.5, 171.2, 182.0, 188.9],
  qatami: [0.65, 14.55, 27.95, 38.95, 48.75, 59.55, 68.45, 78.55, 89.85, 99.15, 110.75, 120.35],
  slimane: [0.75, 18.25, 33.95, 51.55, 69.45, 90.25, 107.15, 125.65, 142.55, 161.25, 179.25, 187.15],
  qassas: [0.65, 22.75, 47.35, 68.05, 91.6, 112.95, 134.1, 154.3, 176.15, 195.0, 211.95],
};

export const FAJR_ADHAN_STARTS: Partial<Record<AudioPresetId, number[]>> = {
  dosari: [1.25, 18.65, 37.05, 52.65, 69.85, 82.95, 96.65, 106.65, 116.35, 124.65, 135.45, 147.45, 158.65, 167.95],
  alafasy: [1.35, 6.55, 21.35, 36.05, 52.35, 68.25, 81.85, 94.65, 106.05, 117.25, 129.65, 141.75, 158.15, 170.65],
  surayhi: [0.9, 15.05, 27.75, 40.0, 54.4, 71.35, 86.55, 101.4, 117.95, 133.35, 147.45, 161.4, 176.3, 189.25],
  makkah: [0.65, 16.25, 30.5, 51.4, 73.0, 95.0, 115.9, 134.45, 155.4, 173.1, 190.25, 202.1, 220.25, 231.9],
  madinah: [0.7, 20.35, 45.9, 69.75, 93.3, 117.1, 141.85, 165.7, 189.85, 211.95, 233.4, 253.9, 272.9, 287.4],
  qatami: [0.95, 18.3, 36.65, 52.2, 70.1, 82.5, 96.4, 106.5, 116.0, 124.4, 135.0, 146.6, 161.4, 167.4],
  qassas: [0.95, 21.95, 45.45, 69.9, 93.2, 115.65, 140.7, 164.6, 189.2, 211.7, 236.15, 256.9, 272.65, 289.7],
};

/** Exact phrase start times measured directly from acoustic silence boundaries in each Dua MP3. */
export const DUA_STARTS: Record<DuaPresetId, number[]> = {
  classic: [1.0, 7.88, 11.73, 16.97],
  afasy: [0.68, 4.23, 6.84, 10.58],
  shaarawy: [
    1.77, 6.33, 9.53, 12.6, 16.33, 21.45, 23.99, 27.29, 30.17, 36.74, 42.95, 50.1, 51.9, 54.14,
    56.86, 60.09, 62.5,
  ],
  ibrahimiyyah: [0.89, 4.78, 9.19, 13.11, 18.38, 21.66, 25.04, 30.6],
  ridha: [1.13, 5.14, 7.96, 12.29, 17.38, 20.83, 24.13],
  khushu: [1.18, 6.48, 10.5, 16.77],
  mukhtasar: [0.52, 4.45, 7.35, 11.4],
  miaad: [0.81, 4.53, 6.86, 10.32, 14.45],
};

export const DUA_DURATIONS_SEC: Record<DuaPresetId, number> = {
  classic: 24.8,
  afasy: 14.7,
  shaarawy: 70.0,
  ibrahimiyyah: 36.7,
  ridha: 32.7,
  khushu: 23.3,
  mukhtasar: 17.4,
  miaad: 17.9,
};

export const ADHAN_DURATIONS_SEC: Record<AudioPresetId, number> = {
  dosari: 183,
  alafasy: 189,
  surayhi: 207,
  makkah: 194,
  madinah: 208,
  qatami: 133,
  slimane: 196,
  qassas: 229,
};

export const FAJR_ADHAN_DURATIONS_SEC: Partial<Record<AudioPresetId, number>> = {
  dosari: 185,
  alafasy: 189,
  surayhi: 201,
  makkah: 249,
  madinah: 304,
  qatami: 185,
  qassas: 308,
};

export const IQAMAH_PHRASES: string[] = [
  'اللَّهُ أَكْبَرُ، اللَّهُ أَكْبَرُ',
  'أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ',
  'أَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ اللَّهِ',
  'حَيَّ عَلَى الصَّلَاةِ',
  'حَيَّ عَلَى الْفَلَاحِ',
  'قَدْ قَامَتِ الصَّلَاةُ',
  'قَدْ قَامَتِ الصَّلَاةُ',
  'اللَّهُ أَكْبَرُ، اللَّهُ أَكْبَرُ، لَا إِلَهَ إِلَّا اللَّهُ',
];

export const QASSAS_IQAMAH_PHRASES: string[] = [
  'اللَّهُ أَكْبَرُ، اللَّهُ أَكْبَرُ',
  'أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ',
  'أَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ اللَّهِ',
  'حَيَّ عَلَى الصَّلَاةِ',
  'حَيَّ عَلَى الْفَلَاحِ',
  'قَدْ قَامَتِ الصَّلَاةُ',
  'قَدْ قَامَتِ الصَّلَاةُ',
  'اللَّهُ أَكْبَرُ، اللَّهُ أَكْبَرُ',
  'لَا إِلَهَ إِلَّا اللَّهُ',
];

export const IQAMAH_STARTS: Record<IqamahPresetId, number[]> = {
  makkah: [0.75, 5.72, 12.16, 18.69, 25.13, 28.97, 32.89, 38.02],
  dughairi: [0.5, 4.4, 10.22, 16.37, 22.91, 28.89, 34.49, 38.5],
  surayhi: [0.5, 5.0, 10.0, 15.5, 21.85, 27.8, 31.3, 34.4],
  qassas: [0.65, 7.85, 15.6, 23.1, 27.08, 29.7, 34.7, 40.8, 45.25],
  dosari: [0.55, 5.05, 10.25, 16.65, 22.15, 27.75, 30.05, 33.35],
};

export const IQAMAH_DURATIONS_SEC: Record<IqamahPresetId, number> = {
  makkah: 45.5,
  dughairi: 41.9,
  surayhi: 37.5,
  qassas: 54.2,
  dosari: 38.3,
};

const VOICE_SYNC_LAG_SEC = 0.45;
const DUA_SYNC_LAG_SEC = 0.12;

export function getAdhanPhraseAtTime(
  presetId: AudioPresetId,
  isFajr: boolean,
  currentSec: number
): { phrases: string[]; index: number } {
  const fajrStarts = isFajr ? FAJR_ADHAN_STARTS[presetId] : undefined;
  const phrases = fajrStarts
    ? FAJR_ADHAN_PHRASES
    : presetId === 'qassas'
    ? QASSAS_ADHAN_PHRASES
    : REGULAR_ADHAN_PHRASES;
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
  return { phrases, index: Math.min(active, phrases.length - 1) };
}

export function getDuaPhraseAtTime(
  duaPresetId: DuaPresetId,
  currentSec: number
): { phrases: string[]; index: number } {
  const phrases = DUA_PHRASES_BY_PRESET[duaPresetId] ?? DUA_CLASSIC_PHRASES;
  const starts = DUA_STARTS[duaPresetId] ?? DUA_STARTS.classic;
  const adjustedSec = Math.max(0, currentSec - DUA_SYNC_LAG_SEC);
  let active = 0;
  for (let i = 0; i < starts.length; i++) {
    if (adjustedSec >= starts[i]) {
      active = i;
    } else {
      break;
    }
  }
  return { phrases, index: Math.min(active, phrases.length - 1) };
}

export function getIqamahPhraseAtTime(
  iqamahPresetId: IqamahPresetId,
  currentSec: number
): { phrases: string[]; index: number } {
  const phrases = iqamahPresetId === 'qassas' ? QASSAS_IQAMAH_PHRASES : IQAMAH_PHRASES;
  const starts = IQAMAH_STARTS[iqamahPresetId] ?? IQAMAH_STARTS.makkah;
  const adjustedSec = Math.max(0, currentSec - DUA_SYNC_LAG_SEC);
  let active = 0;
  for (let i = 0; i < starts.length; i++) {
    if (adjustedSec >= starts[i]) {
      active = i;
    } else {
      break;
    }
  }
  return { phrases, index: Math.min(active, phrases.length - 1) };
}
