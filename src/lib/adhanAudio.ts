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

export function stopAdhanPlayback(): void {
  if (activeAudioEl) {
    try {
      activeAudioEl.pause();
      activeAudioEl.currentTime = 0;
    } catch {
      // ignore
    }
    activeAudioEl = null;
  }
}

/** Play the selected full Adhan MP3 directly (uses the Fajr recording only for Fajr when available). */
export async function playAdhanAudio(
  presetId: AudioPresetId,
  volume: number,
  onEnded?: () => void,
  onError?: () => void,
  isFajr = false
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
      onError?.();
    };

    audio.addEventListener('error', handleFailure, { once: true });
    audio.addEventListener('ended', () => {
      if (activeAudioEl === audio) activeAudioEl = null;
      onEnded?.();
    });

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

/** Play recorded audio for prayer-specific pre-prayer reminders, selectable Dua after Adhan, or Makkah Iqamah. */
export async function playReminderSignal(
  kind: 'pre' | 'dua' | 'iqamah',
  volume = 0.9,
  onEnded?: () => void,
  prayerKey: ObligatoryPrayerKey = 'Fajr',
  duaPresetId: DuaPresetId = 'classic'
): Promise<void> {
  stopAdhanPlayback();
  const duaPreset = DUA_PRESETS.find((d) => d.id === duaPresetId) ?? DUA_PRESETS[0];
  const src =
    kind === 'pre'
      ? PRE_PRAYER_AUDIO[prayerKey]
      : kind === 'dua'
      ? duaPreset.url
      : '/audio/iqamah_makkah.mp3';
  try {
    const audio = new Audio(src);
    audio.volume = Math.max(0.1, Math.min(1, volume));
    audio.preload = 'auto';
    activeAudioEl = audio;
    audio.addEventListener('ended', () => {
      if (activeAudioEl === audio) activeAudioEl = null;
      onEnded?.();
    });
    await audio.play();
  } catch {
    if (activeAudioEl) activeAudioEl = null;
    onEnded?.();
  }
}
