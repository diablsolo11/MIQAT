export type RingerMode = 'silent' | 'vibrate' | 'normal';

export interface NativeScheduledAlarm {
  id: number;
  triggerAtMs: number;
  kind: 'pre' | 'adhan' | 'iqamah';
  title: string;
  body: string;
  /** Asset path inside Android APK, e.g. "public/audio/dosari.mp3". */
  audioAsset: string;
  /** Optional Dua asset chained right after Adhan completes. */
  duaAsset?: string;
}

interface MiqatNativeBridge {
  getRingerMode?: () => string;
  vibrateThreeTimes?: () => void;
  scheduleAlarms?: (alarmsJson: string) => void;
  stopPlayback?: () => void;
  isIgnoringBatteryOptimizations?: () => boolean;
  requestIgnoreBatteryOptimizations?: () => void;
}

declare global {
  interface Window {
    MiqatNative?: MiqatNativeBridge;
  }
}

/** Exact 3-pulse vibration pattern: buzz, pause, buzz, pause, buzz (ms). */
const THREE_VIBRATIONS_PATTERN = [320, 180, 320, 180, 320];

/** True when running inside the Capacitor Android APK with native AlarmManager support. */
export function hasNativeAlarmScheduler(): boolean {
  return typeof window !== 'undefined' && typeof window.MiqatNative?.scheduleAlarms === 'function';
}

/** Pushes the upcoming multi-day prayer alarm schedule to Android AlarmManager. */
export function scheduleNativeAlarms(alarms: NativeScheduledAlarm[]): boolean {
  try {
    if (typeof window.MiqatNative?.scheduleAlarms === 'function') {
      window.MiqatNative.scheduleAlarms(JSON.stringify(alarms));
      return true;
    }
  } catch {
    // ignore bridge errors
  }
  return false;
}

/** Stops any audio currently playing via the native Android AlarmReceiver. */
export function stopNativePlayback(): void {
  try {
    window.MiqatNative?.stopPlayback?.();
  } catch {
    // ignore
  }
}

/** True when running inside the Android APK with battery optimization control available. */
export function hasNativeBatteryControl(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.MiqatNative?.requestIgnoreBatteryOptimizations === 'function'
  );
}

/** Returns whether Android currently exempts this app from battery optimization. */
export function isIgnoringBatteryOptimizations(): boolean {
  try {
    return Boolean(window.MiqatNative?.isIgnoringBatteryOptimizations?.());
  } catch {
    return false;
  }
}

/** Opens Android's system dialog to exempt this app from Battery Saver / Doze restrictions. */
export function requestIgnoreBatteryOptimizations(): void {
  try {
    window.MiqatNative?.requestIgnoreBatteryOptimizations?.();
  } catch {
    // ignore
  }
}

/** Reads Android ringer mode inside the APK; falls back to 'normal' on web browsers. */
export function getPhoneRingerMode(): RingerMode {
  try {
    const mode = window.MiqatNative?.getRingerMode?.();
    if (mode === 'silent' || mode === 'vibrate' || mode === 'normal') {
      return mode;
    }
  } catch {
    // ignore bridge errors
  }
  return 'normal';
}

/** Vibrates the device exactly 3 times using native Android Vibrator in APK or Web Vibration API. */
export function vibrateThreeTimes(): void {
  try {
    if (typeof window.MiqatNative?.vibrateThreeTimes === 'function') {
      window.MiqatNative.vibrateThreeTimes();
      return;
    }
  } catch {
    // fall through to browser API
  }
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    try {
      navigator.vibrate(THREE_VIBRATIONS_PATTERN);
    } catch {
      // ignore
    }
  }
}
