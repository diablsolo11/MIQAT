export type RingerMode = 'silent' | 'vibrate' | 'normal';

export interface NativeScheduledAlarm {
  id: number;
  triggerAtMs: number;
  kind: 'pre' | 'adhan' | 'iqamah' | 'fajr_alarm';
  title: string;
  body: string;
  /** Asset path inside Android APK, e.g. "public/audio/dosari.mp3". */
  audioAsset: string;
  /** Optional Dua asset chained right after Adhan completes. */
  duaAsset?: string;
  /** Optional short label for the persistent status-bar next-prayer notification. */
  nextLabel?: string;
  nextTime?: string;
  nextTriggerMs?: number;
  /** Optional metadata for the native full-screen Adhan popup Activity. */
  prayerLabel?: string;
  timeHHMM?: string;
  cityLabel?: string;
  muezzinLabel?: string;
  isFajr?: boolean;
}

interface MiqatNativeBridge {
  getRingerMode?: () => string;
  vibrateThreeTimes?: () => void;
  vibrateAdhan?: () => void;
  vibrateReminder?: () => void;
  scheduleAlarms?: (alarmsJson: string) => void;
  stopPlayback?: () => void;
  isIgnoringBatteryOptimizations?: () => boolean;
  requestIgnoreBatteryOptimizations?: () => void;
  isDndAccessGranted?: () => boolean;
  requestDndPermission?: () => void;
  requestNotificationPermission?: () => void;
  requestOnboardingPermissions?: () => void;
  requestUpgradeDisplayPermissions?: () => void;
  updateNextPrayerNotification?: (
    label: string,
    timeHHMM: string,
    targetEpochMs: number,
    progressPercent?: number
  ) => void;
  setWidgetCity?: (cityLabel: string) => void;
  updateWidgetMeta?: (
    cityLabel: string,
    subCity: string,
    dateLine: string,
    qiblaDeg: number,
    muezzinLabel: string,
    prevEpochMs: number
  ) => void;
  getAppVersionCode?: () => number;
  getAppVersionName?: () => string;
  checkForUpdate?: () => void;
  getUpdateState?: () => string;
  startInAppUpdate?: () => void;
  cancelInAppUpdate?: () => void;
  openInstallPermissionSettings?: () => void;
  pickAlarmRingtone?: (currentUri: string) => void;
  previewFajrAlarm?: (soundSpec: string) => void;
  isFullScreenIntentGranted?: () => boolean;
  requestFullScreenIntentPermission?: () => void;
  isOverlayPermissionGranted?: () => boolean;
  requestOverlayPermission?: () => void;
  setWebAdhanOverlayVisible?: (visible: boolean) => void;
}

export type NativeUpdateStatus =
  | 'idle'
  | 'available'
  | 'downloading'
  | 'installing'
  | 'permission_required'
  | 'error';

export interface NativeUpdateState {
  status: NativeUpdateStatus;
  versionCode: number;
  versionName: string;
  changelog: string;
  progress: number;
  downloadedBytes: number;
  totalBytes: number;
  errorMessage?: string;
}

declare global {
  interface Window {
    MiqatNative?: MiqatNativeBridge;
  }
}

/** Adhan vibration: 1 single continuous 1-second pulse. */
const ADHAN_VIBRATION_PATTERN = [1000];

/** Pre-prayer & Iqamah vibration: 1 single continuous 1-second pulse. */
const REMINDER_VIBRATION_PATTERN = [1000];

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

/** Updates the hero-styled persistent notification in Android's status bar shade. */
export function updateNextPrayerNotification(
  prayerLabelAr: string,
  timeHHMM: string,
  targetEpochMs: number,
  progressPercent = 0
): void {
  try {
    window.MiqatNative?.updateNextPrayerNotification?.(
      prayerLabelAr,
      timeHHMM,
      targetEpochMs,
      Math.max(0, Math.min(100, Math.round(progressPercent)))
    );
  } catch {
    // ignore
  }
}

/** Updates the location label shown on the Android home-screen prayer widget. */
export function setNativeWidgetCity(cityLabel: string): void {
  try {
    if (cityLabel.trim()) {
      window.MiqatNative?.setWidgetCity?.(cityLabel.trim());
    }
  } catch {
    // ignore
  }
}

/** Pushes full hero metadata (city, dates, Qibla degree, muezzin, prev-prayer epoch) to the home-screen widget. */
export function updateNativeWidgetMeta(meta: {
  cityLabel: string;
  subCity: string;
  dateLine: string;
  qiblaDeg: number;
  muezzinLabel: string;
  prevEpochMs: number;
}): void {
  try {
    window.MiqatNative?.updateWidgetMeta?.(
      meta.cityLabel,
      meta.subCity,
      meta.dateLine,
      Math.round(meta.qiblaDeg),
      meta.muezzinLabel,
      meta.prevEpochMs
    );
  } catch {
    // ignore
  }
}

/** Stops any audio currently playing via the native Android AlarmPlaybackService. */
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

/** Triggers Android's POST_NOTIFICATIONS runtime permission prompt inside the APK. */
export function requestNotificationPermission(): void {
  try {
    window.MiqatNative?.requestNotificationPermission?.();
  } catch {
    // ignore
  }
}

/** Chains Notifications -> Location -> Battery Optimization prompts cleanly inside the APK. */
export function requestOnboardingPermissions(): boolean {
  try {
    if (typeof window.MiqatNative?.requestOnboardingPermissions === 'function') {
      window.MiqatNative.requestOnboardingPermissions();
      return true;
    }
  } catch {
    // ignore
  }
  return false;
}

/** Returns whether Android has granted Do Not Disturb (DND) policy access to this app. */
export function isDndAccessGranted(): boolean {
  try {
    return Boolean(window.MiqatNative?.isDndAccessGranted?.());
  } catch {
    return false;
  }
}

/** Opens Android's Do Not Disturb access screen so alarms work even during DND mode. */
export function requestDndPermission(): void {
  try {
    window.MiqatNative?.requestDndPermission?.();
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

/** Vibrates once continuously for 1 second (for Adhan). */
export function vibrateAdhanPattern(): void {
  try {
    if (typeof window.MiqatNative?.vibrateAdhan === 'function') {
      window.MiqatNative.vibrateAdhan();
      return;
    }
    if (typeof window.MiqatNative?.vibrateThreeTimes === 'function') {
      window.MiqatNative.vibrateThreeTimes();
      return;
    }
  } catch {
    // fall through
  }
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    try {
      navigator.vibrate(ADHAN_VIBRATION_PATTERN);
    } catch {
      // ignore
    }
  }
}

/** Vibrates once continuously for 1 second (for Pre-prayer reminder and Iqamah). */
export function vibrateReminderPattern(): void {
  try {
    if (typeof window.MiqatNative?.vibrateReminder === 'function') {
      window.MiqatNative.vibrateReminder();
      return;
    }
  } catch {
    // fall through
  }
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    try {
      navigator.vibrate(REMINDER_VIBRATION_PATTERN);
    } catch {
      // ignore
    }
  }
}

/** Returns the native Android BuildConfig.VERSION_CODE when running inside the APK, or null on web. */
export function getNativeVersionCode(): number | null {
  try {
    const code = window.MiqatNative?.getAppVersionCode?.();
    if (typeof code === 'number' && Number.isFinite(code) && code > 0) {
      return Math.floor(code);
    }
  } catch {
    // ignore
  }
  return null;
}

/** Returns the native Android BuildConfig.VERSION_NAME when running inside the APK, or null on web. */
export function getNativeVersionName(): string | null {
  try {
    const name = window.MiqatNative?.getAppVersionName?.();
    if (typeof name === 'string' && name.trim()) {
      return name.trim();
    }
  } catch {
    // ignore
  }
  return null;
}

/** True when running inside the Android APK with in-app self-updater available. */
export function hasNativeUpdater(): boolean {
  return typeof window !== 'undefined' && typeof window.MiqatNative?.checkForUpdate === 'function';
}

/** Triggers a manual check for a newer APK release via the native Android AppUpdater. */
export function triggerNativeUpdateCheck(): boolean {
  try {
    if (typeof window.MiqatNative?.checkForUpdate === 'function') {
      window.MiqatNative.checkForUpdate();
      return true;
    }
  } catch {
    // ignore
  }
  return false;
}

/** Reads the current in-app update state from native Android AppUpdater (for hydration on mount). */
export function getNativeUpdateState(): NativeUpdateState | null {
  try {
    const raw = window.MiqatNative?.getUpdateState?.();
    if (!raw || typeof raw !== 'string') return null;
    const parsed = JSON.parse(raw) as Partial<NativeUpdateState>;
    if (!parsed || typeof parsed.status !== 'string') return null;
    return {
      status: parsed.status as NativeUpdateStatus,
      versionCode: typeof parsed.versionCode === 'number' ? parsed.versionCode : 0,
      versionName: typeof parsed.versionName === 'string' ? parsed.versionName : '',
      changelog: typeof parsed.changelog === 'string' ? parsed.changelog : '',
      progress: typeof parsed.progress === 'number' ? parsed.progress : -1,
      downloadedBytes: typeof parsed.downloadedBytes === 'number' ? parsed.downloadedBytes : 0,
      totalBytes: typeof parsed.totalBytes === 'number' ? parsed.totalBytes : 0,
      errorMessage: typeof parsed.errorMessage === 'string' ? parsed.errorMessage : undefined,
    };
  } catch {
    return null;
  }
}

/** Starts downloading and installing the pending APK inside the app via native AppUpdater. */
export function startNativeInAppUpdate(): boolean {
  try {
    if (typeof window.MiqatNative?.startInAppUpdate === 'function') {
      window.MiqatNative.startInAppUpdate();
      return true;
    }
  } catch {
    // ignore
  }
  return false;
}

/** Cancels an active APK download and returns to the mandatory update prompt. */
export function cancelNativeInAppUpdate(): void {
  try {
    window.MiqatNative?.cancelInAppUpdate?.();
  } catch {
    // ignore
  }
}

/** Opens Android's "Install unknown apps" settings screen for Miqat. */
export function openNativeInstallPermissionSettings(): void {
  try {
    window.MiqatNative?.openInstallPermissionSettings?.();
  } catch {
    // ignore
  }
}

/** True when running inside the Android APK with native alarm ringtone picker support. */
export function hasNativeAlarmRingtonePicker(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.MiqatNative?.pickAlarmRingtone === 'function'
  );
}

/** Opens Android's native Alarm Ringtone Picker (TYPE_ALARM) to pick a phone alarm sound. */
export function pickNativeAlarmRingtone(currentUri = ''): boolean {
  try {
    if (typeof window.MiqatNative?.pickAlarmRingtone === 'function') {
      window.MiqatNative.pickAlarmRingtone(currentUri || '');
      return true;
    }
  } catch {
    // ignore
  }
  return false;
}

/** Previews a Fajr alarm sound on Android's STREAM_ALARM channel (supports system://alarm, content:// URI, or public/audio/...). */
export function previewNativeFajrAlarm(soundSpec: string): boolean {
  try {
    if (typeof window.MiqatNative?.previewFajrAlarm === 'function') {
      window.MiqatNative.previewFajrAlarm(soundSpec);
      return true;
    }
  } catch {
    // ignore
  }
  return false;
}

/** True when running inside the Android APK with lock-screen full-screen permission controls. */
export function hasNativeFullScreenControl(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.MiqatNative?.requestFullScreenIntentPermission === 'function'
  );
}

/** Returns whether Android 14+ USE_FULL_SCREEN_INTENT is granted (always true on Android <= 13). */
export function isFullScreenIntentGranted(): boolean {
  try {
    if (typeof window.MiqatNative?.isFullScreenIntentGranted === 'function') {
      return Boolean(window.MiqatNative.isFullScreenIntentGranted());
    }
  } catch {
    // ignore
  }
  return true;
}

/** Opens Android's Full-Screen Intent settings (Android 14+) or App Info lock-screen settings. */
export function requestFullScreenIntentPermission(): void {
  try {
    window.MiqatNative?.requestFullScreenIntentPermission?.();
  } catch {
    // ignore
  }
}

/** True when running inside the Android APK with Draw-Over-Other-Apps permission controls. */
export function hasNativeOverlayControl(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.MiqatNative?.requestOverlayPermission === 'function'
  );
}

/** Returns whether Android SYSTEM_ALERT_WINDOW ("Display over other apps") is granted. */
export function isOverlayPermissionGranted(): boolean {
  try {
    if (typeof window.MiqatNative?.isOverlayPermissionGranted === 'function') {
      return Boolean(window.MiqatNative.isOverlayPermissionGranted());
    }
  } catch {
    // ignore
  }
  return false;
}

/** Opens Android's "Display over other apps" settings screen for Miqat. */
export function requestOverlayPermission(): void {
  try {
    window.MiqatNative?.requestOverlayPermission?.();
  } catch {
    // ignore
  }
}

/** Informs native Android MainActivity whether the WebView full-screen Adhan overlay is open (so Back minimizes it cleanly). */
export function setNativeWebAdhanOverlayVisible(visible: boolean): void {
  try {
    window.MiqatNative?.setWebAdhanOverlayVisible?.(visible);
  } catch {
    // ignore
  }
}

/** Chains Draw-Over-Other-Apps + Android 14+ Full-Screen Intent settings for existing users who updated from an older version. */
export function requestUpgradeDisplayPermissions(): boolean {
  try {
    if (typeof window.MiqatNative?.requestUpgradeDisplayPermissions === 'function') {
      window.MiqatNative.requestUpgradeDisplayPermissions();
      return true;
    }
  } catch {
    // ignore
  }
  return false;
}
