import { CALCULATION_METHODS } from '../data/cities';
import type { AsrSchool, CityLocation, PrayerKey, PrayerSchedule, TimeFormat } from '../types';

export const PRAYER_ORDER: PrayerKey[] = ['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];

export const PRAYER_LABELS: Record<PrayerKey, string> = {
  Fajr: 'الفجر',
  Sunrise: 'الشروق',
  Dhuhr: 'الظهر',
  Asr: 'العصر',
  Maghrib: 'المغرب',
  Isha: 'العشاء',
};

export const PRAYER_SUBTITLES: Record<PrayerKey, string> = {
  Fajr: 'طلوع الفجر الصادق',
  Sunrise: 'بداية طلوع الشمس',
  Dhuhr: 'زوال الشمس',
  Asr: 'صلاة العصر',
  Maghrib: 'غروب الشمس',
  Isha: 'مغيب الشفق الأحمر',
};

const KAABA_LAT = 21.422487;
const KAABA_LNG = 39.826206;

const degToRad = (d: number) => (d * Math.PI) / 180;
const radToDeg = (r: number) => (r * 180) / Math.PI;
const fixAngle = (a: number) => {
  const res = a - 360 * Math.floor(a / 360);
  return res < 0 ? res + 360 : res;
};
const fixHour = (h: number) => {
  const res = h - 24 * Math.floor(h / 24);
  return res < 0 ? res + 24 : res;
};

/** Compute great-circle Qibla bearing in degrees clockwise from True North (0..360). */
export function computeQiblaBearing(lat: number, lng: number): number {
  const phi1 = degToRad(lat);
  const phi2 = degToRad(KAABA_LAT);
  const dLambda = degToRad(KAABA_LNG - lng);
  const y = Math.sin(dLambda);
  const x = Math.cos(phi1) * Math.tan(phi2) - Math.sin(phi1) * Math.cos(dLambda);
  return fixAngle(radToDeg(Math.atan2(y, x)));
}

/** Haversine distance to the Kaaba in kilometers. */
export function computeDistanceToKaabaKm(lat: number, lng: number): number {
  const R = 6371;
  const dLat = degToRad(KAABA_LAT - lat);
  const dLng = degToRad(KAABA_LNG - lng);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(degToRad(lat)) *
      Math.cos(degToRad(KAABA_LAT)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

export function getCardinalDirectionAr(deg: number): string {
  const dirs = [
    'الشمال',
    'الشمال الشرقي',
    'الشرق',
    'الجنوب الشرقي',
    'الجنوب',
    'الجنوب الغربي',
    'الغرب',
    'الشمال الغربي',
  ];
  const idx = Math.round(fixAngle(deg) / 45) % 8;
  return dirs[idx];
}

const WALL_CLOCK_DTF_CACHE = new Map<string, Intl.DateTimeFormat>();

function getWallClockFormatter(timezone: string): Intl.DateTimeFormat {
  let dtf = WALL_CLOCK_DTF_CACHE.get(timezone);
  if (!dtf) {
    dtf = new Intl.DateTimeFormat('en-US', {
      timeZone: timezone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });
    WALL_CLOCK_DTF_CACHE.set(timezone, dtf);
  }
  return dtf;
}

function extractWallClockNumbers(parts: Intl.DateTimeFormatPart[]) {
  let year = 0;
  let month = 0;
  let day = 0;
  let hour = 0;
  let minute = 0;
  let second = 0;
  for (let i = 0; i < parts.length; i++) {
    const p = parts[i];
    if (p.type === 'year') year = Number(p.value);
    else if (p.type === 'month') month = Number(p.value);
    else if (p.type === 'day') day = Number(p.value);
    else if (p.type === 'hour') hour = Number(p.value);
    else if (p.type === 'minute') minute = Number(p.value);
    else if (p.type === 'second') second = Number(p.value);
  }
  return {
    year,
    month,
    day,
    hour: hour === 24 ? 0 : hour,
    minute,
    second,
  };
}

/** Get timezone offset in hours (e.g. Africa/Algiers = +1) for a specific date and IANA timezone. */
export function getTimezoneOffsetHours(timezone: string, date: Date): number {
  try {
    const { year, month, day, hour, minute, second } = extractWallClockNumbers(
      getWallClockFormatter(timezone).formatToParts(date)
    );
    const asUtc = Date.UTC(year, month - 1, day, hour, minute, second);
    return Math.round((asUtc - date.getTime()) / 60000) / 60;
  } catch {
    return -date.getTimezoneOffset() / 60;
  }
}

/** Get current local wall-clock parts inside a given IANA timezone. */
export function getCityNowParts(timezone: string, now: Date) {
  try {
    const { year, month, day, hour, minute, second } = extractWallClockNumbers(
      getWallClockFormatter(timezone).formatToParts(now)
    );
    const dateKey = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return {
      year,
      month,
      day,
      hour,
      minute,
      second,
      dateKey,
      secondsSinceMidnight: hour * 3600 + minute * 60 + second,
    };
  } catch {
    const year = now.getFullYear();
    const month = now.getMonth() + 1;
    const day = now.getDate();
    const hour = now.getHours();
    const minute = now.getMinutes();
    const second = now.getSeconds();
    return {
      year,
      month,
      day,
      hour,
      minute,
      second,
      dateKey: `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
      secondsSinceMidnight: hour * 3600 + minute * 60 + second,
    };
  }
}

export function formatGregorianDateAr(date: Date, timezone?: string): string {
  try {
    return new Intl.DateTimeFormat('ar-DZ', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      ...(timezone ? { timeZone: timezone } : {}),
    }).format(date);
  } catch {
    return date.toLocaleDateString('ar');
  }
}

export function formatHijriDateAr(date: Date, timezone?: string): string {
  try {
    return new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      ...(timezone ? { timeZone: timezone } : {}),
    }).format(date);
  } catch {
    return '';
  }
}

function formatFloatHour(hour: number): string {
  const normalized = fixHour(hour + 0.5 / 60); // round to nearest minute
  const h = Math.floor(normalized);
  const m = Math.floor((normalized - h) * 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

function julianDate(year: number, month: number, day: number): number {
  let y = year;
  let m = month;
  if (m <= 2) {
    y -= 1;
    m += 12;
  }
  const A = Math.floor(y / 100);
  const B = 2 - A + Math.floor(A / 4);
  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + day + B - 1524.5;
}

function sunPosition(jd: number): { decl: number; eqt: number } {
  const D = jd - 2451545.0;
  const g = fixAngle(357.529 + 0.98560028 * D);
  const q = fixAngle(280.459 + 0.98564736 * D);
  const L = fixAngle(q + 1.915 * Math.sin(degToRad(g)) + 0.02 * Math.sin(degToRad(2 * g)));
  const e = 23.439 - 0.00000036 * D;
  const RA = radToDeg(Math.atan2(Math.cos(degToRad(e)) * Math.sin(degToRad(L)), Math.cos(degToRad(L)))) / 15;
  const eqt = q / 15 - fixHour(RA);
  const decl = radToDeg(Math.asin(Math.sin(degToRad(e)) * Math.sin(degToRad(L))));
  return { decl, eqt };
}

/** Astronomical fallback prayer time calculator for any date & coordinates. */
export function calculatePrayerScheduleOffline(
  year: number,
  month: number,
  day: number,
  city: CityLocation,
  methodId: number,
  asrSchool: AsrSchool
): PrayerSchedule {
  const method = CALCULATION_METHODS.find((m) => m.id === methodId) ?? CALCULATION_METHODS[0];
  const dateObj = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
  const tzOffset = getTimezoneOffsetHours(city.timezone, dateObj);
  const jd = julianDate(year, month, day) - city.lng / (15 * 24);
  const { decl, eqt } = sunPosition(jd + 0.5);

  const midDay = fixHour(12 - eqt);
  const hourAngleFor = (angleDeg: number): number => {
    const cosH =
      (-Math.sin(degToRad(angleDeg)) - Math.sin(degToRad(decl)) * Math.sin(degToRad(city.lat))) /
      (Math.cos(degToRad(decl)) * Math.cos(degToRad(city.lat)));
    if (cosH > 1) return 0;
    if (cosH < -1) return 12;
    return radToDeg(Math.acos(cosH)) / 15;
  };

  const asrFactor = asrSchool === 1 ? 2 : 1;
  const asrAngle = -radToDeg(Math.atan(1 / (asrFactor + Math.tan(degToRad(Math.abs(city.lat - decl))))));

  const tzAdjust = tzOffset - city.lng / 15;

  const fajr = midDay - hourAngleFor(method.fajrAngle) + tzAdjust;
  const sunrise = midDay - hourAngleFor(0.833) + tzAdjust;
  const dhuhr = midDay + tzAdjust + (2 / 60); // slight safety margin after zenith
  const asr = midDay + hourAngleFor(asrAngle) + tzAdjust;
  const maghrib = midDay + hourAngleFor(0.833) + tzAdjust;
  const isha = method.ishaInterval
    ? maghrib + method.ishaInterval / 60
    : midDay + hourAngleFor(method.ishaAngle) + tzAdjust;

  const dateKey = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  return {
    dateKey,
    gregorianLabel: formatGregorianDateAr(dateObj, city.timezone),
    hijriLabel: formatHijriDateAr(dateObj, city.timezone),
    timings: {
      Fajr: formatFloatHour(fajr),
      Sunrise: formatFloatHour(sunrise),
      Dhuhr: formatFloatHour(dhuhr),
      Asr: formatFloatHour(asr),
      Maghrib: formatFloatHour(maghrib),
      Isha: formatFloatHour(isha),
    },
    source: 'calculated',
  };
}

function cleanApiTime(raw: string): string {
  const match = raw.match(/(\d{1,2}):(\d{2})/);
  if (!match) return '00:00';
  return `${match[1].padStart(2, '0')}:${match[2]}`;
}

export function applyMinuteOffset(timeHHMM: string, offsetMinutes: number): string {
  if (!offsetMinutes) return timeHHMM;
  const [h, m] = timeHHMM.split(':').map(Number);
  const total = ((h * 60 + m + offsetMinutes) % 1440 + 1440) % 1440;
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}

export function formatTimeDisplay(timeHHMM: string, format: TimeFormat): string {
  const [hStr, mStr] = timeHHMM.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return timeHHMM;
  if (format === '24h') {
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  }
  const period = h >= 12 ? 'م' : 'ص';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${period}`;
}

export function timeToSeconds(timeHHMM: string): number {
  const [h, m] = timeHHMM.split(':').map(Number);
  return h * 3600 + m * 60;
}

export function formatCountdown(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(clamped / 3600);
  const m = Math.floor((clamped % 3600) / 60);
  const s = clamped % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

/** Generate 7 days starting from the city's current local date (fallback offline). */
export function buildWeeklyOffline(
  city: CityLocation,
  methodId: number,
  asrSchool: AsrSchool,
  now: Date
): PrayerSchedule[] {
  const local = getCityNowParts(city.timezone, now);
  const base = new Date(Date.UTC(local.year, local.month - 1, local.day, 12, 0, 0));
  const list: PrayerSchedule[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(base.getTime() + i * 86400000);
    list.push(
      calculatePrayerScheduleOffline(
        d.getUTCFullYear(),
        d.getUTCMonth() + 1,
        d.getUTCDate(),
        city,
        methodId,
        asrSchool
      )
    );
  }
  return list;
}

interface AladhanDay {
  timings: Record<string, string>;
  date: {
    gregorian: { day: string; month: { number: number }; year: string };
    hijri: {
      day: string;
      month: { ar: string };
      year: string;
      weekday?: { ar: string };
    };
  };
}

export interface CachedMonthSchedules {
  rows: PrayerSchedule[];
  fetchedDateKey: string;
  fetchedAtMs: number;
}

const STORAGE_PRAYER_API_CACHE = 'miqat_api_prayer_cache_v1';
const MAX_STORED_MONTH_CACHES = 6;
const apiCache = new Map<string, CachedMonthSchedules>();
let storageHydrated = false;

function buildMonthCacheKey(
  city: CityLocation,
  methodId: number,
  asrSchool: AsrSchool,
  year: number,
  month: number
): string {
  return `${city.lat.toFixed(3)}_${city.lng.toFixed(3)}_${methodId}_${asrSchool}_${year}_${month}`;
}

function hydrateStorageCache(): void {
  if (storageHydrated) return;
  storageHydrated = true;
  try {
    const raw = localStorage.getItem(STORAGE_PRAYER_API_CACHE);
    if (!raw) return;
    const parsed = JSON.parse(raw) as Record<string, CachedMonthSchedules>;
    if (!parsed || typeof parsed !== 'object') return;
    for (const [k, v] of Object.entries(parsed)) {
      if (v && Array.isArray(v.rows) && typeof v.fetchedDateKey === 'string') {
        apiCache.set(k, v);
      }
    }
  } catch {
    // ignore storage errors
  }
}

function persistStorageCache(): void {
  try {
    const entries = Array.from(apiCache.entries())
      .sort((a, b) => (b[1].fetchedAtMs || 0) - (a[1].fetchedAtMs || 0))
      .slice(0, MAX_STORED_MONTH_CACHES);
    const obj: Record<string, CachedMonthSchedules> = {};
    for (const [k, v] of entries) {
      obj[k] = v;
    }
    localStorage.setItem(STORAGE_PRAYER_API_CACHE, JSON.stringify(obj));
  } catch {
    // ignore quota errors
  }
}

export function getCachedMonthlyFromAladhan(
  city: CityLocation,
  methodId: number,
  asrSchool: AsrSchool,
  year: number,
  month: number
): CachedMonthSchedules | null {
  hydrateStorageCache();
  const key = buildMonthCacheKey(city, methodId, asrSchool, year, month);
  return apiCache.get(key) ?? null;
}

/** Fetch live prayer schedule for a month from Aladhan API (with persistent daily cache). */
export async function fetchMonthlyFromAladhan(
  city: CityLocation,
  methodId: number,
  asrSchool: AsrSchool,
  year: number,
  month: number,
  forceRefresh = false
): Promise<PrayerSchedule[]> {
  hydrateStorageCache();
  const cacheKey = buildMonthCacheKey(city, methodId, asrSchool, year, month);
  if (!forceRefresh && apiCache.has(cacheKey)) {
    return apiCache.get(cacheKey)!.rows;
  }

  const url = `https://api.aladhan.com/v1/calendar/${year}/${month}?latitude=${city.lat}&longitude=${city.lng}&method=${methodId}&school=${asrSchool}&timezonestring=${encodeURIComponent(city.timezone)}`;
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 7000);

  try {
    const response = await fetch(url, {
      signal: controller.signal,
      cache: forceRefresh ? 'no-store' : 'default',
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const payload = await response.json();
    const rows: AladhanDay[] = Array.isArray(payload?.data) ? payload.data : [];
    const parsed: PrayerSchedule[] = rows.map((row) => {
      const y = Number(row.date.gregorian.year);
      const m = Number(row.date.gregorian.month.number);
      const d = Number(row.date.gregorian.day);
      const dateKey = `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const utcMid = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
      const hijriAr = `${row.date.hijri.day} ${row.date.hijri.month.ar} ${row.date.hijri.year} هـ`;

      return {
        dateKey,
        gregorianLabel: formatGregorianDateAr(utcMid, city.timezone),
        hijriLabel: hijriAr,
        timings: {
          Fajr: cleanApiTime(row.timings.Fajr),
          Sunrise: cleanApiTime(row.timings.Sunrise),
          Dhuhr: cleanApiTime(row.timings.Dhuhr),
          Asr: cleanApiTime(row.timings.Asr),
          Maghrib: cleanApiTime(row.timings.Maghrib),
          Isha: cleanApiTime(row.timings.Isha),
        },
        source: 'api',
      };
    });

    if (parsed.length > 0) {
      const todayParts = getCityNowParts(city.timezone, new Date());
      apiCache.set(cacheKey, {
        rows: parsed,
        fetchedDateKey: todayParts.dateKey,
        fetchedAtMs: Date.now(),
      });
      persistStorageCache();
    }
    return parsed;
  } finally {
    window.clearTimeout(timeout);
  }
}

function getWindowMonths(year: number, month: number, day: number): { year: number; month: number }[] {
  const list = [{ year, month }];
  if (day >= 23) {
    const nextMonth = month === 12 ? 1 : month + 1;
    const nextYear = month === 12 ? year + 1 : year;
    list.push({ year: nextYear, month: nextMonth });
  }
  return list;
}

/** Read cached API schedules covering today and the next 7 days (including month rollover). */
export function getCachedDailyWindow(
  city: CityLocation,
  methodId: number,
  asrSchool: AsrSchool,
  year: number,
  month: number,
  day: number,
  todayDateKey: string
): { rows: PrayerSchedule[]; isSyncedToday: boolean } {
  const months = getWindowMonths(year, month, day);
  const combined: PrayerSchedule[] = [];
  let isSyncedToday = months.length > 0;

  for (const m of months) {
    const cached = getCachedMonthlyFromAladhan(city, methodId, asrSchool, m.year, m.month);
    if (cached && cached.rows.length > 0) {
      combined.push(...cached.rows);
      if (cached.fetchedDateKey !== todayDateKey) {
        isSyncedToday = false;
      }
    } else {
      isSyncedToday = false;
    }
  }

  return { rows: combined, isSyncedToday };
}

/** Fetch today's month (and next month near month-end) fresh from Aladhan for daily updates. */
export async function fetchDailyWindowFromAladhan(
  city: CityLocation,
  methodId: number,
  asrSchool: AsrSchool,
  year: number,
  month: number,
  day: number,
  forceRefresh = false
): Promise<{ rows: PrayerSchedule[]; refreshed: boolean }> {
  const months = getWindowMonths(year, month, day);
  const results = await Promise.allSettled(
    months.map((m) =>
      fetchMonthlyFromAladhan(city, methodId, asrSchool, m.year, m.month, forceRefresh)
    )
  );

  const combined: PrayerSchedule[] = [];
  let refreshed = false;

  results.forEach((res, idx) => {
    if (res.status === 'fulfilled' && res.value.length > 0) {
      combined.push(...res.value);
      refreshed = true;
    } else {
      const fallbackCached = getCachedMonthlyFromAladhan(
        city,
        methodId,
        asrSchool,
        months[idx].year,
        months[idx].month
      );
      if (fallbackCached?.rows.length) {
        combined.push(...fallbackCached.rows);
      }
    }
  });

  return { rows: combined, refreshed };
}

export interface NextPrayerInfo {
  key: PrayerKey;
  timeHHMM: string;
  remainingSeconds: number;
  isTomorrow: boolean;
  progressPercent: number;
}

export function resolveNextPrayer(
  todayTimings: Record<PrayerKey, string>,
  tomorrowFajr: string,
  secondsSinceMidnight: number
): NextPrayerInfo {
  const ordered = PRAYER_ORDER.map((key) => ({
    key,
    timeHHMM: todayTimings[key],
    seconds: timeToSeconds(todayTimings[key]),
  }));

  for (let i = 0; i < ordered.length; i++) {
    if (ordered[i].seconds > secondsSinceMidnight) {
      const prevSeconds = i > 0 ? ordered[i - 1].seconds : 0;
      const span = Math.max(1, ordered[i].seconds - prevSeconds);
      const elapsed = Math.max(0, secondsSinceMidnight - prevSeconds);
      return {
        key: ordered[i].key,
        timeHHMM: ordered[i].timeHHMM,
        remainingSeconds: ordered[i].seconds - secondsSinceMidnight,
        isTomorrow: false,
        progressPercent: Math.min(100, Math.round((elapsed / span) * 100)),
      };
    }
  }

  // After Isha -> next prayer is tomorrow's Fajr
  const ishaSec = ordered[ordered.length - 1].seconds;
  const fajrTomorrowSec = 86400 + timeToSeconds(tomorrowFajr);
  const span = Math.max(1, fajrTomorrowSec - ishaSec);
  const elapsed = Math.max(0, secondsSinceMidnight - ishaSec);

  return {
    key: 'Fajr',
    timeHHMM: tomorrowFajr,
    remainingSeconds: fajrTomorrowSec - secondsSinceMidnight,
    isTomorrow: true,
    progressPercent: Math.min(100, Math.round((elapsed / span) * 100)),
  };
}

export function isNightTime(
  timings: Record<PrayerKey, string>,
  secondsSinceMidnight: number
): boolean {
  const sunriseSec = timeToSeconds(timings.Sunrise);
  const maghribSec = timeToSeconds(timings.Maghrib);
  return secondsSinceMidnight < sunriseSec || secondsSinceMidnight >= maghribSec;
}

export interface DuhaWindowInfo {
  startHHMM: string;
  bestHHMM: string;
  endHHMM: string;
  startSec: number;
  endSec: number;
}

/**
 * Computes Duha prayer window:
 * - Start: ~15 min after sunrise (when the sun rises a spear's length above the horizon)
 * - End: 10 min before Dhuhr (before solar zenith / zawal)
 * - Best time: midpoint between sunrise and Dhuhr (when the sun's heat intensifies)
 */
export function computeDuhaWindow(
  sunriseHHMM: string,
  dhuhrHHMM: string,
  minutesAfterSunrise = 15
): DuhaWindowInfo {
  const safeOffset = Math.max(10, Math.min(60, Math.round(minutesAfterSunrise)));
  const startHHMM = applyMinuteOffset(sunriseHHMM, safeOffset);
  const endHHMM = applyMinuteOffset(dhuhrHHMM, -10);
  const sunriseSec = timeToSeconds(sunriseHHMM);
  const startSec = timeToSeconds(startHHMM);
  const dhuhrSec = timeToSeconds(dhuhrHHMM);
  const endSec = Math.max(startSec + 60, timeToSeconds(endHHMM));
  const bestOffsetMin = Math.max(
    safeOffset + 15,
    Math.round(((dhuhrSec - sunriseSec) / 60) * 0.5)
  );
  const bestHHMM = applyMinuteOffset(sunriseHHMM, bestOffsetMin);
  return {
    startHHMM,
    bestHHMM,
    endHHMM,
    startSec,
    endSec,
  };
}
