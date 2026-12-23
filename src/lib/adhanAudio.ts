import type { AudioPresetId, DuaPresetId, ObligatoryPrayerKey } from '../types';

export interface AudioPreset {
  id: AudioPresetId;
  labelAr: string;
  subtitleAr: string;
  url: string;
  /** Optional dedicated Fajr recording containing «الصلاة خير من النوم». */
  fajrUrl?: string;
}

export const AUDIO_PRESETS: AudioPreset[] = [
  {
    id: 'dosari',
    labelAr: 'أذان الشيخ ياسر الدوسري',
    subtitleAr: 'الافتراضي · أذان عادي، وللفجر أذان الفجر تلقائياً',
    url: '/audio/dosari_regular.mp3',
    fajrUrl: '/audio/dosari.mp3',
  },
  {
    id: 'surayhi',
    labelAr: 'أذان الشيخ عبد المجيد السريحي',
    subtitleAr: 'التسجيل المشهور (قناة الناس) · يعمل دون إنترنت',
    url: '/audio/surayhi_nas.mp3',
  },
  {
    id: 'makkah',
    labelAr: 'أذان المسجد الحرام (مكة)',
    subtitleAr: 'الشيخ يونس خوجة · تسجيل كامل يعمل دون إنترنت',
    url: '/audio/makkah.mp3',
  },
  {
    id: 'madinah',
    labelAr: 'أذان المسجد النبوي (المدينة)',
    subtitleAr: 'الشيخ سريحي · تسجيل كامل يعمل دون إنترنت',
    url: '/audio/madinah.mp3',
  },
  {
    id: 'alafasy',
    labelAr: 'أذان الشيخ مشاري العفاسي',
    subtitleAr: 'أذان عادي، وللفجر أذان الفجر تلقائياً',
    url: '/audio/alafasy_regular.mp3',
    fajrUrl: '/audio/alafasy.mp3',
  },
  {
    id: 'qatami',
    labelAr: 'أذان الشيخ ناصر القطامي',
    subtitleAr: 'تسجيل كامل يعمل دون إنترنت',
    url: '/audio/qatami.mp3',
  },
  {
    id: 'slimane',
    labelAr: 'أذان مختار حاج سليمان',
    subtitleAr: 'تسجيل كامل يعمل دون إنترنت',
    url: '/audio/slimane.mp3',
  },
];

let activeAudioEl: HTMLAudioElement | null = null;

function releaseAudioElement(audio: HTMLAudioElement): void {
  try {
    audio.pause();
    audio.currentTime = 0;
    audio.removeAttribute('src');
    audio.load();
  } catch {
    // ignore
  }
}

export function stopAdhanPlayback(): void {
  if (activeAudioEl) {
    const el = activeAudioEl;
    activeAudioEl = null;
    releaseAudioElement(el);
  }
}

/** Play the selected full Adhan MP3 directly (uses the Fajr recording only for Fajr when available). */
export async function playAdhanAudio(
  presetId: AudioPresetId,
  volume: number,
  onEnded?: () => void,
  onError?: () => void,
  isFajr = false,
  onProgress?: (currentSec: number, durationSec: number) => void
): Promise<boolean> {
  stopAdhanPlayback();

  const preset = AUDIO_PRESETS.find((p) => p.id === presetId) ?? AUDIO_PRESETS[0];
  const src = isFajr && preset.fajrUrl ? preset.fajrUrl : preset.url;

  try {
    const audio = new Audio(src);
    audio.volume = Math.max(0.05, Math.min(1, volume));
    audio.preload = 'auto';
    activeAudioEl = audio;

    let failed = false;
    const handleFailure = () => {
      if (failed || activeAudioEl !== audio) return;
      failed = true;
      activeAudioEl = null;
      releaseAudioElement(audio);
      onError?.();
    };

    if (onProgress) {
      audio.addEventListener('timeupdate', () => {
        if (activeAudioEl === audio && Number.isFinite(audio.duration) && audio.duration > 0) {
          onProgress(audio.currentTime, audio.duration);
        }
      });
    }

    audio.addEventListener('error', handleFailure, { once: true });
    audio.addEventListener('ended', () => {
      if (activeAudioEl === audio) activeAudioEl = null;
      releaseAudioElement(audio);
      onEnded?.();
    }, { once: true });

    await audio.play();
    return true;
  } catch {
    if (activeAudioEl) activeAudioEl = null;
    onError?.();
    return false;
  }
}

export interface DuaPreset {
  id: DuaPresetId;
  labelAr: string;
  subtitleAr: string;
  url: string;
}

export const DUA_PRESETS: DuaPreset[] = [
  {
    id: 'classic',
    labelAr: 'الدعاء الافتراضي',
    subtitleAr: 'صوت هادئ وواضح · يعمل دون إنترنت',
    url: '/audio/dua_after_adhan.mp3',
  },
  {
    id: 'afasy',
    labelAr: 'الشيخ مشاري راشد العفاسي',
    subtitleAr: 'مختصر وصافٍ · يعمل دون إنترنت',
    url: '/audio/dua_afasy.mp3',
  },
  {
    id: 'shaarawy',
    labelAr: 'الشيخ محمد متولي الشعراوي',
    subtitleAr: 'الدعاء الكامل الخاشع · يعمل دون إنترنت',
    url: '/audio/dua_shaarawy.mp3',
  },
];

const PRE_PRAYER_AUDIO: Record<ObligatoryPrayerKey, string> = {
  Fajr: '/audio/pre_fajr_final.mp3',
  Dhuhr: '/audio/pre_dhuhr_final.mp3',
  Asr: '/audio/pre_asr_final.mp3',
  Maghrib: '/audio/pre_maghrib_final.mp3',
  Isha: '/audio/pre_isha_final.mp3',
};

export const IQAMAH_AUDIO_PATH = '/audio/iqamah_makkah.mp3';

export function getAdhanAudioPath(presetId: AudioPresetId, isFajr: boolean): string {
  const preset = AUDIO_PRESETS.find((p) => p.id === presetId) ?? AUDIO_PRESETS[0];
  return isFajr && preset.fajrUrl ? preset.fajrUrl : preset.url;
}

export function getPrePrayerAudioPath(prayerKey: ObligatoryPrayerKey): string {
  return PRE_PRAYER_AUDIO[prayerKey];
}

export function getDuaAudioPath(duaPresetId: DuaPresetId): string {
  const dua = DUA_PRESETS.find((d) => d.id === duaPresetId) ?? DUA_PRESETS[0];
  return dua.url;
}

/** Play recorded audio for prayer-specific pre-prayer reminders, selectable Dua after Adhan, or Makkah Iqamah. */
export async function playReminderSignal(
  kind: 'pre' | 'dua' | 'iqamah',
  volume = 0.9,
  onEnded?: () => void,
  prayerKey: ObligatoryPrayerKey = 'Fajr',
  duaPresetId: DuaPresetId = 'classic',
  onProgress?: (currentSec: number, durationSec: number) => void
): Promise<void> {
  stopAdhanPlayback();
  const src =
    kind === 'pre'
      ? getPrePrayerAudioPath(prayerKey)
      : kind === 'dua'
      ? getDuaAudioPath(duaPresetId)
      : IQAMAH_AUDIO_PATH;
  try {
    const audio = new Audio(src);
    audio.volume = Math.max(0.1, Math.min(1, volume));
    audio.preload = 'auto';
    activeAudioEl = audio;
    if (onProgress) {
      audio.addEventListener('timeupdate', () => {
        if (activeAudioEl === audio && Number.isFinite(audio.duration) && audio.duration > 0) {
          onProgress(audio.currentTime, audio.duration);
        }
      });
    }
    audio.addEventListener('ended', () => {
      if (activeAudioEl === audio) activeAudioEl = null;
      releaseAudioElement(audio);
      onEnded?.();
    }, { once: true });
    audio.addEventListener('error', () => {
      if (activeAudioEl === audio) activeAudioEl = null;
      releaseAudioElement(audio);
      onEnded?.();
    }, { once: true });
    await audio.play();
  } catch {
    if (activeAudioEl) {
      const el = activeAudioEl;
      activeAudioEl = null;
      releaseAudioElement(el);
    }
    onEnded?.();
  }
}
