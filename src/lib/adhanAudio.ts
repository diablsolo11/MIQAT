import type {
  AudioPresetId,
  DuaPresetId,
  FajrAlarmSoundId,
  IqamahPresetId,
  ObligatoryPrayerKey,
} from '../types';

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
    subtitleAr: 'أذان عادي، وللفجر «الصلاة خير من النوم» تلقائياً',
    url: '/audio/surayhi_nas.mp3',
    fajrUrl: '/audio/surayhi_fajr.mp3',
  },
  {
    id: 'makkah',
    labelAr: 'أذان المسجد الحرام (مكة)',
    subtitleAr: 'الشيخ يونس خوجة · وللفجر «الصلاة خير من النوم» تلقائياً',
    url: '/audio/makkah.mp3',
    fajrUrl: '/audio/makkah_fajr.mp3',
  },
  {
    id: 'madinah',
    labelAr: 'أذان المسجد النبوي (المدينة)',
    subtitleAr: 'الشيخ سريحي · وللفجر «الصلاة خير من النوم» تلقائياً',
    url: '/audio/madinah.mp3',
    fajrUrl: '/audio/madinah_fajr.mp3',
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
    subtitleAr: 'أذان عادي، وللفجر «الصلاة خير من النوم» تلقائياً',
    url: '/audio/qatami.mp3',
    fajrUrl: '/audio/qatami_fajr.mp3',
  },
  {
    id: 'slimane',
    labelAr: 'أذان مختار حاج سليمان',
    subtitleAr: 'أذان عادي فقط (لا يتوفر تسجيل فجر للمؤذن) · دون إنترنت',
    url: '/audio/slimane.mp3',
  },
  {
    id: 'qassas',
    labelAr: 'أذان الشيخ محمد بن مروان القصاص',
    subtitleAr: 'المسجد النبوي · وللفجر «الصلاة خير من النوم» تلقائياً',
    url: '/audio/qassas.mp3',
    fajrUrl: '/audio/qassas_fajr.mp3',
  },
];

let activeAudioEl: HTMLAudioElement | null = null;
let activeFadeTimer: number | null = null;
let playbackSeq = 0;

function clearFadeTimer(): void {
  if (activeFadeTimer !== null) {
    window.clearInterval(activeFadeTimer);
    activeFadeTimer = null;
  }
}

function fadeInAudioVolume(
  audio: HTMLAudioElement,
  targetVol: number,
  durationMs: number,
  seq: number
): void {
  clearFadeTimer();
  const safeTarget = Math.max(0.05, Math.min(1, targetVol));
  try {
    audio.volume = 0;
  } catch {
    return;
  }
  const steps = 8;
  const stepMs = Math.max(16, Math.round(durationMs / steps));
  let step = 0;
  activeFadeTimer = window.setInterval(() => {
    if (playbackSeq !== seq || activeAudioEl !== audio) {
      clearFadeTimer();
      return;
    }
    step += 1;
    const t = Math.min(1, step / steps);
    try {
      audio.volume = safeTarget * t * t;
    } catch {
      clearFadeTimer();
      return;
    }
    if (step >= steps) {
      clearFadeTimer();
    }
  }, stepMs);
}

/** Smoothly silence and detach an audio element without calling audio.load() (prevents HAL pop/stutter). */
function fadeOutAndDispose(audio: HTMLAudioElement, durationMs = 50): Promise<void> {
  return new Promise((resolve) => {
    let startVol = 0;
    try {
      startVol = audio.paused ? 0 : Math.max(0, Math.min(1, audio.volume));
    } catch {
      startVol = 0;
    }
    if (startVol <= 0.01) {
      try {
        audio.muted = true;
        audio.pause();
      } catch {
        // ignore
      }
      resolve();
      return;
    }
    const steps = 4;
    const stepMs = Math.max(10, Math.round(durationMs / steps));
    let step = 0;
    const timer = window.setInterval(() => {
      step += 1;
      const ratio = Math.max(0, 1 - step / steps);
      try {
        audio.volume = startVol * ratio * ratio;
      } catch {
        // ignore
      }
      if (step >= steps) {
        window.clearInterval(timer);
        try {
          audio.volume = 0;
          audio.muted = true;
          audio.pause();
        } catch {
          // ignore
        }
        resolve();
      }
    }, stepMs);
  });
}

function stopCurrentForSwitch(): Promise<void> {
  clearFadeTimer();
  const prev = activeAudioEl;
  activeAudioEl = null;
  if (!prev) return Promise.resolve();
  return fadeOutAndDispose(prev, 50);
}

export function stopAdhanPlayback(): void {
  playbackSeq += 1;
  void stopCurrentForSwitch();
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
  const mySeq = ++playbackSeq;
  await stopCurrentForSwitch();
  if (playbackSeq !== mySeq) return false;

  const preset = AUDIO_PRESETS.find((p) => p.id === presetId) ?? AUDIO_PRESETS[0];
  const src = isFajr && preset.fajrUrl ? preset.fajrUrl : preset.url;

  try {
    const targetVol = Math.max(0.05, Math.min(1, volume));
    const audio = new Audio(src);
    audio.volume = 0;
    audio.preload = 'auto';
    activeAudioEl = audio;

    let failed = false;
    const handleFailure = () => {
      if (failed || playbackSeq !== mySeq || activeAudioEl !== audio) return;
      failed = true;
      activeAudioEl = null;
      void fadeOutAndDispose(audio, 25);
      onError?.();
    };

    if (onProgress) {
      audio.addEventListener('timeupdate', () => {
        if (
          playbackSeq === mySeq &&
          activeAudioEl === audio &&
          Number.isFinite(audio.duration) &&
          audio.duration > 0
        ) {
          onProgress(audio.currentTime, audio.duration);
        }
      });
    }

    audio.addEventListener('error', handleFailure, { once: true });
    audio.addEventListener(
      'ended',
      () => {
        if (playbackSeq !== mySeq || activeAudioEl !== audio) return;
        activeAudioEl = null;
        clearFadeTimer();
        onEnded?.();
      },
      { once: true }
    );

    await audio.play();
    if (playbackSeq !== mySeq || activeAudioEl !== audio) {
      void fadeOutAndDispose(audio, 25);
      return false;
    }
    fadeInAudioVolume(audio, targetVol, 220, mySeq);
    return true;
  } catch {
    if (playbackSeq === mySeq) {
      if (activeAudioEl) {
        const el = activeAudioEl;
        activeAudioEl = null;
        void fadeOutAndDispose(el, 25);
      }
      onError?.();
    }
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
  {
    id: 'ibrahimiyyah',
    labelAr: 'دعاء بعد الأذان مع الصلاة الإبراهيمية',
    subtitleAr: 'يبدأ بالصلاة الإبراهيمية ثم دعاء الوسيلة · يعمل دون إنترنت',
    url: '/audio/dua_ibrahimiyyah.mp3',
  },
  {
    id: 'ridha',
    labelAr: 'دعاء بعد الأذان مع «رضينا بالله رباً»',
    subtitleAr: 'صوت خاشع بصدى المسجد يختم بـ «رضينا بالله رباً» · يعمل دون إنترنت',
    url: '/audio/dua_ridha.mp3',
  },
  {
    id: 'khushu',
    labelAr: 'دعاء بعد الأذان بصوت خاشع',
    subtitleAr: 'صوت دافئ ومجوّد بصدى المسجد · يعمل دون إنترنت',
    url: '/audio/dua_khushu.mp3',
  },
  {
    id: 'mukhtasar',
    labelAr: 'دعاء بعد الأذان بصوت هادئ ومختصر',
    subtitleAr: 'تلاوة صافية وهادئة للصيغة المأثورة · يعمل دون إنترنت',
    url: '/audio/dua_mukhtasar.mp3',
  },
  {
    id: 'miaad',
    labelAr: 'دعاء بزيادة «إنك لا تخلف الميعاد»',
    subtitleAr: 'تسجيل واضح يختم بـ «إنك لا تخلف الميعاد» · يعمل دون إنترنت',
    url: '/audio/dua_miaad.mp3',
  },
];

const PRE_PRAYER_AUDIO: Record<ObligatoryPrayerKey, string> = {
  Fajr: '/audio/pre_fajr_final.mp3',
  Dhuhr: '/audio/pre_dhuhr_final.mp3',
  Asr: '/audio/pre_asr_final.mp3',
  Maghrib: '/audio/pre_maghrib_final.mp3',
  Isha: '/audio/pre_isha_final.mp3',
};

export interface IqamahPreset {
  id: IqamahPresetId;
  labelAr: string;
  subtitleAr: string;
  url: string;
}

export const IQAMAH_PRESETS: IqamahPreset[] = [
  {
    id: 'makkah',
    labelAr: 'إقامة المسجد الحرام (الشيخ فاروق حضراوي)',
    subtitleAr: 'الافتراضي · تسجيل نقي يعمل دون إنترنت',
    url: '/audio/iqamah_makkah.mp3',
  },
  {
    id: 'dughairi',
    labelAr: 'إقامة الشيخ حمد الدغريري',
    subtitleAr: 'المسجد الحرام · تسجيل واضح يعمل دون إنترنت',
    url: '/audio/iqamah_dughairi.mp3',
  },
  {
    id: 'surayhi',
    labelAr: 'إقامة الشيخ عبد المجيد بن سلامة السريحي',
    subtitleAr: 'المسجد النبوي الشريف · تسجيل واضح يعمل دون إنترنت',
    url: '/audio/iqamah_surayhi.mp3',
  },
  {
    id: 'qassas',
    labelAr: 'إقامة الشيخ محمد بن مروان القصاص',
    subtitleAr: 'المسجد النبوي الشريف · تسجيل واضح يعمل دون إنترنت',
    url: '/audio/iqamah_qassas.mp3',
  },
  {
    id: 'dosari',
    labelAr: 'إقامة الشيخ ياسر الدوسري',
    subtitleAr: 'إقامة صافية دون تلاوة · يعمل دون إنترنت',
    url: '/audio/iqamah_dosari.mp3',
  },
];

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

export function getIqamahAudioPath(iqamahPresetId: IqamahPresetId = 'makkah'): string {
  const preset = IQAMAH_PRESETS.find((p) => p.id === iqamahPresetId) ?? IQAMAH_PRESETS[0];
  return preset.url;
}

export function getIqamahLabelAr(iqamahPresetId: IqamahPresetId = 'makkah'): string {
  const preset = IQAMAH_PRESETS.find((p) => p.id === iqamahPresetId) ?? IQAMAH_PRESETS[0];
  return preset.labelAr;
}

/** Play recorded audio for prayer-specific pre-prayer reminders, selectable Dua after Adhan, or selectable Iqamah. */
export async function playReminderSignal(
  kind: 'pre' | 'dua' | 'iqamah',
  volume = 0.9,
  onEnded?: () => void,
  prayerKey: ObligatoryPrayerKey = 'Fajr',
  duaPresetId: DuaPresetId = 'classic',
  onProgress?: (currentSec: number, durationSec: number) => void,
  iqamahPresetId: IqamahPresetId = 'makkah'
): Promise<void> {
  const mySeq = ++playbackSeq;
  await stopCurrentForSwitch();
  if (playbackSeq !== mySeq) return;

  const src =
    kind === 'pre'
      ? getPrePrayerAudioPath(prayerKey)
      : kind === 'dua'
      ? getDuaAudioPath(duaPresetId)
      : getIqamahAudioPath(iqamahPresetId);
  try {
    const targetVol = Math.max(0.1, Math.min(1, volume));
    const audio = new Audio(src);
    audio.volume = 0;
    audio.preload = 'auto';
    activeAudioEl = audio;
    if (onProgress) {
      audio.addEventListener('timeupdate', () => {
        if (
          playbackSeq === mySeq &&
          activeAudioEl === audio &&
          Number.isFinite(audio.duration) &&
          audio.duration > 0
        ) {
          onProgress(audio.currentTime, audio.duration);
        }
      });
    }
    audio.addEventListener(
      'ended',
      () => {
        if (playbackSeq !== mySeq || activeAudioEl !== audio) return;
        activeAudioEl = null;
        clearFadeTimer();
        onEnded?.();
      },
      { once: true }
    );
    audio.addEventListener(
      'error',
      () => {
        if (playbackSeq !== mySeq || activeAudioEl !== audio) return;
        activeAudioEl = null;
        void fadeOutAndDispose(audio, 25);
        onEnded?.();
      },
      { once: true }
    );
    await audio.play();
    if (playbackSeq !== mySeq || activeAudioEl !== audio) {
      void fadeOutAndDispose(audio, 25);
      return;
    }
    fadeInAudioVolume(audio, targetVol, 180, mySeq);
  } catch {
    if (playbackSeq === mySeq) {
      if (activeAudioEl) {
        const el = activeAudioEl;
        activeAudioEl = null;
        void fadeOutAndDispose(el, 25);
      }
      onEnded?.();
    }
  }
}

export interface FajrAlarmPreset {
  id: FajrAlarmSoundId;
  labelAr: string;
  subtitleAr: string;
  /** Bundled non-Adhan MP3 URL (used on web and on Android when not using phone system alarm). */
  url: string;
}

export const FAJR_ALARM_PRESETS: FajrAlarmPreset[] = [
  {
    id: 'system_alarm',
    labelAr: 'نغمة منبه الهاتف',
    subtitleAr: 'الافتراضي · يعمل بصوت منبه الهاتف حتى في الوضع الصامت',
    url: '/audio/alarm_dawn_chime.mp3',
  },
  {
    id: 'dawn_chime',
    labelAr: 'نغمة فجر هادئة',
    subtitleAr: 'أجراس ناعمة ومريحة للاستيقاظ · دون أذان',
    url: '/audio/alarm_dawn_chime.mp3',
  },
  {
    id: 'classic_bell',
    labelAr: 'جرس منبه كلاسيكي',
    subtitleAr: 'رنين منبه واضح ومنتظم للاستيقاظ السريع',
    url: '/audio/alarm_classic_bell.mp3',
  },
  {
    id: 'gentle_pulse',
    labelAr: 'رنين استيقاظ متصاعد',
    subtitleAr: 'نبضات موسيقية دافئة متصاعدة · دون أذان',
    url: '/audio/alarm_gentle_pulse.mp3',
  },
];

export function getFajrAlarmAudioPath(soundId: FajrAlarmSoundId = 'system_alarm'): string {
  const preset = FAJR_ALARM_PRESETS.find((p) => p.id === soundId) ?? FAJR_ALARM_PRESETS[0];
  return preset.url;
}

export function getFajrAlarmLabelAr(
  soundId: FajrAlarmSoundId = 'system_alarm',
  customTitle?: string
): string {
  if (soundId === 'system_alarm' && customTitle?.trim()) {
    return `منبه الهاتف · ${customTitle.trim()}`;
  }
  const preset = FAJR_ALARM_PRESETS.find((p) => p.id === soundId) ?? FAJR_ALARM_PRESETS[0];
  return preset.labelAr;
}

/**
 * Plays a non-Adhan Fajr wake-up alarm tone in-browser (looped cleanly up to maxDurationSec)
 * with smooth fade-in. Stopped immediately by stopAdhanPlayback().
 */
export async function playFajrAlarmAudio(
  soundId: FajrAlarmSoundId = 'system_alarm',
  volume = 0.95,
  onEnded?: () => void,
  onProgress?: (currentSec: number, durationSec: number) => void,
  maxDurationSec = 45
): Promise<boolean> {
  const mySeq = ++playbackSeq;
  await stopCurrentForSwitch();
  if (playbackSeq !== mySeq) return false;

  const src = getFajrAlarmAudioPath(soundId);
  try {
    const targetVol = Math.max(0.1, Math.min(1, volume));
    const audio = new Audio(src);
    audio.volume = 0;
    audio.loop = true;
    audio.preload = 'auto';
    activeAudioEl = audio;

    const startedAt = Date.now();
    let progressTimer: number | null = null;
    const cleanupTimer = () => {
      if (progressTimer !== null) {
        window.clearInterval(progressTimer);
        progressTimer = null;
      }
    };

    audio.addEventListener(
      'pause',
      () => {
        cleanupTimer();
      },
      { once: true }
    );
    audio.addEventListener(
      'error',
      () => {
        cleanupTimer();
        if (playbackSeq !== mySeq || activeAudioEl !== audio) return;
        activeAudioEl = null;
        void fadeOutAndDispose(audio, 25);
        onEnded?.();
      },
      { once: true }
    );

    await audio.play();
    if (playbackSeq !== mySeq || activeAudioEl !== audio) {
      cleanupTimer();
      void fadeOutAndDispose(audio, 25);
      return false;
    }
    fadeInAudioVolume(audio, targetVol, 260, mySeq);

    progressTimer = window.setInterval(() => {
      if (playbackSeq !== mySeq || activeAudioEl !== audio) {
        cleanupTimer();
        return;
      }
      const elapsedSec = (Date.now() - startedAt) / 1000;
      onProgress?.(elapsedSec, maxDurationSec);
      if (elapsedSec >= maxDurationSec) {
        cleanupTimer();
        activeAudioEl = null;
        void fadeOutAndDispose(audio, 120).then(() => onEnded?.());
      }
    }, 250);

    return true;
  } catch {
    if (playbackSeq === mySeq) {
      if (activeAudioEl) {
        const el = activeAudioEl;
        activeAudioEl = null;
        void fadeOutAndDispose(el, 25);
      }
      onEnded?.();
    }
    return false;
  }
}
