import { useEffect, useState } from 'react';
import { Bell, Clock, Square, Volume2, VolumeX, X } from 'lucide-react';
import { CALCULATION_METHODS } from '../data/cities';
import { AUDIO_PRESETS, DUA_PRESETS } from '../lib/adhanAudio';
import {
  hasNativeBatteryControl,
  isIgnoringBatteryOptimizations,
  requestIgnoreBatteryOptimizations,
} from '../lib/deviceBridge';
import { PRAYER_LABELS, PRAYER_ORDER } from '../lib/prayerCalc';
import type {
  AppSettings,
  AudioPresetId,
  CityLocation,
  DuaPresetId,
  ObligatoryPrayerKey,
  PrayerKey,
} from '../types';

const OBLIGATORY_PRAYERS: ObligatoryPrayerKey[] = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
const PRE_PRAYER_OPTIONS = [5, 10, 15, 20, 30];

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
  onCycleAlert: (key: PrayerKey) => void;
  onOpenCityPicker: () => void;
  onPreviewAudio: (presetId?: AudioPresetId) => void;
  onPreviewDua: (duaId: DuaPresetId) => void;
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
  onCycleAlert,
  onOpenCityPicker,
  onPreviewAudio,
  onPreviewDua,
  onStopAudio,
  onTestReminder,
}: SettingsModalProps) {
  const [section, setSection] = useState<SettingsSection>('adhan');
  const nativeBatteryAvailable = hasNativeBatteryControl();
  const [batteryExempt, setBatteryExempt] = useState<boolean>(() =>
    nativeBatteryAvailable ? isIgnoringBatteryOptimizations() : true
  );

  useEffect(() => {
    if (!open || !nativeBatteryAvailable) return;
    const refresh = () => setBatteryExempt(isIgnoringBatteryOptimizations());
    refresh();
    window.addEventListener('focus', refresh);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      window.removeEventListener('focus', refresh);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [open, nativeBatteryAvailable]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="إعدادات التطبيق"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-white dark:bg-[#131a22] text-[#16221f] dark:text-[#eef2f0] rounded-t-3xl sm:rounded-2xl border border-[#e6e4de] dark:border-[#222c37] shadow-2xl max-h-[88vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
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
          className="px-5 sm:px-6 py-3 border-b border-[#eceae4] dark:border-[#202a34] bg-[#fafaf7] dark:bg-[#10161d]"
          role="tablist"
          aria-label="أقسام الإعدادات"
        >
          <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#f0eee8] dark:bg-[#0b1015] rounded-xl">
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
                  className={`min-h-[40px] flex items-center justify-center gap-1.5 px-2 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    active
                      ? 'bg-white dark:bg-[#1b2530] text-[#0f5c4d] dark:text-[#5ad4b8] shadow-xs'
                      : 'text-[#61706b] dark:text-[#8fa0ac] hover:text-[#16221f] dark:hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Section Body */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-5 pb-safe">
          {/* TAB 1: الأذان والمؤذن */}
          {section === 'adhan' && (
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

              <section className="space-y-3 pt-4 border-t border-[#f0eee9] dark:border-[#1d2732]">
                <div>
                  <h3 className="text-sm font-semibold text-[#16221f] dark:text-[#eef2f0]">
                    تفعيل الأذان لكل صلاة
                  </h3>
                  <p className="text-xs text-[#64726d] dark:text-[#91a0ac] mt-0.5">
                    في الوضع العام يشتغل الأذان مع 3 اهتزازات، وفي وضع الصامت أو الاهتزاز يهتز الهاتف 3 مرات فقط
                  </p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {PRAYER_ORDER.map((key) => {
                    const isAdhan = settings.alerts[key] !== 'silent';
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => onCycleAlert(key)}
                        className={`min-h-[44px] flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
                          isAdhan
                            ? 'border-[#0f5c4d]/35 dark:border-[#36b59a]/35 bg-[#0f5c4d]/6 dark:bg-[#2ea88e]/10 text-[#0f5c4d] dark:text-[#66d9be]'
                            : 'border-[#e8e6df] dark:border-[#222c37] bg-[#f6f5f1] dark:bg-[#0e151b] text-[#64726d] dark:text-[#8fa0ac]'
                        }`}
                      >
                        <span>{PRAYER_LABELS[key]}</span>
                        {isAdhan ? (
                          <Volume2 className="w-3.5 h-3.5 shrink-0" />
                        ) : (
                          <VolumeX className="w-3.5 h-3.5 shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </section>
            </div>
          )}

          {/* TAB 2: المواقيت والموقع */}
          {section === 'times' && (
            <div className="space-y-6">
              <section className="space-y-3">
                <h3 className="text-sm font-semibold text-[#16221f] dark:text-[#eef2f0]">
                  الموقع وصيغة الوقت
                </h3>

                <div className="flex items-center justify-between gap-4 py-2 border-b border-[#f0eee9] dark:border-[#1d2732]">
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

                <div className="flex items-center justify-between gap-4 py-2">
                  <div className="text-sm font-medium">صيغة الوقت</div>
                  <div className="inline-flex p-1 bg-[#f2f1ec] dark:bg-[#0d1319] rounded-xl">
                    <button
                      type="button"
                      onClick={() => onUpdateSettings({ timeFormat: '24h' })}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium tabular-nums whitespace-nowrap transition-colors cursor-pointer ${
                        settings.timeFormat === '24h'
                          ? 'bg-white dark:bg-[#1b242e] text-[#16221f] dark:text-white shadow-xs'
                          : 'text-[#61706b] dark:text-[#8fa0ac]'
                      }`}
                    >
                      24 ساعة
                    </button>
                    <button
                      type="button"
                      onClick={() => onUpdateSettings({ timeFormat: '12h' })}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium tabular-nums whitespace-nowrap transition-colors cursor-pointer ${
                        settings.timeFormat === '12h'
                          ? 'bg-white dark:bg-[#1b242e] text-[#16221f] dark:text-white shadow-xs'
                          : 'text-[#61706b] dark:text-[#8fa0ac]'
                      }`}
                    >
                      12 ساعة
                    </button>
                  </div>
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
          )}

          {/* TAB 3: التنبيهات والدعاء والإقامة */}
          {section === 'alerts' && (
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
                      className="px-3 py-1.5 rounded-xl bg-[#f3f2ed] hover:bg-[#e8e6df] dark:bg-[#1c2630] dark:hover:bg-[#25323f] text-xs font-medium whitespace-nowrap cursor-pointer"
                    >
                      تجربة
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateSettings({ prePrayerEnabled: !settings.prePrayerEnabled })
                      }
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                        settings.prePrayerEnabled
                          ? 'bg-[#0f5c4d] text-white dark:bg-[#22856f]'
                          : 'bg-[#f3f2ed] text-[#5d6b66] dark:bg-[#1c2630] dark:text-[#91a0ac]'
                      }`}
                    >
                      {settings.prePrayerEnabled ? 'مفعّل' : 'موقوف'}
                    </button>
                  </div>
                </div>

                {settings.prePrayerEnabled && (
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
                )}
              </section>

              {/* Dua after Adhan */}
              <section className="space-y-3 pb-5 border-b border-[#f0eee9] dark:border-[#1d2732]">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <div className="text-sm font-medium">دعاء بعد الأذان</div>
                    <div className="text-xs text-[#64726d] dark:text-[#91a0ac]">
                      يشتغل مباشرة بعد انتهاء الأذان · اضغط على أي صوت لاختياره وتشغيله
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateSettings({
                          duaAfterAdhanEnabled: !settings.duaAfterAdhanEnabled,
                        })
                      }
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                        settings.duaAfterAdhanEnabled
                          ? 'bg-[#0f5c4d] text-white dark:bg-[#22856f]'
                          : 'bg-[#f3f2ed] text-[#5d6b66] dark:bg-[#1c2630] dark:text-[#91a0ac]'
                      }`}
                    >
                      {settings.duaAfterAdhanEnabled ? 'مفعّل' : 'موقوف'}
                    </button>
                  </div>
                </div>

                {settings.duaAfterAdhanEnabled && (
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
                          <Volume2
                            className={`w-4 h-4 shrink-0 ${
                              active
                                ? 'text-[#0f5c4d] dark:text-[#5ad4b8]'
                                : 'text-[#8b9893] dark:text-[#6e7e8a]'
                            }`}
                          />
                        </button>
                      );
                    })}
                  </div>
                )}
              </section>

              {/* Iqamah reminder */}
              <section className="space-y-3">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <div className="text-sm font-medium">تنبيه وقت الإقامة</div>
                    <div className="text-xs text-[#64726d] dark:text-[#91a0ac]">
                      إقامة حقيقية من المسجد الحرام (الشيخ فاروق حضراوي) بعد الأذان
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onTestReminder('iqamah')}
                      className="px-3 py-1.5 rounded-xl bg-[#f3f2ed] hover:bg-[#e8e6df] dark:bg-[#1c2630] dark:hover:bg-[#25323f] text-xs font-medium whitespace-nowrap cursor-pointer"
                    >
                      تجربة
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateSettings({ iqamahEnabled: !settings.iqamahEnabled })
                      }
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                        settings.iqamahEnabled
                          ? 'bg-[#0f5c4d] text-white dark:bg-[#22856f]'
                          : 'bg-[#f3f2ed] text-[#5d6b66] dark:bg-[#1c2630] dark:text-[#91a0ac]'
                      }`}
                    >
                      {settings.iqamahEnabled ? 'مفعّل' : 'موقوف'}
                    </button>
                  </div>
                </div>

                {settings.iqamahEnabled && (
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
                )}
              </section>

              {nativeBatteryAvailable && (
                <section className="pt-5 border-t border-[#f0eee9] dark:border-[#1d2732]">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <div className="text-sm font-medium">العمل أثناء توفير الطاقة</div>
                      <div className="text-xs text-[#64726d] dark:text-[#91a0ac]">
                        {batteryExempt
                          ? 'التطبيق مستثنى من تقييد البطارية ويعمل حتى أثناء وضع توفير الطاقة'
                          : 'اسمح للتطبيق بتجاوز توفير الطاقة لضمان الأذان والتنبيهات بدون انقطاع'}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => requestIgnoreBatteryOptimizations()}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                        batteryExempt
                          ? 'bg-[#0f5c4d]/12 text-[#0f5c4d] dark:bg-[#2ea88e]/18 dark:text-[#66d9be]'
                          : 'bg-[#0f5c4d] text-white dark:bg-[#22856f]'
                      }`}
                    >
                      {batteryExempt ? 'مفعّل' : 'تفعيل'}
                    </button>
                  </div>
                </section>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
