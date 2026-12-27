import { useEffect, useRef, useState } from 'react';
import {
  AlarmClock,
  Bell,
  Clock,
  Layers,
  Maximize2,
  Music2,
  RefreshCw,
  Square,
  Volume2,
  X,
} from 'lucide-react';
import { APP_VERSION } from '../data/changelog';
import { CALCULATION_METHODS, getRegionalFirstAdhanDelays } from '../data/cities';
import {
  AUDIO_PRESETS,
  DUA_PRESETS,
  FAJR_ALARM_PRESETS,
  IQAMAH_PRESETS,
} from '../lib/adhanAudio';
import {
  hasNativeAlarmRingtonePicker,
  hasNativeFullScreenControl,
  hasNativeOverlayControl,
  hasNativeUpdater,
  isFullScreenIntentGranted,
  isOverlayPermissionGranted,
  pickNativeAlarmRingtone,
  requestFullScreenIntentPermission,
  requestOverlayPermission,
  triggerNativeUpdateCheck,
} from '../lib/deviceBridge';
import { PRAYER_LABELS, PRAYER_ORDER } from '../lib/prayerCalc';
import type {
  AppSettings,
  AudioPresetId,
  CityLocation,
  DuaPresetId,
  FajrAlarmSoundId,
  IqamahPresetId,
  ObligatoryPrayerKey,
  PrayerKey,
} from '../types';

const OBLIGATORY_PRAYERS: ObligatoryPrayerKey[] = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
const PRE_PRAYER_OPTIONS = [5, 10, 15, 20, 30];
const FAJR_ALARM_OPTIONS = [15, 30, 45, 60, 90];
const FAJR_FIRST_ADHAN_OPTIONS = [10, 15, 20, 30, 45, 60];
const JUMUAH_FIRST_ADHAN_OPTIONS = [15, 20, 30, 45, 60];
const DUHA_OFFSET_OPTIONS = [15, 20, 30, 45];

type SettingsSection = 'adhan' | 'times' | 'alerts';

const SECTION_TABS: { id: SettingsSection; label: string; icon: typeof Volume2 }[] = [
  { id: 'adhan', label: 'الأذان', icon: Volume2 },
  { id: 'times', label: 'المواقيت', icon: Clock },
  { id: 'alerts', label: 'التنبيهات', icon: Bell },
];

interface SettingsModalProps {
  open: boolean;
  settings: AppSettings;
  city: CityLocation;
  isPlayingAudio: boolean;
  onClose: () => void;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onUpdateOffset: (key: PrayerKey, value: number) => void;
  onUpdateIqamahDelay: (key: ObligatoryPrayerKey, value: number) => void;
  onOpenCityPicker: () => void;
  onPreviewAudio: (presetId?: AudioPresetId) => void;
  onPreviewDua: (duaId: DuaPresetId) => void;
  onPreviewIqamah: (iqamahId: IqamahPresetId) => void;
  onPreviewFajrAlarm: (soundId?: FajrAlarmSoundId) => void;
  onStopAudio: () => void;
  onTestReminder: (kind: 'pre' | 'dua' | 'iqamah') => void;
}

export function SettingsModal({
  open,
  settings,
  city,
  isPlayingAudio,
  onClose,
  onUpdateSettings,
  onUpdateOffset,
  onUpdateIqamahDelay,
  onOpenCityPicker,
  onPreviewAudio,
  onPreviewDua,
  onPreviewIqamah,
  onPreviewFajrAlarm,
  onStopAudio,
  onTestReminder,
}: SettingsModalProps) {
  const regionalFirstAdhan = getRegionalFirstAdhanDelays(city);
  const [section, setSection] = useState<SettingsSection>('adhan');
  const sectionIdx = SECTION_TABS.findIndex((t) => t.id === section);
  // Reverse visual slide order to match RTL tab bar: [التنبيهات (2), المواقيت (1), الأذان (0)]
  const trackPos = SECTION_TABS.length - 1 - sectionIdx;
  const touchStartRef = useRef<{ x: number; y: number; active: boolean } | null>(null);
  const [dragOffsetPx, setDragOffsetPx] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [fullScreenGranted, setFullScreenGranted] = useState<boolean>(() =>
    isFullScreenIntentGranted()
  );
  const [overlayGranted, setOverlayGranted] = useState<boolean>(() =>
    isOverlayPermissionGranted()
  );

  useEffect(() => {
    if (!open || (!hasNativeFullScreenControl() && !hasNativeOverlayControl())) return;
    const refresh = () => {
      setFullScreenGranted(isFullScreenIntentGranted());
      setOverlayGranted(isOverlayPermissionGranted());
    };
    refresh();
    window.addEventListener('focus', refresh);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      window.removeEventListener('focus', refresh);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [open]);

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    const t = e.touches[0];
    if (!t) return;
    touchStartRef.current = { x: t.clientX, y: t.clientY, active: false };
    setDragging(false);
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    const start = touchStartRef.current;
    const t = e.touches[0];
    if (!start || !t) return;
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (!start.active) {
      if (Math.abs(dx) > 14 && Math.abs(dx) > Math.abs(dy) * 1.25) {
        start.active = true;
        setDragging(true);
      } else if (Math.abs(dy) > 12) {
        touchStartRef.current = null;
        return;
      } else {
        return;
      }
    }
    // Gentle resistance at edges (rightmost tab = 0 pulling left, leftmost tab = last pulling right)
    const atStart = sectionIdx === 0 && dx < 0;
    const atEnd = sectionIdx === SECTION_TABS.length - 1 && dx > 0;
    setDragOffsetPx(atStart || atEnd ? dx * 0.28 : dx);
  };

  const handleTouchEnd = () => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (start?.active) {
      if (dragOffsetPx > 52 && sectionIdx < SECTION_TABS.length - 1) {
        setSection(SECTION_TABS[sectionIdx + 1].id);
      } else if (dragOffsetPx < -52 && sectionIdx > 0) {
        setSection(SECTION_TABS[sectionIdx - 1].id);
      }
    }
    setDragging(false);
    setDragOffsetPx(0);
  };

  // Lock background page completely while Settings is open (prevents Android WebView scroll bleed-through)
  useEffect(() => {
    if (!open) return;
    const scrollY = window.scrollY || window.pageYOffset || 0;
    const body = document.body;
    const html = document.documentElement;
    const prevBodyOverflow = body.style.overflow;
    const prevBodyPosition = body.style.position;
    const prevBodyTop = body.style.top;
    const prevBodyLeft = body.style.left;
    const prevBodyRight = body.style.right;
    const prevBodyWidth = body.style.width;
    const prevHtmlOverflow = html.style.overflow;
    const prevHtmlOverscroll = html.style.overscrollBehavior;

    html.style.overflow = 'hidden';
    html.style.overscrollBehavior = 'none';
    body.style.overflow = 'hidden';
    body.style.position = 'fixed';
    body.style.top = `-${scrollY}px`;
    body.style.left = '0';
    body.style.right = '0';
    body.style.width = '100%';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      html.style.overflow = prevHtmlOverflow;
      html.style.overscrollBehavior = prevHtmlOverscroll;
      body.style.overflow = prevBodyOverflow;
      body.style.position = prevBodyPosition;
      body.style.top = prevBodyTop;
      body.style.left = prevBodyLeft;
      body.style.right = prevBodyRight;
      body.style.width = prevBodyWidth;
      window.scrollTo(0, scrollY);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/62 sm:backdrop-blur-xs p-0 sm:p-4 touch-none overscroll-none"
      role="dialog"
      aria-modal="true"
      aria-label="إعدادات التطبيق"
      onClick={onClose}
      onWheel={(e) => e.stopPropagation()}
    >
      <div
        className="w-full max-w-2xl h-[86dvh] sm:h-[82vh] max-h-[760px] bg-white dark:bg-[#131a22] text-[#16221f] dark:text-[#eef2f0] rounded-t-3xl sm:rounded-2xl border border-[#e6e4de] dark:border-[#222c37] shadow-2xl flex flex-col overflow-hidden touch-auto overscroll-contain pointer-events-auto"
        onClick={(e) => e.stopPropagation()}
        onTouchStart={(e) => e.stopPropagation()}
        onTouchMove={(e) => e.stopPropagation()}
        onWheel={(e) => e.stopPropagation()}
      >
        <div className="sm:hidden w-10 h-1.5 bg-[#d5d2c9] dark:bg-[#313e4c] rounded-full mx-auto mt-3" />

        {/* Header */}
        <div className="flex items-center justify-between px-5 sm:px-6 pt-4 pb-3 border-b border-[#eceae4] dark:border-[#202a34]">
          <h2 className="text-lg font-semibold">الإعدادات</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#4a5753] dark:text-[#a2b0bc] hover:bg-[#f2f1ec] dark:hover:bg-[#1c2630] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Grouped Section Switcher */}
        <div
          className="px-3.5 sm:px-6 py-2.5 sm:py-3 border-b border-[#eceae4] dark:border-[#202a34] bg-[#fafaf7] dark:bg-[#10161d]"
          role="tablist"
          aria-label="أقسام الإعدادات"
        >
          <div className="grid grid-cols-3 gap-1 sm:gap-1.5 p-1 bg-[#f0eee8] dark:bg-[#0b1015] rounded-xl">
            {SECTION_TABS.map((tab) => {
              const Icon = tab.icon;
              const active = section === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSection(tab.id)}
                  className={`min-h-[40px] flex items-center justify-center gap-1 sm:gap-1.5 px-1 sm:px-2 rounded-lg text-[clamp(11px,3vw,14px)] font-medium whitespace-nowrap truncate transition-colors cursor-pointer ${
                    active
                      ? 'bg-white dark:bg-[#1b2530] text-[#0f5c4d] dark:text-[#5ad4b8] shadow-xs'
                      : 'text-[#61706b] dark:text-[#8fa0ac] hover:text-[#16221f] dark:hover:text-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                  <span className="truncate">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Section Body — supports smooth horizontal touch-swipe between tabs */}
        <div
          dir="ltr"
          className="flex-1 min-h-0 overflow-hidden overscroll-contain touch-pan-y"
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          onTouchCancel={handleTouchEnd}
        >
          <div
            className={`flex h-full w-[300%] will-change-transform ${
              dragging ? '' : 'transition-transform duration-[340ms] ease-[cubic-bezier(0.22,1,0.36,1)]'
            }`}
            style={{
              transform: `translate3d(calc(-${trackPos * (100 / 3)}% + ${dragOffsetPx}px), 0, 0)`,
            }}
          >
            {/* TAB 1: الأذان والمؤذن */}
            <div dir="rtl" className="order-3 shrink-0 basis-1/3 w-1/3 min-w-0 h-full overflow-y-auto overscroll-contain touch-pan-y [-webkit-overflow-scrolling:touch] px-4 sm:px-6 py-4 sm:py-5 pb-safe">
              <div className="space-y-6">
              <section className="space-y-3">
                <div>
                  <h3 className="text-sm font-semibold text-[#16221f] dark:text-[#eef2f0]">
                    صوت الأذان
                  </h3>
                  <p className="text-xs text-[#64726d] dark:text-[#91a0ac] mt-0.5">
                    اضغط على أي مؤذن لاختياره وتشغيله مباشرة، وأضغط مرة أخرى لإيقافه
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {AUDIO_PRESETS.map((preset) => {
                    const active = settings.audioPreset === preset.id;
                    const playingThis = active && isPlayingAudio;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => {
                          if (playingThis) {
                            onStopAudio();
                            return;
                          }
                          onUpdateSettings({ audioPreset: preset.id as AudioPresetId });
                          onPreviewAudio(preset.id as AudioPresetId);
                        }}
                        className={`flex items-center justify-between gap-3 text-right px-4 py-3 rounded-xl border transition-colors cursor-pointer ${
                          active
                            ? 'border-[#0f5c4d] dark:border-[#36b59a] bg-[#0f5c4d]/8 dark:bg-[#2ea88e]/12'
                            : 'border-[#e8e6df] dark:border-[#222c37] hover:bg-[#f6f5f1] dark:hover:bg-[#18212b]'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-[#16221f] dark:text-[#eef2f0]">
                            {preset.labelAr}
                          </div>
                          <div className="text-[11px] text-[#66746f] dark:text-[#8ea0ac] mt-0.5">
                            {preset.subtitleAr}
                          </div>
                        </div>
                        {playingThis ? (
                          <Square className="w-3.5 h-3.5 shrink-0 text-[#0f5c4d] dark:text-[#5ad4b8]" />
                        ) : (
                          <Volume2
                            className={`w-4 h-4 shrink-0 ${
                              active
                                ? 'text-[#0f5c4d] dark:text-[#5ad4b8]'
                                : 'text-[#8b9893] dark:text-[#6e7e8a]'
                            }`}
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              </section>
              </div>
            </div>

            {/* TAB 2: المواقيت والموقع */}
            <div dir="rtl" className="order-2 shrink-0 basis-1/3 w-1/3 min-w-0 h-full overflow-y-auto overscroll-contain touch-pan-y [-webkit-overflow-scrolling:touch] px-4 sm:px-6 py-4 sm:py-5 pb-safe">
              <div className="space-y-6">
              <section className="space-y-3">
                <h3 className="text-sm font-semibold text-[#16221f] dark:text-[#eef2f0]">
                  الموقع الجغرافي
                </h3>

                <div className="flex items-center justify-between gap-4 py-2">
                  <div>
                    <div className="text-sm font-medium">المدينة الحالية</div>
                    <div className="text-xs text-[#64726d] dark:text-[#91a0ac]">
                      {city.nameAr} · {city.countryAr}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenCityPicker();
                    }}
                    className="px-4 py-2 rounded-xl bg-[#f3f2ed] hover:bg-[#e8e6df] dark:bg-[#1c2630] dark:hover:bg-[#25323f] text-xs font-medium whitespace-nowrap transition-colors cursor-pointer"
                  >
                    تغيير المدينة
                  </button>
                </div>
              </section>

              <section className="space-y-4 pt-4 border-t border-[#f0eee9] dark:border-[#1d2732]">
                <h3 className="text-sm font-semibold text-[#16221f] dark:text-[#eef2f0]">
                  طريقة حساب المواقيت
                </h3>
                <div className="space-y-3">
                  <label className="block">
                    <span className="text-xs text-[#64726d] dark:text-[#91a0ac] block mb-1.5">
                      الجهة المعتمدة
                    </span>
                    <select
                      value={settings.methodId}
                      onChange={(e) => onUpdateSettings({ methodId: Number(e.target.value) })}
                      className="w-full h-11 px-3 rounded-xl bg-[#f4f3ef] dark:bg-[#0d1319] border border-[#e6e4de] dark:border-[#25303c] text-sm focus:outline-none focus:border-[#0f5c4d] dark:focus:border-[#36b59a]"
                    >
                      {CALCULATION_METHODS.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.nameAr}
                        </option>
                      ))}
                    </select>
                  </label>

                  <div className="flex items-center justify-between gap-4 py-1">
                    <div>
                      <div className="text-sm font-medium">حساب صلاة العصر</div>
                      <div className="text-xs text-[#64726d] dark:text-[#91a0ac]">
                        المذهب المالكي والشافعي والحنبلي هو المعتمد في الجزائر
                      </div>
                    </div>
                    <div className="inline-flex p-1 bg-[#f2f1ec] dark:bg-[#0d1319] rounded-xl shrink-0">
                      <button
                        type="button"
                        onClick={() => onUpdateSettings({ asrSchool: 0 })}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                          settings.asrSchool === 0
                            ? 'bg-white dark:bg-[#1b242e] text-[#16221f] dark:text-white shadow-xs'
                            : 'text-[#61706b] dark:text-[#8fa0ac]'
                        }`}
                      >
                        الجمهور
                      </button>
                      <button
                        type="button"
                        onClick={() => onUpdateSettings({ asrSchool: 1 })}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                          settings.asrSchool === 1
                            ? 'bg-white dark:bg-[#1b242e] text-[#16221f] dark:text-white shadow-xs'
                            : 'text-[#61706b] dark:text-[#8fa0ac]'
                        }`}
                      >
                        الحنفي
                      </button>
                    </div>
                  </div>
                </div>
              </section>

              <section className="space-y-3 pt-4 border-t border-[#f0eee9] dark:border-[#1d2732]">
                <div>
                  <h3 className="text-sm font-semibold text-[#16221f] dark:text-[#eef2f0]">
                    تعديل يدوي للدقائق
                  </h3>
                  <p className="text-xs text-[#64726d] dark:text-[#91a0ac] mt-0.5">
                    لمطابقة التوقيت بدقة تامة مع مسجد منطقتك (±30 دقيقة)
                  </p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {PRAYER_ORDER.map((key) => {
                    const val = settings.offsets[key] || 0;
                    return (
                      <div
                        key={key}
                        className="flex items-center justify-between px-3 py-2 rounded-xl bg-[#f6f5f1] dark:bg-[#0e151b]"
                      >
                        <span className="text-xs font-medium">{PRAYER_LABELS[key]}</span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onUpdateOffset(key, Math.max(-30, val - 1))}
                            aria-label={`إنقاص دقيقة لـ ${PRAYER_LABELS[key]}`}
                            className="w-7 h-7 rounded-lg bg-white dark:bg-[#1b242e] text-xs font-bold hover:bg-[#ebe9e2] dark:hover:bg-[#26323f] cursor-pointer"
                          >
                            −
                          </button>
                          <span className="text-xs tabular-nums w-7 text-center font-medium">
                            {val > 0 ? `+${val}` : val}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateOffset(key, Math.min(30, val + 1))}
                            aria-label={`زيادة دقيقة لـ ${PRAYER_LABELS[key]}`}
                            className="w-7 h-7 rounded-lg bg-white dark:bg-[#1b242e] text-xs font-bold hover:bg-[#ebe9e2] dark:hover:bg-[#26323f] cursor-pointer"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
              </div>
            </div>

            {/* TAB 3: التنبيهات والدعاء والإقامة */}
            <div dir="rtl" className="order-1 shrink-0 basis-1/3 w-1/3 min-w-0 h-full overflow-y-auto overscroll-contain touch-pan-y [-webkit-overflow-scrolling:touch] px-4 sm:px-6 py-4 sm:py-5 pb-safe">
              <div className="space-y-5">
              {/* Pre-prayer approaching reminder */}
              <section className="space-y-3 pb-5 border-b border-[#f0eee9] dark:border-[#1d2732]">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <div className="text-sm font-medium">تنبيه قبل دخول وقت الصلاة</div>
                    <div className="text-xs text-[#64726d] dark:text-[#91a0ac]">
                      تسجيل صوتي خاص بكل صلاة «اقتربت صلاة ...» قبل الأذان
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onTestReminder('pre')}
                      className="px-3.5 py-1.5 rounded-xl bg-[#f3f2ed] hover:bg-[#e8e6df] dark:bg-[#1c2630] dark:hover:bg-[#25323f] text-xs font-medium whitespace-nowrap cursor-pointer"
                    >
                      تجربة
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-xs text-[#64726d] dark:text-[#91a0ac] ml-2">
                    قبل الأذان بـ:
                  </span>
                  {PRE_PRAYER_OPTIONS.map((mins) => {
                    const active = settings.prePrayerMinutes === mins;
                    return (
                      <button
                        key={mins}
                        type="button"
                        onClick={() => onUpdateSettings({ prePrayerMinutes: mins })}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium tabular-nums whitespace-nowrap transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#0f5c4d]/12 text-[#0f5c4d] dark:bg-[#2ea88e]/18 dark:text-[#66d9be]'
                            : 'bg-[#f4f3ef] text-[#5d6b66] hover:bg-[#ebe9e2] dark:bg-[#172029] dark:text-[#9aa9b5]'
                        }`}
                      >
                        {mins} د
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* Optional Fajr Wake-up Alarm (Phone Alarm Stream + Non-Adhan Sounds) */}
              <section className="space-y-3 pb-5 border-b border-[#f0eee9] dark:border-[#1d2732]">
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-sm font-medium flex items-center gap-1.5">
                      <AlarmClock className="w-4 h-4 text-[#0f5c4d] dark:text-[#66d9be]" />
                      <span>منبه الفجر</span>
                    </div>
                    <div className="text-xs text-[#64726d] dark:text-[#91a0ac]">
                      يعمل مع منبه الهاتف (بصوت منبه مستقل دون أذان حتى في الوضع الصامت)
                    </div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={settings.fajrAlarmEnabled}
                    aria-label="تفعيل منبه الفجر"
                    onClick={() =>
                      onUpdateSettings({ fajrAlarmEnabled: !settings.fajrAlarmEnabled })
                    }
                    className={`relative w-12 h-7 rounded-full transition-colors shrink-0 cursor-pointer ${
                      settings.fajrAlarmEnabled
                        ? 'bg-[#0f5c4d] dark:bg-[#2ea88e]'
                        : 'bg-[#d8d5cc] dark:bg-[#2a3744]'
                    }`}
                  >
                    <span
                      className={`absolute top-1 w-5 h-5 rounded-full bg-white shadow-xs transition-all ${
                        settings.fajrAlarmEnabled ? 'right-1' : 'right-6'
                      }`}
                    />
                  </button>
                </div>

                {settings.fajrAlarmEnabled && (
                  <div className="space-y-3 pt-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-xs text-[#64726d] dark:text-[#91a0ac] ml-2">
                        قبل الفجر بـ:
                      </span>
                      {FAJR_ALARM_OPTIONS.map((mins) => {
                        const active = settings.fajrAlarmMinutesBefore === mins;
                        return (
                          <button
                            key={mins}
                            type="button"
                            onClick={() => onUpdateSettings({ fajrAlarmMinutesBefore: mins })}
                            className={`px-3 py-1.5 rounded-lg text-xs font-medium tabular-nums whitespace-nowrap transition-colors cursor-pointer ${
                              active
                                ? 'bg-[#0f5c4d]/12 text-[#0f5c4d] dark:bg-[#2ea88e]/18 dark:text-[#66d9be]'
                                : 'bg-[#f4f3ef] text-[#5d6b66] hover:bg-[#ebe9e2] dark:bg-[#172029] dark:text-[#9aa9b5]'
                            }`}
                          >
                            {mins} د
                          </button>
                        );
                      })}
                    </div>

                    {/* Alarm Sound Selector (Phone Alarm + Bundled Non-Adhan Tones) */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-medium text-[#52605b] dark:text-[#9aa9b5]">
                          نغمة منبه الفجر
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            isPlayingAudio
                              ? onStopAudio()
                              : onPreviewFajrAlarm(settings.fajrAlarmSound)
                          }
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#0f5c4d]/10 hover:bg-[#0f5c4d]/16 dark:bg-[#2ea88e]/15 dark:hover:bg-[#2ea88e]/22 text-[#0f5c4d] dark:text-[#66d9be] text-[11px] font-medium transition-colors cursor-pointer"
                        >
                          {isPlayingAudio ? (
                            <>
                              <Square className="w-3 h-3 fill-current" />
                              <span>إيقاف</span>
                            </>
                          ) : (
                            <>
                              <Volume2 className="w-3.5 h-3.5" />
                              <span>تجربة المنبه</span>
                            </>
                          )}
                        </button>
                      </div>

                      <div className="grid grid-cols-1 gap-1.5">
                        {FAJR_ALARM_PRESETS.map((preset) => {
                          const selected =
                            (settings.fajrAlarmSound ?? 'system_alarm') === preset.id;
                          const subtitle =
                            preset.id === 'system_alarm' && settings.fajrAlarmCustomTitle
                              ? `النغمة المختارة من الهاتف: ${settings.fajrAlarmCustomTitle}`
                              : preset.subtitleAr;
                          return (
                            <div
                              key={preset.id}
                              className={`flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl border transition-colors ${
                                selected
                                  ? 'bg-[#0f5c4d]/10 border-[#0f5c4d]/35 dark:bg-[#2ea88e]/14 dark:border-[#2ea88e]/40'
                                  : 'bg-[#f8f7f3] border-[#eceae3] hover:bg-[#f2f0ea] dark:bg-[#151e27] dark:border-[#202c38] dark:hover:bg-[#19242f]'
                              }`}
                            >
                              <button
                                type="button"
                                onClick={() =>
                                  onUpdateSettings({ fajrAlarmSound: preset.id })
                                }
                                className="flex-1 min-w-0 text-right cursor-pointer"
                              >
                                <div className="text-xs font-semibold text-[#16221f] dark:text-[#eef2f0] truncate">
                                  {preset.labelAr}
                                </div>
                                <div className="text-[11px] text-[#64726d] dark:text-[#91a0ac] truncate mt-0.5">
                                  {subtitle}
                                </div>
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  onUpdateSettings({ fajrAlarmSound: preset.id });
                                  onPreviewFajrAlarm(preset.id);
                                }}
                                aria-label={`تجربة ${preset.labelAr}`}
                                className="w-8 h-8 rounded-lg bg-white/80 dark:bg-[#1d2935] border border-[#e3e1da] dark:border-[#283746] text-[#0f5c4d] dark:text-[#66d9be] flex items-center justify-center shrink-0 hover:bg-white dark:hover:bg-[#233240] transition-colors cursor-pointer"
                              >
                                <Volume2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          );
                        })}
                      </div>

                      {hasNativeAlarmRingtonePicker() &&
                        (settings.fajrAlarmSound ?? 'system_alarm') === 'system_alarm' && (
                          <button
                            type="button"
                            onClick={() =>
                              pickNativeAlarmRingtone(settings.fajrAlarmCustomUri || '')
                            }
                            className="w-full min-h-[40px] px-3 py-2 rounded-xl bg-[#f4f3ef] hover:bg-[#eae8e0] dark:bg-[#172029] dark:hover:bg-[#1e2a36] border border-[#e5e2d9] dark:border-[#243240] text-xs font-medium text-[#1b2c27] dark:text-[#dbe6e3] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                          >
                            <Music2 className="w-3.5 h-3.5 text-[#0f5c4d] dark:text-[#66d9be]" />
                            <span>
                              {settings.fajrAlarmCustomTitle
                                ? `تغيير نغمة الهاتف (${settings.fajrAlarmCustomTitle})`
                                : 'اختيار نغمة من منبهات الهاتف'}
                            </span>
                          </button>
                        )}
                    </div>
                  </div>
                )}
              </section>

              {/* Optional Fajr First Adhan (Second Adhan is the main Fajr Adhan) */}
              <section className="space-y-3 pb-5 border-b border-[#f0eee9] dark:border-[#1d2732]">
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-sm font-medium">الأذان الأول للفجر</div>
                    <div className="text-xs text-[#64726d] dark:text-[#91a0ac]">
                      مضبوط تلقائياً حسب منطقة {city.countryAr} ({regionalFirstAdhan.fajrFirst} د) · قابل للتعديل
                    </div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={settings.fajrFirstAdhanEnabled}
                    aria-label="تفعيل الأذان الأول للفجر"
                    onClick={() =>
                      onUpdateSettings({
                        fajrFirstAdhanEnabled: !settings.fajrFirstAdhanEnabled,
                      })
                    }
                    className={`relative w-12 h-7 rounded-full transition-colors shrink-0 cursor-pointer ${
                      settings.fajrFirstAdhanEnabled
                        ? 'bg-[#0f5c4d] dark:bg-[#2ea88e]'
                        : 'bg-[#d8d5cc] dark:bg-[#2a3744]'
                    }`}
                  >
                    <span
                      className={`absolute top-1 w-5 h-5 rounded-full bg-white shadow-xs transition-all ${
                        settings.fajrFirstAdhanEnabled ? 'right-1' : 'right-6'
                      }`}
                    />
                  </button>
                </div>

                {settings.fajrFirstAdhanEnabled && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-xs text-[#64726d] dark:text-[#91a0ac] ml-2">
                      قبل الأذان الثاني بـ:
                    </span>
                    {FAJR_FIRST_ADHAN_OPTIONS.map((mins) => {
                      const active = settings.fajrFirstAdhanMinutesBefore === mins;
                      return (
                        <button
                          key={mins}
                          type="button"
                          onClick={() =>
                            onUpdateSettings({ fajrFirstAdhanMinutesBefore: mins })
                          }
                          className={`px-3 py-1.5 rounded-lg text-xs font-medium tabular-nums whitespace-nowrap transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#0f5c4d]/12 text-[#0f5c4d] dark:bg-[#2ea88e]/18 dark:text-[#66d9be]'
                              : 'bg-[#f4f3ef] text-[#5d6b66] hover:bg-[#ebe9e2] dark:bg-[#172029] dark:text-[#9aa9b5]'
                          }`}
                        >
                          {mins} د
                        </button>
                      );
                    })}
                  </div>
                )}
              </section>

              {/* Optional Friday (Jumu'ah) First Adhan (Second Adhan is the main Jumu'ah Adhan) */}
              <section className="space-y-3 pb-5 border-b border-[#f0eee9] dark:border-[#1d2732]">
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-sm font-medium">الأذان الأول لصلاة الجمعة</div>
                    <div className="text-xs text-[#64726d] dark:text-[#91a0ac]">
                      مضبوط تلقائياً حسب منطقة {city.countryAr} ({regionalFirstAdhan.jumuahFirst} د) · قابل للتعديل
                    </div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={settings.jumuahFirstAdhanEnabled}
                    aria-label="تفعيل الأذان الأول لصلاة الجمعة"
                    onClick={() =>
                      onUpdateSettings({
                        jumuahFirstAdhanEnabled: !settings.jumuahFirstAdhanEnabled,
                      })
                    }
                    className={`relative w-12 h-7 rounded-full transition-colors shrink-0 cursor-pointer ${
                      settings.jumuahFirstAdhanEnabled
                        ? 'bg-[#0f5c4d] dark:bg-[#2ea88e]'
                        : 'bg-[#d8d5cc] dark:bg-[#2a3744]'
                    }`}
                  >
                    <span
                      className={`absolute top-1 w-5 h-5 rounded-full bg-white shadow-xs transition-all ${
                        settings.jumuahFirstAdhanEnabled ? 'right-1' : 'right-6'
                      }`}
                    />
                  </button>
                </div>

                {settings.jumuahFirstAdhanEnabled && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-xs text-[#64726d] dark:text-[#91a0ac] ml-2">
                      قبل الأذان الثاني بـ:
                    </span>
                    {JUMUAH_FIRST_ADHAN_OPTIONS.map((mins) => {
                      const active = settings.jumuahFirstAdhanMinutesBefore === mins;
                      return (
                        <button
                          key={mins}
                          type="button"
                          onClick={() =>
                            onUpdateSettings({ jumuahFirstAdhanMinutesBefore: mins })
                          }
                          className={`px-3 py-1.5 rounded-lg text-xs font-medium tabular-nums whitespace-nowrap transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#0f5c4d]/12 text-[#0f5c4d] dark:bg-[#2ea88e]/18 dark:text-[#66d9be]'
                              : 'bg-[#f4f3ef] text-[#5d6b66] hover:bg-[#ebe9e2] dark:bg-[#172029] dark:text-[#9aa9b5]'
                          }`}
                        >
                          {mins} د
                        </button>
                      );
                    })}
                  </div>
                )}
              </section>

              {/* Optional Duha Prayer Reminder */}
              <section className="space-y-3 pb-5 border-b border-[#f0eee9] dark:border-[#1d2732]">
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-sm font-medium">تذكير صلاة الضحى</div>
                    <div className="text-xs text-[#64726d] dark:text-[#91a0ac]">
                      تنبيه لطيف عند دخول وقت صلاة الضحى بعد الشروق
                    </div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={settings.duhaReminderEnabled}
                    aria-label="تفعيل تذكير صلاة الضحى"
                    onClick={() =>
                      onUpdateSettings({
                        duhaReminderEnabled: !settings.duhaReminderEnabled,
                      })
                    }
                    className={`relative w-12 h-7 rounded-full transition-colors shrink-0 cursor-pointer ${
                      settings.duhaReminderEnabled
                        ? 'bg-[#0f5c4d] dark:bg-[#2ea88e]'
                        : 'bg-[#d8d5cc] dark:bg-[#2a3744]'
                    }`}
                  >
                    <span
                      className={`absolute top-1 w-5 h-5 rounded-full bg-white shadow-xs transition-all ${
                        settings.duhaReminderEnabled ? 'right-1' : 'right-6'
                      }`}
                    />
                  </button>
                </div>

                {settings.duhaReminderEnabled && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-xs text-[#64726d] dark:text-[#91a0ac] ml-2">
                      بعد الشروق بـ:
                    </span>
                    {DUHA_OFFSET_OPTIONS.map((mins) => {
                      const active = (settings.duhaMinutesAfterSunrise ?? 15) === mins;
                      return (
                        <button
                          key={mins}
                          type="button"
                          onClick={() =>
                            onUpdateSettings({ duhaMinutesAfterSunrise: mins })
                          }
                          className={`px-3 py-1.5 rounded-lg text-xs font-medium tabular-nums whitespace-nowrap transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#0f5c4d]/12 text-[#0f5c4d] dark:bg-[#2ea88e]/18 dark:text-[#66d9be]'
                              : 'bg-[#f4f3ef] text-[#5d6b66] hover:bg-[#ebe9e2] dark:bg-[#172029] dark:text-[#9aa9b5]'
                          }`}
                        >
                          {mins} د
                        </button>
                      );
                    })}
                  </div>
                )}
              </section>

              {/* Dua after Adhan (always enabled — user chooses voice) */}
              <section className="space-y-3 pb-5 border-b border-[#f0eee9] dark:border-[#1d2732]">
                <div>
                  <div className="text-sm font-medium">دعاء بعد الأذان</div>
                  <div className="text-xs text-[#64726d] dark:text-[#91a0ac]">
                    مفعّل تلقائياً بعد انتهاء الأذان · اختر الصوت المفضل لديك
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-2">
                  {DUA_PRESETS.map((dua) => {
                    const active = settings.duaPreset === dua.id;
                    const playingThis = active && isPlayingAudio;
                    return (
                      <button
                        key={dua.id}
                        type="button"
                        onClick={() => {
                          if (playingThis) {
                            onStopAudio();
                            return;
                          }
                          onUpdateSettings({ duaPreset: dua.id });
                          onPreviewDua(dua.id);
                        }}
                        className={`flex items-center justify-between gap-3 text-right px-4 py-2.5 rounded-xl border transition-colors cursor-pointer ${
                          active
                            ? 'border-[#0f5c4d] dark:border-[#36b59a] bg-[#0f5c4d]/8 dark:bg-[#2ea88e]/12'
                            : 'border-[#e8e6df] dark:border-[#222c37] hover:bg-[#f6f5f1] dark:hover:bg-[#18212b]'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-[#16221f] dark:text-[#eef2f0]">
                            {dua.labelAr}
                          </div>
                          <div className="text-[11px] text-[#66746f] dark:text-[#8ea0ac] mt-0.5">
                            {dua.subtitleAr}
                          </div>
                        </div>
                        {playingThis ? (
                          <Square className="w-4 h-4 shrink-0 text-[#0f5c4d] dark:text-[#5ad4b8]" />
                        ) : (
                          <Volume2
                            className={`w-4 h-4 shrink-0 ${
                              active
                                ? 'text-[#0f5c4d] dark:text-[#5ad4b8]'
                                : 'text-[#8b9893] dark:text-[#6e7e8a]'
                            }`}
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* Iqamah reminder (always enabled — adjusted automatically by region + selectable voice) */}
              <section className="space-y-3">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <div className="text-sm font-medium">تنبيه وقت الإقامة</div>
                    <div className="text-xs text-[#64726d] dark:text-[#91a0ac]">
                      مفعّل تلقائياً حسب منطقة {city.countryAr} · اختر صوت الإقامة المفضل
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onTestReminder('iqamah')}
                      className="px-3.5 py-1.5 rounded-xl bg-[#f3f2ed] hover:bg-[#e8e6df] dark:bg-[#1c2630] dark:hover:bg-[#25323f] text-xs font-medium whitespace-nowrap cursor-pointer"
                    >
                      تجربة
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-2">
                  {IQAMAH_PRESETS.map((iq) => {
                    const active = settings.iqamahPreset === iq.id;
                    const playingThis = active && isPlayingAudio;
                    return (
                      <button
                        key={iq.id}
                        type="button"
                        onClick={() => {
                          if (playingThis) {
                            onStopAudio();
                            return;
                          }
                          onUpdateSettings({ iqamahPreset: iq.id });
                          onPreviewIqamah(iq.id);
                        }}
                        className={`flex items-center justify-between gap-3 text-right px-4 py-2.5 rounded-xl border transition-colors cursor-pointer ${
                          active
                            ? 'border-[#0f5c4d] dark:border-[#36b59a] bg-[#0f5c4d]/8 dark:bg-[#2ea88e]/12'
                            : 'border-[#e8e6df] dark:border-[#222c37] hover:bg-[#f6f5f1] dark:hover:bg-[#18212b]'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-[#16221f] dark:text-[#eef2f0]">
                            {iq.labelAr}
                          </div>
                          <div className="text-[11px] text-[#66746f] dark:text-[#8ea0ac] mt-0.5">
                            {iq.subtitleAr}
                          </div>
                        </div>
                        {playingThis ? (
                          <Square className="w-3.5 h-3.5 shrink-0 text-[#0f5c4d] dark:text-[#5ad4b8]" />
                        ) : (
                          <Volume2
                            className={`w-4 h-4 shrink-0 ${
                              active
                                ? 'text-[#0f5c4d] dark:text-[#5ad4b8]'
                                : 'text-[#8b9893] dark:text-[#6e7e8a]'
                            }`}
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
                <p className="text-[11px] text-[#6d7a75] dark:text-[#8495a1] leading-relaxed">
                  ملاحظة: جميع أصوات الإقامة (حضراوي، الدغريري، السريحي، القصاص، والدوسري) مضمّنة وتعمل دون إنترنت.
                </p>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {OBLIGATORY_PRAYERS.map((key) => {
                    const mins = settings.iqamahDelays[key];
                    return (
                      <div
                        key={key}
                        className="flex items-center justify-between px-3 py-2 rounded-xl bg-[#f6f5f1] dark:bg-[#0e151b]"
                      >
                        <span className="text-xs font-medium">{PRAYER_LABELS[key]}</span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onUpdateIqamahDelay(key, Math.max(1, mins - 1))}
                            aria-label={`إنقاص دقيقة إقامة ${PRAYER_LABELS[key]}`}
                            className="w-7 h-7 rounded-lg bg-white dark:bg-[#1b242e] text-xs font-bold hover:bg-[#ebe9e2] dark:hover:bg-[#26323f] cursor-pointer"
                          >
                            −
                          </button>
                          <span className="text-xs tabular-nums w-8 text-center font-medium">
                            {mins} د
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateIqamahDelay(key, Math.min(45, mins + 1))}
                            aria-label={`زيادة دقيقة إقامة ${PRAYER_LABELS[key]}`}
                            className="w-7 h-7 rounded-lg bg-white dark:bg-[#1b242e] text-xs font-bold hover:bg-[#ebe9e2] dark:hover:bg-[#26323f] cursor-pointer"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
                {(hasNativeOverlayControl() || hasNativeFullScreenControl()) && (
                  <div className="pt-3 border-t border-[#eceae4] dark:border-[#202a34] space-y-3">
                    {hasNativeOverlayControl() && (
                      <div className="flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-[#16221f] dark:text-[#eef2f0] flex items-center gap-1.5">
                            <Layers className="w-3.5 h-3.5 text-[#0f5c4d] dark:text-[#66d9be] shrink-0" />
                            <span>الظهور فوق التطبيقات الأخرى</span>
                          </div>
                          <p className="text-[11px] text-[#6d7a75] dark:text-[#8495a1] mt-0.5 leading-relaxed">
                            {overlayGranted
                              ? 'مفعّل · تظهر شاشة الأذان بملء الشاشة تلقائياً حتى أثناء استخدام تطبيقات أخرى.'
                              : 'فعّل هذه الصلاحية لفتح شاشة الأذان تلقائياً فوق أي تطبيق مفتوح وقت الأذان.'}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => requestOverlayPermission()}
                          className={`min-h-[38px] px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                            overlayGranted
                              ? 'bg-[#f3f2ed] hover:bg-[#e8e6df] dark:bg-[#1c2630] dark:hover:bg-[#25323f] text-[#16221f] dark:text-[#eef2f0]'
                              : 'bg-[#0f5c4d] hover:bg-[#0c4b3f] dark:bg-[#22856f] dark:hover:bg-[#1d7360] text-white'
                          }`}
                        >
                          {overlayGranted ? 'إعدادات الظهور' : 'تفعيل الآن'}
                        </button>
                      </div>
                    )}

                    {hasNativeFullScreenControl() && (
                      <div className="flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-[#16221f] dark:text-[#eef2f0] flex items-center gap-1.5">
                            <Maximize2 className="w-3.5 h-3.5 text-[#0f5c4d] dark:text-[#66d9be] shrink-0" />
                            <span>الأذان بملء الشاشة عند قفل الهاتف</span>
                          </div>
                          <p className="text-[11px] text-[#6d7a75] dark:text-[#8495a1] mt-0.5 leading-relaxed">
                            {fullScreenGranted
                              ? 'مفعّل · تضيء الشاشة وتُفتح واجهة الأذان مباشرة فوق شاشة القفل.'
                              : 'يرجى تفعيل صلاحية «إشعارات ملء الشاشة» لفتح الأذان مباشرة والشاشة مغلقة.'}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => requestFullScreenIntentPermission()}
                          className={`min-h-[38px] px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                            fullScreenGranted
                              ? 'bg-[#f3f2ed] hover:bg-[#e8e6df] dark:bg-[#1c2630] dark:hover:bg-[#25323f] text-[#16221f] dark:text-[#eef2f0]'
                              : 'bg-[#0f5c4d] hover:bg-[#0c4b3f] dark:bg-[#22856f] dark:hover:bg-[#1d7360] text-white'
                          }`}
                        >
                          {fullScreenGranted ? 'إعدادات القفل' : 'تفعيل الآن'}
                        </button>
                      </div>
                    )}

                    <p className="text-[11px] text-[#6d7a75] dark:text-[#8495a1] leading-relaxed">
                      ملاحظة: للخروج من شاشة الأذان الممتلئة مع إبقاء صوت الأذان مشتغلاً، اضغط زر الرجوع في الهاتف فقط.
                    </p>
                  </div>
                )}

                <div className="pt-3 border-t border-[#eceae4] dark:border-[#202a34] flex items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-semibold text-[#16221f] dark:text-[#eef2f0] tabular-nums">
                      تطبيق ميقات · الإصدار {APP_VERSION}
                    </div>
                    <p className="text-[11px] text-[#6d7a75] dark:text-[#8495a1] mt-0.5">
                      التحديثات تصل تلقائياً داخل التطبيق
                    </p>
                  </div>
                  {hasNativeUpdater() && (
                    <button
                      type="button"
                      onClick={() => triggerNativeUpdateCheck()}
                      className="min-h-[38px] px-3.5 py-2 rounded-xl bg-[#0f5c4d]/10 hover:bg-[#0f5c4d]/18 dark:bg-[#2ea88e]/16 dark:hover:bg-[#2ea88e]/25 text-[#0f5c4d] dark:text-[#66d9be] text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>التحقق من التحديث</span>
                    </button>
                  )}
                </div>
              </section>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
