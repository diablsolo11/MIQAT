import { useEffect, useState } from 'react';
import { Square } from 'lucide-react';
import { getAdhanPhraseAtTime } from '../data/adhanTimings';
import type { AudioPresetId } from '../types';

const MOSQUE_SCENES = [
  '/assets/mosques/mosque_1.jpg',
  '/assets/mosques/mosque_2.jpg',
  '/assets/mosques/mosque_3.jpg',
  '/assets/mosques/mosque_4.jpg',
];

const DUA_AFTER_ADHAN_TEXT =
  'اللَّهُمَّ رَبَّ هَذِهِ الدَّعْوَةِ التَّامَّةِ، وَالصَّلَاةِ الْقَائِمَةِ، آتِ مُحَمَّدًا الْوَسِيلَةَ وَالْفَضِيلَةَ، وَابْعَثْهُ مَقَامًا مَحْمُودًا الَّذِي وَعَدْتَهُ';

export interface AdhanOverlayState {
  prayerLabel: string;
  timeHHMM: string;
  cityLabel: string;
  muezzinLabel: string;
  presetId: AudioPresetId;
  isFajr: boolean;
  phase: 'adhan' | 'dua';
  progress: number; // 0..1
  currentSec: number; // exact playback position in seconds
}

interface AdhanOverlayModalProps {
  state: AdhanOverlayState | null;
  onStop: () => void;
}

export function AdhanOverlayModal({ state, onStop }: AdhanOverlayModalProps) {
  const [sceneIndex, setSceneIndex] = useState(0);

  useEffect(() => {
    if (!state) return;
    const id = window.setInterval(() => {
      setSceneIndex((prev) => (prev + 1) % MOSQUE_SCENES.length);
    }, 9000);
    return () => window.clearInterval(id);
  }, [state !== null]);

  if (!state) return null;

  const { phrases, index: activeIdx } = getAdhanPhraseAtTime(
    state.presetId,
    state.isFajr,
    state.currentSec
  );
  const prevPhrase = activeIdx > 0 ? phrases[activeIdx - 1] : null;
  const currentPhrase = phrases[activeIdx];
  const nextPhrase = activeIdx < phrases.length - 1 ? phrases[activeIdx + 1] : null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`أذان صلاة ${state.prayerLabel}`}
      className="fixed inset-0 z-[90] flex flex-col justify-between overflow-hidden touch-none select-none overscroll-none bg-[#061814] text-white"
    >
      {/* Cross-fading mosque photography with smooth GPU Ken Burns motion */}
      {MOSQUE_SCENES.map((src, idx) => (
        <img
          key={src}
          src={src}
          alt=""
          aria-hidden="true"
          draggable={false}
          className={`absolute inset-0 w-full h-full object-cover adhan-ken-burns pointer-events-none transition-opacity duration-[1800ms] ease-in-out ${
            idx === sceneIndex ? 'opacity-100' : 'opacity-0'
          }`}
        />
      ))}

      {/* Deep emerald & charcoal gradient overlay for high contrast Arabic calligraphy */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none bg-gradient-to-b from-[#041410]/82 via-[#051d17]/65 to-[#030f0c]/92"
      />

      {/* Top safe bar: discreet stop button tucked at the very top so it cannot be tapped accidentally */}
      <div className="relative z-20 pt-safe px-5 pt-4 flex items-center justify-end">
        <button
          type="button"
          onClick={onStop}
          className="px-3.5 py-2 rounded-full bg-white/10 hover:bg-white/18 active:scale-95 border border-white/18 backdrop-blur-md text-white/85 text-xs font-medium inline-flex items-center gap-1.5 transition-all cursor-pointer"
        >
          <Square className="w-3 h-3 fill-white/80" />
          <span>إيقاف</span>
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
          <span>{state.phase === 'dua' ? 'دعاء بعد الأذان' : 'حان الآن وقت الصلاة'}</span>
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

      {/* Live voice-synced Adhan / Dua calligraphy */}
      <div className="relative z-10 px-6 sm:px-10 max-w-xl mx-auto text-center my-auto py-6 pointer-events-none">
        {state.phase === 'adhan' ? (
          <div className="space-y-5">
            <p className="font-display text-xl sm:text-2xl text-white/35 transition-all duration-500 min-h-[2rem]">
              {prevPhrase ?? ''}
            </p>
            <p
              key={activeIdx}
              className="font-display text-3xl sm:text-[44px] font-bold leading-relaxed text-[#f7f2e5] drop-shadow-[0_4px_24px_rgba(0,0,0,0.55)] splash-title-in"
            >
              {currentPhrase}
            </p>
            <p className="font-display text-xl sm:text-2xl text-white/45 transition-all duration-500 min-h-[2rem]">
              {nextPhrase ?? ''}
            </p>

            {/* Smooth phrase progress bar */}
            <div className="pt-4 max-w-[240px] mx-auto">
              <div className="h-1 w-full rounded-full bg-white/15 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-l from-[#58d2b6] to-[#dfc890] transition-[width] duration-300 ease-linear"
                  style={{ width: `${Math.round(Math.max(2, state.progress * 100))}%` }}
                />
              </div>
            </div>
          </div>
        ) : (
          <p className="font-display text-2xl sm:text-3xl font-bold leading-[1.95] text-[#f7f2e5] drop-shadow-[0_4px_24px_rgba(0,0,0,0.55)] splash-title-in">
            {DUA_AFTER_ADHAN_TEXT}
          </p>
        )}
      </div>

      {/* Quiet footer: muezzin name only (no accidental stop button here) */}
      <footer className="relative z-10 pb-safe px-6 pb-8 flex flex-col items-center pointer-events-none">
        <p className="text-xs text-white/70">{state.muezzinLabel}</p>
      </footer>
    </div>
  );
}
