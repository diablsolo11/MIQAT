export type TabId = 'times' | 'qibla';

export type PrayerKey = 'Fajr' | 'Sunrise' | 'Dhuhr' | 'Asr' | 'Maghrib' | 'Isha';

export type AlertMode = 'adhan' | 'silent';

export type TimeFormat = '24h' | '12h';

export type AsrSchool = 0 | 1; // 0 = Shafi/Maliki/Hanbali (Standard), 1 = Hanafi

export type AudioPresetId =
  | 'dosari'
  | 'surayhi'
  | 'makkah'
  | 'madinah'
  | 'alafasy'
  | 'qatami'
  | 'slimane'
  | 'qassas';

export type IqamahPresetId = 'makkah' | 'dughairi' | 'surayhi' | 'qassas' | 'dosari';

export type DuaPresetId =
  | 'classic'
  | 'afasy'
  | 'shaarawy'
  | 'ibrahimiyyah'
  | 'ridha'
  | 'khushu'
  | 'mukhtasar'
  | 'miaad';

export type FajrAlarmSoundId = 'system_alarm' | 'dawn_chime' | 'classic_bell' | 'gentle_pulse';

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
  wilayaAr?: string;
  municipalityAr?: string;
  cityDetailAr?: string;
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
  audioPreset: AudioPresetId;
  prePrayerEnabled: boolean;
  prePrayerMinutes: number;
  fajrAlarmEnabled: boolean;
  fajrAlarmMinutesBefore: number;
  fajrAlarmSound: FajrAlarmSoundId;
  fajrAlarmCustomUri?: string;
  fajrAlarmCustomTitle?: string;
  fajrFirstAdhanEnabled: boolean;
  fajrFirstAdhanMinutesBefore: number;
  jumuahFirstAdhanEnabled: boolean;
  jumuahFirstAdhanMinutesBefore: number;
  duhaReminderEnabled: boolean;
  duhaMinutesAfterSunrise: number;
  duaAfterAdhanEnabled: boolean;
  duaPreset: DuaPresetId;
  iqamahEnabled: boolean;
  iqamahPreset: IqamahPresetId;
  iqamahDelays: Record<ObligatoryPrayerKey, number>;
  alerts: Record<PrayerKey, AlertMode>;
  offsets: Record<PrayerKey, number>; // minutes offset -30 to +30
}
