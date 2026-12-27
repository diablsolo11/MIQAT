import { Fragment, useEffect, useState } from 'react';
import {
  Bell,
  BellOff,
  BookOpen,
  Compass,
  LocateFixed,
  MapPin,
  Sun,
  Volume2,
} from 'lucide-react';
import { CALCULATION_METHODS } from '../data/cities';
import type { DuaCategoryId } from '../data/postPrayerDuas';
import { AUDIO_PRESETS } from '../lib/adhanAudio';
import { formatDetailedLocationAr } from '../lib/geolocation';
import {
  PRAYER_LABELS,
  PRAYER_ORDER,
  PRAYER_SUBTITLES,
  applyMinuteOffset,
  computeDuhaWindow,
  formatCountdown,
  formatTimeDisplay,
  timeToSeconds,
} from '../lib/prayerCalc';
import type { NextPrayerInfo } from '../lib/prayerCalc';
import type {
  AlertMode,
  AppSettings,
  CityLocation,
  ObligatoryPrayerKey,
  PrayerKey,
  PrayerSchedule,
} from '../types';

export interface ActiveIqamahInfo {
  key: ObligatoryPrayerKey;
  remainingSeconds: number;
  iqamahTimeHHMM: string;
}

const DAY_HERO_SCENES = [
  '/assets/mosques/mosque_3.jpg',
  '/assets/mosques/mosque_7.jpg',
  '/assets/mosques/mosque_6.jpg',
  '/assets/mosques/mosque_1.jpg',
];

const NIGHT_HERO_SCENES = [
  '/assets/mosques/mosque_4.jpg',
  '/assets/mosques/mosque_5.jpg',
  '/assets/mosques/mosque_8.jpg',
  '/assets/mosques/mosque_2.jpg',
];

interface PrayerTimesViewProps {
  city: CityLocation;
  todaySchedule: PrayerSchedule;
  weeklySchedules: PrayerSchedule[];
  settings: AppSettings;
  nextPrayer: NextPrayerInfo;
  activeIqamah: ActiveIqamahInfo | null;
  citySecondsSinceMidnight: number;
  cityClockLabel: string;
  isNight: boolean;
  qiblaDegrees: number;
  locating: boolean;
  locationNotice: string | null;
  onOpenCityPicker: () => void;
  onDetectLocation: () => void;
  onOpenQibla: () => void;
  onOpenDuas: (category?: DuaCategoryId) => void;
  onCycleAlert: (key: PrayerKey) => void;
  onToggleDuhaReminder: () => void;
}

const ALERT_MODE_LABEL: Record<AlertMode, string> = {
  adhan: 'الأذان مفعّل',
  silent: 'صامت',
};

export function PrayerTimesView({
  city,
  todaySchedule,
  weeklySchedules,
  settings,
  nextPrayer,
  activeIqamah,
  citySecondsSinceMidnight,
  cityClockLabel,
  isNight,
  qiblaDegrees,
  locating,
  locationNotice,
  onOpenCityPicker,
  onDetectLocation,
  onOpenQibla,
  onOpenDuas,
  onCycleAlert,
  onToggleDuhaReminder,
}: PrayerTimesViewProps) {
  const method =
    CALCULATION_METHODS.find((m) => m.id === settings.methodId) ?? CALCULATION_METHODS[0];
  const heroScenes = isNight ? NIGHT_HERO_SCENES : DAY_HERO_SCENES;
  const [sceneIndex, setSceneIndex] = useState(0);

  useEffect(() => {
    setSceneIndex(0);
    const id = window.setInterval(() => {
      if (document.hidden) return;
      setSceneIndex((prev) => (prev + 1) % heroScenes.length);
    }, 8500);
    return () => window.clearInterval(id);
  }, [isNight, heroScenes.length]);

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Sanctuary Hero Banner */}
      <section className="relative rounded-3xl overflow-hidden bg-[#10201d] min-h-[300px] sm:min-h-[380px] flex flex-col justify-between p-4 sm:p-8 lg:p-10 text-white">
        <img
          src={heroScenes[sceneIndex]}
          alt=""
          aria-hidden="true"
          draggable={false}
          referrerPolicy="no-referrer"
          decoding="async"
          className={`absolute inset-0 w-full h-full object-cover object-center pointer-events-none select-none transition-opacity duration-1000 ease-in-out opacity-100 z-[1] ${
            sceneIndex % 2 === 0 ? 'adhan-ken-burns' : 'adhan-ken-burns-alt'
          }`}
          style={{ willChange: 'transform, opacity', transform: 'translateZ(0)' }}
        />
        <div
          className="absolute inset-0 z-[2] bg-gradient-to-t from-[#091311]/92 via-[#0c1a17]/65 to-[#091311]/45 pointer-events-none"
          aria-hidden="true"
        />

        {/* Top row inside hero: Location & Dates (clean unboxed text metadata) */}
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <button
                type="button"
                onClick={onOpenCityPicker}
                className="group inline-flex items-center gap-2 text-white hover:text-[#d5ede6] transition-colors cursor-pointer"
              >
                <MapPin className="w-4 h-4 text-[#8fd4c3] shrink-0" />
                <span className="text-base sm:text-lg font-semibold">
                  {city.nameAr}
                  {city.wilayaCode ? (
                    <span className="text-white/75 font-normal mr-1.5 tabular-nums">
                      ({city.wilayaCode})
                    </span>
                  ) : null}
                </span>
                <span className="text-xs text-white/75 underline underline-offset-4 group-hover:text-white">
                  تغيير
                </span>
              </button>

              <button
                type="button"
                onClick={onDetectLocation}
                disabled={locating}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#b8ebe0] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-70"
              >
                <LocateFixed className="w-3.5 h-3.5 shrink-0" />
                <span>{locating ? 'جاري تحديد ولايتك...' : 'تحديد ولايتي تلقائياً'}</span>
              </button>
            </div>

            {(city.municipalityAr || city.cityDetailAr) && (
              <p className="text-[11px] sm:text-xs text-white/75 leading-snug">
                {formatDetailedLocationAr(city)}
              </p>
            )}

            {locationNotice && (
              <p
                className={`text-xs ${
                  locationNotice.startsWith('تم تحديد')
                    ? 'text-[#b8ebe0]'
                    : 'text-[#ffd9a8]'
                }`}
              >
                {locationNotice}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs sm:text-sm text-white/85">
              <span>{todaySchedule.hijriLabel}</span>
              <span aria-hidden="true" className="text-white/50">·</span>
              <span>{todaySchedule.gregorianLabel}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 text-sm text-white/90 tabular-nums shrink-0">
            <span>الساعة الآن {cityClockLabel}</span>
          </div>
        </div>

        {/* Center/Bottom dominant focal anchor: Next prayer countdown */}
        <div className="relative z-10 mt-6 sm:mt-10 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-5 sm:gap-6">
          <div className="space-y-2">
            <p className="text-xs sm:text-sm text-[#a8e0d2] font-medium">
              {nextPrayer.isTomorrow ? 'الصلاة القادمة غداً' : 'الصلاة القادمة'}
            </p>
            <div className="flex flex-wrap items-baseline gap-x-4 sm:gap-x-5 gap-y-1">
              <h1 className="font-display text-[clamp(2.35rem,11vw,3.75rem)] font-bold leading-none tracking-tight text-white">
                {PRAYER_LABELS[nextPrayer.key]}
              </h1>
              <span className="text-[clamp(1.3rem,5.8vw,1.875rem)] font-medium text-white/90 tabular-nums">
                {formatTimeDisplay(nextPrayer.timeHHMM, settings.timeFormat)}
              </span>
            </div>

            <div className="pt-1.5 sm:pt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-white/90">
              <span className="text-xs sm:text-sm text-white/80">يتبقى على الأذان</span>
              <span
                className="text-[clamp(1.3rem,6vw,1.875rem)] font-semibold tabular-nums tracking-wide text-white"
                dir="ltr"
              >
                {formatCountdown(nextPrayer.remainingSeconds)}
              </span>
            </div>

            {/* Subtle GPU-composited progress bar to next prayer */}
            <div className="w-full max-w-sm pt-2">
              <div className="h-1.5 w-full rounded-full bg-white/20 overflow-hidden">
                <div
                  className="h-full w-full bg-[#62c9b0] rounded-full transition-transform duration-500 ease-out origin-right will-change-transform"
                  style={{
                    transform: `scaleX(${Math.max(0.04, Math.min(1, nextPrayer.progressPercent / 100))})`,
                  }}
                />
              </div>
            </div>

            {activeIqamah ? (
              <p className="text-sm font-medium text-[#f5d896] pt-1 tabular-nums">
                الإقامة لصلاة {PRAYER_LABELS[activeIqamah.key]} بعد{' '}
                <span dir="ltr">{formatCountdown(activeIqamah.remainingSeconds)}</span>
                <span aria-hidden="true" className="mx-2 text-white/40">·</span>
                <span className="text-white/85">
                  {formatTimeDisplay(activeIqamah.iqamahTimeHHMM, settings.timeFormat)}
                </span>
              </p>
            ) : (
              settings.prePrayerEnabled &&
              nextPrayer.key !== 'Sunrise' &&
              !nextPrayer.isTomorrow &&
              nextPrayer.remainingSeconds <= settings.prePrayerMinutes * 60 && (
                <p className="text-sm font-medium text-[#9fe6d6] pt-1 tabular-nums">
                  اقترب وقت صلاة {PRAYER_LABELS[nextPrayer.key]}
                </p>
              )
            )}
          </div>

          <div className="flex flex-col items-start lg:items-end gap-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={onOpenQibla}
                className="min-h-[44px] px-4 sm:px-5 py-2.5 rounded-xl bg-white text-[#102923] hover:bg-[#eaf5f1] text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap transition-colors cursor-pointer"
              >
                <Compass className="w-4 h-4" />
                <span className="tabular-nums">القبلة {Math.round(qiblaDegrees)}°</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenDuas('after_salam')}
                className="min-h-[44px] px-4 py-2.5 rounded-xl bg-white/14 hover:bg-white/22 text-white border border-white/20 text-sm font-medium inline-flex items-center gap-2 whitespace-nowrap transition-colors cursor-pointer"
              >
                <BookOpen className="w-4 h-4" />
                <span>أدعية بعد الصلاة</span>
              </button>
            </div>
            <p className="text-xs text-white/75">
              الصوت الحالي:{' '}
              {AUDIO_PRESETS.find((p) => p.id === settings.audioPreset)?.labelAr ??
                'أذان الشيخ ياسر الدوسري'}
            </p>
          </div>
        </div>
      </section>

      {/* Main 2-column balanced desktop layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8 items-start">
        {/* Daily Schedule (Primary Column) */}
        <section className="lg:col-span-7 bg-white dark:bg-[#131a22] rounded-2xl border border-[#e6e4de] dark:border-[#202a34] overflow-hidden">
          <div className="px-4 sm:px-6 py-4 sm:py-5 border-b border-[#efede8] dark:border-[#1e2731] flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold text-[#16221f] dark:text-[#eef2f0]">
                مواقيت اليوم
              </h2>
              <p className="text-xs text-[#64726d] dark:text-[#91a0ac] mt-0.5">
                {method.shortAr}
                <span aria-hidden="true" className="mx-1.5">·</span>
                {todaySchedule.source === 'api' ? 'توقيت مباشر' : 'حساب فلكي محلي'}
              </p>
            </div>
            <p className="text-xs text-[#64726d] dark:text-[#91a0ac]">
              اضغط على زر التنبيه لتشغيل أو كتم أي صلاة
            </p>
          </div>

          <div className="divide-y divide-[#f0eee9] dark:divide-[#1d2732]">
            {PRAYER_ORDER.map((key) => {
              const adjustedTime = applyMinuteOffset(
                todaySchedule.timings[key],
                settings.offsets[key] || 0
              );
              const prayerSec = timeToSeconds(adjustedTime);
              const isNext = nextPrayer.key === key && !nextPrayer.isTomorrow;
              const isPassed = !isNext && prayerSec <= citySecondsSinceMidnight;
              const alertMode: AlertMode = settings.alerts[key] === 'silent' ? 'silent' : 'adhan';
              const alertLabel = ALERT_MODE_LABEL[alertMode];

              const duhaWindow =
                key === 'Sunrise'
                  ? computeDuhaWindow(
                      adjustedTime,
                      applyMinuteOffset(
                        todaySchedule.timings.Dhuhr,
                        settings.offsets.Dhuhr || 0
                      ),
                      settings.duhaMinutesAfterSunrise ?? 15
                    )
                  : null;
              const isDuhaActive =
                duhaWindow !== null &&
                citySecondsSinceMidnight >= duhaWindow.startSec &&
                citySecondsSinceMidnight < duhaWindow.endSec;
              const isDuhaPassed =
                duhaWindow !== null && citySecondsSinceMidnight >= duhaWindow.endSec;

              return (
                <Fragment key={key}>
                  <div
                    className={`px-4 sm:px-6 py-3.5 sm:py-4 min-h-[64px] sm:min-h-[68px] flex items-center justify-between gap-2.5 sm:gap-4 transition-colors ${
                      isNext
                        ? 'bg-[#0f5c4d]/7 dark:bg-[#2ea88e]/10'
                        : isPassed
                        ? 'opacity-65'
                        : 'hover:bg-[#faf9f6] dark:hover:bg-[#172029]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`text-base font-semibold ${
                            isNext
                              ? 'text-[#0f5c4d] dark:text-[#5ad4b8]'
                              : 'text-[#16221f] dark:text-[#eef2f0]'
                          }`}
                        >
                          {PRAYER_LABELS[key]}
                        </span>
                        {isNext && (
                          <span className="text-xs font-medium text-[#0f5c4d] dark:text-[#5ad4b8]">
                            القادمة
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#6a7772] dark:text-[#8b9ba7] mt-0.5 tabular-nums">
                        {PRAYER_SUBTITLES[key]}
                        {settings.iqamahEnabled && key !== 'Sunrise' && (
                          <>
                            <span aria-hidden="true" className="mx-1.5">·</span>
                            <span>
                              الإقامة{' '}
                              {formatTimeDisplay(
                                applyMinuteOffset(
                                  adjustedTime,
                                  settings.iqamahDelays[key as ObligatoryPrayerKey]
                                ),
                                settings.timeFormat
                              )}
                            </span>
                          </>
                        )}
                      </p>
                    </div>

                    <div className="flex items-center gap-2.5 sm:gap-4 shrink-0">
                      <span
                        className={`text-lg sm:text-xl font-semibold tabular-nums ${
                          isNext
                            ? 'text-[#0f5c4d] dark:text-[#5ad4b8]'
                            : 'text-[#16221f] dark:text-[#eef2f0]'
                        }`}
                      >
                        {formatTimeDisplay(adjustedTime, settings.timeFormat)}
                      </span>

                      <button
                        type="button"
                        onClick={() => onCycleAlert(key)}
                        title={`حالة التنبيه: ${alertLabel}`}
                        aria-label={`تغيير تنبيه صلاة ${PRAYER_LABELS[key]} (حالياً: ${alertLabel})`}
                        className={`min-h-[40px] px-3 rounded-xl inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                          alertMode === 'adhan'
                            ? 'bg-[#0f5c4d]/10 text-[#0f5c4d] dark:bg-[#2ea88e]/15 dark:text-[#66d9be]'
                            : 'bg-[#f2f1ec] text-[#6d7a75] dark:bg-[#1b242e] dark:text-[#8998a4]'
                        }`}
                      >
                        {alertMode === 'adhan' ? (
                          <Volume2 className="w-3.5 h-3.5" />
                        ) : (
                          <BellOff className="w-3.5 h-3.5" />
                        )}
                        <span className="hidden sm:inline">{alertLabel}</span>
                      </button>
                    </div>
                  </div>

                  {/* Duha Prayer Row (between Sunrise and Dhuhr) */}
                  {duhaWindow && (
                    <div
                      className={`px-4 sm:px-6 py-3.5 sm:py-4 min-h-[64px] sm:min-h-[68px] flex items-center justify-between gap-2.5 sm:gap-4 transition-colors ${
                        isDuhaActive
                          ? 'bg-[#9a7b3e]/9 dark:bg-[#d4af5a]/10'
                          : isDuhaPassed
                          ? 'opacity-65'
                          : 'bg-[#fcfbf8] dark:bg-[#111820] hover:bg-[#faf9f6] dark:hover:bg-[#172029]'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
                          <span
                            className={`text-base font-semibold inline-flex items-center gap-1.5 ${
                              isDuhaActive
                                ? 'text-[#8c6b2d] dark:text-[#ecc878]'
                                : 'text-[#16221f] dark:text-[#eef2f0]'
                            }`}
                          >
                            <Sun className="w-4 h-4 text-[#9a7b3e] dark:text-[#e6c47a] shrink-0" />
                            <span>صلاة الضحى</span>
                          </span>
                          <span className="text-xs font-medium text-[#9a7b3e] dark:text-[#e6c47a]">
                            {isDuhaActive ? 'وقتها الآن' : 'سُنّة'}
                          </span>
                        </div>
                        <p className="text-xs text-[#6a7772] dark:text-[#8b9ba7] mt-0.5 tabular-nums flex flex-wrap items-center gap-x-1.5">
                          <span>
                            حتى {formatTimeDisplay(duhaWindow.endHHMM, settings.timeFormat)}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>
                            الأفضل {formatTimeDisplay(duhaWindow.bestHHMM, settings.timeFormat)}
                          </span>
                          <span aria-hidden="true">·</span>
                          <button
                            type="button"
                            onClick={() => onOpenDuas('duha_duas')}
                            className="text-[#0f5c4d] dark:text-[#5ad4b8] font-medium hover:underline cursor-pointer"
                          >
                            أدعية الضحى
                          </button>
                        </p>
                      </div>

                      <div className="flex items-center gap-2.5 sm:gap-4 shrink-0">
                        <span
                          className={`text-lg sm:text-xl font-semibold tabular-nums ${
                            isDuhaActive
                              ? 'text-[#8c6b2d] dark:text-[#ecc878]'
                              : 'text-[#16221f] dark:text-[#eef2f0]'
                          }`}
                        >
                          {formatTimeDisplay(duhaWindow.startHHMM, settings.timeFormat)}
                        </span>

                        <button
                          type="button"
                          onClick={onToggleDuhaReminder}
                          title={
                            settings.duhaReminderEnabled
                              ? 'تذكير صلاة الضحى مفعّل'
                              : 'تذكير صلاة الضحى متوقف'
                          }
                          aria-label={`تغيير تذكير صلاة الضحى (حالياً: ${
                            settings.duhaReminderEnabled ? 'مفعّل' : 'صامت'
                          })`}
                          className={`min-h-[40px] px-3 rounded-xl inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                            settings.duhaReminderEnabled
                              ? 'bg-[#9a7b3e]/14 text-[#8a6a2e] dark:bg-[#d4af5a]/18 dark:text-[#edd08a]'
                              : 'bg-[#f2f1ec] text-[#6d7a75] dark:bg-[#1b242e] dark:text-[#8998a4]'
                          }`}
                        >
                          {settings.duhaReminderEnabled ? (
                            <Bell className="w-3.5 h-3.5" />
                          ) : (
                            <BellOff className="w-3.5 h-3.5" />
                          )}
                          <span className="hidden sm:inline">
                            {settings.duhaReminderEnabled ? 'التذكير مفعّل' : 'صامت'}
                          </span>
                        </button>
                      </div>
                    </div>
                  )}
                </Fragment>
              );
            })}
          </div>
        </section>

        {/* Weekly Schedule (Secondary Column) */}
        <section className="lg:col-span-5 bg-white dark:bg-[#131a22] rounded-2xl border border-[#e6e4de] dark:border-[#202a34] overflow-hidden">
          <div className="px-4 sm:px-6 py-4 sm:py-5 border-b border-[#efede8] dark:border-[#1e2731]">
            <h2 className="text-lg font-semibold text-[#16221f] dark:text-[#eef2f0]">
              مواقيت الأسبوع
            </h2>
            <p className="text-xs text-[#64726d] dark:text-[#91a0ac] mt-0.5">
              نظرة سريعة على الأيام السبعة القادمة في {city.nameAr}
            </p>
          </div>

          <div className="w-full overflow-hidden">
            <table className="w-full table-fixed text-right border-collapse">
              <colgroup>
                <col className="w-[21%]" />
                <col className="w-[15.8%]" />
                <col className="w-[15.8%]" />
                <col className="w-[15.8%]" />
                <col className="w-[15.8%]" />
                <col className="w-[15.8%]" />
              </colgroup>
              <thead>
                <tr className="border-b border-[#efede8] dark:border-[#1e2731] text-[clamp(10px,2.9vw,12px)] font-medium text-[#64726d] dark:text-[#8c9ca8]">
                  <th className="py-2.5 sm:py-3 pr-2.5 pl-0.5 sm:pr-4 sm:pl-1.5 font-medium truncate">اليوم</th>
                  <th className="py-2.5 sm:py-3 px-0.5 sm:px-1.5 font-medium text-center truncate">الفجر</th>
                  <th className="py-2.5 sm:py-3 px-0.5 sm:px-1.5 font-medium text-center truncate">الظهر</th>
                  <th className="py-2.5 sm:py-3 px-0.5 sm:px-1.5 font-medium text-center truncate">العصر</th>
                  <th className="py-2.5 sm:py-3 px-0.5 sm:px-1.5 font-medium text-center truncate">المغرب</th>
                  <th className="py-2.5 sm:py-3 pl-2.5 pr-0.5 sm:pl-4 sm:pr-1.5 font-medium text-center truncate">العشاء</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f2f0eb] dark:divide-[#1c2630] text-[clamp(10px,2.85vw,12px)]">
                {weeklySchedules.map((day, index) => {
                  const isToday = index === 0;
                  const shortDay = day.gregorianLabel.split('،')[0] || day.dateKey;
                  const shortDate = day.dateKey.slice(5).replace('-', '/');

                  return (
                    <tr
                      key={day.dateKey}
                      className={
                        isToday
                          ? 'bg-[#0f5c4d]/6 dark:bg-[#2ea88e]/10 font-medium'
                          : 'hover:bg-[#faf9f6] dark:hover:bg-[#172029]'
                      }
                    >
                      <td className="py-2.5 sm:py-3.5 pr-2.5 pl-0.5 sm:pr-4 sm:pl-1.5 overflow-hidden">
                        <div className="text-[#16221f] dark:text-[#eef2f0] truncate">
                          {isToday ? 'اليوم' : shortDay}
                        </div>
                        <div className="text-[clamp(9px,2.35vw,11px)] text-[#6d7a75] dark:text-[#8a99a5] tabular-nums whitespace-nowrap">
                          {shortDate}
                        </div>
                      </td>
                      {(['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'] as const).map((pKey, pIdx) => {
                        const hhmm = applyMinuteOffset(day.timings[pKey], settings.offsets[pKey] || 0);
                        const compactTime =
                          settings.timeFormat === '12h'
                            ? formatTimeDisplay(hhmm, '12h').replace(/\s*[صم]$/, '')
                            : hhmm;
                        return (
                          <td
                            key={pKey}
                            className={`py-2.5 sm:py-3.5 ${
                              pIdx === 4 ? 'pl-2.5 pr-0.5 sm:pl-4 sm:pr-1' : 'px-0.5 sm:px-1'
                            } text-center tabular-nums whitespace-nowrap text-[#2c3b36] dark:text-[#d5e0dc]`}
                          >
                            {compactTime}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
