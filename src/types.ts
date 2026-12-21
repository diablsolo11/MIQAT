export type TabId = 'times' | 'qibla';

export type PrayerKey = 'Fajr' | 'Sunrise' | 'Dhuhr' | 'Asr' | 'Maghrib' | 'Isha';

export type AlertMode = 'adhan' | 'silent';

export type TimeFormat = '24h' | '12h';

export type AsrSchool = 0 | 1; // 0 = Shafi/Maliki/Hanbali (Standard), 1 = Hanafi

export type ThemeMode = 'light' | 'dark';

export type AudioPresetId =
  | 'dosari'
  | 'surayhi'
  | 'makkah'
  | 'madinah'
  | 'alafasy'
  | 'qatami'
  | 'slimane';

export type ObligatoryPrayerKey = Exclude<PrayerKey, 'Sunrise'>;

export interface CityLocation {
  id: string;
  nameAr: string;
  nameLatin: string;
  countryAr: string;
  lat: number;
  lng: number;
  timezone: string;
  wilayaCode?: string;
  isAlgeria?: boolean;
}

export interface PrayerSchedule {
  dateKey: string; // YYYY-MM-DD
  gregorianLabel: string;
  hijriLabel: string;
  timings: Record<PrayerKey, string>; // "HH:MM" 24-hour local format
  source: 'api' | 'calculated';
}

export interface CalculationMethod {
  id: number;
  nameAr: string;
  shortAr: string;
  fajrAngle: number;
  ishaAngle: number;
  ishaInterval?: number; // minutes after Maghrib (e.g., Umm al-Qura = 90)
}

export interface AppSettings {
  methodId: number;
  asrSchool: AsrSchool;
  timeFormat: TimeFormat;
  theme: ThemeMode;
  audioPreset: AudioPresetId;
  volume: number; // 0 to 1
  notificationsEnabled: boolean;
  prePrayerEnabled: boolean;
  prePrayerMinutes: number;
  iqamahEnabled: boolean;
  iqamahDelays: Record<ObligatoryPrayerKey, number>;
  alerts: Record<PrayerKey, AlertMode>;
  offsets: Record<PrayerKey, number>; // minutes offset -30 to +30
}
