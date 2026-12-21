export type RingerMode = 'silent' | 'vibrate' | 'normal';

interface MiqatNativeBridge {
  getRingerMode?: () => string;
  vibrateThreeTimes?: () => void;
}

declare global {
  interface Window {
    MiqatNative?: MiqatNativeBridge;
  }
}

/** Exact 3-pulse vibration pattern: buzz, pause, buzz, pause, buzz (ms). */
const THREE_VIBRATIONS_PATTERN = [320, 180, 320, 180, 320];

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
