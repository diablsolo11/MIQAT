import { useEffect, useState } from 'react';
import { Square } from 'lucide-react';
import {
  getAdhanPhraseAtTime,
  getDuaPhraseAtTime,
  getIqamahPhraseAtTime,
} from '../data/adhanTimings';
import type { AudioPresetId, DuaPresetId, IqamahPresetId } from '../types';

const MOSQUE_SCENES = [
  '/assets/mosques/mosque_1.jpg',
  '/assets/mosques/mosque_5.jpg',
  '/assets/mosques/mosque_2.jpg',
  '/assets/mosques/mosque_6.jpg',
  '/assets/mosques/mosque_3.jpg',
  '/assets/mosques/mosque_7.jpg',
  '/assets/mosques/mosque_4.jpg',
  '/assets/mosques/mosque_8.jpg',
];

export interface AdhanOverlayState {
  prayerLabel: string;
  timeHHMM: string;
  cityLabel: string;
  muezzinLabel: string;
  presetId: AudioPresetId;
  duaPresetId?: DuaPresetId;
  iqamahPresetId?: IqamahPresetId;
  isFajr: boolean;
  phase: 'adhan' | 'dua' | 'iqamah' | 'fajr_alarm';
  progress: number; // 0..1
  currentSec: number; // exact playback position in seconds
  silentMode?: boolean;
}

const FAJR_ALARM_PHRASES = [
  'الصلاة خير من النوم',
  'قم إلى صلاة الفجر يرحمك الله',
  'أصبحنا وأصبح الملك لله',
  'حيّ على الفلاح · وقت الاستيقاظ للفجر',
];

interface AdhanOverlayModalProps {
  state: AdhanOverlayState | null;
  onStop: () => void;
}

const SLOT_HEIGHT_PX = 96;

export function AdhanOverlayModal({ state, onStop }: AdhanOverlayModalProps) {
  const [sceneIndex, setSceneIndex] = useState(0);

  useEffect(() => {
    if (!state) return;
    const id = window.setInterval(() => {
      setSceneIndex((prev) => (prev + 1) % MOSQUE_SCENES.length);
    }, 7500);
    return () => window.clearInterval(id);
  }, [state !== null]);

  if (!state) return null;

  const { phrases, index: activeIdx } =
    state.phase === 'fajr_alarm'
      ? {
          phrases: FAJR_ALARM_PHRASES,
          index: Math.floor(Math.max(0, state.currentSec) / 4) % FAJR_ALARM_PHRASES.length,
        }
      : state.phase === 'dua'
      ? getDuaPhraseAtTime(state.duaPresetId ?? 'classic', state.currentSec)
      : state.phase === 'iqamah'
      ? getIqamahPhraseAtTime(state.iqamahPresetId ?? 'makkah', state.currentSec)
      : getAdhanPhraseAtTime(state.presetId, state.isFajr, state.currentSec);

  const offsetY = -(activeIdx * SLOT_HEIGHT_PX);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={
        state.phase === 'fajr_alarm'
          ? 'منبه الاستيقاظ لصلاة الفجر'
          : state.phase === 'dua'
          ? 'دعاء بعد الأذان'
          : state.phase === 'iqamah'
          ? 'إقامة الصلاة'
          : `أذان صلاة ${state.prayerLabel}`
      }
      className="fixed inset-0 z-[90] flex flex-col justify-between overflow-hidden touch-none select-none overscroll-none bg-[#061814] text-white"
    >
      {/* Smooth overlapping cross-fading mosque photography with continuous GPU Ken Burns motion */}
      {MOSQUE_SCENES.map((src, idx) => (
        <img
          key={src}
          src={src}
          alt=""
          aria-hidden="true"
          draggable={false}
          decoding="async"
          referrerPolicy="no-referrer"
          className={`absolute inset-0 w-full h-full object-cover pointer-events-none transition-opacity duration-[2400ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
            idx % 2 === 0 ? 'adhan-ken-burns' : 'adhan-ken-burns-alt'
          } ${idx === sceneIndex ? 'opacity-100 z-[1]' : 'opacity-0 z-0'}`}
        />
      ))}

      {/* Deep emerald & charcoal gradient overlay for high contrast Arabic calligraphy */}
      <div
        aria-hidden="true"
        className="absolute inset-0 z-[2] pointer-events-none bg-gradient-to-b from-[#041410]/82 via-[#051d17]/65 to-[#030f0c]/92"
      />

      {/* Top safe bar: discreet stop button tucked at the very top so it cannot be tapped accidentally */}
      <div className="relative z-20 pt-safe px-5 pt-4 flex items-center justify-end">
        <button
          type="button"
          onClick={onStop}
          className="px-3.5 py-2 rounded-full bg-white/14 hover:bg-white/22 active:scale-95 border border-white/18 sm:backdrop-blur-md text-white/90 text-xs font-medium inline-flex items-center gap-1.5 transition-all cursor-pointer"
        >
          <Square className="w-3 h-3 fill-white/80" />
          <span>{state.phase === 'fajr_alarm' ? 'إيقاف المنبه' : 'إيقاف'}</span>
        </button>
      </div>

      {/* Header: prayer title & time */}
      <header className="relative z-10 px-6 pt-2 flex flex-col items-center text-center pointer-events-none">
        <div className="inline-flex items-center gap-2 text-xs font-medium text-[#7fe6cc] tracking-wide">
          <span className="inline-flex items-end gap-[3px] h-3.5" aria-hidden="true">
            <span className="w-[3px] h-full rounded-full bg-[#7fe6cc] origin-bottom adhan-eq-1" />
            <span className="w-[3px] h-full rounded-full bg-[#7fe6cc] origin-bottom adhan-eq-2" />
            <span className="w-[3px] h-full rounded-full bg-[#7fe6cc] origin-bottom adhan-eq-3" />
          </span>
          <span>
            {state.phase === 'fajr_alarm'
              ? 'منبه الاستيقاظ لصلاة الفجر'
              : state.phase === 'dua'
              ? state.silentMode
                ? 'دعاء بعد الأذان · صامت'
                : 'دعاء بعد الأذان'
              : state.phase === 'iqamah'
              ? state.silentMode
                ? 'حان وقت الإقامة · اهتزاز فقط'
                : 'حان وقت الإقامة'
              : state.silentMode
              ? 'حان الآن وقت الصلاة · اهتزاز فقط'
              : 'حان الآن وقت الصلاة'}
          </span>
        </div>

        <h2 className="font-display text-4xl sm:text-5xl font-bold text-[#f6f1e4] mt-2 leading-tight">
          {state.prayerLabel}
        </h2>
        <p className="text-base sm:text-lg font-medium text-[#dfc890] tabular-nums mt-1">
          {state.timeHHMM}
          <span className="mx-2 text-white/40">·</span>
          <span className="text-sm text-white/80 font-normal">{state.cityLabel}</span>
        </p>
      </header>

      {/* Silky-smooth continuous gliding lyrics/calligraphy viewport (no popping or jumping!) */}
      <div className="relative z-10 px-6 sm:px-10 max-w-2xl w-full mx-auto my-auto flex flex-col items-center pointer-events-none">
        <div
          className="relative w-full overflow-hidden"
          style={{
            height: `${SLOT_HEIGHT_PX * 3}px`,
            WebkitMaskImage:
              'linear-gradient(to bottom, transparent 0%, black 22%, black 78%, transparent 100%)',
            maskImage:
              'linear-gradient(to bottom, transparent 0%, black 22%, black 78%, transparent 100%)',
          }}
        >
          <div
            className="absolute inset-x-0 will-change-transform transition-transform duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{
              top: `${SLOT_HEIGHT_PX}px`,
              transform: `translate3d(0, ${offsetY}px, 0)`,
            }}
          >
            {phrases.map((phrase, idx) => {
              const dist = Math.abs(idx - activeIdx);
              const isCurrent = dist === 0;
              return (
                <div
                  key={`${state.phase}-${idx}`}
                  className="flex items-center justify-center text-center px-2"
                  style={{ height: `${SLOT_HEIGHT_PX}px` }}
                >
                  <p
                    className={`font-display leading-snug transition-all duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      state.phase === 'dua'
                        ? 'text-xl sm:text-2xl font-bold'
                        : 'text-[26px] sm:text-[38px] font-bold'
                    } ${
                      isCurrent
                        ? 'text-[#f7f2e5] opacity-100 scale-100 drop-shadow-[0_4px_24px_rgba(0,0,0,0.55)]'
                        : dist === 1
                        ? 'text-white opacity-38 scale-[0.84]'
                        : 'text-white opacity-0 scale-[0.76]'
                    }`}
                  >
                    {phrase}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Smooth audio progress bar */}
        <div className="pt-6 w-full max-w-[240px]">
          <div className="h-1 w-full rounded-full bg-white/15 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-l from-[#58d2b6] to-[#dfc890] transition-[width] duration-300 ease-linear"
              style={{ width: `${Math.round(Math.max(2, state.progress * 100))}%` }}
            />
          </div>
        </div>
      </div>

      {/* Quiet footer: muezzin name only (no accidental stop button here) */}
      <footer className="relative z-10 pb-safe px-6 pb-8 flex flex-col items-center pointer-events-none">
        <p className="text-xs text-white/70">{state.muezzinLabel}</p>
      </footer>
    </div>
  );
}
