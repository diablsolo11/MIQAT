import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Clock,
  Compass,
  Square,
  Volume2,
} from 'lucide-react';
import { AdhanOverlayModal, type AdhanOverlayState } from './components/AdhanOverlayModal';
import { CityPickerModal } from './components/CityPickerModal';
import { PermissionsIntroModal } from './components/PermissionsIntroModal';
import { PrayerTimesView } from './components/PrayerTimesView';
import { QiblaView } from './components/QiblaView';
import { SettingsModal } from './components/SettingsModal';
import { SplashScreen } from './components/SplashScreen';
import { UpdateAvailableModal } from './components/UpdateAvailableModal';
import { WhatsNewModal } from './components/WhatsNewModal';
import {
  ADHAN_DURATIONS_SEC,
  DUA_DURATIONS_SEC,
  FAJR_ADHAN_DURATIONS_SEC,
  IQAMAH_DURATIONS_SEC,
} from './data/adhanTimings';
import { APP_VERSION } from './data/changelog';
import {
  DEFAULT_CITY,
  getRegionalFirstAdhanDelays,
  getRegionalIqamahDelays,
} from './data/cities';
import {
  AUDIO_PRESETS,
  DUA_PRESETS,
  IQAMAH_PRESETS,
  getAdhanAudioPath,
  getDuaAudioPath,
  getFajrAlarmAudioPath,
  getFajrAlarmLabelAr,
  getIqamahAudioPath,
  getIqamahLabelAr,
  getPrePrayerAudioPath,
  playAdhanAudio,
  playFajrAlarmAudio,
  playReminderSignal,
  stopAdhanPlayback,
} from './lib/adhanAudio';
import {
  cancelNativeInAppUpdate,
  getNativeUpdateState,
  getNativeVersionCode,
  getPhoneRingerMode,
  hasNativeAlarmScheduler,
  hasNativeFullScreenControl,
  hasNativeOverlayControl,
  isDndAccessGranted,
  isFullScreenIntentGranted,
  isIgnoringBatteryOptimizations,
  isOverlayPermissionGranted,
  openNativeInstallPermissionSettings,
  previewNativeFajrAlarm,
  requestDndPermission,
  requestIgnoreBatteryOptimizations,
  requestNotificationPermission,
  requestOnboardingPermissions,
  requestUpgradeDisplayPermissions,
  scheduleNativeAlarms,
  setNativeWebAdhanOverlayVisible,
  startNativeInAppUpdate,
  stopNativePlayback,
  updateNextPrayerNotification,
  setNativeWidgetCity,
  updateNativeWidgetMeta,
  vibrateAdhanPattern,
  vibrateReminderPattern,
  type NativeScheduledAlarm,
  type NativeUpdateState,
} from './lib/deviceBridge';
import {
  formatDetailedLocationAr,
  getCurrentCoords,
  getGeoErrorMessageAr,
  resolveLocationFromCoords,
  type GeoErrorCode,
} from './lib/geolocation';
import {
  PRAYER_LABELS,
  applyMinuteOffset,
  buildWeeklyOffline,
  calculatePrayerScheduleOffline,
  computeDuhaWindow,
  computeQiblaBearing,
  fetchDailyWindowFromAladhan,
  formatTimeDisplay,
  getCachedDailyWindow,
  getCityNowParts,
  getTimezoneOffsetHours,
  isNightTime,
  resolveNextPrayer,
  timeToSeconds,
} from './lib/prayerCalc';
import type {
  AppSettings,
  AudioPresetId,
  CityLocation,
  DuaPresetId,
  FajrAlarmSoundId,
  IqamahPresetId,
  ObligatoryPrayerKey,
  PrayerKey,
  PrayerSchedule,
  TabId,
} from './types';

const STORAGE_CITY = 'miqat_city_v1';
const STORAGE_SETTINGS = 'miqat_settings_v3';
const STORAGE_PERMS_ACK = 'miqat_permissions_intro_v1';
const STORAGE_DISPLAY_PERMS_PROMPTED = 'miqat_display_perms_v1';
const STORAGE_LAST_SEEN_VERSION = 'miqat_last_seen_version';

const DEFAULT_FIRST_ADHAN = getRegionalFirstAdhanDelays(DEFAULT_CITY);

const DEFAULT_SETTINGS: AppSettings = {
  methodId: 19, // وزارة الشؤون الدينية والأوقاف - الجزائر
  asrSchool: 0,
  timeFormat: '24h',
  audioPreset: 'dosari',
  prePrayerEnabled: true,
  prePrayerMinutes: 15,
  fajrAlarmEnabled: false,
  fajrAlarmMinutesBefore: 45,
  fajrAlarmSound: 'system_alarm',
  fajrFirstAdhanEnabled: false,
  fajrFirstAdhanMinutesBefore: DEFAULT_FIRST_ADHAN.fajrFirst,
  jumuahFirstAdhanEnabled: false,
  jumuahFirstAdhanMinutesBefore: DEFAULT_FIRST_ADHAN.jumuahFirst,
  duhaReminderEnabled: false,
  duhaMinutesAfterSunrise: 15,
  duaAfterAdhanEnabled: true,
  duaPreset: 'classic',
  iqamahEnabled: true,
  iqamahPreset: 'makkah',
  iqamahDelays: getRegionalIqamahDelays(DEFAULT_CITY),
  alerts: {
    Fajr: 'adhan',
    Sunrise: 'silent',
    Dhuhr: 'adhan',
    Asr: 'adhan',
    Maghrib: 'adhan',
    Isha: 'adhan',
  },
  offsets: {
    Fajr: 0,
    Sunrise: 0,
    Dhuhr: 0,
    Asr: 0,
    Maghrib: 0,
    Isha: 0,
  },
};

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

const NAV_ITEMS: { id: TabId; label: string; icon: typeof Clock }[] = [
  { id: 'times', label: 'المواقيت', icon: Clock },
  { id: 'qibla', label: 'القبلة', icon: Compass },
];

function toAndroidAssetPath(publicUrl: string): string {
  return `public${publicUrl.startsWith('/') ? publicUrl : `/${publicUrl}`}`;
}

function cityWallClockToEpochMs(dateKey: string, hhmm: string, timezone: string): number {
  const [y, m, d] = dateKey.split('-').map(Number);
  const [hh, mm] = hhmm.split(':').map(Number);
  const approxUtc = Date.UTC(y, m - 1, d, hh, mm, 0);
  const offsetHours = getTimezoneOffsetHours(timezone, new Date(approxUtc));
  return approxUtc - offsetHours * 3600000;
}

function isFridayDateKey(dateKey: string): boolean {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay() === 5;
}

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('times');
  const [city, setCity] = useState<CityLocation>(() => readJson(STORAGE_CITY, DEFAULT_CITY));
  const [settings, setSettings] = useState<AppSettings>(() => {
    const saved = readJson<Partial<AppSettings>>(STORAGE_SETTINGS, {});
    const normalizedPreset: AudioPresetId =
      (saved.audioPreset as string) === 'qassas2'
        ? 'qassas'
        : saved.audioPreset ?? DEFAULT_SETTINGS.audioPreset;
    return {
      ...DEFAULT_SETTINGS,
      ...saved,
      audioPreset: normalizedPreset,
      fajrAlarmSound: saved.fajrAlarmSound ?? DEFAULT_SETTINGS.fajrAlarmSound,
      duhaReminderEnabled: saved.duhaReminderEnabled ?? DEFAULT_SETTINGS.duhaReminderEnabled,
      duhaMinutesAfterSunrise:
        saved.duhaMinutesAfterSunrise ?? DEFAULT_SETTINGS.duhaMinutesAfterSunrise,
      timeFormat: '24h',
      prePrayerEnabled: true,
      duaAfterAdhanEnabled: true,
      iqamahEnabled: true,
      iqamahDelays: { ...DEFAULT_SETTINGS.iqamahDelays, ...(saved.iqamahDelays ?? {}) },
      alerts: { ...DEFAULT_SETTINGS.alerts, ...(saved.alerts ?? {}) },
      offsets: { ...DEFAULT_SETTINGS.offsets, ...(saved.offsets ?? {}) },
    };
  });

  const [showSplash, setShowSplash] = useState(true);
  const [showPermissionsIntro, setShowPermissionsIntro] = useState(false);
  const [showWhatsNew, setShowWhatsNew] = useState(false);
  const [nativeUpdateState, setNativeUpdateState] = useState<NativeUpdateState | null>(() =>
    getNativeUpdateState()
  );

  // Subscribe to native Android in-app update state events and re-hydrate on focus/visibility
  useEffect(() => {
    const syncFromBridge = () => {
      const latest = getNativeUpdateState();
      if (latest) {
        setNativeUpdateState(latest);
      }
    };
    syncFromBridge();

    const onUpdateEvent = (ev: Event) => {
      const custom = ev as CustomEvent<NativeUpdateState | null>;
      if (custom.detail && typeof custom.detail.status === 'string') {
        setNativeUpdateState(custom.detail);
      } else {
        syncFromBridge();
      }
    };
    const onVisible = () => {
      if (document.visibilityState === 'visible') {
        syncFromBridge();
      }
    };

    window.addEventListener('miqat:update-state', onUpdateEvent);
    window.addEventListener('focus', syncFromBridge);
    document.addEventListener('visibilitychange', onVisible);

    const onAlarmRingtonePicked = (ev: Event) => {
      const custom = ev as CustomEvent<{ uri?: string; title?: string } | null>;
      const uri = typeof custom.detail?.uri === 'string' ? custom.detail.uri.trim() : '';
      const title = typeof custom.detail?.title === 'string' ? custom.detail.title.trim() : '';
      if (!uri) return;
      setSettings((prev) => ({
        ...prev,
        fajrAlarmSound: 'system_alarm',
        fajrAlarmCustomUri: uri,
        fajrAlarmCustomTitle: title || 'نغمة الهاتف',
      }));
    };
    window.addEventListener('miqat:alarm-ringtone-picked', onAlarmRingtonePicked);

    return () => {
      window.removeEventListener('miqat:update-state', onUpdateEvent);
      window.removeEventListener('focus', syncFromBridge);
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('miqat:alarm-ringtone-picked', onAlarmRingtonePicked);
    };
  }, []);

  const isUpdateModalActive = Boolean(
    !showSplash && nativeUpdateState && nativeUpdateState.status !== 'idle'
  );

  const getCurrentReleaseKey = useCallback(() => {
    const nativeCode = getNativeVersionCode();
    return nativeCode !== null ? `${APP_VERSION}+${nativeCode}` : APP_VERSION;
  }, []);
  const handleSplashDone = useCallback(() => {
    setShowSplash(false);
    const updateBlocking = Boolean(nativeUpdateState && nativeUpdateState.status !== 'idle');
    try {
      const acked = localStorage.getItem(STORAGE_PERMS_ACK) === 'true';
      if (!acked) {
        setShowPermissionsIntro(true);
        return;
      }
      if (localStorage.getItem(STORAGE_LAST_SEEN_VERSION) !== getCurrentReleaseKey()) {
        setShowWhatsNew(true);
      }
      if (!updateBlocking && localStorage.getItem(STORAGE_DISPLAY_PERMS_PROMPTED) !== 'true') {
        const missingOverlay = hasNativeOverlayControl() && !isOverlayPermissionGranted();
        const missingFullScreen = hasNativeFullScreenControl() && !isFullScreenIntentGranted();
        localStorage.setItem(STORAGE_DISPLAY_PERMS_PROMPTED, 'true');
        if (missingOverlay || missingFullScreen) {
          requestUpgradeDisplayPermissions();
        }
      }
    } catch {
      setShowPermissionsIntro(true);
    }
  }, [getCurrentReleaseKey, nativeUpdateState]);
  const handleAcknowledgeWhatsNew = useCallback(() => {
    try {
      localStorage.setItem(STORAGE_LAST_SEEN_VERSION, getCurrentReleaseKey());
    } catch {
      // ignore
    }
    setShowWhatsNew(false);
  }, [getCurrentReleaseKey]);
  const [cityPickerOpen, setCityPickerOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const [now, setNow] = useState<Date>(() => new Date());
  const [apiMonthSchedules, setApiMonthSchedules] = useState<PrayerSchedule[]>([]);
  const [prayerSyncedToday, setPrayerSyncedToday] = useState(false);
  const lastDailySyncKeyRef = useRef<string>('');
  const syncInFlightRef = useRef<boolean>(false);

  // Audio playback state
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [audioNotice, setAudioNotice] = useState<string | null>(null);
  const [activeAdhanBanner, setActiveAdhanBanner] = useState<string | null>(null);
  const [adhanOverlay, setAdhanOverlay] = useState<AdhanOverlayState | null>(null);

  // Sync full-screen overlay visibility to Android MainActivity so pressing the phone's Back button
  // exits full-screen cleanly while leaving the Adhan audio playing uninterrupted.
  useEffect(() => {
    const visible = adhanOverlay !== null;
    setNativeWebAdhanOverlayVisible(visible);
    if (!visible) return;

    const dismissOnly = () => setAdhanOverlay(null);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') dismissOnly();
    };
    window.addEventListener('miqat:dismiss-adhan-overlay', dismissOnly);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('miqat:dismiss-adhan-overlay', dismissOnly);
      window.removeEventListener('keydown', onKeyDown);
      setNativeWebAdhanOverlayVisible(false);
    };
  }, [adhanOverlay !== null]);

  const [locating, setLocating] = useState(false);
  const [locationNotice, setLocationNotice] = useState<string | null>(null);

  const triggeredEventsRef = useRef<Set<string>>(new Set());
  const autoLocatedRef = useRef(false);
  const silentBannerTimerRef = useRef<number | null>(null);
  const silentOverlayTimerRef = useRef<number | null>(null);
  const lastAlarmPayloadRef = useRef<string>('');

  // Follow system/phone light or dark appearance automatically
  useEffect(() => {
    const root = document.documentElement;
    if (!window.matchMedia) return;
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const applyTheme = (isDark: boolean) => {
      root.classList.toggle('dark', isDark);
    };
    applyTheme(media.matches);
    const onChange = (event: MediaQueryListEvent) => applyTheme(event.matches);
    if (typeof media.addEventListener === 'function') {
      media.addEventListener('change', onChange);
      return () => media.removeEventListener('change', onChange);
    }
    media.addListener(onChange);
    return () => media.removeListener(onChange);
  }, []);

  // Persist settings
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SETTINGS, JSON.stringify(settings));
    } catch {
      // ignore
    }
  }, [settings]);

  const handleSelectCity = useCallback((nextCity: CityLocation) => {
    const firstAdhan = getRegionalFirstAdhanDelays(nextCity);
    setCity(nextCity);
    setSettings((prev) => ({
      ...prev,
      iqamahDelays: getRegionalIqamahDelays(nextCity),
      fajrFirstAdhanMinutesBefore: firstAdhan.fajrFirst,
      jumuahFirstAdhanMinutesBefore: firstAdhan.jumuahFirst,
    }));
    setLocationNotice(null);
    try {
      localStorage.setItem(STORAGE_CITY, JSON.stringify(nextCity));
    } catch {
      // ignore
    }
  }, []);

  const handleDetectLocation = useCallback(async (silentOnFailure = false) => {
    setLocating(true);
    if (!silentOnFailure) setLocationNotice(null);
    try {
      const { lat, lng } = await getCurrentCoords();
      const detected = await resolveLocationFromCoords(lat, lng);
      const firstAdhan = getRegionalFirstAdhanDelays(detected);
      setCity(detected);
      setSettings((prev) => ({
        ...prev,
        iqamahDelays: getRegionalIqamahDelays(detected),
        fajrFirstAdhanMinutesBefore: firstAdhan.fajrFirst,
        jumuahFirstAdhanMinutesBefore: firstAdhan.jumuahFirst,
      }));
      try {
        localStorage.setItem(STORAGE_CITY, JSON.stringify(detected));
      } catch {
        // ignore
      }
      if (!silentOnFailure) {
        const detailed = formatDetailedLocationAr(detected);
        setLocationNotice(`تم تحديد موقعك بدقة: ${detailed}`);
      }
    } catch (err) {
      if (!silentOnFailure) {
        const code = (err as { code?: GeoErrorCode })?.code;
        setLocationNotice(getGeoErrorMessageAr(code));
      }
    } finally {
      setLocating(false);
    }
  }, []);

  // Automatically detect the user's wilaya on first visit after permissions notice is acknowledged
  useEffect(() => {
    if (autoLocatedRef.current) return;
    try {
      if (localStorage.getItem(STORAGE_PERMS_ACK) !== 'true') return;
      autoLocatedRef.current = true;
      const savedCity = localStorage.getItem(STORAGE_CITY);
      if (!savedCity) {
        void handleDetectLocation(true);
      }
    } catch {
      // wait for user acknowledgement
    }
  }, [handleDetectLocation]);

  // Listen for native Android location permission grant and widget Qibla deep-link
  useEffect(() => {
    const onLocationGranted = () => {
      autoLocatedRef.current = true;
      void handleDetectLocation(false);
    };
    const onOpenQibla = () => {
      setActiveTab('qibla');
    };
    window.addEventListener('miqat:location-granted', onLocationGranted);
    window.addEventListener('miqat:open-qibla', onOpenQibla);
    return () => {
      window.removeEventListener('miqat:location-granted', onLocationGranted);
      window.removeEventListener('miqat:open-qibla', onOpenQibla);
    };
  }, [handleDetectLocation]);

  const handleAcknowledgePermissions = useCallback(() => {
    try {
      localStorage.setItem(STORAGE_PERMS_ACK, 'true');
      localStorage.setItem(STORAGE_DISPLAY_PERMS_PROMPTED, 'true');
      if (localStorage.getItem(STORAGE_LAST_SEEN_VERSION) !== getCurrentReleaseKey()) {
        setShowWhatsNew(true);
      }
    } catch {
      // ignore
    }
    setShowPermissionsIntro(false);
    autoLocatedRef.current = true;
    // On Android APK, chain Notifications -> Location -> Battery Optimization sequentially
    // so no system dialog gets dropped or hidden behind another.
    if (requestOnboardingPermissions()) {
      return;
    }
    requestNotificationPermission();
    void handleDetectLocation(false);
    if (hasNativeAlarmScheduler()) {
      window.setTimeout(() => {
        if (!isIgnoringBatteryOptimizations()) {
          requestIgnoreBatteryOptimizations();
        } else if (!isDndAccessGranted()) {
          requestDndPermission();
        }
      }, 900);
    }
  }, [getCurrentReleaseKey, handleDetectLocation]);

  // Live 1-second clock ticker that automatically pauses when app is backgrounded/screen is off
  useEffect(() => {
    let timer: number | null = null;
    const start = () => {
      if (timer !== null) return;
      timer = window.setInterval(() => {
        setNow(new Date());
      }, 1000);
    };
    const stop = () => {
      if (timer !== null) {
        window.clearInterval(timer);
        timer = null;
      }
    };
    const onVisibility = () => {
      if (document.hidden) {
        stop();
      } else {
        setNow(new Date());
        start();
      }
    };
    if (!document.hidden) start();
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      stop();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  // Daily automatic prayer times sync (on startup, daily at midnight rollover, app resume, and reconnect)
  const cityNowParts = useMemo(
    () => getCityNowParts(city.timezone, now),
    [city.timezone, now]
  );

  const runDailyPrayerSync = useCallback(
    async (forceRefresh: boolean) => {
      if (syncInFlightRef.current) return;
      const targetKey = `${city.lat.toFixed(3)}_${city.lng.toFixed(3)}_${settings.methodId}_${settings.asrSchool}_${cityNowParts.dateKey}`;
      if (!forceRefresh && lastDailySyncKeyRef.current === targetKey) {
        return;
      }

      syncInFlightRef.current = true;
      try {
        const { rows, refreshed } = await fetchDailyWindowFromAladhan(
          city,
          settings.methodId,
          settings.asrSchool,
          cityNowParts.year,
          cityNowParts.month,
          cityNowParts.day,
          forceRefresh
        );
        if (rows.length > 0) {
          setApiMonthSchedules(rows);
        }
        if (refreshed) {
          lastDailySyncKeyRef.current = targetKey;
          setPrayerSyncedToday(true);
        }
      } catch {
        // Gracefully remain on cached API or built-in astronomical calculator
      } finally {
        syncInFlightRef.current = false;
      }
    },
    [
      city,
      settings.methodId,
      settings.asrSchool,
      cityNowParts.year,
      cityNowParts.month,
      cityNowParts.day,
      cityNowParts.dateKey,
    ]
  );

  useEffect(() => {
    const targetKey = `${city.lat.toFixed(3)}_${city.lng.toFixed(3)}_${settings.methodId}_${settings.asrSchool}_${cityNowParts.dateKey}`;
    const cached = getCachedDailyWindow(
      city,
      settings.methodId,
      settings.asrSchool,
      cityNowParts.year,
      cityNowParts.month,
      cityNowParts.day,
      cityNowParts.dateKey
    );

    setApiMonthSchedules(cached.rows);
    setPrayerSyncedToday(cached.isSyncedToday);
    if (cached.isSyncedToday) {
      lastDailySyncKeyRef.current = targetKey;
      return;
    }

    lastDailySyncKeyRef.current = '';
    void runDailyPrayerSync(true);
  }, [
    city,
    settings.methodId,
    settings.asrSchool,
    cityNowParts.year,
    cityNowParts.month,
    cityNowParts.day,
    cityNowParts.dateKey,
    runDailyPrayerSync,
  ]);

  useEffect(() => {
    const syncIfNeeded = () => {
      const targetKey = `${city.lat.toFixed(3)}_${city.lng.toFixed(3)}_${settings.methodId}_${settings.asrSchool}_${cityNowParts.dateKey}`;
      if (lastDailySyncKeyRef.current !== targetKey) {
        void runDailyPrayerSync(true);
      }
    };
    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        syncIfNeeded();
      }
    };
    window.addEventListener('online', syncIfNeeded);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('online', syncIfNeeded);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [city, settings.methodId, settings.asrSchool, cityNowParts.dateKey, runDailyPrayerSync]);

  // Stop audio on unmount
  useEffect(() => {
    return () => {
      stopAdhanPlayback();
    };
  }, []);

  // Compute today's schedule & next 7 days ONLY once per day or when city/method/school/API changes (not every second)
  const weeklySchedules = useMemo<PrayerSchedule[]>(() => {
    const [y, m, d] = cityNowParts.dateKey.split('-').map(Number);
    const dayAnchor = new Date(Date.UTC(y, m - 1, d, 12));
    const offlineWeek = buildWeeklyOffline(city, settings.methodId, settings.asrSchool, dayAnchor);
    if (apiMonthSchedules.length === 0) return offlineWeek;

    return offlineWeek.map((fallbackDay) => {
      const match = apiMonthSchedules.find((row) => row.dateKey === fallbackDay.dateKey);
      return match ?? fallbackDay;
    });
  }, [apiMonthSchedules, city, settings.methodId, settings.asrSchool, cityNowParts.dateKey]);

  // Keep triggeredEventsRef lean in memory by pruning keys from previous days
  useEffect(() => {
    const prefix = `${cityNowParts.dateKey}_`;
    triggeredEventsRef.current.forEach((key) => {
      if (!key.startsWith(prefix)) {
        triggeredEventsRef.current.delete(key);
      }
    });
  }, [cityNowParts.dateKey]);

  const todaySchedule = weeklySchedules[0];
  const tomorrowSchedule = useMemo(() => {
    if (weeklySchedules[1]) return weeklySchedules[1];
    const base = new Date(Date.UTC(cityNowParts.year, cityNowParts.month - 1, cityNowParts.day + 1, 12));
    return calculatePrayerScheduleOffline(
      base.getUTCFullYear(),
      base.getUTCMonth() + 1,
      base.getUTCDate(),
      city,
      settings.methodId,
      settings.asrSchool
    );
  }, [weeklySchedules, cityNowParts.year, cityNowParts.month, cityNowParts.day, city, settings.methodId, settings.asrSchool]);

  const adjustedTodayTimings = useMemo<Record<PrayerKey, string>>(() => {
    return {
      Fajr: applyMinuteOffset(todaySchedule.timings.Fajr, settings.offsets.Fajr || 0),
      Sunrise: applyMinuteOffset(todaySchedule.timings.Sunrise, settings.offsets.Sunrise || 0),
      Dhuhr: applyMinuteOffset(todaySchedule.timings.Dhuhr, settings.offsets.Dhuhr || 0),
      Asr: applyMinuteOffset(todaySchedule.timings.Asr, settings.offsets.Asr || 0),
      Maghrib: applyMinuteOffset(todaySchedule.timings.Maghrib, settings.offsets.Maghrib || 0),
      Isha: applyMinuteOffset(todaySchedule.timings.Isha, settings.offsets.Isha || 0),
    };
  }, [todaySchedule.timings, settings.offsets]);

  const tomorrowFajrAdjusted = applyMinuteOffset(
    tomorrowSchedule.timings.Fajr,
    settings.offsets.Fajr || 0
  );

  const nextPrayer = useMemo(
    () =>
      resolveNextPrayer(
        adjustedTodayTimings,
        tomorrowFajrAdjusted,
        cityNowParts.secondsSinceMidnight
      ),
    [adjustedTodayTimings, tomorrowFajrAdjusted, cityNowParts.secondsSinceMidnight]
  );

  const activeIqamah = useMemo(() => {
    if (!settings.iqamahEnabled) return null;
    const obligatory: ObligatoryPrayerKey[] = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
    for (const key of obligatory) {
      const adhanSec = timeToSeconds(adjustedTodayTimings[key]);
      const delayMin = settings.iqamahDelays[key] ?? 0;
      const iqamahSec = adhanSec + delayMin * 60;
      if (
        delayMin > 0 &&
        cityNowParts.secondsSinceMidnight >= adhanSec &&
        cityNowParts.secondsSinceMidnight < iqamahSec
      ) {
        return {
          key,
          remainingSeconds: iqamahSec - cityNowParts.secondsSinceMidnight,
          iqamahTimeHHMM: applyMinuteOffset(adjustedTodayTimings[key], delayMin),
        };
      }
    }
    return null;
  }, [
    settings.iqamahEnabled,
    settings.iqamahDelays,
    adjustedTodayTimings,
    cityNowParts.secondsSinceMidnight,
  ]);

  const nightModeVisual = isNightTime(adjustedTodayTimings, cityNowParts.secondsSinceMidnight);
  const qiblaDegrees = useMemo(() => computeQiblaBearing(city.lat, city.lng), [city.lat, city.lng]);
  const todayDuhaWindow = useMemo(
    () =>
      computeDuhaWindow(
        adjustedTodayTimings.Sunrise,
        adjustedTodayTimings.Dhuhr,
        settings.duhaMinutesAfterSunrise
      ),
    [adjustedTodayTimings.Sunrise, adjustedTodayTimings.Dhuhr, settings.duhaMinutesAfterSunrise]
  );

  const cityClockLabel = formatTimeDisplay(
    `${String(cityNowParts.hour).padStart(2, '0')}:${String(cityNowParts.minute).padStart(2, '0')}`,
    settings.timeFormat
  );

  const clearSilentBannerTimer = useCallback(() => {
    if (silentBannerTimerRef.current !== null) {
      window.clearTimeout(silentBannerTimerRef.current);
      silentBannerTimerRef.current = null;
    }
  }, []);

  const showTransientBanner = useCallback(
    (message: string) => {
      clearSilentBannerTimer();
      setActiveAdhanBanner(message);
      silentBannerTimerRef.current = window.setTimeout(() => {
        setActiveAdhanBanner(null);
        silentBannerTimerRef.current = null;
      }, 6500);
    },
    [clearSilentBannerTimer]
  );

  useEffect(() => () => clearSilentBannerTimer(), [clearSilentBannerTimer]);

  const handleStopAudio = useCallback(() => {
    clearSilentBannerTimer();
    if (silentOverlayTimerRef.current !== null) {
      window.clearInterval(silentOverlayTimerRef.current);
      silentOverlayTimerRef.current = null;
    }
    stopAdhanPlayback();
    stopNativePlayback();
    setIsPlayingAudio(false);
    setActiveAdhanBanner(null);
    setAdhanOverlay(null);
    setAudioNotice(null);
  }, [clearSilentBannerTimer]);

  const triggerAdhanVibration = useCallback((): void => {
    vibrateAdhanPattern();
  }, []);

  const triggerReminderVibration = useCallback((): void => {
    vibrateReminderPattern();
  }, []);

  // Keep the hero-styled status-bar notification synced with the next prayer, 24h time, live countdown & progress bar
  const notifProgressBucket = Math.floor(nextPrayer.progressPercent / 5) * 5;
  useEffect(() => {
    if (!hasNativeAlarmScheduler()) return;
    const targetDateKey = nextPrayer.isTomorrow ? tomorrowSchedule.dateKey : todaySchedule.dateKey;
    const targetEpochMs = cityWallClockToEpochMs(targetDateKey, nextPrayer.timeHHMM, city.timezone);
    updateNextPrayerNotification(
      PRAYER_LABELS[nextPrayer.key],
      nextPrayer.timeHHMM,
      targetEpochMs,
      notifProgressBucket
    );
    const cityLabel = `${city.nameAr}${city.wilayaCode ? ` (${city.wilayaCode})` : ''}`;
    const subCity = city.municipalityAr || city.cityDetailAr ? formatDetailedLocationAr(city) : city.countryAr;
    const dateLine = `${todaySchedule.hijriLabel} · ${todaySchedule.gregorianLabel}`;
    const muezzinLabel =
      AUDIO_PRESETS.find((p) => p.id === settings.audioPreset)?.labelAr ?? 'أذان الشيخ ياسر الدوسري';
    const remFrac = Math.max(0.01, 1 - nextPrayer.progressPercent / 100);
    const totalWindowSec = Math.round(nextPrayer.remainingSeconds / remFrac);
    const prevEpochMs = targetEpochMs - totalWindowSec * 1000;

    setNativeWidgetCity(cityLabel);
    updateNativeWidgetMeta({
      cityLabel,
      subCity,
      dateLine,
      qiblaDeg: qiblaDegrees,
      muezzinLabel,
      prevEpochMs,
    });
  }, [
    nextPrayer.key,
    nextPrayer.timeHHMM,
    nextPrayer.isTomorrow,
    nextPrayer.progressPercent,
    nextPrayer.remainingSeconds,
    notifProgressBucket,
    todaySchedule.dateKey,
    todaySchedule.hijriLabel,
    todaySchedule.gregorianLabel,
    tomorrowSchedule.dateKey,
    city,
    settings.audioPreset,
    qiblaDegrees,
  ]);

  const handlePreviewAudio = useCallback(
    (presetId?: AudioPresetId) => {
      const targetId = presetId ?? settings.audioPreset;
      const preset = AUDIO_PRESETS.find((p) => p.id === targetId) ?? AUDIO_PRESETS[0];
      const sampleKey: PrayerKey = nextPrayer.key === 'Sunrise' ? 'Dhuhr' : nextPrayer.key;
      setAudioNotice(null);
      setIsPlayingAudio(true);
      setActiveAdhanBanner(`جاري تشغيل: ${preset.labelAr}`);
      setAdhanOverlay({
        prayerLabel: PRAYER_LABELS[sampleKey],
        timeHHMM: formatTimeDisplay(nextPrayer.timeHHMM, settings.timeFormat),
        cityLabel: city.nameAr,
        muezzinLabel: preset.labelAr,
        presetId: preset.id,
        isFajr: false,
        phase: 'adhan',
        progress: 0,
        currentSec: 0,
      });
      void playAdhanAudio(
        preset.id,
        1,
        () => {
          setIsPlayingAudio(false);
          setActiveAdhanBanner(null);
          setAdhanOverlay(null);
        },
        () => {
          setIsPlayingAudio(false);
          setAdhanOverlay(null);
          setAudioNotice('تعذّر تشغيل ملف الأذان. تأكد من رفع الصوت وإعادة المحاولة.');
        },
        false,
        (cur, dur) => {
          if (dur > 0) {
            setAdhanOverlay((prev) =>
              prev && prev.phase === 'adhan'
                ? { ...prev, progress: cur / dur, currentSec: cur }
                : prev
            );
          }
        }
      );
    },
    [settings.audioPreset, settings.timeFormat, nextPrayer.key, nextPrayer.timeHHMM, city.nameAr]
  );

  // Sync exact 7-day native Android alarms (fires even when screen is off, in Doze mode, or app is closed)
  useEffect(() => {
    if (!hasNativeAlarmScheduler() || weeklySchedules.length === 0) return;

    const nowMs = Date.now();
    const allPrayers: PrayerKey[] = ['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
    const alarms: NativeScheduledAlarm[] = [];

    weeklySchedules.forEach((day, dayIdx) => {
      allPrayers.forEach((key, pIdx) => {
        if (settings.alerts[key] === 'silent') return;
        const baseTime = applyMinuteOffset(day.timings[key], settings.offsets[key] || 0);
        const adhanMs = cityWallClockToEpochMs(day.dateKey, baseTime, city.timezone);
        const isObligatory = key !== 'Sunrise';

        // 1. Pre-prayer reminder (only for obligatory prayers)
        if (isObligatory && settings.prePrayerEnabled && settings.prePrayerMinutes > 0) {
          const preMs = adhanMs - settings.prePrayerMinutes * 60000;
          if (preMs > nowMs + 5000) {
            alarms.push({
              id: 1000 + dayIdx * 100 + pIdx * 10 + 1,
              triggerAtMs: preMs,
              kind: 'pre',
              title: `اقتربت صلاة ${PRAYER_LABELS[key]}`,
              body: `${city.nameAr} · الأذان بعد ${settings.prePrayerMinutes} دقيقة (${formatTimeDisplay(baseTime, settings.timeFormat)})`,
              audioAsset: toAndroidAssetPath(getPrePrayerAudioPath(key)),
            });
          }
        }

        // 2. Adhan at prayer time (+ optional Dua after Adhan)
        if (adhanMs > nowMs + 5000) {
          const activePreset =
            AUDIO_PRESETS.find((p) => p.id === settings.audioPreset) ?? AUDIO_PRESETS[0];
          const formattedTime = formatTimeDisplay(baseTime, settings.timeFormat);
          const isFridayDhuhr = key === 'Dhuhr' && isFridayDateKey(day.dateKey);
          const prayerTitleLabel =
            key === 'Fajr' && settings.fajrFirstAdhanEnabled
              ? 'الفجر (الأذان الثاني)'
              : isFridayDhuhr && settings.jumuahFirstAdhanEnabled
              ? 'الجمعة (الأذان الثاني)'
              : isFridayDhuhr
              ? 'الجمعة'
              : PRAYER_LABELS[key];
          alarms.push({
            id: 1000 + dayIdx * 100 + pIdx * 10 + 2,
            triggerAtMs: adhanMs,
            kind: 'adhan',
            title: `حان الآن وقت صلاة ${prayerTitleLabel}`,
            body: `${city.nameAr} · ${formattedTime}`,
            audioAsset: toAndroidAssetPath(getAdhanAudioPath(settings.audioPreset, key === 'Fajr')),
            duaAsset:
              isObligatory && settings.duaAfterAdhanEnabled
                ? toAndroidAssetPath(getDuaAudioPath(settings.duaPreset))
                : undefined,
            prayerLabel: prayerTitleLabel,
            timeHHMM: formattedTime,
            cityLabel: city.nameAr,
            muezzinLabel: activePreset.labelAr,
            isFajr: key === 'Fajr',
          });
        }

        // 3. Iqamah reminder after Adhan
        if (isObligatory && settings.iqamahEnabled) {
          const delayMin = settings.iqamahDelays[key] ?? 0;
          if (delayMin > 0) {
            const iqamahMs = adhanMs + delayMin * 60000;
            if (iqamahMs > nowMs + 5000) {
              const iqamahTime = applyMinuteOffset(baseTime, delayMin);
              const formattedIqamah = formatTimeDisplay(iqamahTime, settings.timeFormat);
              alarms.push({
                id: 1000 + dayIdx * 100 + pIdx * 10 + 3,
                triggerAtMs: iqamahMs,
                kind: 'iqamah',
                title: `حان الآن وقت إقامة صلاة ${PRAYER_LABELS[key]}`,
                body: `${city.nameAr} · ${formattedIqamah}`,
                audioAsset: toAndroidAssetPath(getIqamahAudioPath(settings.iqamahPreset)),
                prayerLabel: PRAYER_LABELS[key],
                timeHHMM: formattedIqamah,
                cityLabel: city.nameAr,
                muezzinLabel: getIqamahLabelAr(settings.iqamahPreset),
              });
            }
          }
        }
      });

      // Optional Day Extras: Fajr Wake-up Alarm, Fajr 1st Adhan, Friday (Jumu'ah) 1st Adhan
      const activePreset =
        AUDIO_PRESETS.find((p) => p.id === settings.audioPreset) ?? AUDIO_PRESETS[0];

      // 4. Optional Fajr Wake-up Alarm (Phone Alarm Stream + Non-Adhan Sound)
      if (
        settings.fajrAlarmEnabled &&
        settings.fajrAlarmMinutesBefore > 0
      ) {
        const fajrBase = applyMinuteOffset(day.timings.Fajr, settings.offsets.Fajr || 0);
        const fajrAlarmTime = applyMinuteOffset(fajrBase, -settings.fajrAlarmMinutesBefore);
        const fajrAlarmMs =
          cityWallClockToEpochMs(day.dateKey, fajrBase, city.timezone) -
          settings.fajrAlarmMinutesBefore * 60000;
        if (fajrAlarmMs > nowMs + 5000) {
          const formattedAlarm = formatTimeDisplay(fajrAlarmTime, settings.timeFormat);
          const alarmSoundId = settings.fajrAlarmSound ?? 'system_alarm';
          const alarmAudioSpec =
            alarmSoundId === 'system_alarm'
              ? settings.fajrAlarmCustomUri?.trim() || 'system://alarm'
              : toAndroidAssetPath(getFajrAlarmAudioPath(alarmSoundId));
          const alarmLabel = getFajrAlarmLabelAr(alarmSoundId, settings.fajrAlarmCustomTitle);
          alarms.push({
            id: 1000 + dayIdx * 100 + 71,
            triggerAtMs: fajrAlarmMs,
            kind: 'fajr_alarm',
            title: 'منبه الاستيقاظ لصلاة الفجر',
            body: `${city.nameAr} · قبل الفجر بـ ${settings.fajrAlarmMinutesBefore} دقيقة (${formattedAlarm})`,
            audioAsset: alarmAudioSpec,
            prayerLabel: 'منبه الفجر',
            timeHHMM: formattedAlarm,
            cityLabel: city.nameAr,
            muezzinLabel: alarmLabel,
            isFajr: true,
          });
        }
      }

      // 5. Optional Fajr First Adhan (Second Adhan is the main Fajr Adhan)
      if (
        settings.alerts.Fajr !== 'silent' &&
        settings.fajrFirstAdhanEnabled &&
        settings.fajrFirstAdhanMinutesBefore > 0
      ) {
        const fajrBase = applyMinuteOffset(day.timings.Fajr, settings.offsets.Fajr || 0);
        const firstTime = applyMinuteOffset(fajrBase, -settings.fajrFirstAdhanMinutesBefore);
        const firstMs =
          cityWallClockToEpochMs(day.dateKey, fajrBase, city.timezone) -
          settings.fajrFirstAdhanMinutesBefore * 60000;
        if (firstMs > nowMs + 5000) {
          const formattedFirst = formatTimeDisplay(firstTime, settings.timeFormat);
          alarms.push({
            id: 1000 + dayIdx * 100 + 72,
            triggerAtMs: firstMs,
            kind: 'adhan',
            title: 'الأذان الأول لصلاة الفجر',
            body: `${city.nameAr} · ${formattedFirst} (الأذان الثاني بعد ${settings.fajrFirstAdhanMinutesBefore} د)`,
            audioAsset: toAndroidAssetPath(getAdhanAudioPath(settings.audioPreset, true)),
            prayerLabel: 'الفجر (الأذان الأول)',
            timeHHMM: formattedFirst,
            cityLabel: city.nameAr,
            muezzinLabel: activePreset.labelAr,
            isFajr: true,
          });
        }
      }

      // 6. Optional Friday (Jumu'ah) First Adhan (Second Adhan is the main Friday Dhuhr Adhan)
      if (
        isFridayDateKey(day.dateKey) &&
        settings.alerts.Dhuhr !== 'silent' &&
        settings.jumuahFirstAdhanEnabled &&
        settings.jumuahFirstAdhanMinutesBefore > 0
      ) {
        const dhuhrBase = applyMinuteOffset(day.timings.Dhuhr, settings.offsets.Dhuhr || 0);
        const jumuahFirstTime = applyMinuteOffset(
          dhuhrBase,
          -settings.jumuahFirstAdhanMinutesBefore
        );
        const jumuahFirstMs =
          cityWallClockToEpochMs(day.dateKey, dhuhrBase, city.timezone) -
          settings.jumuahFirstAdhanMinutesBefore * 60000;
        if (jumuahFirstMs > nowMs + 5000) {
          const formattedJumuah = formatTimeDisplay(jumuahFirstTime, settings.timeFormat);
          alarms.push({
            id: 1000 + dayIdx * 100 + 73,
            triggerAtMs: jumuahFirstMs,
            kind: 'adhan',
            title: 'الأذان الأول لصلاة الجمعة',
            body: `${city.nameAr} · ${formattedJumuah} (الأذان الثاني بعد ${settings.jumuahFirstAdhanMinutesBefore} د)`,
            audioAsset: toAndroidAssetPath(getAdhanAudioPath(settings.audioPreset, false)),
            prayerLabel: 'الجمعة (الأذان الأول)',
            timeHHMM: formattedJumuah,
            cityLabel: city.nameAr,
            muezzinLabel: activePreset.labelAr,
            isFajr: false,
          });
        }
      }

      // 7. Optional Duha Prayer Reminder (after Sunrise)
      if (settings.duhaReminderEnabled) {
        const sunriseBase = applyMinuteOffset(day.timings.Sunrise, settings.offsets.Sunrise || 0);
        const dhuhrBase = applyMinuteOffset(day.timings.Dhuhr, settings.offsets.Dhuhr || 0);
        const duhaWin = computeDuhaWindow(
          sunriseBase,
          dhuhrBase,
          settings.duhaMinutesAfterSunrise
        );
        const duhaMs = cityWallClockToEpochMs(day.dateKey, duhaWin.startHHMM, city.timezone);
        if (duhaMs > nowMs + 5000) {
          const formattedDuha = formatTimeDisplay(duhaWin.startHHMM, settings.timeFormat);
          const formattedEnd = formatTimeDisplay(duhaWin.endHHMM, settings.timeFormat);
          alarms.push({
            id: 1000 + dayIdx * 100 + 74,
            triggerAtMs: duhaMs,
            kind: 'pre',
            title: 'حان وقت صلاة الضحى',
            body: `${city.nameAr} · ${formattedDuha} (يستمر وقتها حتى ${formattedEnd})`,
            audioAsset: toAndroidAssetPath(getFajrAlarmAudioPath('gentle_pulse')),
          });
        }
      }
    });

    // Attach next prayer label/time ONLY to main prayer Adhan alarms (exclude Fajr alarm / 1st Adhans)
    const adhanAlarms = alarms
      .filter((a) => a.kind === 'adhan' && a.id % 100 < 70)
      .sort((a, b) => a.triggerAtMs - b.triggerAtMs);
    for (let i = 0; i < adhanAlarms.length - 1; i++) {
      const next = adhanAlarms[i + 1];
      const nextPrayerName = next.title
        .replace('حان الآن وقت صلاة ', '')
        .replace(' (الأذان الثاني)', '');
      const nextTimeOnly = next.body.split(' · ').pop() ?? '';
      adhanAlarms[i].nextLabel = nextPrayerName;
      adhanAlarms[i].nextTime = nextTimeOnly;
      adhanAlarms[i].nextTriggerMs = next.triggerAtMs;
    }

    const payload = JSON.stringify(alarms);
    if (payload === lastAlarmPayloadRef.current) return;
    if (scheduleNativeAlarms(alarms)) {
      lastAlarmPayloadRef.current = payload;
    }
  }, [
    weeklySchedules,
    city.nameAr,
    city.timezone,
    settings.alerts,
    settings.offsets,
    settings.audioPreset,
    settings.duaAfterAdhanEnabled,
    settings.duaPreset,
    settings.prePrayerEnabled,
    settings.prePrayerMinutes,
    settings.fajrAlarmEnabled,
    settings.fajrAlarmMinutesBefore,
    settings.fajrAlarmSound,
    settings.fajrAlarmCustomUri,
    settings.fajrAlarmCustomTitle,
    settings.fajrFirstAdhanEnabled,
    settings.fajrFirstAdhanMinutesBefore,
    settings.jumuahFirstAdhanEnabled,
    settings.jumuahFirstAdhanMinutesBefore,
    settings.duhaReminderEnabled,
    settings.duhaMinutesAfterSunrise,
    settings.iqamahEnabled,
    settings.iqamahPreset,
    settings.iqamahDelays,
    settings.timeFormat,
  ]);

  // Trigger pre-prayer reminder (default 15 min before), Adhan, and Iqamah reminders in browsers (native APK uses AlarmManager above)
  useEffect(() => {
    if (hasNativeAlarmScheduler()) return;
    const currentHHMM = `${String(cityNowParts.hour).padStart(2, '0')}:${String(cityNowParts.minute).padStart(2, '0')}`;
    if (cityNowParts.second > 15) return;

    const obligatoryPrayers: ObligatoryPrayerKey[] = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
    const isSilentOrVibrate = () => {
      const mode = getPhoneRingerMode();
      return mode === 'silent' || mode === 'vibrate';
    };

    // 1. Pre-prayer approaching reminder (default 15 minutes before)
    if (settings.prePrayerEnabled && settings.prePrayerMinutes > 0) {
      obligatoryPrayers.forEach((key) => {
        if (settings.alerts[key] === 'silent') return;
        const preHHMM = applyMinuteOffset(adjustedTodayTimings[key], -settings.prePrayerMinutes);
        if (preHHMM !== currentHHMM) return;

        const triggerId = `${cityNowParts.dateKey}_${key}_pre_${settings.prePrayerMinutes}`;
        if (triggeredEventsRef.current.has(triggerId)) return;
        triggeredEventsRef.current.add(triggerId);

        const label = `اقترب موعد صلاة ${PRAYER_LABELS[key]} (بعد ${settings.prePrayerMinutes} دقيقة)`;
        triggerReminderVibration();
        setAudioNotice(null);

        if (isSilentOrVibrate()) {
          setIsPlayingAudio(false);
          showTransientBanner(`${label} · اهتزاز فقط`);
          return;
        }

        clearSilentBannerTimer();
        setIsPlayingAudio(true);
        setActiveAdhanBanner(label);
        void playReminderSignal(
          'pre',
          1,
          () => {
            setIsPlayingAudio(false);
            setActiveAdhanBanner(null);
          },
          key
        );
      });
    }

    // 2. Adhan at prayer time
    (['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'] as PrayerKey[]).forEach((key) => {
      if (adjustedTodayTimings[key] !== currentHHMM) return;
      const triggerId = `${cityNowParts.dateKey}_${key}_adhan`;
      if (triggeredEventsRef.current.has(triggerId)) return;
      triggeredEventsRef.current.add(triggerId);

      if (settings.alerts[key] === 'silent') return;

      const label = `حان الآن وقت صلاة ${PRAYER_LABELS[key]}`;
      triggerAdhanVibration();
      setAudioNotice(null);

      const activePreset =
        AUDIO_PRESETS.find((p) => p.id === settings.audioPreset) ?? AUDIO_PRESETS[0];

      // Silent / Vibrate phone mode: full-screen Adhan + Dua with vibration only (no Adhan audio)
      if (isSilentOrVibrate()) {
        if (silentOverlayTimerRef.current !== null) {
          window.clearInterval(silentOverlayTimerRef.current);
          silentOverlayTimerRef.current = null;
        }
        clearSilentBannerTimer();
        setIsPlayingAudio(false);
        setActiveAdhanBanner(`${label} · اهتزاز فقط`);
        const isObligatory = key !== 'Sunrise';
        const adhanDurSec =
          (key === 'Fajr' ? FAJR_ADHAN_DURATIONS_SEC[settings.audioPreset] : undefined) ??
          ADHAN_DURATIONS_SEC[settings.audioPreset] ??
          185;
        const duaDurSec = DUA_DURATIONS_SEC[settings.duaPreset] ?? 25;
        const startMs = Date.now();
        let phase: 'adhan' | 'dua' = 'adhan';
        let phaseStartMs = startMs;
        setAdhanOverlay({
          prayerLabel: PRAYER_LABELS[key],
          timeHHMM: formatTimeDisplay(adjustedTodayTimings[key], settings.timeFormat),
          cityLabel: city.nameAr,
          muezzinLabel: activePreset.labelAr,
          presetId: settings.audioPreset,
          duaPresetId: settings.duaPreset,
          isFajr: key === 'Fajr',
          phase: 'adhan',
          progress: 0,
          currentSec: 0,
          silentMode: true,
        });
        silentOverlayTimerRef.current = window.setInterval(() => {
          const elapsed = (Date.now() - phaseStartMs) / 1000;
          if (phase === 'adhan') {
            if (elapsed >= adhanDurSec) {
              if (isObligatory && settings.duaAfterAdhanEnabled) {
                phase = 'dua';
                phaseStartMs = Date.now();
                const duaLabel =
                  DUA_PRESETS.find((d) => d.id === settings.duaPreset)?.labelAr ?? 'دعاء بعد الأذان';
                setAdhanOverlay((prev) =>
                  prev
                    ? {
                        ...prev,
                        phase: 'dua',
                        muezzinLabel: duaLabel,
                        progress: 0,
                        currentSec: 0,
                        silentMode: true,
                      }
                    : prev
                );
              } else {
                if (silentOverlayTimerRef.current !== null) {
                  window.clearInterval(silentOverlayTimerRef.current);
                  silentOverlayTimerRef.current = null;
                }
                setActiveAdhanBanner(null);
                setAdhanOverlay(null);
              }
              return;
            }
            setAdhanOverlay((prev) =>
              prev && prev.phase === 'adhan'
                ? { ...prev, progress: Math.min(1, elapsed / adhanDurSec), currentSec: elapsed }
                : prev
            );
          } else {
            if (elapsed >= duaDurSec) {
              if (silentOverlayTimerRef.current !== null) {
                window.clearInterval(silentOverlayTimerRef.current);
                silentOverlayTimerRef.current = null;
              }
              setActiveAdhanBanner(null);
              setAdhanOverlay(null);
              return;
            }
            setAdhanOverlay((prev) =>
              prev && prev.phase === 'dua'
                ? { ...prev, progress: Math.min(1, elapsed / duaDurSec), currentSec: elapsed }
                : prev
            );
          }
        }, 250);
        return;
      }

      // Normal phone mode: 3x2s vibrations + full Adhan audio (+ optional Dua after Adhan) + full-screen popup
      clearSilentBannerTimer();
      setActiveAdhanBanner(label);
      setIsPlayingAudio(true);
      setAdhanOverlay({
        prayerLabel: PRAYER_LABELS[key],
        timeHHMM: formatTimeDisplay(adjustedTodayTimings[key], settings.timeFormat),
        cityLabel: city.nameAr,
        muezzinLabel: activePreset.labelAr,
        presetId: settings.audioPreset,
        isFajr: key === 'Fajr',
        phase: 'adhan',
        progress: 0,
        currentSec: 0,
      });

      void playAdhanAudio(
        settings.audioPreset,
        1,
        () => {
          if (settings.duaAfterAdhanEnabled) {
            const dua = DUA_PRESETS.find((d) => d.id === settings.duaPreset) ?? DUA_PRESETS[0];
            setActiveAdhanBanner(`دعاء بعد الأذان · ${dua.labelAr}`);
            setAdhanOverlay((prev) =>
              prev
                ? {
                    ...prev,
                    phase: 'dua',
                    progress: 0,
                    currentSec: 0,
                    duaPresetId: settings.duaPreset,
                    muezzinLabel: dua.labelAr,
                  }
                : prev
            );
            void playReminderSignal(
              'dua',
              1,
              () => {
                setIsPlayingAudio(false);
                setActiveAdhanBanner(null);
                setAdhanOverlay(null);
              },
              'Fajr',
              settings.duaPreset,
              (cur, dur) => {
                if (dur > 0) {
                  setAdhanOverlay((prev) =>
                    prev && prev.phase === 'dua'
                      ? { ...prev, progress: cur / dur, currentSec: cur }
                      : prev
                  );
                }
              }
            );
          } else {
            setIsPlayingAudio(false);
            setActiveAdhanBanner(null);
            setAdhanOverlay(null);
          }
        },
        () => {
          setIsPlayingAudio(false);
          setAdhanOverlay(null);
          setAudioNotice('اضغط على أي أذان في الإعدادات للسماح بتشغيل الصوت.');
        },
        key === 'Fajr',
        (cur, dur) => {
          if (dur > 0) {
            setAdhanOverlay((prev) =>
              prev && prev.phase === 'adhan'
                ? { ...prev, progress: cur / dur, currentSec: cur }
                : prev
            );
          }
        }
      );
    });

    // 3. Iqamah reminder after Adhan
    if (settings.iqamahEnabled) {
      obligatoryPrayers.forEach((key) => {
        if (settings.alerts[key] === 'silent') return;
        const delayMin = settings.iqamahDelays[key] ?? 0;
        if (delayMin <= 0) return;

        const iqamahHHMM = applyMinuteOffset(adjustedTodayTimings[key], delayMin);
        if (iqamahHHMM !== currentHHMM) return;

        const triggerId = `${cityNowParts.dateKey}_${key}_iqamah_${delayMin}`;
        if (triggeredEventsRef.current.has(triggerId)) return;
        triggeredEventsRef.current.add(triggerId);

        const label = `حان الآن وقت إقامة صلاة ${PRAYER_LABELS[key]}`;
        const iqamahLabel = getIqamahLabelAr(settings.iqamahPreset);
        triggerReminderVibration();
        setAudioNotice(null);

        if (isSilentOrVibrate()) {
          if (silentOverlayTimerRef.current !== null) {
            window.clearInterval(silentOverlayTimerRef.current);
            silentOverlayTimerRef.current = null;
          }
          clearSilentBannerTimer();
          setIsPlayingAudio(false);
          setActiveAdhanBanner(`${label} · اهتزاز فقط`);
          const iqDurSec = IQAMAH_DURATIONS_SEC[settings.iqamahPreset] ?? 42;
          const startMs = Date.now();
          setAdhanOverlay({
            prayerLabel: PRAYER_LABELS[key],
            timeHHMM: formatTimeDisplay(iqamahHHMM, settings.timeFormat),
            cityLabel: city.nameAr,
            muezzinLabel: iqamahLabel,
            presetId: settings.audioPreset,
            iqamahPresetId: settings.iqamahPreset,
            isFajr: false,
            phase: 'iqamah',
            progress: 0,
            currentSec: 0,
            silentMode: true,
          });
          silentOverlayTimerRef.current = window.setInterval(() => {
            const elapsed = (Date.now() - startMs) / 1000;
            if (elapsed >= iqDurSec) {
              if (silentOverlayTimerRef.current !== null) {
                window.clearInterval(silentOverlayTimerRef.current);
                silentOverlayTimerRef.current = null;
              }
              setActiveAdhanBanner(null);
              setAdhanOverlay(null);
              return;
            }
            setAdhanOverlay((prev) =>
              prev && prev.phase === 'iqamah'
                ? { ...prev, progress: Math.min(1, elapsed / iqDurSec), currentSec: elapsed }
                : prev
            );
          }, 250);
          return;
        }

        clearSilentBannerTimer();
        setIsPlayingAudio(true);
        setActiveAdhanBanner(label);
        setAdhanOverlay({
          prayerLabel: PRAYER_LABELS[key],
          timeHHMM: formatTimeDisplay(iqamahHHMM, settings.timeFormat),
          cityLabel: city.nameAr,
          muezzinLabel: iqamahLabel,
          presetId: settings.audioPreset,
          iqamahPresetId: settings.iqamahPreset,
          isFajr: false,
          phase: 'iqamah',
          progress: 0,
          currentSec: 0,
        });
        void playReminderSignal(
          'iqamah',
          1,
          () => {
            setIsPlayingAudio(false);
            setActiveAdhanBanner(null);
            setAdhanOverlay(null);
          },
          key,
          settings.duaPreset,
          (cur, dur) => {
            if (dur > 0) {
              setAdhanOverlay((prev) =>
                prev && prev.phase === 'iqamah'
                  ? { ...prev, progress: cur / dur, currentSec: cur }
                  : prev
              );
            }
          },
          settings.iqamahPreset
        );
      });
    }

    // 4. Optional foreground web triggers for Fajr wake-up alarm, Fajr 1st Adhan, and Friday 1st Adhan
    const extraEvents: {
      id: string;
      hhmm: string;
      label: string;
      prayerLabel: string;
      isFajr: boolean;
    }[] = [];

    // Fajr Wake-up Alarm (independent of Adhan — plays non-Adhan alarm tone)
    if (settings.fajrAlarmEnabled && settings.fajrAlarmMinutesBefore > 0) {
      const alarmHHMM = applyMinuteOffset(
        adjustedTodayTimings.Fajr,
        -settings.fajrAlarmMinutesBefore
      );
      const alarmId = `${cityNowParts.dateKey}_fajr_alarm_${settings.fajrAlarmMinutesBefore}`;
      if (alarmHHMM === currentHHMM && !triggeredEventsRef.current.has(alarmId)) {
        triggeredEventsRef.current.add(alarmId);
        triggerAdhanVibration();
        setAudioNotice(null);
        clearSilentBannerTimer();
        const alarmSoundId = settings.fajrAlarmSound ?? 'system_alarm';
        const alarmLabel = getFajrAlarmLabelAr(alarmSoundId, settings.fajrAlarmCustomTitle);
        setIsPlayingAudio(true);
        setActiveAdhanBanner(`منبه الفجر · ${alarmLabel}`);
        setAdhanOverlay({
          prayerLabel: 'منبه الفجر',
          timeHHMM: formatTimeDisplay(alarmHHMM, settings.timeFormat),
          cityLabel: city.nameAr,
          muezzinLabel: alarmLabel,
          presetId: settings.audioPreset,
          isFajr: true,
          phase: 'fajr_alarm',
          progress: 0,
          currentSec: 0,
        });
        void playFajrAlarmAudio(
          alarmSoundId,
          1,
          () => {
            setIsPlayingAudio(false);
            setActiveAdhanBanner(null);
            setAdhanOverlay(null);
          },
          (cur, dur) => {
            if (dur > 0) {
              setAdhanOverlay((prev) =>
                prev && prev.phase === 'fajr_alarm'
                  ? { ...prev, progress: Math.min(1, cur / dur), currentSec: cur }
                  : prev
              );
            }
          },
          60
        );
      }
    }

    if (
      settings.alerts.Fajr !== 'silent' &&
      settings.fajrFirstAdhanEnabled &&
      settings.fajrFirstAdhanMinutesBefore > 0
    ) {
      extraEvents.push({
        id: `${cityNowParts.dateKey}_fajr_first_${settings.fajrFirstAdhanMinutesBefore}`,
        hhmm: applyMinuteOffset(adjustedTodayTimings.Fajr, -settings.fajrFirstAdhanMinutesBefore),
        label: 'الأذان الأول لصلاة الفجر',
        prayerLabel: 'الفجر (الأذان الأول)',
        isFajr: true,
      });
    }

    if (
      isFridayDateKey(cityNowParts.dateKey) &&
      settings.alerts.Dhuhr !== 'silent' &&
      settings.jumuahFirstAdhanEnabled &&
      settings.jumuahFirstAdhanMinutesBefore > 0
    ) {
      extraEvents.push({
        id: `${cityNowParts.dateKey}_jumuah_first_${settings.jumuahFirstAdhanMinutesBefore}`,
        hhmm: applyMinuteOffset(adjustedTodayTimings.Dhuhr, -settings.jumuahFirstAdhanMinutesBefore),
        label: 'الأذان الأول لصلاة الجمعة',
        prayerLabel: 'الجمعة (الأذان الأول)',
        isFajr: false,
      });
    }

    extraEvents.forEach((ev) => {
      if (ev.hhmm !== currentHHMM) return;
      if (triggeredEventsRef.current.has(ev.id)) return;
      triggeredEventsRef.current.add(ev.id);

      triggerAdhanVibration();
      setAudioNotice(null);
      const activePreset =
        AUDIO_PRESETS.find((p) => p.id === settings.audioPreset) ?? AUDIO_PRESETS[0];

      if (isSilentOrVibrate()) {
        setIsPlayingAudio(false);
        showTransientBanner(`${ev.label} · اهتزاز فقط`);
        return;
      }

      clearSilentBannerTimer();
      setIsPlayingAudio(true);
      setActiveAdhanBanner(ev.label);
      setAdhanOverlay({
        prayerLabel: ev.prayerLabel,
        timeHHMM: formatTimeDisplay(ev.hhmm, settings.timeFormat),
        cityLabel: city.nameAr,
        muezzinLabel: activePreset.labelAr,
        presetId: settings.audioPreset,
        isFajr: ev.isFajr,
        phase: 'adhan',
        progress: 0,
        currentSec: 0,
      });
      void playAdhanAudio(
        settings.audioPreset,
        1,
        () => {
          setIsPlayingAudio(false);
          setActiveAdhanBanner(null);
          setAdhanOverlay(null);
        },
        () => {
          setIsPlayingAudio(false);
          setAdhanOverlay(null);
        },
        ev.isFajr,
        (cur, dur) => {
          if (dur > 0) {
            setAdhanOverlay((prev) =>
              prev && prev.phase === 'adhan'
                ? { ...prev, progress: cur / dur, currentSec: cur }
                : prev
            );
          }
        }
      );
    });

    // Optional Duha prayer reminder in browser
    if (settings.duhaReminderEnabled && todayDuhaWindow.startHHMM === currentHHMM) {
      const duhaTriggerId = `${cityNowParts.dateKey}_duha_${settings.duhaMinutesAfterSunrise}`;
      if (!triggeredEventsRef.current.has(duhaTriggerId)) {
        triggeredEventsRef.current.add(duhaTriggerId);
        triggerReminderVibration();
        showTransientBanner(
          `حان وقت صلاة الضحى (${formatTimeDisplay(todayDuhaWindow.startHHMM, settings.timeFormat)} – ${formatTimeDisplay(todayDuhaWindow.endHHMM, settings.timeFormat)})`
        );
      }
    }
  }, [
    cityNowParts.dateKey,
    cityNowParts.hour,
    cityNowParts.minute,
    cityNowParts.second,
    adjustedTodayTimings,
    todayDuhaWindow,
    settings.alerts,
    settings.audioPreset,
    settings.prePrayerEnabled,
    settings.prePrayerMinutes,
    settings.fajrAlarmEnabled,
    settings.fajrAlarmMinutesBefore,
    settings.fajrAlarmSound,
    settings.fajrAlarmCustomTitle,
    settings.duhaReminderEnabled,
    settings.duhaMinutesAfterSunrise,
    settings.fajrFirstAdhanEnabled,
    settings.fajrFirstAdhanMinutesBefore,
    settings.jumuahFirstAdhanEnabled,
    settings.jumuahFirstAdhanMinutesBefore,
    settings.duaAfterAdhanEnabled,
    settings.duaPreset,
    settings.iqamahEnabled,
    settings.iqamahPreset,
    settings.iqamahDelays,
    settings.timeFormat,
    city.nameAr,
    clearSilentBannerTimer,
    showTransientBanner,
    triggerAdhanVibration,
    triggerReminderVibration,
  ]);

  const handleUpdateSettings = (patch: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  };

  const handleUpdateOffset = (key: PrayerKey, value: number) => {
    setSettings((prev) => ({
      ...prev,
      offsets: { ...prev.offsets, [key]: value },
    }));
  };

  const handleUpdateIqamahDelay = (key: ObligatoryPrayerKey, value: number) => {
    setSettings((prev) => ({
      ...prev,
      iqamahDelays: { ...prev.iqamahDelays, [key]: value },
    }));
  };

  const handlePreviewDua = useCallback(
    (duaId: DuaPresetId) => {
      const dua = DUA_PRESETS.find((d) => d.id === duaId) ?? DUA_PRESETS[0];
      const sampleKey: PrayerKey = nextPrayer.key === 'Sunrise' ? 'Dhuhr' : nextPrayer.key;
      clearSilentBannerTimer();
      setIsPlayingAudio(true);
      setAudioNotice(null);
      setActiveAdhanBanner(`دعاء بعد الأذان · ${dua.labelAr}`);
      setAdhanOverlay({
        prayerLabel: PRAYER_LABELS[sampleKey],
        timeHHMM: formatTimeDisplay(nextPrayer.timeHHMM, settings.timeFormat),
        cityLabel: city.nameAr,
        muezzinLabel: dua.labelAr,
        presetId: settings.audioPreset,
        duaPresetId: duaId,
        isFajr: false,
        phase: 'dua',
        progress: 0,
        currentSec: 0,
      });
      void playReminderSignal(
        'dua',
        1,
        () => {
          setIsPlayingAudio(false);
          setActiveAdhanBanner(null);
          setAdhanOverlay(null);
        },
        'Fajr',
        duaId,
        (cur, dur) => {
          if (dur > 0) {
            setAdhanOverlay((prev) =>
              prev && prev.phase === 'dua'
                ? { ...prev, progress: cur / dur, currentSec: cur }
                : prev
            );
          }
        }
      );
    },
    [
      clearSilentBannerTimer,
      nextPrayer.key,
      nextPrayer.timeHHMM,
      settings.timeFormat,
      settings.audioPreset,
      city.nameAr,
    ]
  );

  const handlePreviewIqamah = useCallback(
    (iqamahId: IqamahPresetId) => {
      const iq = IQAMAH_PRESETS.find((item) => item.id === iqamahId) ?? IQAMAH_PRESETS[0];
      const sampleKey: PrayerKey = nextPrayer.key === 'Sunrise' ? 'Dhuhr' : nextPrayer.key;
      clearSilentBannerTimer();
      setIsPlayingAudio(true);
      setAudioNotice(null);
      setActiveAdhanBanner(iq.labelAr);
      setAdhanOverlay({
        prayerLabel: PRAYER_LABELS[sampleKey],
        timeHHMM: formatTimeDisplay(nextPrayer.timeHHMM, settings.timeFormat),
        cityLabel: city.nameAr,
        muezzinLabel: iq.labelAr,
        presetId: settings.audioPreset,
        iqamahPresetId: iqamahId,
        isFajr: false,
        phase: 'iqamah',
        progress: 0,
        currentSec: 0,
      });
      void playReminderSignal(
        'iqamah',
        1,
        () => {
          setIsPlayingAudio(false);
          setActiveAdhanBanner(null);
          setAdhanOverlay(null);
        },
        'Fajr',
        settings.duaPreset,
        (cur, dur) => {
          if (dur > 0) {
            setAdhanOverlay((prev) =>
              prev && prev.phase === 'iqamah'
                ? { ...prev, progress: cur / dur, currentSec: cur }
                : prev
            );
          }
        },
        iqamahId
      );
    },
    [
      clearSilentBannerTimer,
      nextPrayer.key,
      nextPrayer.timeHHMM,
      settings.timeFormat,
      settings.audioPreset,
      settings.duaPreset,
      city.nameAr,
    ]
  );

  const handlePreviewFajrAlarm = useCallback(
    (soundId?: FajrAlarmSoundId) => {
      const targetSound = soundId ?? settings.fajrAlarmSound ?? 'system_alarm';
      const alarmLabel = getFajrAlarmLabelAr(targetSound, settings.fajrAlarmCustomTitle);
      clearSilentBannerTimer();
      stopAdhanPlayback();
      stopNativePlayback();
      setIsPlayingAudio(true);
      setAudioNotice(null);
      setActiveAdhanBanner(`تجربة منبه الفجر · ${alarmLabel}`);

      // On Android APK, play through native STREAM_ALARM so user hears the real phone alarm tone & alarm volume
      const nativeSpec =
        targetSound === 'system_alarm'
          ? settings.fajrAlarmCustomUri?.trim() || 'system://alarm'
          : toAndroidAssetPath(getFajrAlarmAudioPath(targetSound));
      if (previewNativeFajrAlarm(nativeSpec)) {
        return;
      }

      // On web browser preview, play the bundled non-Adhan alarm MP3 with wake-up overlay
      setAdhanOverlay({
        prayerLabel: 'منبه الفجر',
        timeHHMM: formatTimeDisplay(adjustedTodayTimings.Fajr, settings.timeFormat),
        cityLabel: city.nameAr,
        muezzinLabel: alarmLabel,
        presetId: settings.audioPreset,
        isFajr: true,
        phase: 'fajr_alarm',
        progress: 0,
        currentSec: 0,
      });
      void playFajrAlarmAudio(
        targetSound,
        1,
        () => {
          setIsPlayingAudio(false);
          setActiveAdhanBanner(null);
          setAdhanOverlay(null);
        },
        (cur, dur) => {
          if (dur > 0) {
            setAdhanOverlay((prev) =>
              prev && prev.phase === 'fajr_alarm'
                ? { ...prev, progress: Math.min(1, cur / dur), currentSec: cur }
                : prev
            );
          }
        },
        20
      );
    },
    [
      adjustedTodayTimings.Fajr,
      city.nameAr,
      clearSilentBannerTimer,
      settings.audioPreset,
      settings.fajrAlarmCustomTitle,
      settings.fajrAlarmCustomUri,
      settings.fajrAlarmSound,
      settings.timeFormat,
    ]
  );

  const handleTestReminder = (kind: 'pre' | 'dua' | 'iqamah') => {
    if (kind === 'dua') {
      handlePreviewDua(settings.duaPreset);
      return;
    }
    if (kind === 'iqamah') {
      triggerReminderVibration();
      handlePreviewIqamah(settings.iqamahPreset);
      return;
    }
    const sampleKey: ObligatoryPrayerKey =
      nextPrayer.key === 'Sunrise' ? 'Dhuhr' : nextPrayer.key;
    clearSilentBannerTimer();
    setIsPlayingAudio(true);
    void playReminderSignal(
      kind,
      1,
      () => {
        setIsPlayingAudio(false);
        setActiveAdhanBanner(null);
      },
      sampleKey,
      settings.duaPreset,
      undefined,
      settings.iqamahPreset
    );
    triggerReminderVibration();
    setActiveAdhanBanner(`اقتربت صلاة ${PRAYER_LABELS[sampleKey]}`);
    setAudioNotice(null);
  };

  const handleCycleAlert = (key: PrayerKey) => {
    setSettings((prev) => ({
      ...prev,
      alerts: {
        ...prev.alerts,
        [key]: prev.alerts[key] === 'silent' ? 'adhan' : 'silent',
      },
    }));
  };

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[#f6f6f2] dark:bg-[#0b1116] text-[#16221f] dark:text-[#eef2f0] transition-colors">
      {/* Top Bar Contract: 3 zones — wordmark, single-line nav links, 1 primary action */}
      <header className="sticky top-0 z-30 pt-safe bg-[#f6f6f2]/96 dark:bg-[#0b1116]/96 sm:bg-[#f6f6f2]/90 sm:dark:bg-[#0b1116]/90 sm:backdrop-blur-md border-b border-[#e8e6df] dark:border-[#1c252f]">
        <div className="max-w-6xl mx-auto h-14 sm:h-16 px-3 sm:px-6 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Single text wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('times')}
            className="font-display text-2xl sm:text-[26px] font-bold text-[#0f5c4d] dark:text-[#58d2b6] whitespace-nowrap shrink-0 leading-none cursor-pointer"
          >
            ميقات
          </button>

          {/* Zone 2: 4 single-line navigation links */}
          <nav
            className="hidden lg:flex items-center gap-7"
            aria-label="التنقل الرئيسي"
          >
            {NAV_ITEMS.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`relative py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'text-[#0f5c4d] dark:text-[#58d2b6]'
                      : 'text-[#55645f] dark:text-[#98a7b3] hover:text-[#16221f] dark:hover:text-white'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span
                      className="absolute bottom-0 right-0 left-0 h-[2px] bg-[#0f5c4d] dark:bg-[#58d2b6] rounded-full"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action */}
          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            className="min-h-[40px] px-4 py-2 rounded-xl bg-[#0f5c4d] hover:bg-[#0c4b3f] dark:bg-[#22856f] dark:hover:bg-[#1d7360] text-white text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer"
          >
            الإعدادات
          </button>
        </div>
      </header>

      {/* Active Adhan Alert Banner (shown only when Adhan/preview is playing) */}
      {(activeAdhanBanner || audioNotice) && (
        <div className="bg-[#0f5c4d] dark:bg-[#1c594b] text-white">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5 min-w-0">
              <Volume2 className="w-4 h-4 shrink-0" />
              <div className="min-w-0">
                <p className="text-sm font-medium truncate">
                  {activeAdhanBanner || 'تنبيه صوتي'}
                </p>
                {audioNotice && (
                  <p className="text-xs text-white/80 truncate">{audioNotice}</p>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={handleStopAudio}
              className="min-h-[36px] px-3.5 rounded-lg bg-white/15 hover:bg-white/25 text-white text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Square className="w-3.5 h-3.5" />
              <span>إيقاف</span>
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-3 sm:px-6 pt-4 sm:pt-8 pb-nav-safe lg:pb-12">
        {activeTab === 'times' && (
          <PrayerTimesView
            city={city}
            todaySchedule={todaySchedule}
            weeklySchedules={weeklySchedules}
            settings={settings}
            nextPrayer={nextPrayer}
            activeIqamah={activeIqamah}
            citySecondsSinceMidnight={cityNowParts.secondsSinceMidnight}
            cityClockLabel={cityClockLabel}
            isNight={nightModeVisual}
            qiblaDegrees={qiblaDegrees}
            locating={locating}
            locationNotice={locationNotice}
            prayerSyncedToday={prayerSyncedToday}
            onOpenCityPicker={() => setCityPickerOpen(true)}
            onDetectLocation={() => void handleDetectLocation(false)}
            onOpenQibla={() => setActiveTab('qibla')}
            onCycleAlert={handleCycleAlert}
            onToggleDuhaReminder={() =>
              setSettings((prev) => ({
                ...prev,
                duhaReminderEnabled: !prev.duhaReminderEnabled,
              }))
            }
          />
        )}

        {activeTab === 'qibla' && (
          <QiblaView
            city={city}
            onOpenCityPicker={() => setCityPickerOpen(true)}
          />
        )}
      </main>

      {/* Quiet Desktop Footer */}
      <footer className="hidden lg:block border-t border-[#e8e6df] dark:border-[#1b242d] py-6">
        <div className="max-w-6xl mx-auto px-6 flex items-center justify-between text-xs text-[#6a7772] dark:text-[#8696a2]">
          <span>ميقات · مواقيت الصلاة والأذان واتجاه القبلة</span>
          <span>يرجى التحقق من مواقيت مسجد منطقتك عند الحاجة</span>
        </div>
      </footer>

      {/* Mobile Bottom Tab Bar (Thumb Zone) */}
      <nav
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 pt-1.5 pb-safe bg-white/98 dark:bg-[#111820]/98 border-t border-[#e6e4de] dark:border-[#1f2933] grid grid-cols-2"
        aria-label="شريط التنقل السفلي"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`h-12 flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
                active
                  ? 'text-[#0f5c4d] dark:text-[#58d2b6]'
                  : 'text-[#66746f] dark:text-[#8fa0ac]'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[11px] font-medium whitespace-nowrap">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Modals */}
      <CityPickerModal
        open={cityPickerOpen}
        currentCity={city}
        onClose={() => setCityPickerOpen(false)}
        onSelectCity={handleSelectCity}
      />

      <SettingsModal
        open={settingsOpen}
        settings={settings}
        city={city}
        isPlayingAudio={isPlayingAudio}
        onClose={() => setSettingsOpen(false)}
        onUpdateSettings={handleUpdateSettings}
        onUpdateOffset={handleUpdateOffset}
        onUpdateIqamahDelay={handleUpdateIqamahDelay}
        onOpenCityPicker={() => setCityPickerOpen(true)}
        onPreviewAudio={handlePreviewAudio}
        onPreviewDua={handlePreviewDua}
        onPreviewIqamah={handlePreviewIqamah}
        onPreviewFajrAlarm={handlePreviewFajrAlarm}
        onStopAudio={handleStopAudio}
        onTestReminder={handleTestReminder}
      />

      <AdhanOverlayModal state={adhanOverlay} onStop={handleStopAudio} />

      <PermissionsIntroModal
        open={!showSplash && !isUpdateModalActive && showPermissionsIntro}
        onAcknowledge={handleAcknowledgePermissions}
      />

      <WhatsNewModal
        open={!showSplash && !isUpdateModalActive && !showPermissionsIntro && showWhatsNew}
        onAcknowledge={handleAcknowledgeWhatsNew}
      />

      <UpdateAvailableModal
        state={!showSplash ? nativeUpdateState : null}
        onStartUpdate={() => {
          startNativeInAppUpdate();
        }}
        onCancelDownload={cancelNativeInAppUpdate}
        onOpenInstallSettings={openNativeInstallPermissionSettings}
      />

      {showSplash && <SplashScreen onDone={handleSplashDone} />}
    </div>
  );
}
